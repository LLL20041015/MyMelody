import { cookies } from 'next/headers';
import { createHmac, timingSafeEqual } from 'node:crypto';

// Two-tier auth for 书寓 (/archive/ideas), server-side only (relies on
// `node:crypto` + `process.env`, neither bundlable into the client):
//   - access password  -> read-only tier  (view notes)
//   - edit password     -> edit tier        (create / edit / archive)
// Each tier has its own httpOnly cookie holding a fixed HMAC token, never a
// password. The edit tier implies access.

export type Tier = 'none' | 'read' | 'edit';

const READ_COOKIE = 'ideas_auth';
const EDIT_COOKIE = 'ideas_edit';
const READ_MESSAGE = 'ideas-read-v1';
const EDIT_MESSAGE = 'ideas-edit-v1';
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days, in seconds

function sessionSecret(): string | null {
  return process.env.IDEAS_SESSION_SECRET || process.env.IDEAS_PASSWORD || null;
}

export function isAccessConfigured(): boolean {
  return Boolean(process.env.IDEAS_PASSWORD);
}

// A cookie stores this fixed HMAC token, never the password itself.
function token(message: string): string | null {
  const secret = sessionSecret();
  if (!secret) return null;
  return createHmac('sha256', secret).update(message).digest('hex');
}

// Length-guarded constant-time compare (timingSafeEqual throws on mismatch).
function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

export function verifyAccessPassword(input: string): boolean {
  const password = process.env.IDEAS_PASSWORD;
  return Boolean(password && input && safeEqual(input, password));
}

export function verifyEditPassword(input: string): boolean {
  const password = process.env.IDEAS_EDIT_PASSWORD;
  return Boolean(password && input && safeEqual(input, password));
}

async function cookieMatches(name: string, message: string): Promise<boolean> {
  const expected = token(message);
  if (!expected) return false;
  const value = (await cookies()).get(name)?.value;
  return Boolean(value && safeEqual(value, expected));
}

export async function getTier(): Promise<Tier> {
  if (await cookieMatches(EDIT_COOKIE, EDIT_MESSAGE)) return 'edit';
  if (await cookieMatches(READ_COOKIE, READ_MESSAGE)) return 'read';
  return 'none';
}

export async function hasAccess(): Promise<boolean> {
  return (await getTier()) !== 'none';
}

export async function isEditor(): Promise<boolean> {
  return (await getTier()) === 'edit';
}

const cookieOptions = () =>
  ({
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/archive/ideas',
  });

export async function grantAccess(): Promise<void> {
  const value = token(READ_MESSAGE);
  if (!value) return;
  (await cookies()).set(READ_COOKIE, value, { ...cookieOptions(), maxAge: MAX_AGE });
}

export async function grantEdit(): Promise<void> {
  const value = token(EDIT_MESSAGE);
  if (!value) return;
  (await cookies()).set(EDIT_COOKIE, value, { ...cookieOptions(), maxAge: MAX_AGE });
}

export async function revokeEdit(): Promise<void> {
  (await cookies()).set(EDIT_COOKIE, '', { ...cookieOptions(), maxAge: 0 });
}

export async function revokeAll(): Promise<void> {
  const store = await cookies();
  store.set(READ_COOKIE, '', { ...cookieOptions(), maxAge: 0 });
  store.set(EDIT_COOKIE, '', { ...cookieOptions(), maxAge: 0 });
}
