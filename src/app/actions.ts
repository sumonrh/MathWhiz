// Offline-capable actions for Android / static export
// No 'use server' — this file runs client-side in Capacitor WebView.
// AI word problems are replaced with templated offline word problems so the app works without a server.
import { evaluate } from 'mathjs';
import hangmanData from '@/lib/hangman-data.json';

export interface GenerateMathProblemOutput {
  question: string;
  answer: string;
  breakdown: string;
}

export interface GenerateHangmanWordOutput {
  word: string;
  hint: string;
}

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

function generateOfflineWordProblem(difficulty: number, previousQuestions: string[]): GenerateMathProblemOutput {
  const num = (max: number, min = 1) => Math.floor(Math.random() * (max - min + 1)) + min;

  for (let i = 0; i < 50; i++) {
    let tempQuestion = '';
    let tempAnswer: any;
    let tempBreakdown = '';
    let expression = '';

    try {
      if (difficulty === 0) {
        const n1 = num(5);
        const n2 = num(5);
        tempQuestion = `Lily has ${n1} candies. Her brother gives her ${n2} more candies. How many candies does Lily have now?`;
        expression = `${n1} + ${n2}`;
        tempAnswer = n1 + n2;
        tempBreakdown = `Start with ${n1} candies and count forward ${n2} more. ${n1} + ${n2} = ${tempAnswer}.`;
      } else if (difficulty === 1) {
        const n1 = num(10, 5);
        const n2 = num(10, 1);
        tempQuestion = `Tom has ${n1} marbles and finds ${n2} more marbles at the park. How many marbles does Tom have altogether?`;
        expression = `${n1} + ${n2}`;
        tempAnswer = n1 + n2;
        tempBreakdown = `Add ${n1} and ${n2}. ${n1} + ${n2} = ${tempAnswer}.`;
      } else if (difficulty === 2) {
        const n1 = num(50, 20);
        const n2 = num(19, 5);
        tempQuestion = `There are ${n1} students in the school. ${n2} students go home early. How many students are still at school?`;
        expression = `${n1} - ${n2}`;
        tempAnswer = n1 - n2;
        tempBreakdown = `Subtract ${n2} from ${n1}. ${n1} - ${n2} = ${tempAnswer}.`;
      } else if (difficulty === 3) {
        const n1 = num(12, 3);
        const n2 = num(10, 2);
        tempQuestion = `A box has ${n1} rows with ${n2} chocolates in each row. How many chocolates are there in total?`;
        expression = `${n1} * ${n2}`;
        tempAnswer = n1 * n2;
        tempBreakdown = `Multiply rows by chocolates per row. ${n1} × ${n2} = ${tempAnswer}.`;
      } else if (difficulty === 4) {
        const n1 = num(12, 3);
        const n2 = num(10, 4);
        const product = n1 * n2;
        tempQuestion = `A farmer packs ${product} apples equally into boxes of ${n1} apples each. How many boxes does he need?`;
        expression = `${product} / ${n1}`;
        tempAnswer = n2;
        tempBreakdown = `Divide total apples by apples per box. ${product} ÷ ${n1} = ${tempAnswer} because ${n1} × ${tempAnswer} = ${product}.`;
      } else if (difficulty === 5) {
        const n1 = num(20, 10);
        const n2 = num(5);
        const n3 = num(50, 10);
        tempQuestion = `Maya buys ${n1} packs of stickers with ${n2} stickers in each pack, then gets ${n3} extra stickers. How many stickers does she have in total?`;
        expression = `${n1} * ${n2} + ${n3}`;
        tempAnswer = n1 * n2 + n3;
        tempBreakdown = `First multiply ${n1} × ${n2} = ${n1 * n2}, then add ${n3}: ${n1 * n2} + ${n3} = ${tempAnswer}.`;
      } else if (difficulty === 6) {
        const d1 = num(10, 1) / 2;
        const d2 = num(10, 1) / 2;
        tempQuestion = `A recipe needs ${d1} cups of sugar and ${d2} cups of flour mixed together. How many cups in total?`;
        expression = `${d1} + ${d2}`;
        tempAnswer = d1 + d2;
        tempBreakdown = `Add the decimals: ${d1} + ${d2} = ${tempAnswer}.`;
      } else if (difficulty === 7) {
        const x = num(15, 5);
        const a = num(5, 2);
        const b = num(20, 1);
        const c = a * x + b;
        tempQuestion = `A number multiplied by ${a} plus ${b} equals ${c}. What is the number? (Solve ${a}x + ${b} = ${c})`;
        tempAnswer = x;
        tempBreakdown = `Subtract ${b} from both sides: ${a}x = ${c - b}. Divide by ${a}: x = ${x}.`;
      } else if (difficulty === 8) {
        const n = num(15, 4);
        tempQuestion = `A puzzle asks: What is the square root of ${n * n} plus 2 to the power of 3?`;
        expression = `sqrt(${n * n}) + 2^3`;
        tempAnswer = n + 8;
        tempBreakdown = `Square root of ${n * n} is ${n}. 2^3 is 8. Then ${n} + 8 = ${tempAnswer}.`;
      } else if (difficulty === 9) {
        const x = num(10, 2);
        const a = num(5, 2);
        const b = num(10, 5);
        tempQuestion = `If x = ${x}, what is ${a}(x + ${b})?`;
        tempAnswer = a * (x + b);
        tempBreakdown = `Replace x with ${x}: ${a}(${x} + ${b}) = ${a}(${x + b}) = ${tempAnswer}.`;
      } else if (difficulty === 10) {
        const aVal = 3 * num(3);
        const bVal = 4 * num(3);
        const cVal = Math.sqrt(aVal * aVal + bVal * bVal);
        tempQuestion = `A right triangle has legs a=${aVal} and b=${bVal}. Using a² + b² = c², what is the hypotenuse c?`;
        tempAnswer = cVal;
        tempBreakdown = `Square the legs: ${aVal}²=${aVal * aVal}, ${bVal}²=${bVal * bVal}. Sum = ${aVal * aVal + bVal * bVal}. Square root = ${cVal}.`;
      } else if (difficulty === 11) {
        const base = num(5, 2);
        const exp = num(4, 2);
        const val = Math.pow(base, exp);
        tempQuestion = `A science problem: log base ${base} of ${val} plus 2 to the power of 4. What is the result?`;
        tempAnswer = exp + 16;
        tempBreakdown = `log_${base}(${val}) = ${exp} because ${base}^${exp} = ${val}. 2^4 = 16. So ${exp} + 16 = ${exp + 16}.`;
      } else if (difficulty === 12) {
        const xVal = num(5, 2);
        const coeff = num(5, 2);
        tempQuestion = `If f(x) = ${coeff}x², what is the derivative f'(${xVal})?`;
        tempAnswer = 2 * coeff * xVal;
        tempBreakdown = `Derivative f'(x) = 2×${coeff}×x = ${2 * coeff}x. Plug x=${xVal}: ${2 * coeff} × ${xVal} = ${tempAnswer}.`;
      }

      if (tempQuestion && !previousQuestions.includes(tempQuestion)) {
        if (tempAnswer === undefined && expression) {
          try { tempAnswer = evaluate(expression); } catch {}
        }
        if (typeof tempAnswer === 'number' && Number.isFinite(tempAnswer)) {
          // Keep integer answers for most difficulties to avoid floating errors
          const answerStr = Number.isInteger(tempAnswer) ? tempAnswer.toString() : tempAnswer.toString();
          return { question: tempQuestion, answer: answerStr, breakdown: tempBreakdown };
        }
      }
    } catch {
      continue;
    }
  }

  // Fallback if no unique question found
  return {
    question: "If a parabolic arch follows y = -x^2 + 16, what is the distance between its roots?",
    answer: "8",
    breakdown: "Roots at y=0: -x^2+16=0 => x^2=16 => x=4 and x=-4. Distance = 4 - (-4) = 8."
  };
}

