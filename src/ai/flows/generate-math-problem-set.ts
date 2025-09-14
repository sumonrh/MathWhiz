'use server';

/**
 * @fileOverview Generates a set of math problems using an AI model.
 *
 * - generateMathProblemSet - A function that generates a set of math problems.
 * - GenerateMathProblemSetInput - The input type for the generateMathProblemSet function.
 * - GenerateMathProblemSetOutput - The return type for the generateMathProblemSet function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {evaluate} from 'mathjs';

const GenerateMathProblemSetInputSchema = z.object({
  problemType: z.enum(['number', 'word']).describe('The type of math problem to generate.'),
  difficulty: z.number().int().min(1).max(10).describe('The difficulty level of the problem (1-10).'),
});
export type GenerateMathProblemSetInput = z.infer<typeof GenerateMathProblemSetInputSchema>;


const ProblemSchema = z.object({
    question: z.string().describe('The math problem question.'),
    answer: z.string().describe('The numerical answer to the question.'),
});

const GenerateMathProblemSetOutputSchema = z.object({
    problems: z.array(ProblemSchema).length(10).describe('An array of 10 unique math problems.'),
});
export type GenerateMathProblemSetOutput = z.infer<typeof GenerateMathProblemSetOutputSchema>;


export async function generateMathProblemSet(input: GenerateMathProblemSetInput): Promise<GenerateMathProblemSetOutput> {
  return generateMathProblemSetFlow(input);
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


const generateMathProblemSetPrompt = ai.definePrompt({
  name: 'generateMathProblemSetPrompt',
  input: {schema: GenerateMathProblemSetInputSchema},
  output: {schema: GenerateMathProblemSetOutputSchema},
  tools: [calculatorTool],
  prompt: `You are an AI that generates a set of 10 unique math problems for a student in 4th or 5th grade.
Generate a set of 10 {{problemType}} problems with a difficulty of {{difficulty}} out of 10.
Each problem should be solvable with a single numerical answer appropriate for this grade level.

The difficulty should scale as follows for a 4th or 5th grader:
- 1-2: Basic arithmetic (two-digit addition/subtraction, single-digit multiplication).
- 3-4: Multi-digit multiplication (2-digit by 2-digit), basic division with remainders, and introduction to simple fractions.
- 5-6: Multi-step problems using all four operations (PEMDAS), comparing fractions, and basic decimal operations (addition/subtraction).
- 7-8: Advanced fraction operations (addition/subtraction with unlike denominators, multiplication of fractions), and decimal multiplication/division.
- 9-10: Complex, multi-step word problems that combine fractions, decimals, and order of operations. May include simple geometry concepts like area and perimeter of rectangles.

All 10 problems you generate must be unique.

Use the calculator tool to determine the correct answer for each question you generate.
Return a list of 10 problems, each with a question and an answer.
`,
});

const generateMathProblemSetFlow = ai.defineFlow(
  {
    name: 'generateMathProblemSetFlow',
    inputSchema: GenerateMathProblemSetInputSchema,
    outputSchema: GenerateMathProblemSetOutputSchema,
  },
  async input => {
    const {output} = await generateMathProblemSetPrompt(input);
    return output!;
  }
);
