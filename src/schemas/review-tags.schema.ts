import { z } from 'zod';

// Schemas for getReviewTagCounts
export const ReviewTagCountInputSchema = z.object({
  businessId: z.string(),
});
export type ReviewTagCountInput = z.infer<typeof ReviewTagCountInputSchema>;

export const ReviewTagCountOutputSchema = z.record(z.number());
export type ReviewTagCountOutput = z.infer<typeof ReviewTagCountOutputSchema>;

// Schemas for addReviewTag
export const AddReviewTagInputSchema = z.object({
  businessId: z.string(),
  tagId: z.string(),
  userId: z.string(),
});
export type AddReviewTagInput = z.infer<typeof AddReviewTagInputSchema>;

export const AddReviewTagOutputSchema = z.object({
  success: z.boolean(),
  action: z.enum(['added', 'removed']),
});
export type AddReviewTagOutput = z.infer<typeof AddReviewTagOutputSchema>;

// Type definition for a single review tag object, used in UI
export type ReviewTag = {
  id: string;
  label: string;
  icon: string; // Emoji
  category: 'general' | 'quality' | 'service' | 'ambiance' | 'price';
  sentiment: 'positive' | 'neutral' | 'negative';
};
