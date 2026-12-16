import { getServerEnv } from '@/lib/env';
import type { ApiResponse } from '@/types/api';

/**
 * Server-to-server BFF client for communicating with Google Apps Script Web App.
 */
export async function callGasBackend<T>(
  action: string,
  payload: Record<string, unknown> = {},
  requestId = crypto.randomUUID(),
  actorUserId?: string
): Promise<ApiResponse<T>> {
  const { GAS_WEBAPP_URL, GAS_API_SECRET } = getServerEnv();

  if (!GAS_WEBAPP_URL || !GAS_API_SECRET) {
    return {
      success: false,
      data: null,
      message: 'Backend integration is not configured yet',
      errorCode: 'INTERNAL_ERROR',
      requestId,
    };
  }

  try {
    const response = await fetch(GAS_WEBAPP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action,
        secret: GAS_API_SECRET,
        requestId,
        actorUserId: actorUserId || '',
        payload,
      }),
      cache: 'no-store',
    });

    if (!response.ok) {
      return {
        success: false,
        data: null,
        message: `Backend HTTP ${response.status}`,
        errorCode: 'INTERNAL_ERROR',
        requestId,
      };
    }

    return (await response.json()) as ApiResponse<T>;
  } catch {
    return {
      success: false,
      data: null,
      message: 'Failed to reach Google Apps Script backend',
      errorCode: 'INTERNAL_ERROR',
      requestId,
    };
  }
}
