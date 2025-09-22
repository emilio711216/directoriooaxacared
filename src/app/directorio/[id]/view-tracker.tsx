
'use client';

import { useEffect } from 'react';
import { incrementBusinessViewCount } from '@/ai/flows/increment-view-count';

interface ViewTrackerProps {
  businessId: string;
}

export default function ViewTracker({ businessId }: ViewTrackerProps) {
  useEffect(() => {
    // We only want to run this once on the client side when the component mounts.
    // The empty dependency array ensures this.
    // We'll also check if we're in production to avoid incrementing during development.
    if (process.env.NODE_ENV === 'production' && businessId) {
        // We don't need to await this or handle errors.
        // It's a "fire-and-forget" operation.
        incrementBusinessViewCount({ businessId });
    }
  }, [businessId]);

  // This component doesn't render anything to the UI
  return null;
}
