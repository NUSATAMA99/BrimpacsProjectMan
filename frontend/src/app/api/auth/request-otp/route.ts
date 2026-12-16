import { NextRequest, NextResponse } from 'next/server';
import { callGasBackend } from '@/lib/gas-client';
import { requestOtpSchema } from '@/lib/validations/auth';

export async function POST(req: NextRequest) {
  const requestId = crypto.randomUUID();
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json(
      {
        success: false,
        data: null,
        message: 'Invalid JSON request body',
        errorCode: 'VALIDATION_ERROR',
        requestId,
      },
      { status: 400 }
    );
  }

  const parsed = requestOtpSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        data: null,
        message: parsed.error.issues[0]?.message || 'Validation failed',
        errorCode: 'VALIDATION_ERROR',
        requestId,
      },
      { status: 400 }
    );
  }

  const result = await callGasBackend<{ email: string; expiresInMinutes: number }>(
    'requestOtp',
    parsed.data,
    requestId
  );

  const status = result.success
    ? 200
    : result.errorCode === 'NOT_FOUND'
      ? 404
      : result.errorCode === 'FORBIDDEN'
        ? 403
        : result.errorCode === 'CONFLICT'
          ? 429
          : 502;
  return NextResponse.json(result, { status });
}
