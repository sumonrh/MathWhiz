'use server';

/**
 * @fileOverview Dynamically adjusts the difficulty of math problems based on student performance.
 *
 * - adjustDifficulty - A function that adjusts the difficulty level.
 * - AdjustDifficultyInput - The input type for the adjustDifficulty function.
 * - AdjustDifficultyOutput - The return type for the adjustDifficulty function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdjustDifficultyInputSchema = z.object({
  userId: z.string().describe('The ID of the student.'),
  operation: z.enum(['addition', 'subtraction', 'multiplication', 'division']).describe('The math operation.'),
  correctAttempts: z.number().int().min(0).describe('The number of correctly answered attempts for the given operation.'),
  incorrectAttempts: z.number().int().min(0).describe('The number of incorrectly answered attempts for the given operation.'),
  currentDifficultyLevel: z.number().int().min(1).max(5).describe('The current difficulty level of the problems being presented to the student.'),
});
export type AdjustDifficultyInput = z.infer<typeof AdjustDifficultyInputSchema>;

const AdjustDifficultyOutputSchema = z.object({
  newDifficultyLevel: z.number().int().min(1).max(5).describe('The new difficulty level for the student.'),
  reason: z.string().describe('The reason for the difficulty level adjustment.'),
});
export type AdjustDifficultyOutput = z.infer<typeof AdjustDifficultyOutputSchema>;

export async function adjustDifficulty(input: AdjustDifficultyInput): Promise<AdjustDifficultyOutput> {
  return adjustDifficultyFlow(input);
}

const adjustDifficultyPrompt = ai.definePrompt({
  name: 'adjustDifficultyPrompt',
  input: {schema: AdjustDifficultyInputSchema},
  output: {schema: AdjustDifficultyOutputSchema},
  prompt: `You are an AI assistant that helps to dynamically adjust math problem difficulty for students. Based on their performance in a specific math operation, you should decide whether to increase, decrease, or maintain the current difficulty level. The difficulty level ranges from 1 (easiest) to 5 (hardest).

Here is the student's performance data:
- User ID: {{{userId}}}
- Operation: {{{operation}}}
- Correct Attempts: {{{correctAttempts}}}
- Incorrect Attempts: {{{incorrectAttempts}}}
- Current Difficulty Level: {{{currentDifficultyLevel}}}

Consider the following factors when determining the new difficulty level:
- If the student has a high percentage of correct attempts (e.g., above 80%), increase the difficulty level.
- If the student has a low percentage of correct attempts (e.g., below 50%), decrease the difficulty level.
- If the student's performance is in the average range (e.g., 50% to 80% correct), maintain the current difficulty level.

Output the new difficulty level and the reason for the adjustment. Ensure the difficulty level remains within the valid range (1-5).

Based on this, what should the new difficulty level be? Give the result in JSON format.
`,
});

const adjustDifficultyFlow = ai.defineFlow(
  {
    name: 'adjustDifficultyFlow',
    inputSchema: AdjustDifficultyInputSchema,
    outputSchema: AdjustDifficultyOutputSchema,
  },
  async input => {
    const {output} = await adjustDifficultyPrompt(input);
    return output!;
  }
);
