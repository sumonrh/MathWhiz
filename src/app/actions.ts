'use server';

import { generateMathProblem, type GenerateMathProblemInput, type GenerateMathProblemOutput } from '@/ai/flows/generate-math-problem';
import { evaluate } from 'mathjs';


function generateNumberProblem(difficulty: number, previousQuestions: string[]): GenerateMathProblemOutput {
  let question = '';
  let answer: number | string;

  // This function will try to generate a unique problem that hasn't been seen before.
  // It will try up to 10 times to avoid an infinite loop in case of unlikely repetition.
  for (let i = 0; i < 10; i++) {
      const operators = ['+', '-', '*', '/'];
      
      const num1 = Math.floor(Math.random() * (difficulty * 5)) + 1;
      const num2 = Math.floor(Math.random() * (difficulty * 5)) + 1;
      
      let tempQuestion = '';
      let tempAnswer;

      if (difficulty <= 3) { // Simple one-operator problems
          const operator = operators[Math.floor(Math.random() * 2)]; // +, -
          if (operator === '-' && num1 < num2) {
              tempQuestion = `${num2} - ${num1}`;
          } else {
              tempQuestion = `${num1} ${operator} ${num2}`;
          }
      } else if (difficulty <= 6) { // Add * and simple /
          const operator = operators[Math.floor(Math.random() * 4)];
          if (operator === '/') {
              // Ensure division results in a whole number
              tempQuestion = `${num1 * num2} / ${num1}`;
          } else if (operator === '-') {
               tempQuestion = `${num1 + num2} - ${num1}`;
          }
          else {
              tempQuestion = `${num1} ${operator} ${num2}`;
          }
      } else { // More complex problems with parentheses
           const num3 = Math.floor(Math.random() * (difficulty * 2)) + 1;
           const op1 = operators[Math.floor(Math.random() * 4)];
           const op2 = operators[Math.floor(Math.random() * 4)];

           if (op1 === '/') {
               tempQuestion = `(${num2} * ${num3}) / ${num2} ${op2} ${num1}`;
           } else if (op2 === '/') {
               tempQuestion = `${num1} ${op1} (${num2} * ${num3}) / ${num3}`;
           }
           else {
               tempQuestion = `(${num1} ${op1} ${num2}) ${op2} ${num3}`;
           }
      }

      // Ensure we don't repeat a question
      if (!previousQuestions.includes(tempQuestion)) {
          try {
              tempAnswer = evaluate(tempQuestion);
              // Ensure the answer is a simple integer and not negative
              if (Number.isInteger(tempAnswer) && tempAnswer >= 0) {
                  question = tempQuestion;
                  answer = tempAnswer.toString();
                  break;
              }
          } catch (e) {
              // Ignore invalid expressions and try again
          }
      }
  }

  // Fallback in case a unique, valid problem isn't generated in 10 tries
  if (!question) {
      question = '2 + 2';
      answer = '4';
  }

  return { question, answer: answer.toString() };
}

export async function generateMathProblemAction(input: GenerateMathProblemInput) {
  if (input.problemType === 'number') {
    const data = generateNumberProblem(input.difficulty, input.previousQuestions);
    return { success: true, data };
  }

  try {
    const result = await generateMathProblem(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in generateMathProblemAction, returning fallback:', error);
    // Return a default problem as a fallback to prevent the app from breaking.
    return { 
      success: true, 
      data: {
        question: "If a box has 5 rows of 6 apples, how many apples are in the box?",
        answer: "30"
      } 
    };
  }
}
