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

function generateNumberProblem(difficulty: number, previousQuestions: string[]): GenerateMathProblemOutput {
    let question = '';
    let answer: number | string;

    // This function will try to generate a unique problem that hasn't been seen before.
    // It will try up to 10 times to avoid an infinite loop in case of unlikely repetition.
    for (let i = 0; i < 10; i++) {
        const operators = ['+', '-', '*', '/'];
        
        const num1 = Math.floor(Math.random() * (difficulty * 5)) + 1;
        const num2 = Math.floor(Math.random() * (difficulty * 5)) + 1;
        
        let tempQuestion = '';
        let tempAnswer;

        if (difficulty <= 3) { // Simple one-operator problems
            const operator = operators[Math.floor(Math.random() * 2)]; // +, -
            if (operator === '-' && num1 < num2) {
                tempQuestion = `${num2} - ${num1}`;
            } else {
                tempQuestion = `${num1} ${operator} ${num2}`;
            }
        } else if (difficulty <= 6) { // Add * and simple /
            const operator = operators[Math.floor(Math.random() * 4)];
            if (operator === '/') {
                // Ensure division results in a whole number
                tempQuestion = `${num1 * num2} / ${num1}`;
            } else if (operator === '-') {
                 tempQuestion = `${num1 + num2} - ${num1}`;
            }
            else {
                tempQuestion = `${num1} ${operator} ${num2}`;
            }
        } else { // More complex problems with parentheses
             const num3 = Math.floor(Math.random() * (difficulty * 2)) + 1;
             const op1 = operators[Math.floor(Math.random() * 4)];
             const op2 = operators[Math.floor(Math.random() * 4)];

             if (op1 === '/') {
                 tempQuestion = `(${num2} * ${num3}) / ${num2} ${op2} ${num1}`;
             } else if (op2 === '/') {
                 tempQuestion = `${num1} ${op1} (${num2} * ${num3}) / ${num3}`;
             }
             else {
                 tempQuestion = `(${num1} ${op1} ${num2}) ${op2} ${num3}`;
             }
        }

        // Ensure we don't repeat a question
        if (!previousQuestions.includes(tempQuestion)) {
            try {
                tempAnswer = evaluate(tempQuestion);
                // Ensure the answer is a simple integer and not negative
                if (Number.isInteger(tempAnswer) && tempAnswer >= 0) {
                    question = tempQuestion;
                    answer = tempAnswer.toString();
                    break;
                }
            } catch (e) {
                // Ignore invalid expressions and try again
            }
        }
    }

    // Fallback in case a unique, valid problem isn't generated in 10 tries
    if (!question) {
        question = '2 + 2';
        answer = '4';
    }

    return { question, answer: answer.toString() };
}


export async function generateMathProblem(input: GenerateMathProblemInput): Promise<GenerateMathProblemOutput> {
  if (input.problemType === 'number') {
    return generateNumberProblem(input.difficulty, input.previousQuestions);
  }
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
  prompt: `You are an AI that generates math problems for students from 4th to 9th grade.
Generate a word problem with a difficulty of {{difficulty}} out of 10.
The problem must have a single numerical answer.

The difficulty should scale for a student as follows:
- 1-3 (4th-5th Grade): Basic arithmetic (addition, subtraction, multiplication, simple division).
- 4-6 (6th-7th Grade): Multi-step problems, introduction to fractions, decimals, and percentages.
- 7-8 (8th Grade): Advanced fraction and decimal operations, ratios, and basic geometry (area, perimeter).
- 9-10 (9th Grade): Complex multi-step word problems involving fractions, decimals, geometry, or introduction to algebra (e.g., '2x + 5 = 15').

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
