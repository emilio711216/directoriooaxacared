'use server';

/**
 * @fileOverview This file implements the smart search suggestions flow.
 *
 * It provides intelligent suggestions as the user types based on trending searches,
 * category keywords, and business names.
 *
 * @file SmartSearchSuggestions - An async function that returns search suggestions.
 * @file SmartSearchSuggestionsInput - The input type for SmartSearchSuggestions.
 * @file SmartSearchSuggestionsOutput - The output type for SmartSearchSuggestions.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartSearchSuggestionsInputSchema = z.object({
  query: z
    .string()
    .describe(
      'The user input query string for which to provide search suggestions.'
    ),
});
export type SmartSearchSuggestionsInput = z.infer<
  typeof SmartSearchSuggestionsInputSchema
>;

const SmartSearchSuggestionsOutputSchema = z.object({
  suggestions: z
    .array(z.string())
    .describe(
      'An array of search suggestions based on the user input query string.'
    ),
});
export type SmartSearchSuggestionsOutput = z.infer<
  typeof SmartSearchSuggestionsOutputSchema
>;

export async function smartSearchSuggestions(
  input: SmartSearchSuggestionsInput
): Promise<SmartSearchSuggestionsOutput> {
  return smartSearchSuggestionsFlow(input);
}

const smartSearchSuggestionsPrompt = ai.definePrompt({
  name: 'smartSearchSuggestionsPrompt',
  input: {schema: SmartSearchSuggestionsInputSchema},
  output: {schema: SmartSearchSuggestionsOutputSchema},
  prompt: `You are an AI assistant designed to provide search suggestions for a directory of Oaxacan businesses.

  Based on the user's input query, provide a list of relevant search suggestions.
  These suggestions should be based on trending searches, category keywords, and business names within the directory.
  The suggestions should be diverse and aim to help the user quickly find what they are looking for.

  User Query: {{{query}}}

  Suggestions:`,
});

const smartSearchSuggestionsFlow = ai.defineFlow(
  {
    name: 'smartSearchSuggestionsFlow',
    inputSchema: SmartSearchSuggestionsInputSchema,
    outputSchema: SmartSearchSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await smartSearchSuggestionsPrompt(input);
    return output!;
  }
);
