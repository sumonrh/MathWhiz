
'use server';

import { generateMathProblem as generateWordProblem, type GenerateMathProblemOutput } from '@/ai/flows/generate-math-problem';
import { generateHangmanWord, type GenerateHangmanWordOutput } from '@/ai/flows/generate-hangman-word';
import { evaluate } from 'mathjs';
import hangmanData from '@/lib/hangman-data.json';

export interface GenerateMathProblemActionInput {
  problemType: 'number' | 'word';
  difficulty: number;
  previousQuestions: string[];
}

export interface GenerateHangmanWordActionInput {
  difficulty: number;
  previousWords?: string[];
}

function generateNumberProblem(difficulty: number, previousQuestions: string[]): GenerateMathProblemOutput {
  let question = '';
  let answer: string = '';

  const num = (max: number, min = 1) => Math.floor(Math.random() * (max - min + 1)) + min;

  for (let i = 0; i < 50; i++) {
    let tempQuestion = '';
    let tempAnswer: any;

    try {
      if (difficulty === 0) { // Kindergarten
        const n1 = num(5);
        const n2 = num(5);
        tempQuestion = `${n1} + ${n2}`;
      } else if (difficulty === 1) { // Grade 1
        tempQuestion = `${num(10, 5)} + ${num(10, 1)}`;
      } else if (difficulty === 2) { // Grade 2
        tempQuestion = `${num(50, 20)} - ${num(19, 5)}`;
      } else if (difficulty === 3) { // Grade 3
        tempQuestion = `${num(12, 3)} * ${num(10, 2)}`;
      } else if (difficulty === 4) { // Grade 4
        const n = num(12, 3);
        tempQuestion = `${n * num(10, 4)} / ${n}`;
      } else if (difficulty === 5) { // Grade 5
        tempQuestion = `${num(20, 10)} * ${num(5)} + ${num(50, 10)}`;
      } else if (difficulty === 6) { // Grade 6: Fractions/Decimals focus
        const d1 = num(10, 1) / 2;
        const d2 = num(10, 1) / 2;
        tempQuestion = `${d1} + ${d2}`;
      } else if (difficulty === 7) { // Grade 7: Basic Algebra
        const x = num(15, 5);
        const a = num(5, 2);
        const b = num(20, 1);
        const c = a * x + b;
        tempQuestion = `Solve for x: ${a}x + ${b} = ${c}`;
        tempAnswer = x;
      } else if (difficulty === 8) { // Grade 8: Powers & Roots
        const n = num(15, 4);
        tempQuestion = `sqrt(${n * n}) + 2^3`;
      } else if (difficulty === 9) { // Grade 9: Algebra I (Quadratics/Distributive)
        const x = num(10, 2);
        const a = num(5, 2);
        const b = num(10, 5);
        tempQuestion = `${a}(x + ${b}) where x = ${x}`;
        tempAnswer = a * (x + b);
      } else if (difficulty === 10) { // Grade 10: Geometry/Trig (Pythagorean)
        const a = 3 * num(3);
        const b = 4 * num(3);
        // We know 3,4,5 is a triple. 3k, 4k, 5k is too.
        tempQuestion = `Find c if a=${a}, b=${b} in a^2+b^2=c^2`;
        tempAnswer = Math.sqrt(a*a + b*b);
      } else if (difficulty === 11) { // Grade 11: Logarithms/Exponents
        const base = num(5, 2);
        const exp = num(4, 2);
        const val = Math.pow(base, exp);
        tempQuestion = `log(${val}, ${base}) + 2^4`;
        tempAnswer = exp + 16;
      } else if (difficulty === 12) { // Grade 12: Calculus (Basic Derivative evaluation)
        const x = num(5, 2);
        const coeff = num(5, 2);
        // f(x) = coeff * x^2 -> f'(x) = 2 * coeff * x
        tempQuestion = `f(x) = ${coeff}x^2. Find f'(${x})`;
        tempAnswer = 2 * coeff * x;
      }

      if (tempQuestion && !previousQuestions.includes(tempQuestion)) {
        if (tempAnswer === undefined) {
          tempAnswer = evaluate(tempQuestion);
        }
        
        if (typeof tempAnswer === 'number' && Number.isInteger(tempAnswer)) {
          question = tempQuestion;
          answer = tempAnswer.toString();
          break;
        }
      }
    } catch (e) {
      continue;
    }
  }

  if (!question) {
    question = difficulty > 8 ? "Solve for x: 2x = 24" : "10 + 10";
    answer = difficulty > 8 ? "12" : "20";
  }

  return { question, answer };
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
        question: "If a parabolic arch follows y = -x^2 + 16, what is the distance between its roots?",
        answer: "8"
      } 
    };
  }
}

export async function generateHangmanWordAction(input: GenerateHangmanWordActionInput): Promise<{ success: boolean; data: GenerateHangmanWordOutput }> {
    // 1. Try to get a word from the predefined database first
    const previousWords = input.previousWords || [];
    const availableFromDb = hangmanData.filter(item => 
      item.difficulty === input.difficulty && !previousWords.includes(item.word.toLowerCase())
    );

    if (availableFromDb.length > 0) {
      const randomItem = availableFromDb[Math.floor(Math.random() * availableFromDb.length)];
      return { success: true, data: { word: randomItem.word, hint: randomItem.hint } };
    }

    // 2. Fallback to AI if database is exhausted or empty for this level
    try {
        const result = await generateHangmanWord({
            difficulty: input.difficulty,
            previousWords: input.previousWords,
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
