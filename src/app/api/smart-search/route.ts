
import { smartSearchSuggestions } from '@/ai/flows/smart-search-suggestions';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { query } = await request.json();

    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    const result = await smartSearchSuggestions({ query });
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in smart-search API route:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
