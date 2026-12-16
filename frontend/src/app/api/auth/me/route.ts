import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';

export async function GET() {
  const requestId = crypto.randomUUID();
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      {
        success: false,
        data: null,
        message: 'Not authenticated',
        errorCode: 'UNAUTHORIZED',
        requestId,
      },
      { status: 401 }
    );
  }

  return NextResponse.json(
    {
      success: true,
      data: session,
      message: 'Authenticated session',
      requestId,
    },
    { status: 200 }
  );
}
