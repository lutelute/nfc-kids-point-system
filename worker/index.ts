import { Hono, type Context } from 'hono';
import { cors } from 'hono/cors';
import { parseLegacySheetsCsv } from '../shared/csv';
import type { AuthStatusResponse, CsvImportRow, KidColor } from '../shared/types';
import {
  clearSessionCookies,
  getAdminPin,
  getFamilyPin,
  isAdminAuthenticated,
  isApiKeyAuthorized,
  isFamilyAuthenticated,
  issueSessionCookie,
  timingSafeEqual,
} from './auth';
import {
  ensureSchema,
  exportEventsAsCsv,
  getDashboardData,
  getKidDetailData,
  getLiveSyncData,
  importCsvRows,
  normalizeColor,
  recordPointEvent,
  redeemReward,
  undoPointEvent,
} from './db';
import type { Env } from './env';

const app = new Hono<{ Bindings: Env }>();

app.use('/api/*', cors());

const ALLOWED_DATA_IMAGE_RE = /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/;
const MAX_AVATAR_DATA_URL_LEN = 65_000;

export function sanitizeAvatar(raw: string | undefined, fallback: string): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('data:image/')) {
    if (trimmed.length <= MAX_AVATAR_DATA_URL_LEN && ALLOWED_DATA_IMAGE_RE.test(trimmed)) {
      return trimmed;
    }
    throw new Error('画像サイズが大きすぎます（別の画像をお試しください）');
  }
  return trimmed.slice(0, 24);
}

/**
 * 旧iPhoneショートカットの二重JSON形式・通常JSON・フォーム送信をすべて安全にパースする
 */
export function parseShortcutPayload(rawText: string, contentType = ''): Record<string, unknown> {
  const trimmed = rawText.trim();
  if (!trimmed) return {};

  if (contentType.includes('application/x-www-form-urlencoded') && !trimmed.startsWith('{')) {
    const params = new URLSearchParams(trimmed);
    const out: Record<string, unknown> = {};
    for (const [k, v] of params.entries()) {
      out[k] = v;
    }
    return out;
  }

  const parsed: unknown = JSON.parse(trimmed);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {};
  }
  const obj = parsed as Record<string, unknown>;
  const keys = Object.keys(obj);
  if (keys.length === 1 && keys[0].trim().startsWith('{')) {
    try {
      const inner: unknown = JSON.parse(keys[0]);
      if (inner && typeof inner === 'object' && !Array.isArray(inner)) {
        return inner as Record<string, unknown>;
      }
    } catch {
      // 通常JSONとして続行
    }
  }
  return obj;
}

app.get('/api/health', (c) => {
  return c.json({
    status: 'ok',
    service: 'QUEST POINTS API',
    version: '4.0.0',
    timestamp: new Date().toISOString(),
  });
});

// ========================
// Auth Routes
// ========================
app.get('/api/auth/status', async (c) => {
  const familyLocked = getFamilyPin(c.env).length > 0;
  const familyAuthenticated = await isFamilyAuthenticated(c);
  const adminAuthenticated = await isAdminAuthenticated(c);
  const payload: AuthStatusResponse = {
    familyLocked,
    familyAuthenticated,
    adminAuthenticated,
    apiKeyConfigured: Boolean((c.env.API_KEY ?? '').trim()),
  };
  return c.json(payload);
});

app.post('/api/auth/family', async (c) => {
  const expected = getFamilyPin(c.env);
  if (!expected) {
    return c.json({ status: 'ok', authenticated: true });
  }
  const body = await c.req.json<{ pin?: string }>().catch(() => ({ pin: '' }));
  const pin = String(body.pin ?? '').trim();
  if (!timingSafeEqual(pin, expected)) {
    return c.json({ status: 'error', message: '家族パスコードが正しくありません' }, 401);
  }
  await issueSessionCookie(c, 'family');
  return c.json({ status: 'ok', authenticated: true });
});

app.post('/api/auth/admin', async (c) => {
  const expected = getAdminPin(c.env);
  const body = await c.req.json<{ pin?: string }>().catch(() => ({ pin: '' }));
  const pin = String(body.pin ?? '').trim();
  if (!timingSafeEqual(pin, expected)) {
    return c.json({ status: 'error', message: '親パスコードが正しくありません' }, 401);
  }
  await issueSessionCookie(c, 'admin');
  await issueSessionCookie(c, 'family');
  return c.json({ status: 'ok', adminAuthenticated: true });
});

