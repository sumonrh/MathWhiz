'use server';

import { generateMathProblem, type GenerateMathProblemInput } from '@/ai/flows/generate-math-problem';
import { generateMathProblemSet, type GenerateMathProblemSetInput } from '@/ai/flows/generate-math-problem-set';


export async function generateMathProblemAction(input: GenerateMathProblemInput) {
  try {
    const result = await generateMathProblem(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error in generateMathProblemAction:', error);
    return { success: false, error: 'Failed to generate problem.' };
  }
}

export async function generateMathProblemSetAction(input: GenerateMathProblemSetInput) {
    try {
      const result = await generateMathProblemSet(input);
      return { success: true, data: result };
    } catch (error) {
      console.error('Error in generateMathProblemSetAction:', error);
      return { success: false, error: 'Failed to generate problem set.' };
    }
}
