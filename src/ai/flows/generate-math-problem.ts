'use server';

/**
 * @fileOverview Generates math problems (word) using an AI model.
 *
 * - generateMathProblem - A function that generates a math problem.
 * - GenerateMathProblemInput - The input type for the generateMathProblem function.
 * - GenerateMathProblemOutput - The return type for the generateMathProblem function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {evaluate} from 'mathjs';

const GenerateMathProblemInputSchema = z.object({
  problemType: z.enum(['word']).describe('The type of math problem to generate.'),
  difficulty: z.number().int().min(0).max(12).describe('The difficulty level of the problem (0-12). 0 is Kindergarten, 1 is 1st Grade, ..., 12 is 12th Grade.'),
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
  prompt: `You are an AI that generates math problems for students.
Generate a word problem with a difficulty level of {{difficulty}} (where 0 is Kindergarten, 1 is 1st Grade, ..., 12 is 12th Grade).

CRITICAL REQUIREMENT FOR HIGH DIFFICULTY (GRADES 9-12):
For difficulty levels 9, 10, 11, and 12, the problem MUST involve advanced high-school level mathematics. 
- DO NOT generate simple arithmetic (addition/multiplication) for these grades.
- Use concepts like: Polynomials, Logarithms, Trigonometry (SOHCAHTOA, Law of Sines/Cosines), Complex Numbers, Limits, Derivatives, or Advanced Statistics/Probability.
- Ensure the problem context is mature and appropriate for a high school student.
- The final answer must still be a single integer or a clean decimal.

The difficulty corresponds to the student's grade level:
- Difficulty 0: Kindergarten (Basic counting, identifying numbers 1-10, simple shapes).
- Difficulty 1 (1st Grade): Basic addition and subtraction within 20.
- Difficulty 2 (2nd Grade): Two-digit addition and subtraction, introduction to multiplication.
- Difficulty 3 (3rd Grade): Multiplication and division facts, simple fractions.
- Difficulty 4 (4th Grade): Multi-digit multiplication, division with remainders, fraction equivalence.
- Difficulty 5 (5th Grade): Operations with fractions and decimals.
- Difficulty 6 (6th Grade): Ratios, percentages, and introduction to integers.
- Difficulty 7 (7th Grade): Proportional relationships, operations with rational numbers, simple linear equations.
- Difficulty 8 (8th Grade): More complex linear equations, functions, Pythagorean theorem.
- Difficulty 9 (9th Grade): Algebra I (Systems of linear equations, quadratic equations).
- Difficulty 10 (10th Grade): Geometry & Algebra II (Polynomials, advanced functions, trigonometry).
- Difficulty 11 (11th Grade): Pre-Calculus (Complex numbers, matrices, logarithms).
- Difficulty 12 (12th Grade): Calculus & Statistics (Limits, basic derivatives/integrals, advanced probability).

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
      if (output && output.answer && output.question) {
        // Additional validation to ensure the answer is purely numeric
        if (/^-?\d+(\.\d+)?$/.test(output.answer.trim())) {
           return output;
        }
      }
      attempts++;
    }
    throw new Error('Failed to generate a valid word problem after 3 attempts.');
  }
);
