
import { config } from 'dotenv';
config();

// Import flows for Genkit dev server
import './flows/summarize-business-reviews.ts';
import './flows/smart-search-suggestions.ts';
import './flows/manage-review-tags.ts';
import './flows/increment-view-count.ts';


// Export flows for Next.js app
export { smartSearchSuggestions } from './flows/smart-search-suggestions';
export { summarizeBusinessReviews } from './flows/summarize-business-reviews';
export { getReviewTagCounts, addReviewTag } from './flows/manage-review-tags';
export { incrementBusinessViewCount } from './flows/increment-view-count';
