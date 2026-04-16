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

  for (let i = 0; i < 10; i++) {
    let tempQuestion = '';
    let tempAnswer;
    
    const num = (d: number, variance = 2) => Math.floor(Math.random() * ((d + 1) * variance * 2)) + 1;

    try {
      if (difficulty === 0) { // Kindergarten
        const num1 = Math.floor(Math.random() * 5) + 1;
        const num2 = Math.floor(Math.random() * 5) + 1;
        tempQuestion = `${num1} + ${num2}`;
      } else if (difficulty === 1) { // Grade 1
        const num1 = num(5, 1);
        const num2 = num(5, 1);
        tempQuestion = `${num1} + ${num2}`;
      } else if (difficulty === 2) { // Grade 2
        const num1 = num(15, 1);
        const num2 = num(10, 1);
        if (num1 > num2) {
            tempQuestion = `${num1} - ${num2}`;
        } else {
            tempQuestion = `${num2} - ${num1}`;
        }
      } else if (difficulty === 3) { // Grade 3
        const num1 = num(5, 2);
        const num2 = num(5, 2);
        tempQuestion = `${num1} * ${num2}`;
      } else if (difficulty === 4) { // Grade 4
        const num1 = num(10, 2);
        const num2 = num(5, 2);
        tempQuestion = `${num1 * num2} / ${num2}`;
      } else if (difficulty === 5) { // Grade 5
        const num1 = num(difficulty, 2);
        const num2 = num(difficulty, 2);
        const num3 = num(difficulty, 2);
        tempQuestion = `${num1} + ${num2} * ${num3}`;
      } else if (difficulty <= 7) { // Grade 6-7
        const num1 = num(difficulty, 2);
        const num2 = num(difficulty, 2);
        const num3 = num(difficulty, 2);
        tempQuestion = `(${num1} + ${num2}) * ${num3}`;
      } else if (difficulty <= 10) { // Grade 8-10
        const num1 = num(difficulty, 2);
        const num2 = num(difficulty, 2);
        const num3 = num(difficulty, 2);
        const num4 = num(difficulty, 2);
        tempQuestion = `(${num1} * ${num2}) - (${num3} * ${num4 / 2})`;
      } else { // Grade 11-12
        const num1 = num(difficulty, 3);
        const num2 = num(difficulty, 3);
        tempQuestion = `${num1}^2 - ${num2}`;
      }

      if (!previousQuestions.includes(tempQuestion)) {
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
    question = '2 + 2';
    answer = '4';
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
        question: "If a box has 5 rows of 6 apples, how many apples are in the box?",
        answer: "30"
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
