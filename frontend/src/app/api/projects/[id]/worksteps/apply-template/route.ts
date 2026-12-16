import { NextRequest, NextResponse } from 'next/server';
import { callGasBackend } from '@/lib/gas-client';
import { getSession } from '@/lib/session';
import type { WorkstepRecord } from '@/types/workstep';

export async function POST(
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
  const body = await req.json();
  const result = await callGasBackend<WorkstepRecord[]>(
    'applyWorkflowTemplate',
    { projectId: id, templateId: body.templateId },
    requestId,
    session.userId
  );
  return NextResponse.json(result, { status: result.success ? 201 : 400 });
}
