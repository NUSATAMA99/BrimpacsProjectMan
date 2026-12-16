import { NextRequest, NextResponse } from 'next/server';
import { callGasBackend } from '@/lib/gas-client';
import { getSession } from '@/lib/session';
import { createProjectSchema } from '@/lib/validations/project';
import type { ProjectRecord } from '@/types/project';

export async function GET() {
  const requestId = crypto.randomUUID();
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { success: false, data: null, message: 'Authentication required', errorCode: 'UNAUTHORIZED', requestId },
      { status: 401 }
    );
  }
  const result = await callGasBackend<ProjectRecord[]>('getProjects', {}, requestId, session.userId);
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

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, data: null, message: 'Invalid JSON body', errorCode: 'VALIDATION_ERROR', requestId },
      { status: 400 }
    );
  }

  const parsed = createProjectSchema.safeParse(json);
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

  const result = await callGasBackend<ProjectRecord>(
    'createProject',
    {
      ...parsed.data,
      projectValue: Number(parsed.data.projectValue || 0),
      estimatedCost: Number(parsed.data.estimatedCost || 0),
    },
    requestId,
    session.userId
  );
  return NextResponse.json(result, { status: result.success ? 201 : 400 });
}
