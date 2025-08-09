// This file is machine-generated - edit at your own risk.

'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating personalized math tips based on student performance.
 *
 * It includes:
 * - `generatePersonalizedTips`: An async function to generate personalized tips.
 * - `PersonalizedTipsInput`: The input type for the `generatePersonalizedTips` function.
 * - `PersonalizedTipsOutput`: The output type for the `generatePersonalizedTips` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define the input schema
const PersonalizedTipsInputSchema = z.object({
  studentName: z.string().describe('The name of the student.'),
  gradeLevel: z.number().describe('The grade level of the student (e.g., 3, 4, or 5).'),
  operationType: z.string().describe('The math operation type (e.g., addition, subtraction, multiplication, division).'),
  correctAttempts: z.number().describe('The number of correct attempts for the given operation.'),
  incorrectAttempts: z.number().describe('The number of incorrect attempts for the given operation.'),
});

export type PersonalizedTipsInput = z.infer<typeof PersonalizedTipsInputSchema>;

// Define the output schema
const PersonalizedTipsOutputSchema = z.object({
  tips: z.array(z.string()).describe('An array of personalized tips for the student to improve their math skills.'),
});

export type PersonalizedTipsOutput = z.infer<typeof PersonalizedTipsOutputSchema>;

// Define the prompt
const personalizedTipsPrompt = ai.definePrompt({
  name: 'personalizedTipsPrompt',
  input: {schema: PersonalizedTipsInputSchema},
  output: {schema: PersonalizedTipsOutputSchema},
  prompt: `You are an AI math tutor that provides personalized tips to students based on their performance in different math operations.

  Student Name: {{studentName}}
  Grade Level: {{gradeLevel}}
  Operation Type: {{operationType}}
  Correct Attempts: {{correctAttempts}}
  Incorrect Attempts: {{incorrectAttempts}}

  Based on the student's performance, provide 3 personalized tips to help them improve their skills in the specified operation. The tips should be concise and actionable.

  Tips:`, // Make sure the prompt ends with "Tips:" so that the LLM continues from there
});

// Define the flow
const personalizedTipsFlow = ai.defineFlow(
  {
    name: 'personalizedTipsFlow',
    inputSchema: PersonalizedTipsInputSchema,
    outputSchema: PersonalizedTipsOutputSchema,
  },
  async input => {
    const {output} = await personalizedTipsPrompt(input);
    return output!;
  }
);

/**
 * Generates personalized math tips for a student based on their performance.
 * @param input - The input containing student information and performance data.
 * @returns A promise that resolves to an object containing an array of personalized tips.
 */
export async function generatePersonalizedTips(input: PersonalizedTipsInput): Promise<PersonalizedTipsOutput> {
  return personalizedTipsFlow(input);
}
