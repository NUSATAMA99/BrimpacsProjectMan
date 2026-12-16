import { NextResponse } from 'next/server';
import type { ApiSuccessResponse } from '@/types/api';

export async function GET() {
  const requestId = crypto.randomUUID();
  const body: ApiSuccessResponse<{ service: string; phase: string; timestamp: string }> = {
    success: true,
    data: {
      service: 'brimpacs-nextjs-bff',
      phase: 'phase-1-foundation',
      timestamp: new Date().toISOString(),
    },
    message: 'Next.js BFF is healthy',
    requestId,
  };

  return NextResponse.json(body, { status: 200 });
}
