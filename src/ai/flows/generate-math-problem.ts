'use server';

/**
 * @fileOverview Generates math problems (number or word) using an AI model.
 *
 * - generateMathProblem - A function that generates a math problem.
 * - GenerateMathProblemInput - The input type for the generateMathProblem function.
 * - GenerateMathProblemOutput - The return type for the generateMathProblem function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {evaluate} from 'mathjs';

const GenerateMathProblemInputSchema = z.object({
  problemType: z.enum(['number', 'word']).describe('The type of math problem to generate.'),
  difficulty: z.number().int().min(1).max(10).describe('The difficulty level of the problem (1-10).'),
  previousQuestions: z.array(z.string()).describe('A list of questions that have already been generated in this round.'),
});
export type GenerateMathProblemInput = z.infer<typeof GenerateMathProblemInputSchema>;

const GenerateMathProblemOutputSchema = z.object({
  question: z.string().describe('The math problem question.'),
  answer: z.string().describe('The numerical answer to the question.'),
});
export type GenerateMathProblemOutput = z.infer<typeof GenerateMathProblemOutputSchema>;

export async function generateMathProblem(input: GenerateMathProblemInput): Promise<GenerateMathProblemOutput> {
  return generateMathProblemFlow(input);
}

const calculatorTool = ai.defineTool(
    {
      name: 'calculator',
      description: 'A simple calculator to evaluate mathematical expressions. Use it to get the answer for the problem you generate.',
      inputSchema: z.object({
        expression: z.string().describe('The mathematical expression to evaluate.'),
      }),
      outputSchema: z.string(),
    },
    async (input) => {
      try {
        return evaluate(input.expression).toString();
      } catch (e) {
        return 'Invalid expression';
      }
    }
);


const generateMathProblemPrompt = ai.definePrompt({
  name: 'generateMathProblemPrompt',
  input: {schema: GenerateMathProblemInputSchema},
  output: {schema: GenerateMathProblemOutputSchema},
  tools: [calculatorTool],
  prompt: `You are an AI that generates math problems for a student in 4th or 5th grade.
Generate a {{problemType}} problem with a difficulty of {{difficulty}} out of 10.
The problem must have a single numerical answer.

The difficulty should scale for a 4th or 5th grader as follows:
- 1-3: Basic arithmetic (addition, subtraction, multiplication, simple division).
- 4-6: Multi-step problems, introduction to fractions and decimals.
- 7-8: Advanced fraction and decimal operations.
- 9-10: Complex multi-step word problems involving fractions, decimals, and basic geometry.

Do not repeat any of these previous questions:
{{#if previousQuestions}}
{{#each previousQuestions}}
- {{{this}}}
{{/each}}
{{else}}
(No previous questions)
{{/if}}

Use the calculator tool to find the correct answer for the question you generate.
Return the question and the answer.
`,
});

const generateMathProblemFlow = ai.defineFlow(
  {
    name: 'generateMathProblemFlow',
    inputSchema: GenerateMathProblemInputSchema,
    outputSchema: GenerateMathProblemOutputSchema,
  },
  async (input) => {
    let attempts = 0;
    while (attempts < 3) {
      const {output} = await generateMathProblemPrompt(input);
      if (output) {
        return output;
      }
      attempts++;
    }
    throw new Error('Failed to generate a math problem after 3 attempts.');
  }
);
