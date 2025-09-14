'use server';

import { generateMathProblem, type GenerateMathProblemInput } from '@/ai/flows/generate-math-problem';


export async function generateMathProblemAction(input: GenerateMathProblemInput) {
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
