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
The problem should be solvable with a single numerical answer appropriate for this grade level.

The difficulty should scale as follows for a 4th or 5th grader:
- 1-2: Basic arithmetic (two-digit addition/subtraction, single-digit multiplication).
- 3-4: Multi-digit multiplication (2-digit by 2-digit), basic division with remainders, and introduction to simple fractions.
- 5-6: Multi-step problems using all four operations (PEMDAS), comparing fractions, and basic decimal operations (addition/subtraction).
- 7-8: Advanced fraction operations (addition/subtraction with unlike denominators, multiplication of fractions), and decimal multiplication/division.
- 9-10: Complex, multi-step word problems that combine fractions, decimals, and order of operations. May include simple geometry concepts like area and perimeter of rectangles.

Do not generate a problem that is the same as any of the following:
{{#if previousQuestions}}
{{#each previousQuestions}}
- {{{this}}}
{{/each}}
{{/if}}

Use the calculator tool to determine the correct answer for the question you generate.
Return the question and the answer.
`,
});

const generateMathProblemFlow = ai.defineFlow(
  {
    name: 'generateMathProblemFlow',
    inputSchema: GenerateMathProblemInputSchema,
    outputSchema: GenerateMathProblemOutputSchema,
  },
  async input => {
    const {output} = await generateMathProblemPrompt(input);
    return output!;
  }
);
