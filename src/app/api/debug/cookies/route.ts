
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const sessionCookie = req.cookies.get('__session')?.value;
  return NextResponse.json({
    sessionCookie: sessionCookie ? 'present' : 'absent',
  });
}
