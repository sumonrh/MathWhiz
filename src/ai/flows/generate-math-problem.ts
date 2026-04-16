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
  difficulty: z.number().int().min(0).max(12).describe('The difficulty level of the problem (0-12). 0 is Kindergarten, 12 is 12th Grade.'),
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
  prompt: `You are an expert AI Math Educator. Your task is to generate one unique math word problem for a student at Grade Level {{difficulty}}.

STRICT DIFFICULTY PROTOCOL (DO NOT DEVIATE):

GRADES 9-12 (ZERO TOLERANCE FOR ARITHMETIC):
- For difficulty 9, 10, 11, and 12, the problem MUST involve advanced high-school math.
- ABSOLUTELY NO simple addition, subtraction, multiplication, or division problems (e.g., "If Joe has 5 apples...").
- Grade 9 (Algebra I): Systems of equations, factoring quadratics, slope-intercept word problems.
- Grade 10 (Geometry/Algebra II): Volume/Surface area of complex shapes, properties of circles, or exponential growth/decay.
- Grade 11 (Pre-Calculus): Trigonometric functions (sine/cosine waves), logarithms, or sequences and series.
- Grade 12 (Calculus/Stats): Limits, derivatives of polynomials, or conditional probability (Bayes' Theorem).

GRADES 6-8 (MIDDLE SCHOOL):
- Ratios, proportions, percentages, and multi-step algebraic expressions.
- Grade 8 MUST include Pythagorean theorem or basic linear functions.

GRADES 1-5 (ELEMENTARY):
- Age-appropriate operations (addition, subtraction, multiplication, division, fractions, decimals).

GRADE 0 (KINDERGARTEN):
- Simple counting, comparing sizes, or basic identifying of numbers under 20.

Answer Requirement:
- The final answer must be a single number (integer or clean decimal).
- Use the 'calculator' tool to verify your math before returning the output.

Do not repeat any of these previous questions:
{{#if previousQuestions}}
{{#each previousQuestions}}
- {{{this}}}
{{/each}}
{{else}}
(No previous questions)
{{/if}}

Return the question and the verified numerical answer.`,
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
        if (/^-?\d+(\.\d+)?$/.test(output.answer.trim())) {
           return output;
        }
      }
      attempts++;
    }
    throw new Error('Failed to generate a valid high-level problem after 3 attempts.');
  }
);