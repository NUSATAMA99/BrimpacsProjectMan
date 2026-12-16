import { NextRequest, NextResponse } from 'next/server';
import { callGasBackend } from '@/lib/gas-client';
import { getSession } from '@/lib/session';
import type { FieldActivityRecord } from '@/types/fieldsnap';

export async function GET(req: NextRequest) {
  const requestId = crypto.randomUUID();
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { success: false, data: null, message: 'Authentication required', errorCode: 'UNAUTHORIZED', requestId },
      { status: 401 }
    );
  }
  const projectId = req.nextUrl.searchParams.get('projectId') || undefined;
  const result = await callGasBackend<FieldActivityRecord[]>(
    'getFieldActivities',
    { projectId },
    requestId,
    session.userId
  );
  return NextResponse.json(result, { status: result.success ? 200 : 502 });
}

export async function POST(req: NextRequest) {
  const requestId = crypto.randomUUID();
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { success: false, data: null, message: 'Authentication required', errorCode: 'UNAUTHORIZED', requestId },
      { status: 401 }
    );
  }
  const body = await req.json();
  const result = await callGasBackend<FieldActivityRecord>(
    'createFieldTask',
    body,
    requestId,
    session.userId
  );
  return NextResponse.json(result, { status: result.success ? 201 : 400 });
}
