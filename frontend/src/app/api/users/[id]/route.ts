import { NextRequest, NextResponse } from 'next/server';
import { callGasBackend } from '@/lib/gas-client';
import { getSession } from '@/lib/session';
import { updateUserSchema } from '@/lib/validations/user';
import type { UserRecord } from '@/types/user';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const requestId = crypto.randomUUID();
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { success: false, data: null, message: 'Authentication required', errorCode: 'UNAUTHORIZED', requestId },
      { status: 401 }
    );
  }
  if (session.roleKey !== 'SUPER_ADMIN' && session.roleKey !== 'ADMIN') {
    return NextResponse.json(
      { success: false, data: null, message: 'Forbidden', errorCode: 'FORBIDDEN', requestId },
      { status: 403 }
    );
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, data: null, message: 'Invalid JSON request body', errorCode: 'VALIDATION_ERROR', requestId },
      { status: 400 }
    );
  }

  const parsed = updateUserSchema.safeParse(json);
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

  const result = await callGasBackend<UserRecord>(
    'updateUser',
    { userId: id, ...parsed.data },
    requestId,
    session.userId
  );

  const status = result.success
    ? 200
    : result.errorCode === 'FORBIDDEN'
      ? 403
      : result.errorCode === 'NOT_FOUND'
        ? 404
        : result.errorCode === 'CONFLICT'
          ? 409
          : 502;
  return NextResponse.json(result, { status });
}
