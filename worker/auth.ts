import type { Context } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import type { Env } from './env';

const COOKIE_FAMILY = 'qp_family_session';
const COOKIE_ADMIN = 'qp_admin_session';
const SESSION_TTL_SEC = 60 * 60 * 24 * 30; // 30 days

function getSigningSecret(env: Env): string {
  return env.SESSION_SECRET || env.ADMIN_PIN || env.API_KEY || 'quest-points-fallback-dev-secret';
}

export function getAdminPin(env: Env): string {
  return (env.ADMIN_PIN ?? '').trim() || '1234';
}

export function getFamilyPin(env: Env): string {
  return (env.FAMILY_PIN ?? '').trim();
}

export function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const bufA = enc.encode(a);
  const bufB = enc.encode(b);
  const maxLen = Math.max(bufA.length, bufB.length);
  let diff = bufA.length ^ bufB.length;
  for (let i = 0; i < maxLen; i++) {
    diff |= (bufA[i] ?? 0) ^ (bufB[i] ?? 0);
  }
  return diff === 0;
}

async function hmacSign(secret: string, payload: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

async function createToken(secret: string, role: 'family' | 'admin'): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SEC;
  const payload = `${role}.${exp}`;
  const sig = await hmacSign(secret, payload);
  return `${payload}.${sig}`;
}

async function verifyToken(secret: string, token: string | undefined, expectedRole: 'family' | 'admin'): Promise<boolean> {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [role, expStr, sig] = parts;
  if (role !== expectedRole) return false;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const expectedSig = await hmacSign(secret, `${role}.${expStr}`);
  return timingSafeEqual(sig, expectedSig);
}

export async function issueSessionCookie(c: Context<{ Bindings: Env }>, role: 'family' | 'admin'): Promise<void> {
  const token = await createToken(getSigningSecret(c.env), role);
  const isHttps = new URL(c.req.url).protocol === 'https:';
  setCookie(c, role === 'admin' ? COOKIE_ADMIN : COOKIE_FAMILY, token, {
    httpOnly: true,
    sameSite: 'Lax',
    secure: isHttps,
    path: '/',
    maxAge: SESSION_TTL_SEC,
  });
}

export function clearSessionCookies(c: Context<{ Bindings: Env }>, role?: 'family' | 'admin'): void {
  if (!role || role === 'admin') {
    deleteCookie(c, COOKIE_ADMIN, { path: '/' });
  }
  if (!role || role === 'family') {
    deleteCookie(c, COOKIE_FAMILY, { path: '/' });
  }
}

export async function isAdminAuthenticated(c: Context<{ Bindings: Env }>): Promise<boolean> {
  const token = getCookie(c, COOKIE_ADMIN);
  return verifyToken(getSigningSecret(c.env), token, 'admin');
}

export async function isFamilyAuthenticated(c: Context<{ Bindings: Env }>): Promise<boolean> {
  const familyPin = getFamilyPin(c.env);
  if (!familyPin) return true;
  if (await isAdminAuthenticated(c)) return true;
  const token = getCookie(c, COOKIE_FAMILY);
  return verifyToken(getSigningSecret(c.env), token, 'family');
}

export function isApiKeyAuthorized(c: Context<{ Bindings: Env }>, bodyApiKey?: string): boolean {
  const expected = (c.env.API_KEY ?? '').trim();
  if (!expected) return true; // 未設定時のみローカル開発向けに許容

  const headerKey = c.req.header('X-API-Key') || c.req.header('x-api-key');
  const authHeader = c.req.header('Authorization');
  const bearerKey = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const queryKey = c.req.query('apiKey') || c.req.query('key') || '';
  const provided = (headerKey || bearerKey || queryKey || bodyApiKey || '').trim();

  if (!provided) return false;
  return timingSafeEqual(provided, expected);
}