app.post('/api/auth/logout', (c) => {
  const role = c.req.query('role') as 'admin' | 'family' | undefined;
  clearSessionCookies(c, role);
  return c.json({ status: 'ok' });
});

// ========================
// Read Routes (Family-protected if FAMILY_PIN is set)
// ========================
app.get('/api/dashboard', async (c) => {
  if (!(await isFamilyAuthenticated(c))) {
    return c.json({ status: 'error', message: '家族パスコードを入力してください' }, 401);
  }
  const data = await getDashboardData(c.env.DB, c.env.APP_TITLE || 'QUEST POINTS');
  return c.json(data);
});

app.get('/api/live', async (c) => {
  if (!(await isFamilyAuthenticated(c))) {
    return c.json({ status: 'error', message: 'Unauthorized' }, 401);
  }
  const live = await getLiveSyncData(c.env.DB);
  return c.json(live);
});

app.get('/api/kids/:id', async (c) => {
  if (!(await isFamilyAuthenticated(c))) {
    return c.json({ status: 'error', message: 'Unauthorized' }, 401);
  }
  const detail = await getKidDetailData(c.env.DB, c.req.param('id'));
  if (!detail) {
    return c.json({ status: 'error', message: 'メンバーが見つかりません' }, 404);
  }
  return c.json(detail);
});

// 子供自身がキャラクター・カラー・写真アイコンを自由に変更できる安全なエンドポイント
app.patch('/api/kids/:id/appearance', async (c) => {
  if (!(await isFamilyAuthenticated(c))) {
    return c.json({ status: 'error', message: 'Unauthorized' }, 401);
  }
  await ensureSchema(c.env.DB);
  const id = c.req.param('id');
  const existing = await c.env.DB.prepare('SELECT id, avatar, color FROM kids WHERE id = ?').bind(id).first<{
    id: string;
    avatar: string;
    color: string;
  }>();
  if (!existing) {
    return c.json({ status: 'error', message: 'メンバーが見つかりません' }, 404);
  }
  try {
    const body = await c.req.json<{ avatar?: string; color?: KidColor }>().catch(() => ({} as { avatar?: string; color?: KidColor }));
    const avatar = sanitizeAvatar(body.avatar, existing.avatar);
    const color = body.color ? normalizeColor(body.color) : normalizeColor(existing.color);

    await c.env.DB
      .prepare('UPDATE kids SET avatar = ?, color = ? WHERE id = ?')
      .bind(avatar, color, id)
      .run();

    return c.json({ status: 'success', id, avatar, color });
  } catch (err) {
    return c.json({ status: 'error', message: err instanceof Error ? err.message : '更新に失敗しました' }, 400);
  }
});

// ========================
// Point Recording Endpoint (Shared + Per-Member /api/points/:tag)
// ========================
async function handlePointsGet(c: Context<{ Bindings: Env }>, pathTag?: string) {
  const authorized = (await isAdminAuthenticated(c)) || isApiKeyAuthorized(c);
  return c.json({
    status: 'ready',
    authorized,
    tag: pathTag ?? null,
    message: authorized
      ? `接続OK！${pathTag ? `(${pathTag} 専用) ` : ''}iPhone ショートカットから「方法: POST」で送信してください。`
      : 'エンドポイントは稼働中です（正しい apiKey または X-API-Key を付けて POST で送信してください）。',
  });
}

