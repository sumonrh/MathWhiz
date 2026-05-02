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
  let breakdown: string = '';

  const num = (max: number, min = 1) => Math.floor(Math.random() * (max - min + 1)) + min;

  for (let i = 0; i < 50; i++) {
    let tempQuestion = '';
    let tempAnswer: any;
    let tempBreakdown = '';

    try {
      if (difficulty === 0) { // Kindergarten
        const n1 = num(5);
        const n2 = num(5);
        tempQuestion = `${n1} + ${n2}`;
        tempBreakdown = `Start with ${n1} and count forward ${n2} more to get ${n1 + n2}.`;
      } else if (difficulty === 1) { // Grade 1
        const n1 = num(10, 5);
        const n2 = num(10, 1);
        tempQuestion = `${n1} + ${n2}`;
        tempBreakdown = `Add ${n1} and ${n2}. First add the ones, then the tens. Total is ${n1 + n2}.`;
      } else if (difficulty === 2) { // Grade 2
        const n1 = num(50, 20);
        const n2 = num(19, 5);
        tempQuestion = `${n1} - ${n2}`;
        tempBreakdown = `Subtract ${n2} from ${n1}. ${n1} minus ${n2} equals ${n1 - n2}.`;
      } else if (difficulty === 3) { // Grade 3
        const n1 = num(12, 3);
        const n2 = num(10, 2);
        tempQuestion = `${n1} * ${n2}`;
        tempBreakdown = `Multiply ${n1} by ${n2}. This is the same as adding ${n1} to itself ${n2} times. ${n1} × ${n2} = ${n1 * n2}.`;
      } else if (difficulty === 4) { // Grade 4
        const n1 = num(12, 3);
        const n2 = num(10, 4);
        const product = n1 * n2;
        tempQuestion = `${product} / ${n1}`;
        tempBreakdown = `Divide ${product} by ${n1}. Since ${n1} × ${n2} = ${product}, the answer is ${n2}.`;
      } else if (difficulty === 5) { // Grade 5
        const n1 = num(20, 10);
        const n2 = num(5);
        const n3 = num(50, 10);
        tempQuestion = `${n1} * ${n2} + ${n3}`;
        tempBreakdown = `Using PEMDAS, first multiply ${n1} × ${n2} = ${n1 * n2}. Then add ${n3}: ${n1 * n2} + ${n3} = ${n1 * n2 + n3}.`;
      } else if (difficulty === 6) { // Grade 6: Fractions/Decimals focus
        const d1 = num(10, 1) / 2;
        const d2 = num(10, 1) / 2;
        tempQuestion = `${d1} + ${d2}`;
        tempBreakdown = `Add the decimals: ${d1} + ${d2} = ${d1 + d2}.`;
      } else if (difficulty === 7) { // Grade 7: Basic Algebra
        const x = num(15, 5);
        const a = num(5, 2);
        const b = num(20, 1);
        const c = a * x + b;
        tempQuestion = `Solve for x: ${a}x + ${b} = ${c}`;
        tempAnswer = x;
        tempBreakdown = `Step 1: Subtract ${b} from both sides: ${a}x = ${c - b}. Step 2: Divide by ${a}: x = ${x}.`;
      } else if (difficulty === 8) { // Grade 8: Powers & Roots
        const n = num(15, 4);
        tempQuestion = `sqrt(${n * n}) + 2^3`;
        tempBreakdown = `Step 1: Square root of ${n * n} is ${n}. Step 2: 2 to the power of 3 is 8. Step 3: ${n} + 8 = ${n + 8}.`;
      } else if (difficulty === 9) { // Grade 9: Algebra I (Quadratics/Distributive)
        const x = num(10, 2);
        const a = num(5, 2);
        const b = num(10, 5);
        tempQuestion = `${a}(x + ${b}) where x = ${x}`;
        tempAnswer = a * (x + b);
        tempBreakdown = `Step 1: Replace x with ${x}: ${a}(${x} + ${b}). Step 2: Add inside parenthesis: ${a}(${x + b}). Step 3: Multiply: ${a * (x + b)}.`;
      } else if (difficulty === 10) { // Grade 10: Geometry/Trig (Pythagorean)
        const aVal = 3 * num(3);
        const bVal = 4 * num(3);
        const cVal = Math.sqrt(aVal*aVal + bVal*bVal);
        tempQuestion = `Find c if a=${aVal}, b=${bVal} in a^2+b^2=c^2`;
        tempAnswer = cVal;
        tempBreakdown = `Step 1: Square a and b: ${aVal}^2=${aVal*aVal}, ${bVal}^2=${bVal*bVal}. Step 2: Add them: ${aVal*aVal}+${bVal*bVal}=${aVal*aVal + bVal*bVal}. Step 3: Take square root: ${cVal}.`;
      } else if (difficulty === 11) { // Grade 11: Logarithms/Exponents
        const base = num(5, 2);
        const exp = num(4, 2);
        const val = Math.pow(base, exp);
        tempQuestion = `log(${val}, ${base}) + 2^4`;
        tempAnswer = exp + 16;
        tempBreakdown = `Step 1: log_${base}(${val}) is ${exp} because ${base}^${exp} = ${val}. Step 2: 2^4 is 16. Step 3: ${exp} + 16 = ${exp + 16}.`;
      } else if (difficulty === 12) { // Grade 12: Calculus (Basic Derivative evaluation)
        const xVal = num(5, 2);
        const coeff = num(5, 2);
        tempQuestion = `f(x) = ${coeff}x^2. Find f'(${xVal})`;
        tempAnswer = 2 * coeff * xVal;
        tempBreakdown = `Step 1: Find derivative: f'(x) = 2 * ${coeff} * x = ${2 * coeff}x. Step 2: Plug in x=${xVal}: ${2 * coeff} * ${xVal} = ${2 * coeff * xVal}.`;
      }

      if (tempQuestion && !previousQuestions.includes(tempQuestion)) {
        if (tempAnswer === undefined) {
          tempAnswer = evaluate(tempQuestion);
        }
        
        if (typeof tempAnswer === 'number' && Number.isInteger(tempAnswer)) {
          question = tempQuestion;
          answer = tempAnswer.toString();
          breakdown = tempBreakdown;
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
    breakdown = "Simple arithmetic check.";
  }

  return { question, answer, breakdown };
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
        answer: "8",
        breakdown: "The roots are where y=0. -x^2 + 16 = 0 means x^2 = 16. Roots are x=4 and x=-4. The distance between them is 4 - (-4) = 8."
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
