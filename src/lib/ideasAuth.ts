import { cookies, headers } from 'next/headers';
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

// Mark the cookie Secure only on a genuine HTTPS request. `next start` runs
// with NODE_ENV='production' even on http://localhost, and browsers (Safari in
// particular) silently drop a Secure cookie set over http — which would make a
// correct password never "stick". Keying off the forwarded protocol keeps the
// cookie working locally over http while still being Secure behind an HTTPS
// proxy in production.
async function cookieOptions() {
  const proto = (await headers()).get('x-forwarded-proto');
  const isHttps = proto ? proto.split(',')[0].trim() === 'https' : false;
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: isHttps,
    path: '/archive/ideas',
  };
}

export async function grantAccess(): Promise<void> {
  const value = token(READ_MESSAGE);
  if (!value) return;
  (await cookies()).set(READ_COOKIE, value, { ...(await cookieOptions()), maxAge: MAX_AGE });
}

export async function grantEdit(): Promise<void> {
  const value = token(EDIT_MESSAGE);
  if (!value) return;
  (await cookies()).set(EDIT_COOKIE, value, { ...(await cookieOptions()), maxAge: MAX_AGE });
}

export async function revokeEdit(): Promise<void> {
  (await cookies()).set(EDIT_COOKIE, '', { ...(await cookieOptions()), maxAge: 0 });
}

export async function revokeAll(): Promise<void> {
  const store = await cookies();
  const opts = await cookieOptions();
  store.set(READ_COOKIE, '', { ...opts, maxAge: 0 });
  store.set(EDIT_COOKIE, '', { ...opts, maxAge: 0 });
}