export async function generateMathProblemAction(input: GenerateMathProblemActionInput): Promise<{ success: boolean; data: GenerateMathProblemOutput }> {
  if (input.problemType === 'number') {
    const data = generateNumberProblem(input.difficulty, input.previousQuestions);
    return { success: true, data };
  }

  // Word problems: offline templated generation (works without AI/server)
  // Try to keep it synchronous but wrap in promise for compatibility
  try {
    const data = generateOfflineWordProblem(input.difficulty, input.previousQuestions);
    return { success: true, data };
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
    const previousWords = input.previousWords || [];
    const availableFromDb = hangmanData.filter(item => 
      item.difficulty === input.difficulty && !previousWords.includes(item.word.toLowerCase())
    );

    if (availableFromDb.length > 0) {
      const randomItem = availableFromDb[Math.floor(Math.random() * availableFromDb.length)];
      return { success: true, data: { word: randomItem.word, hint: randomItem.hint } };
    }

    // Fallback: try any difficulty if specific level exhausted (offline)
    const fallbackPool = hangmanData.filter(item => !previousWords.includes(item.word.toLowerCase()));
    if (fallbackPool.length > 0) {
      const randomItem = fallbackPool[Math.floor(Math.random() * fallbackPool.length)];
      return { success: true, data: { word: randomItem.word, hint: randomItem.hint } };
    }

    return {
        success: true,
        data: {
            word: 'banana',
            hint: 'A yellow fruit',
        }
    };
}
