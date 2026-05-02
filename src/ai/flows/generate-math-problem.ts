'use server';

/**
 * @fileOverview Generates math problems (word) using an AI model with verified calculations and step-by-step breakdowns.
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
  breakdown: z.string().describe('A step-by-step explanation of how to solve the problem, written for a student at the specified grade level.'),
});
export type GenerateMathProblemOutput = z.infer<typeof GenerateMathProblemOutputSchema>;

/**
 * A tool that the AI can use to perform exact calculations.
 */
const calculatorTool = ai.defineTool(
  {
    name: 'calculator',
    description: 'A simple calculator to evaluate mathematical expressions. Use it to get the absolute correct answer for the problem you generate.',
    inputSchema: z.object({
      expression: z.string().describe('The mathematical expression to evaluate (e.g., "sqrt(144) + 5").'),
    }),
    outputSchema: z.string(),
  },
  async (input) => {
    try {
      // Use mathjs to evaluate the expression
      const result = evaluate(input.expression);
      return result.toString();
    } catch (e) {
      return 'Invalid expression';
    }
  }
);

export async function generateMathProblem(input: GenerateMathProblemInput): Promise<GenerateMathProblemOutput> {
  return generateMathProblemFlow(input);
}

const generateMathProblemPrompt = ai.definePrompt({
  name: 'generateMathProblemPrompt',
  input: {schema: GenerateMathProblemInputSchema},
  output: {schema: GenerateMathProblemOutputSchema},
  tools: [calculatorTool],
  prompt: `You are an expert AI Math Educator. Your task is to generate one unique math word problem for a student at Grade Level {{difficulty}}.

STRICT DIFFICULTY PROTOCOL:
GRADES 9-12 (ADVANCED):
- MUST involve advanced high-school math (Algebra II, Trig, Pre-Calc, Calculus).
- ABSOLUTELY NO simple arithmetic.
- Grade 12: Limits, derivatives, or complex probability.

GRADES 1-8:
- Age-appropriate operations (fractions, ratios, basic algebra).

VERIFICATION REQUIREMENT:
- You MUST use the 'calculator' tool to solve the problem you create.
- Do NOT rely on your own mental math. 
- Ensure the answer you return matches the output from the 'calculator' tool perfectly.
- The answer must be a single number (integer or clean decimal).

EXPLANATION REQUIREMENT:
- Provide a clear, step-by-step "breakdown" of how to solve the problem.
- Use language and concepts appropriate for Grade Level {{difficulty}}.

Do not repeat any of these previous questions:
{{#if previousQuestions}}
{{#each previousQuestions}}
- {{{this}}}
{{/each}}
{{else}}
(No previous questions)
{{/if}}

Return the question, the tool-verified numerical answer, and the step-by-step breakdown.`,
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
      if (output && output.answer && output.question && output.breakdown) {
        // Clean the answer to ensure it's a number
        const cleanAnswer = output.answer.trim().replace(/,/g, '');
        if (/^-?\d+(\.\d+)?$/.test(cleanAnswer)) {
           return {
             question: output.question,
             answer: cleanAnswer,
             breakdown: output.breakdown
           };
        }
      }
      attempts++;
    }
    throw new Error('Failed to generate a valid verified problem after 3 attempts.');
  }
);
