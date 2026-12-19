import { describe, expect, it } from 'vitest';
import { timingSafeEqual } from '../worker/auth';
import app, { parseShortcutPayload, sanitizeAvatar } from '../worker/index';
import type { Env } from '../worker/env';

const dummyEnv: Env = {
  DB: {} as D1Database,
  API_KEY: 'super-secret-nfc-key',
  ADMIN_PIN: '4321',
  FAMILY_PIN: '7777',
  SESSION_SECRET: 'unit-test-hmac-secret',
  APP_TITLE: 'QUEST POINTS',
};

describe('iPhone Shortcuts payload parser', () => {
  it('parses standard JSON payload', () => {
    const out = parseShortcutPayload(
      JSON.stringify({ nfcId: 'nfc-taro-001', tagName: 'たろう', points: 3, note: '宿題' }),
      'application/json',
    );
    expect(out).toEqual({ nfcId: 'nfc-taro-001', tagName: 'たろう', points: 3, note: '宿題' });
  });

  it('parses legacy double-JSON payload from old iOS Shortcuts', () => {
    const wrapped: Record<string, string> = {};
    wrapped[JSON.stringify({ nfcId: 'nfc-yuna-001', tagName: 'ゆな', points: 5 })] = '';
    const out = parseShortcutPayload(JSON.stringify(wrapped), 'application/json');
    expect(out).toEqual({ nfcId: 'nfc-yuna-001', tagName: 'ゆな', points: 5 });
  });

  it('does not mis-parse numeric top-level JSON keys as double JSON', () => {
    const out = parseShortcutPayload(JSON.stringify({ '1': 'value', tagName: 'そうた', points: 2 }), 'application/json');
    expect(out.tagName).toBe('そうた');
    expect(out.points).toBe(2);
  });

  it('parses application/x-www-form-urlencoded payload', () => {
    const out = parseShortcutPayload(
      'nfcId=nfc-001&tagName=%E3%81%AF%E3%82%8B%E3%81%A8&points=4&note=%E3%81%8A%E6%89%8B%E4%BC%9D%E3%81%84',
      'application/x-www-form-urlencoded',
    );
    expect(out).toEqual({ nfcId: 'nfc-001', tagName: 'はると', points: '4', note: 'お手伝い' });
  });
});

describe('Auth & security guards', () => {
  it('performs constant-time comparison accurately', () => {
    expect(timingSafeEqual('abc123', 'abc123')).toBe(true);
    expect(timingSafeEqual('abc123', 'abc124')).toBe(false);
    expect(timingSafeEqual('abc', 'abcd')).toBe(false);
  });

  it('returns health check without authentication', async () => {
    const res = await app.request('/api/health', {}, dummyEnv);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.status).toBe('ok');
  });

  it('enforces FAMILY_PIN lock on dashboard and issues HttpOnly cookie on login', async () => {
    const locked = await app.request('/api/dashboard', {}, dummyEnv);
    expect(locked.status).toBe(401);

    const badPin = await app.request(
      '/api/auth/family',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: '0000' }),
      },
      dummyEnv,
    );
    expect(badPin.status).toBe(401);

    const goodPin = await app.request(
      '/api/auth/family',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: '7777' }),
      },
      dummyEnv,
    );
    expect(goodPin.status).toBe(200);
    expect(goodPin.headers.get('set-cookie')).toContain('qp_family_session=');
    expect(goodPin.headers.get('set-cookie')).toContain('HttpOnly');
  });

  it('rejects POST /api/points without API_KEY or admin session', async () => {
    const res = await app.request(
      '/api/points',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tagName: 'たろう', points: 1 }),
      },
      dummyEnv,
    );
    expect(res.status).toBe(401);
  });

  it('validates points range even when API_KEY is valid', async () => {
    const res = await app.request(
      '/api/points',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': 'super-secret-nfc-key',
        },
        body: JSON.stringify({ tagName: 'たろう', points: 0 }),
      },
      dummyEnv,
    );
    expect(res.status).toBe(400);
  });

  it('protects PATCH /api/kids/:id/appearance when FAMILY_PIN is enabled', async () => {
    const res = await app.request(
      '/api/kids/kid-1/appearance',
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatar: 'art:ice', color: 'cyan' }),
      },
      dummyEnv,
    );
    expect(res.status).toBe(401);
  });

  it('returns readiness check on per-member GET /api/points/:tag', async () => {
    const res = await app.request('/api/points/tag001?apiKey=super-secret-nfc-key', {}, dummyEnv);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.authorized).toBe(true);
    expect(json.tag).toBe('tag001');
  });

  it('validates preset avatars and base64 image data URLs safely', () => {
    expect(sanitizeAvatar('art:dino', '⭐')).toBe('art:dino');
    expect(sanitizeAvatar('data:image/webp;base64,UklGRh4AAABXRUJQ', '⭐')).toBe(
      'data:image/webp;base64,UklGRh4AAABXRUJQ',
    );
    expect(() => sanitizeAvatar('data:image/svg+xml;base64,PHN2Zz4=', '⭐')).toThrow();
  });
});
