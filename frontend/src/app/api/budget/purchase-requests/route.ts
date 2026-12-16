import { NextRequest, NextResponse } from 'next/server';
import { callGasBackend } from '@/lib/gas-client';
import { getSession } from '@/lib/session';
import type { PurchaseRequestRecord } from '@/types/budget';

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
  const result = await callGasBackend<PurchaseRequestRecord>(
    'createPurchaseRequest',
    body,
    requestId,
    session.userId
  );
  return NextResponse.json(result, { status: result.success ? 201 : 400 });
}

export async function PATCH(req: NextRequest) {
  const requestId = crypto.randomUUID();
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { success: false, data: null, message: 'Authentication required', errorCode: 'UNAUTHORIZED', requestId },
      { status: 401 }
    );
  }
  const body = await req.json();
  const result = await callGasBackend<PurchaseRequestRecord>(
    'approvePurchaseRequest',
    body,
    requestId,
    session.userId
  );
  const status = result.success ? 200 : result.errorCode === 'FORBIDDEN' ? 403 : 400;
  return NextResponse.json(result, { status });
}
