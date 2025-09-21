'use server';

/**
 * @fileOverview Summarizes business reviews to provide a concise overview of pros and cons.
 *
 * - summarizeBusinessReviews - A function that takes in business reviews and returns a summary.
 * - SummarizeBusinessReviewsInput - The input type for the summarizeBusinessReviews function.
 * - SummarizeBusinessReviewsOutput - The return type for the summarizeBusinessReviews function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeBusinessReviewsInputSchema = z.object({
  reviews: z.string().describe('The reviews of the business.'),
});
export type SummarizeBusinessReviewsInput = z.infer<typeof SummarizeBusinessReviewsInputSchema>;

const SummarizeBusinessReviewsOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the business reviews, highlighting the main pros and cons.'),
});
export type SummarizeBusinessReviewsOutput = z.infer<typeof SummarizeBusinessReviewsOutputSchema>;

export async function summarizeBusinessReviews(input: SummarizeBusinessReviewsInput): Promise<SummarizeBusinessReviewsOutput> {
  return summarizeBusinessReviewsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeBusinessReviewsPrompt',
  input: {schema: SummarizeBusinessReviewsInputSchema},
  output: {schema: SummarizeBusinessReviewsOutputSchema},
  prompt: `You are an AI expert in summarizing business reviews.

  Given the following reviews, provide a concise summary highlighting the main pros and cons.

  Reviews: {{{reviews}}}
  `,
});

const summarizeBusinessReviewsFlow = ai.defineFlow(
  {
    name: 'summarizeBusinessReviewsFlow',
    inputSchema: SummarizeBusinessReviewsInputSchema,
    outputSchema: SummarizeBusinessReviewsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
