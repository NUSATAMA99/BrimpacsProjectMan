import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { getServerEnv } from '@/lib/env';

const COOKIE_NAME = 'brimpacs_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

export interface SessionPayload {
  userId: string;
  email: string;
  fullName: string;
  roleKey: string;
  exp: number;
}

function sign(encoded: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(encoded).digest('base64url');
}

export function createSignedSessionToken(
  user: Omit<SessionPayload, 'exp'>
): string | null {
  const { SESSION_SECRET } = getServerEnv();
  if (!SESSION_SECRET) return null;

  const payload: SessionPayload = {
    ...user,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = sign(encoded, SESSION_SECRET);
  return `${encoded}.${signature}`;
}

export function verifySignedSessionToken(token: string): SessionPayload | null {
  const { SESSION_SECRET } = getServerEnv();
  if (!SESSION_SECRET || !token.includes('.')) return null;

  const [encoded, providedSig] = token.split('.');
  if (!encoded || !providedSig) return null;

  const expectedSig = sign(encoded, SESSION_SECRET);
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.userId || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(COOKIE_NAME)?.value;
  if (!raw) return null;
  return verifySignedSessionToken(raw);
}

export async function setSessionCookie(user: Omit<SessionPayload, 'exp'>): Promise<boolean> {
  const token = createSignedSessionToken(user);
  if (!token) return false;

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_MS / 1000,
  });
  return true;
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
