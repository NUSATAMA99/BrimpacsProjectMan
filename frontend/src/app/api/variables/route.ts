import { NextRequest, NextResponse } from 'next/server';
import { callGasBackend } from '@/lib/gas-client';
import { getSession } from '@/lib/session';
import type { VariableRecord } from '@/types/user';

export async function GET(req: NextRequest) {
  const requestId = crypto.randomUUID();
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { success: false, data: null, message: 'Authentication required', errorCode: 'UNAUTHORIZED', requestId },
      { status: 401 }
    );
  }

  const category = req.nextUrl.searchParams.get('category') || undefined;
  const result = await callGasBackend<VariableRecord[]>(
    'getVariables',
    { category },
    requestId,
    session.userId
  );
  return NextResponse.json(result, { status: result.success ? 200 : 502 });
}
