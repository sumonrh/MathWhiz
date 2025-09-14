'use server';

import { generateMathProblem, type GenerateMathProblemInput } from '@/ai/flows/generate-math-problem';


export async function generateMathProblemAction(input: GenerateMathProblemInput) {
  try {
    const result = await generateMathProblem(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in generateMathProblemAction:', error);
    return { success: false, error: 'Failed to generate problem.' };
  }
}
