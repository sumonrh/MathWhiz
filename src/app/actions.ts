'use server';

import { generateMathProblem as generateWordProblem, type GenerateMathProblemOutput } from '@/ai/flows/generate-math-problem';
import { generateHangmanWord, type GenerateHangmanWordOutput } from '@/ai/flows/generate-hangman-word';
import { evaluate } from 'mathjs';

export interface GenerateMathProblemActionInput {
  problemType: 'number' | 'word';
  difficulty: number;
  previousQuestions: string[];
}

export interface GenerateHangmanWordActionInput {
  difficulty: number;
}

function generateNumberProblem(difficulty: number, previousQuestions: string[]): GenerateMathProblemOutput {
  let question = '';
  let answer: number | string;

  for (let i = 0; i < 20; i++) {
    let tempQuestion = '';
    let tempAnswer;
    
    const num = (max: number, min = 1) => Math.floor(Math.random() * (max - min + 1)) + min;

    try {
      if (difficulty === 0) { // Kindergarten
        const num1 = num(5);
        const num2 = num(5);
        tempQuestion = `${num1} + ${num2}`;
      } else if (difficulty === 1) { // Grade 1
        const num1 = num(15);
        const num2 = num(15);
        tempQuestion = `${num1} + ${num2}`;
      } else if (difficulty === 2) { // Grade 2
        const num1 = num(50, 10);
        const num2 = num(50, 10);
        tempQuestion = num1 > num2 ? `${num1} - ${num2}` : `${num2} - ${num1}`;
      } else if (difficulty === 3) { // Grade 3
        const num1 = num(12, 2);
        const num2 = num(12, 2);
        tempQuestion = `${num1} * ${num2}`;
      } else if (difficulty === 4) { // Grade 4
        const num2 = num(12, 2);
        const multiplier = num(15, 5);
        tempQuestion = `${num2 * multiplier} / ${num2}`;
      } else if (difficulty === 5) { // Grade 5
        const num1 = num(20, 5);
        const num2 = num(10, 2);
        const num3 = num(50, 10);
        tempQuestion = `${num1} * ${num2} + ${num3}`;
      } else if (difficulty === 6 || difficulty === 7) { // Grade 6-7
        const num1 = num(30, 10);
        const num2 = num(20, 5);
        const num3 = num(10, 2);
        tempQuestion = `(${num1} + ${num2}) * ${num3} - ${num(50, 10)}`;
      } else if (difficulty === 8) { // Grade 8: Squares and Roots
        const n = num(15, 5);
        tempQuestion = `sqrt(${n * n}) + ${num(25, 10)}`;
      } else if (difficulty === 9) { // Grade 9: Algebra focus
        const a = num(10, 2);
        const b = num(50, 10);
        tempQuestion = `${a} * (5^2 - 15) + ${b}`;
      } else if (difficulty === 10) { // Grade 10: Geometry/Trig vibes
        const a = num(10, 3);
        const b = num(10, 3);
        tempQuestion = `sqrt(${a * a} + ${b * b})`; // Only valid if perfect square
        tempAnswer = evaluate(tempQuestion);
        if (!Number.isInteger(tempAnswer)) {
            tempQuestion = `(${a}^2 + ${b}^2) * 2 - ${num(20, 1)}`;
        }
      } else if (difficulty >= 11) { // Grade 11-12: Logs and powers
        const base = num(4, 2);
        const exp = num(4, 2);
        const val = Math.pow(base, exp);
        const multiplier = num(10, 2);
        tempQuestion = `log(${val}, ${base}) * ${multiplier} + 5^2`;
      }

      if (tempQuestion && !previousQuestions.includes(tempQuestion)) {
          tempAnswer = evaluate(tempQuestion);
          if (Number.isInteger(tempAnswer) && tempAnswer >= 0) {
              question = tempQuestion;
              answer = tempAnswer.toString();
              break; 
          }
      }
    } catch (e) {
      // Ignore invalid expressions
    }
  }

  if (!question) {
    question = difficulty > 5 ? '12 * 12 + 10' : '5 + 5';
    answer = evaluate(question).toString();
  }

  return { question, answer: answer.toString() };
}

export async function generateMathProblemAction(input: GenerateMathProblemActionInput): Promise<{ success: boolean; data: GenerateMathProblemOutput }> {
  if (input.problemType === 'number') {
    const data = generateNumberProblem(input.difficulty, input.previousQuestions);
    return { success: true, data };
  }

  try {
    const result = await generateWordProblem({
        problemType: 'word',
        difficulty: input.difficulty,
        previousQuestions: input.previousQuestions
    });
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in generateMathProblemAction, returning fallback:', error);
    return { 
      success: true, 
      data: {
        question: "If a box has 12 rows of 12 apples, and you take away 20, how many are left?",
        answer: "124"
      } 
    };
  }
}

export async function generateHangmanWordAction(input: GenerateHangmanWordActionInput): Promise<{ success: boolean; data: GenerateHangmanWordOutput }> {
    try {
        const result = await generateHangmanWord({
            difficulty: input.difficulty,
        });
        return { success: true, data: result };
    } catch (error) {
        console.error('Error in generateHangmanWordAction, returning fallback:', error);
        return {
            success: true,
            data: {
                word: 'banana',
                hint: 'A yellow fruit',
            }
        };
    }
}