async function handlePointsPost(c: Context<{ Bindings: Env }>, pathTag?: string) {
  try {
    const rawText = await c.req.text();
    const payload = parseShortcutPayload(rawText, c.req.header('content-type') || '');

    const bodyApiKey = typeof payload.apiKey === 'string' ? payload.apiKey : undefined;
    const isAdmin = await isAdminAuthenticated(c);
    const hasApiKey = isApiKeyAuthorized(c, bodyApiKey);

    if (!isAdmin && !hasApiKey) {
      return c.json(
        { status: 'error', message: 'Unauthorized: X-API-Key ヘッダまたは管理ロック解除が必要です' },
        401,
      );
    }

    const decodedPathTag = pathTag ? decodeURIComponent(pathTag).trim() : undefined;
    const kidId = typeof payload.kidId === 'string' ? payload.kidId.trim() : undefined;
    const nfcId =
      (typeof payload.nfcId === 'string' && payload.nfcId.trim()) ||
      decodedPathTag ||
      undefined;
    const tagName =
      (typeof payload.tagName === 'string' && payload.tagName.trim()) ||
      decodedPathTag ||
      undefined;
    const note =
      typeof payload.note === 'string'
        ? payload.note.trim()
        : typeof payload.activity === 'string'
          ? payload.activity.trim()
          : '';
    const source = typeof payload.source === 'string' ? payload.source.trim() : isAdmin && !nfcId ? 'web' : 'nfc';

    const queryPoints = c.req.query('points');
    const rawPoints = payload.points !== undefined ? payload.points : queryPoints ?? '1';
    const parsedPoints = Number.parseInt(String(rawPoints), 10);
    const points = Number.isNaN(parsedPoints) ? 1 : parsedPoints;
    if (points === 0 || points < -1000 || points > 1000) {
      return c.json({ status: 'error', message: 'ポイント数は -1000〜1000 の0以外の整数を指定してください' }, 400);
    }

    const result = await recordPointEvent(c.env.DB, {
      kidId,
      nfcId,
      tagName,
      points,
      eventType: points < 0 ? 'adjust' : 'earn',
      note,
      source,
    });

    const levelBanner = result.leveledUp ? ` 🎉レベルアップ！Lv.${result.newLevel}` : '';
    return c.json({
      status: 'success',
      message: `${result.kid.name} ${points > 0 ? `+${points}` : points}pt 記録完了！${levelBanner}`,
      eventId: result.eventId,
      nfcId: nfcId || 'unknown',
      tagName: result.kid.name,
      points: result.points,
      kid: {
        id: result.kid.id,
        name: result.kid.name,
        avatar: result.kid.avatar,
        totalEarned: result.totalEarned,
        balance: result.balance,
        level: result.newLevel,
        title: result.levelTitle,
        leveledUp: result.leveledUp,
      },
      timestamp: result.timestamp,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'ポイント記録に失敗しました';
    return c.json({ status: 'error', message }, 400);
  }
}

app.get('/api/points', (c) => handlePointsGet(c));
app.get('/api/points/:tag', (c) => handlePointsGet(c, c.req.param('tag')));
app.post('/api/points', (c) => handlePointsPost(c));
app.post('/api/points/:tag', (c) => handlePointsPost(c, c.req.param('tag')));

// ========================
// Undo & Reward Redemption (Admin-protected)
// ========================
app.post('/api/events/:id/undo', async (c) => {
  if (!(await isAdminAuthenticated(c))) {
    return c.json({ status: 'error', message: '親パスコードでロック解除してください' }, 401);
  }
  const eventId = Number.parseInt(c.req.param('id'), 10);
  if (Number.isNaN(eventId)) {
    return c.json({ status: 'error', message: '不正なイベントIDです' }, 400);
  }
  const undone = await undoPointEvent(c.env.DB, eventId);
  if (!undone) {
    return c.json({ status: 'error', message: '対象の記録が見つからないか既に取り消されています' }, 404);
  }
  return c.json({ status: 'success', eventId });
});

app.post('/api/rewards/:id/redeem', async (c) => {
  if (!(await isAdminAuthenticated(c))) {
    return c.json({ status: 'error', message: 'ご褒美交換には親パスコードが必要です' }, 401);
  }
  try {
    const body = await c.req.json<{ kidId?: string }>();
    if (!body.kidId) {
      return c.json({ status: 'error', message: '冒険者を選択してください' }, 400);
    }
    const result = await redeemReward(c.env.DB, body.kidId, c.req.param('id'));
    return c.json({ status: 'success', ...result });
  } catch (err) {
    const message = err instanceof Error ? err.message : '交換に失敗しました';
    return c.json({ status: 'error', message }, 400);
  }
});

// ========================
// Admin CRUD Routes
// ========================
app.use('/api/admin/*', async (c, next) => {
  if (!(await isAdminAuthenticated(c))) {
    return c.json({ status: 'error', message: '親パスコードでロック解除してください' }, 401);
  }
  await next();
});

app.post('/api/admin/kids', async (c) => {
  await ensureSchema(c.env.DB);
  const body = await c.req.json<{ name?: string; avatar?: string; color?: KidColor; nfcId?: string }>();
  const name = (body.name ?? '').trim().slice(0, 40);
  if (!name) {
    return c.json({ status: 'error', message: '名前を入力してください' }, 400);
  }

  const countRow = await c.env.DB.prepare('SELECT COUNT(*) as cnt FROM kids').first<{ cnt: number }>();
  const idx = countRow?.cnt ?? 0;
  const id = `kid-${crypto.randomUUID().replace(/-/g, '').slice(0, 10)}`;
  const avatar = sanitizeAvatar(body.avatar, 'art:dino');
  const color = normalizeColor(body.color, idx);
  const now = new Date().toISOString();

  try {
    await c.env.DB
      .prepare('INSERT INTO kids (id, name, avatar, color, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(id, name, avatar, color, idx + 1, now)
      .run();

    const nfcId = (body.nfcId ?? '').trim();
    if (nfcId) {
      await c.env.DB
        .prepare('INSERT OR REPLACE INTO nfc_tags (nfc_id, kid_id, label, default_points, created_at) VALUES (?, ?, ?, 1, ?)')
        .bind(nfcId, id, `${name}のタグ`, now)
        .run();
    }

    return c.json({ status: 'success', id, name, avatar, color });
  } catch {
    return c.json({ status: 'error', message: '同じ名前の冒険者が既に登録されています' }, 409);
  }
});

app.patch('/api/admin/kids/:id', async (c) => {
  await ensureSchema(c.env.DB);
  const id = c.req.param('id');
  const body = await c.req.json<{ name?: string; avatar?: string; color?: KidColor }>();
  const existing = await c.env.DB.prepare('SELECT * FROM kids WHERE id = ?').bind(id).first<{
    id: string;
    name: string;
    avatar: string;
    color: string;
  }>();
  if (!existing) {
    return c.json({ status: 'error', message: '冒険者が見つかりません' }, 404);
  }

  const name = body.name?.trim().slice(0, 40) || existing.name;
  const avatar = sanitizeAvatar(body.avatar, existing.avatar);
  const color = body.color ? normalizeColor(body.color) : normalizeColor(existing.color);

  try {
    await c.env.DB
      .prepare('UPDATE kids SET name = ?, avatar = ?, color = ? WHERE id = ?')
      .bind(name, avatar, color, id)
      .run();
    return c.json({ status: 'success', id, name, avatar, color });
  } catch {
    return c.json({ status: 'error', message: '名前の更新に失敗しました（重複の可能性があります）' }, 409);
  }
});

app.delete('/api/admin/kids/:id', async (c) => {
  await ensureSchema(c.env.DB);
  const id = c.req.param('id');
  await c.env.DB.prepare('DELETE FROM point_events WHERE kid_id = ?').bind(id).run();
  await c.env.DB.prepare('DELETE FROM nfc_tags WHERE kid_id = ?').bind(id).run();
  const res = await c.env.DB.prepare('DELETE FROM kids WHERE id = ?').bind(id).run();
  if ((res.meta.changes ?? 0) === 0) {
    return c.json({ status: 'error', message: '冒険者が見つかりません' }, 404);
  }
  return c.json({ status: 'success', id });
});

app.post('/api/admin/tags', async (c) => {
  await ensureSchema(c.env.DB);
  const body = await c.req.json<{ nfcId?: string; kidId?: string; label?: string; defaultPoints?: number }>();
  const nfcId = (body.nfcId ?? '').trim().slice(0, 100);
  const kidId = (body.kidId ?? '').trim();
  if (!nfcId || !kidId) {
    return c.json({ status: 'error', message: 'NFC ID と冒険者を選択してください' }, 400);
  }
  const label = (body.label ?? '').trim().slice(0, 60);
  const defaultPoints = Math.max(1, Number.parseInt(String(body.defaultPoints ?? 1), 10) || 1);

  await c.env.DB
    .prepare('INSERT OR REPLACE INTO nfc_tags (nfc_id, kid_id, label, default_points, created_at) VALUES (?, ?, ?, ?, ?)')
    .bind(nfcId, kidId, label, defaultPoints, new Date().toISOString())
    .run();

  return c.json({ status: 'success', nfcId, kidId, label, defaultPoints });
});

app.delete('/api/admin/tags/:nfcId', async (c) => {
  await ensureSchema(c.env.DB);
  const nfcId = decodeURIComponent(c.req.param('nfcId'));
  await c.env.DB.prepare('DELETE FROM nfc_tags WHERE nfc_id = ?').bind(nfcId).run();
  return c.json({ status: 'success', nfcId });
});

app.post('/api/admin/rewards', async (c) => {
  await ensureSchema(c.env.DB);
  const body = await c.req.json<{ title?: string; icon?: string; cost?: number; description?: string }>();
  const title = (body.title ?? '').trim().slice(0, 60);
  const cost = Number.parseInt(String(body.cost ?? 0), 10);
  if (!title || Number.isNaN(cost) || cost < 1) {
    return c.json({ status: 'error', message: 'ご褒美名と1以上の必要コイン数を入力してください' }, 400);
  }
  const id = `rew-${crypto.randomUUID().replace(/-/g, '').slice(0, 10)}`;
  const icon = (body.icon ?? '🎁').trim().slice(0, 8) || '🎁';
  const description = (body.description ?? '').trim().slice(0, 140);
  const countRow = await c.env.DB.prepare('SELECT COUNT(*) as cnt FROM rewards').first<{ cnt: number }>();

  await c.env.DB
    .prepare(
      'INSERT INTO rewards (id, title, icon, cost, description, active, sort_order, created_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?)',
    )
    .bind(id, title, icon, cost, description, (countRow?.cnt ?? 0) + 1, new Date().toISOString())
    .run();

  return c.json({ status: 'success', id, title, icon, cost, description });
});

app.patch('/api/admin/rewards/:id', async (c) => {
  await ensureSchema(c.env.DB);
  const id = c.req.param('id');
  const existing = await c.env.DB.prepare('SELECT * FROM rewards WHERE id = ?').bind(id).first<{
    id: string;
    title: string;
    icon: string;
    cost: number;
    description: string;
  }>();
  if (!existing) {
    return c.json({ status: 'error', message: 'ご褒美が見つかりません' }, 404);
  }
  const body = await c.req.json<{ title?: string; icon?: string; cost?: number; description?: string }>();
  const title = body.title?.trim().slice(0, 60) || existing.title;
  const icon = body.icon?.trim().slice(0, 8) || existing.icon;
  const parsedCost = body.cost !== undefined ? Number.parseInt(String(body.cost), 10) : existing.cost;
  const cost = Number.isNaN(parsedCost) || parsedCost < 1 ? existing.cost : parsedCost;
  const description = body.description !== undefined ? body.description.trim().slice(0, 140) : existing.description;

  await c.env.DB
    .prepare('UPDATE rewards SET title = ?, icon = ?, cost = ?, description = ? WHERE id = ?')
    .bind(title, icon, cost, description, id)
    .run();

  return c.json({ status: 'success', id, title, icon, cost, description });
});

app.delete('/api/admin/rewards/:id', async (c) => {
  await ensureSchema(c.env.DB);
  await c.env.DB.prepare('UPDATE rewards SET active = 0 WHERE id = ?').bind(c.req.param('id')).run();
  return c.json({ status: 'success' });
});

app.post('/api/admin/import-csv', async (c) => {
  const body = await c.req.json<{ csvText?: string; rows?: CsvImportRow[]; fallbackKidName?: string }>();
  let rows: CsvImportRow[] = [];
  let parseSkipped = 0;

  if (Array.isArray(body.rows)) {
    rows = body.rows;
  } else if (typeof body.csvText === 'string') {
    const parsed = parseLegacySheetsCsv(body.csvText, body.fallbackKidName);
    rows = parsed.rows;
    parseSkipped = parsed.skipped;
  } else {
    return c.json({ status: 'error', message: 'CSVデータが空です' }, 400);
  }

  if (rows.length === 0) {
    return c.json({ status: 'error', message: '有効なレコードが見つかりませんでした' }, 400);
  }

  const result = await importCsvRows(c.env.DB, rows);
  return c.json({
    status: 'success',
    ...result,
    parseSkipped,
  });
});

app.get('/api/admin/export-csv', async (c) => {
  const csv = await exportEventsAsCsv(c.env.DB);
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="quest-points-backup.csv"`,
    },
  });
});

export default app;
