
'use server';

/**
 * @fileOverview Generates a secret word and a hint for a Hangman game.
 *
 * - generateHangmanWord - A function that generates a word and hint.
 * - GenerateHangmanWordInput - The input type for the function.
 * - GenerateHangmanWordOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateHangmanWordInputSchema = z.object({
  difficulty: z.number().int().min(1).max(10).describe('The difficulty level of the word (1-10).'),
  previousWords: z.array(z.string()).optional().describe('A list of words that have already been used.'),
});
export type GenerateHangmanWordInput = z.infer<typeof GenerateHangmanWordInputSchema>;

const GenerateHangmanWordOutputSchema = z.object({
  word: z.string().describe('A single, lowercase word suitable for a hangman game. It should not contain spaces or special characters.'),
  hint: z.string().describe('A short, helpful hint for the secret word.'),
});
export type GenerateHangmanWordOutput = z.infer<typeof GenerateHangmanWordOutputSchema>;

export async function generateHangmanWord(input: GenerateHangmanWordInput): Promise<GenerateHangmanWordOutput> {
  return generateHangmanWordFlow(input);
}

const generateHangmanWordPrompt = ai.definePrompt({
  name: 'generateHangmanWordPrompt',
  input: {schema: GenerateHangmanWordInputSchema},
  output: {schema: GenerateHangmanWordOutputSchema},
  prompt: `You are an AI that generates words for a hangman game.
Generate a single, lowercase word and a corresponding hint based on the difficulty level provided.
The word should not contain any spaces, hyphens, or special characters.

Difficulty is rated from 1 to 10, where 1 is very easy (e.g., 'cat', 'sun') and 10 is very difficult (e.g., 'juxtaposition', 'phlegmatic').
The difficulty for the word should be around {{difficulty}}.

{{#if previousWords}}
Do not repeat any of these words:
{{#each previousWords}}
- {{{this}}}
{{/each}}
{{/if}}

Return the word and a short, clever hint for it.
`,
});

const generateHangmanWordFlow = ai.defineFlow(
  {
    name: 'generateHangmanWordFlow',
    inputSchema: GenerateHangmanWordInputSchema,
    outputSchema: GenerateHangmanWordOutputSchema,
  },
  async (input) => {
    let attempts = 0;
    while (attempts < 3) {
      const {output} = await generateHangmanWordPrompt(input);
      if (output && output.word && output.hint && /^[a-z]+$/.test(output.word)) {
        if (!input.previousWords?.includes(output.word.toLowerCase())) {
          return output;
        }
      }
      attempts++;
    }
    // Fallback in case of failure
    return { word: 'developer', hint: 'Someone who writes code' };
  }
);
