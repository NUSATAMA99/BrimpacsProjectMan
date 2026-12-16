import { NextRequest, NextResponse } from 'next/server';
import { callGasBackend } from '@/lib/gas-client';
import { setSessionCookie } from '@/lib/session';
import { verifyOtpSchema } from '@/lib/validations/auth';
import type { UserRecord } from '@/types/user';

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

  const parsed = verifyOtpSchema.safeParse(json);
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

  const result = await callGasBackend<UserRecord>('verifyOtp', parsed.data, requestId);
  if (!result.success) {
    const status =
      result.errorCode === 'UNAUTHORIZED'
        ? 401
        : result.errorCode === 'FORBIDDEN'
          ? 403
          : 502;
    return NextResponse.json(result, { status });
  }

  const cookieOk = await setSessionCookie({
    userId: result.data.USER_ID,
    email: result.data.EMAIL,
    fullName: result.data.FULL_NAME,
    roleKey: result.data.ROLE_KEY,
  });

  if (!cookieOk) {
    return NextResponse.json(
      {
        success: false,
        data: null,
        message: 'Server session secret is not configured',
        errorCode: 'INTERNAL_ERROR',
        requestId,
      },
      { status: 500 }
    );
  }

  return NextResponse.json(result, { status: 200 });
}
