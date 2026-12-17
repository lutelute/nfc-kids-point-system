import {
  buildDailySeries,
  calculateLevelProgress,
  calculateStreakDays,
  evaluateBadges,
  getJstParts,
  shiftJstDateKey,
} from '../shared/rpg';
import type {
  ActivityFeedItem,
  CsvImportRow,
  DashboardResponse,
  EventType,
  KidColor,
  KidDashboardStats,
  KidDetailResponse,
  KidRow,
  LiveSyncResponse,
  NfcTagRow,
  PointEventRow,
  RewardRow,
} from '../shared/types';

const VALID_COLORS: KidColor[] = ['emerald', 'amber', 'sky', 'rose', 'violet', 'cyan'];
const DEFAULT_AVATARS = ['🐉', '🦊', '🚀', '⭐', '🛡️', '🐱', '🦄', '🍄'];

let schemaEnsured = false;

/**
 * マイグレーション未実行環境でも起動できるよう初回のみテーブル存在を保証
 */
export async function ensureSchema(db: D1Database): Promise<void> {
  if (schemaEnsured) return;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS kids (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      avatar TEXT NOT NULL DEFAULT '🐉',
      color TEXT NOT NULL DEFAULT 'emerald',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS nfc_tags (
      nfc_id TEXT PRIMARY KEY,
      kid_id TEXT NOT NULL,
      label TEXT NOT NULL DEFAULT '',
      default_points INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      FOREIGN KEY (kid_id) REFERENCES kids(id) ON DELETE CASCADE
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS rewards (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT '🎁',
      cost INTEGER NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS point_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kid_id TEXT NOT NULL,
      nfc_id TEXT,
      tag_name TEXT NOT NULL,
      points INTEGER NOT NULL,
      event_type TEXT NOT NULL CHECK (event_type IN ('earn', 'redeem', 'adjust')),
      note TEXT NOT NULL DEFAULT '',
      reward_id TEXT,
      source TEXT NOT NULL DEFAULT 'web',
      created_at TEXT NOT NULL,
      undone_at TEXT,
      FOREIGN KEY (kid_id) REFERENCES kids(id) ON DELETE CASCADE,
      FOREIGN KEY (reward_id) REFERENCES rewards(id) ON DELETE SET NULL
    )`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_point_events_kid_created ON point_events(kid_id, created_at DESC)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_point_events_active_id ON point_events(undone_at, id DESC)`),
  ]);
  schemaEnsured = true;
}

export function normalizeColor(color: string | undefined, index = 0): KidColor {
  if (color && VALID_COLORS.includes(color as KidColor)) {
    return color as KidColor;
  }
  return VALID_COLORS[index % VALID_COLORS.length];
}

function makeSlugId(prefix: string): string {
  const rand = crypto.randomUUID().replace(/-/g, '').slice(0, 10);
  return `${prefix}-${rand}`;
}

function computeKidStats(
  kid: KidRow,
  events: PointEventRow[],
  tags: NfcTagRow[],
  now: Date,
): KidDashboardStats {
  const todayKey = shiftJstDateKey(now, 0);
  const yesterdayKey = shiftJstDateKey(now, -1);
  const threeDaysStartKey = shiftJstDateKey(now, -2); // 今日含めてちょうど3日間
  const sevenDaysStartKey = shiftJstDateKey(now, -6); // 今日含めてちょうど7日間

  let totalEarned = 0;
  let totalSpent = 0;
  let balance = 0;
  let totalCount = 0;
  let todayPoints = 0;
  let todayCount = 0;
  let yesterdayPoints = 0;
  let yesterdayCount = 0;
  let threeDaysPoints = 0;
  let threeDaysCount = 0;
  let sevenDaysPoints = 0;
  let sevenDaysCount = 0;

  for (const ev of events) {
    balance += ev.points;
    if (ev.event_type === 'redeem' || ev.points < 0) {
      totalSpent += Math.abs(ev.points);
      continue;
    }
    if (ev.points === 0) continue;

    totalEarned += ev.points;
    totalCount += 1;

    const dateKey = getJstParts(ev.created_at).dateKey;
    if (dateKey === todayKey) {
      todayPoints += ev.points;
      todayCount += 1;
    } else if (dateKey === yesterdayKey) {
      yesterdayPoints += ev.points;
      yesterdayCount += 1;
    }
    if (dateKey >= threeDaysStartKey && dateKey <= todayKey) {
      threeDaysPoints += ev.points;
      threeDaysCount += 1;
    }
    if (dateKey >= sevenDaysStartKey && dateKey <= todayKey) {
      sevenDaysPoints += ev.points;
      sevenDaysCount += 1;
    }
  }

  const streakDays = calculateStreakDays(events, now);
  const level = calculateLevelProgress(totalEarned);
  const badges = evaluateBadges(events, totalEarned, streakDays);
  const recentDaily = buildDailySeries(events, now, 14);

  return {
    id: kid.id,
    name: kid.name,
    avatar: kid.avatar || '🐉',
    color: normalizeColor(kid.color),
    sortOrder: kid.sort_order,
    totalEarned,
    totalSpent,
    balance,
    totalCount,
    todayPoints,
    todayCount,
    yesterdayPoints,
    yesterdayCount,
    threeDaysPoints,
    threeDaysCount,
    sevenDaysPoints,
    sevenDaysCount,
    streakDays,
    level,
    badges,
    recentDaily,
    nfcTags: tags.map((t) => ({
      nfcId: t.nfc_id,
      label: t.label,
      defaultPoints: t.default_points,
    })),
  };
}

function toActivityItem(ev: PointEventRow, kid: KidRow): ActivityFeedItem {
  return {
    id: ev.id,
    kidId: ev.kid_id,
    kidName: kid.name,
    kidAvatar: kid.avatar || '🐉',
    kidColor: normalizeColor(kid.color),
    points: ev.points,
    eventType: ev.event_type,
    note: ev.note || '',
    source: ev.source || 'web',
    createdAt: ev.created_at,
    createdAtJst: getJstParts(ev.created_at).dateTimeStr,
  };
}

export async function getDashboardData(db: D1Database, appTitle: string): Promise<DashboardResponse> {
  await ensureSchema(db);
  const now = new Date();
  const nowJst = getJstParts(now);

  const [kidsRes, tagsRes, rewardsRes, eventsRes] = await db.batch([
    db.prepare('SELECT * FROM kids ORDER BY sort_order ASC, created_at ASC'),
    db.prepare('SELECT * FROM nfc_tags ORDER BY created_at ASC'),
    db.prepare('SELECT * FROM rewards WHERE active = 1 ORDER BY sort_order ASC, cost ASC'),
    db.prepare('SELECT * FROM point_events WHERE undone_at IS NULL ORDER BY created_at ASC, id ASC'),
  ]);

  const kids = (kidsRes.results ?? []) as unknown as KidRow[];
  const tags = (tagsRes.results ?? []) as unknown as NfcTagRow[];
  const rewards = (rewardsRes.results ?? []) as unknown as RewardRow[];
  const events = (eventsRes.results ?? []) as unknown as PointEventRow[];

  const kidMap = new Map<string, KidRow>(kids.map((k) => [k.id, k]));
  const eventsByKid = new Map<string, PointEventRow[]>();
  const tagsByKid = new Map<string, NfcTagRow[]>();

  for (const k of kids) {
    eventsByKid.set(k.id, []);
    tagsByKid.set(k.id, []);
  }
  for (const t of tags) {
    tagsByKid.get(t.kid_id)?.push(t);
  }
  for (const ev of events) {
    eventsByKid.get(ev.kid_id)?.push(ev);
  }

  const kidStats = kids.map((kid) =>
    computeKidStats(kid, eventsByKid.get(kid.id) ?? [], tagsByKid.get(kid.id) ?? [], now),
  );

  const summary = kidStats.reduce(
    (acc, k) => ({
      kidCount: acc.kidCount + 1,
      totalEarned: acc.totalEarned + k.totalEarned,
      totalBalance: acc.totalBalance + k.balance,
      totalCount: acc.totalCount + k.totalCount,
      todayPoints: acc.todayPoints + k.todayPoints,
      todayCount: acc.todayCount + k.todayCount,
      yesterdayPoints: acc.yesterdayPoints + k.yesterdayPoints,
      yesterdayCount: acc.yesterdayCount + k.yesterdayCount,
      threeDaysPoints: acc.threeDaysPoints + k.threeDaysPoints,
      threeDaysCount: acc.threeDaysCount + k.threeDaysCount,
      sevenDaysPoints: acc.sevenDaysPoints + k.sevenDaysPoints,
      sevenDaysCount: acc.sevenDaysCount + k.sevenDaysCount,
    }),
    {
      kidCount: 0,
      totalEarned: 0,
      totalBalance: 0,
      totalCount: 0,
      todayPoints: 0,
      todayCount: 0,
      yesterdayPoints: 0,
      yesterdayCount: 0,
      threeDaysPoints: 0,
      threeDaysCount: 0,
      sevenDaysPoints: 0,
      sevenDaysCount: 0,
    },
  );

  const sortedLatest = [...events].sort((a, b) => b.id - a.id);
  const latestEventId = sortedLatest[0]?.id ?? 0;
  const recentEvents: ActivityFeedItem[] = [];
  for (const ev of sortedLatest.slice(0, 25)) {
    const kid = kidMap.get(ev.kid_id);
    if (kid) recentEvents.push(toActivityItem(ev, kid));
  }

  return {
    appTitle,
    serverTimeJst: nowJst.dateTimeStr,
    todayDateJst: nowJst.dateKey,
    latestEventId,
    summary,
    kids: kidStats,
    rewards,
    recentEvents,
  };
}

export async function getLiveSyncData(db: D1Database): Promise<LiveSyncResponse> {
  await ensureSchema(db);
  const now = new Date();

  const row = await db
    .prepare(
      `SELECT e.*, k.name AS kid_name, k.avatar AS kid_avatar, k.color AS kid_color
       FROM point_events e
       JOIN kids k ON k.id = e.kid_id
       WHERE e.undone_at IS NULL
       ORDER BY e.id DESC
       LIMIT 1`,
    )
    .first<PointEventRow & { kid_name: string; kid_avatar: string; kid_color: string }>();

  const latestEvent: ActivityFeedItem | null = row
    ? {
        id: row.id,
        kidId: row.kid_id,
        kidName: row.kid_name,
        kidAvatar: row.kid_avatar || '🐉',
        kidColor: normalizeColor(row.kid_color),
        points: row.points,
        eventType: row.event_type,
        note: row.note || '',
        source: row.source || 'web',
        createdAt: row.created_at,
        createdAtJst: getJstParts(row.created_at).dateTimeStr,
      }
    : null;

  return {
    latestEventId: row?.id ?? 0,
    latestEvent,
    serverTimeJst: getJstParts(now).dateTimeStr,
  };
}

export async function getKidDetailData(db: D1Database, kidId: string): Promise<KidDetailResponse | null> {
  await ensureSchema(db);
  const now = new Date();
  const nowJst = getJstParts(now);

  const kid = await db.prepare('SELECT * FROM kids WHERE id = ?').bind(kidId).first<KidRow>();
  if (!kid) return null;

  const [tagsRes, eventsRes] = await db.batch([
    db.prepare('SELECT * FROM nfc_tags WHERE kid_id = ? ORDER BY created_at ASC').bind(kidId),
    db
      .prepare('SELECT * FROM point_events WHERE kid_id = ? AND undone_at IS NULL ORDER BY created_at ASC, id ASC')
      .bind(kidId),
  ]);

  const tags = (tagsRes.results ?? []) as unknown as NfcTagRow[];
  const events = (eventsRes.results ?? []) as unknown as PointEventRow[];

  const stats = computeKidStats(kid, events, tags, now);
  const dailySeries = buildDailySeries(events, now, 30);

  const hourlyPoints = Array.from({ length: 24 }, () => 0);
  const weekdayPoints = Array.from({ length: 7 }, () => 0);

  for (const ev of events) {
    if (ev.event_type === 'redeem' || ev.points <= 0) continue;
    const parts = getJstParts(ev.created_at);
    hourlyPoints[parts.hour] += ev.points;
    weekdayPoints[parts.weekday] += ev.points;
  }

  const recentEvents = [...events]
    .sort((a, b) => b.id - a.id)
    .slice(0, 60)
    .map((ev) => toActivityItem(ev, kid));

  return {
    kid: stats,
    dailySeries,
    hourlyPoints,
    weekdayPoints,
    events: recentEvents,
    todayDateJst: nowJst.dateKey,
  };
}

export async function findOrCreateKid(
  db: D1Database,
  options: { kidId?: string; nfcId?: string; tagName?: string },
): Promise<KidRow> {
  await ensureSchema(db);

  if (options.kidId) {
    const byId = await db.prepare('SELECT * FROM kids WHERE id = ?').bind(options.kidId).first<KidRow>();
    if (byId) return byId;
  }

  if (options.nfcId && options.nfcId !== 'unknown') {
    const byTag = await db
      .prepare(
        `SELECT k.* FROM kids k
         JOIN nfc_tags t ON t.kid_id = k.id
         WHERE t.nfc_id = ?`,
      )
      .bind(options.nfcId)
      .first<KidRow>();
    if (byTag) return byTag;
  }

  const cleanName = (options.tagName || '').trim().slice(0, 40);
  if (!cleanName) {
    throw new Error('kidId または tagName の指定が必要です');
  }

  const byName = await db.prepare('SELECT * FROM kids WHERE name = ?').bind(cleanName).first<KidRow>();
  if (byName) {
    // 紐付けがないNFCタグが渡されたら自動登録
    if (options.nfcId && options.nfcId !== 'unknown') {
      await db
        .prepare(
          'INSERT OR IGNORE INTO nfc_tags (nfc_id, kid_id, label, default_points, created_at) VALUES (?, ?, ?, 1, ?)',
        )
        .bind(options.nfcId, byName.id, `${cleanName}のタグ`, new Date().toISOString())
        .run();
    }
    return byName;
  }

  // 新規ユーザーを自動作成（旧GAS版と互換動作）
  const countRow = await db.prepare('SELECT COUNT(*) as cnt FROM kids').first<{ cnt: number }>();
  const idx = countRow?.cnt ?? 0;
  const newKid: KidRow = {
    id: makeSlugId('kid'),
    name: cleanName,
    avatar: DEFAULT_AVATARS[idx % DEFAULT_AVATARS.length],
    color: normalizeColor(undefined, idx),
    sort_order: idx + 1,
    created_at: new Date().toISOString(),
  };

  await db
    .prepare('INSERT INTO kids (id, name, avatar, color, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(newKid.id, newKid.name, newKid.avatar, newKid.color, newKid.sort_order, newKid.created_at)
    .run();

  if (options.nfcId && options.nfcId !== 'unknown') {
    await db
      .prepare(
        'INSERT OR IGNORE INTO nfc_tags (nfc_id, kid_id, label, default_points, created_at) VALUES (?, ?, ?, 1, ?)',
      )
      .bind(options.nfcId, newKid.id, `${cleanName}のタグ`, newKid.created_at)
      .run();
  }

  return newKid;
}

export async function recordPointEvent(
  db: D1Database,
  input: {
    kidId?: string;
    nfcId?: string;
    tagName?: string;
    points: number;
    eventType?: EventType;
    note?: string;
    rewardId?: string | null;
    source?: string;
    createdAt?: string;
  },
): Promise<{
  eventId: number;
  kid: KidRow;
  points: number;
  totalEarned: number;
  balance: number;
  previousLevel: number;
  newLevel: number;
  leveledUp: boolean;
  levelTitle: string;
  timestamp: string;
}> {
  const kid = await findOrCreateKid(db, {
    kidId: input.kidId,
    nfcId: input.nfcId,
    tagName: input.tagName,
  });

  // 変更前の累計獲得と残高を取得
  const beforeRow = await db
    .prepare(
      `SELECT
        COALESCE(SUM(CASE WHEN event_type != 'redeem' AND points > 0 THEN points ELSE 0 END), 0) AS earned,
        COALESCE(SUM(points), 0) AS balance
       FROM point_events
       WHERE kid_id = ? AND undone_at IS NULL`,
    )
    .bind(kid.id)
    .first<{ earned: number; balance: number }>();

  const prevEarned = beforeRow?.earned ?? 0;
  const prevBalance = beforeRow?.balance ?? 0;
  const prevLevel = calculateLevelProgress(prevEarned).level;

  const eventType: EventType = input.eventType ?? (input.points < 0 ? 'adjust' : 'earn');
  const createdAt = input.createdAt ?? new Date().toISOString();

  const insertRes = await db
    .prepare(
      `INSERT INTO point_events (kid_id, nfc_id, tag_name, points, event_type, note, reward_id, source, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      kid.id,
      input.nfcId ?? null,
      kid.name,
      input.points,
      eventType,
      (input.note ?? '').trim().slice(0, 120),
      input.rewardId ?? null,
      input.source ?? 'nfc',
      createdAt,
    )
    .run();

  const newEarned = eventType !== 'redeem' && input.points > 0 ? prevEarned + input.points : prevEarned;
  const newBalance = prevBalance + input.points;
  const nextProgress = calculateLevelProgress(newEarned);

  return {
    eventId: Number(insertRes.meta.last_row_id ?? 0),
    kid,
    points: input.points,
    totalEarned: newEarned,
    balance: newBalance,
    previousLevel: prevLevel,
    newLevel: nextProgress.level,
    leveledUp: nextProgress.level > prevLevel,
    levelTitle: nextProgress.title,
    timestamp: createdAt,
  };
}

export async function redeemReward(
  db: D1Database,
  kidId: string,
  rewardId: string,
): Promise<{
  eventId: number;
  kidName: string;
  rewardTitle: string;
  cost: number;
  newBalance: number;
}> {
  await ensureSchema(db);

  const [kid, reward, balRow] = await Promise.all([
    db.prepare('SELECT * FROM kids WHERE id = ?').bind(kidId).first<KidRow>(),
    db.prepare('SELECT * FROM rewards WHERE id = ? AND active = 1').bind(rewardId).first<RewardRow>(),
    db
      .prepare('SELECT COALESCE(SUM(points), 0) AS balance FROM point_events WHERE kid_id = ? AND undone_at IS NULL')
      .bind(kidId)
      .first<{ balance: number }>(),
  ]);

  if (!kid) throw new Error('冒険者が見つかりません');
  if (!reward) throw new Error('ご褒美が見つかりません');

  const currentBalance = balRow?.balance ?? 0;
  if (currentBalance < reward.cost) {
    throw new Error(`コインが足りません（あと ${reward.cost - currentBalance} コイン必要です）`);
  }

  const res = await recordPointEvent(db, {
    kidId: kid.id,
    tagName: kid.name,
    points: -reward.cost,
    eventType: 'redeem',
    note: `${reward.icon} ${reward.title} と交換`,
    rewardId: reward.id,
    source: 'shop',
  });

  return {
    eventId: res.eventId,
    kidName: kid.name,
    rewardTitle: reward.title,
    cost: reward.cost,
    newBalance: res.balance,
  };
}

export async function undoPointEvent(db: D1Database, eventId: number): Promise<boolean> {
  await ensureSchema(db);
  const res = await db
    .prepare('UPDATE point_events SET undone_at = ? WHERE id = ? AND undone_at IS NULL')
    .bind(new Date().toISOString(), eventId)
    .run();
  return (res.meta.changes ?? 0) > 0;
}

export async function importCsvRows(
  db: D1Database,
  rows: CsvImportRow[],
): Promise<{ imported: number; duplicatesSkipped: number; createdKids: string[] }> {
  await ensureSchema(db);

  const existingKidsRes = await db.prepare('SELECT * FROM kids').all<KidRow>();
  const kidByName = new Map<string, KidRow>((existingKidsRes.results ?? []).map((k) => [k.name, k]));
  const createdKids: string[] = [];

  // 重複判定用に既存イベントキーをロード
  const existingEventsRes = await db
    .prepare('SELECT kid_id, points, created_at FROM point_events WHERE undone_at IS NULL')
    .all<{ kid_id: string; points: number; created_at: string }>();
  const dedupeSet = new Set<string>(
    (existingEventsRes.results ?? []).map((e) => `${e.kid_id}|${e.points}|${e.created_at}`),
  );

  let imported = 0;
  let duplicatesSkipped = 0;
  const statements: D1PreparedStatement[] = [];

  for (const row of rows) {
    let kid = kidByName.get(row.tagName);
    if (!kid) {
      kid = await findOrCreateKid(db, { nfcId: row.nfcId, tagName: row.tagName });
      kidByName.set(kid.name, kid);
      createdKids.push(kid.name);
    }

    const key = `${kid.id}|${row.points}|${row.timestamp}`;
    if (dedupeSet.has(key)) {
      duplicatesSkipped += 1;
      continue;
    }
    dedupeSet.add(key);

    const eventType: EventType = row.points < 0 ? 'adjust' : 'earn';
    statements.push(
      db
        .prepare(
          `INSERT INTO point_events (kid_id, nfc_id, tag_name, points, event_type, note, source, created_at)
           VALUES (?, ?, ?, ?, ?, ?, 'csv-import', ?)`,
        )
        .bind(kid.id, row.nfcId || null, kid.name, row.points, eventType, row.note || 'CSV移行', row.timestamp),
    );
    imported += 1;
  }

  // D1 batch limit に配慮して 80 件ずつチャンク実行
  for (let i = 0; i < statements.length; i += 80) {
    await db.batch(statements.slice(i, i + 80));
  }

  return { imported, duplicatesSkipped, createdKids };
}

export async function exportEventsAsCsv(db: D1Database): Promise<string> {
  await ensureSchema(db);
  const res = await db
    .prepare(
      `SELECT e.created_at, COALESCE(e.nfc_id, '') AS nfc_id, k.name AS tag_name, e.points, e.event_type, e.note
       FROM point_events e
       JOIN kids k ON k.id = e.kid_id
       WHERE e.undone_at IS NULL
       ORDER BY e.created_at ASC, e.id ASC`,
    )
    .all<{
      created_at: string;
      nfc_id: string;
      tag_name: string;
      points: number;
      event_type: string;
      note: string;
    }>();

  const escapeCsv = (val: string | number): string => {
    const s = String(val);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const lines = ['タイムスタンプ,NFC ID,タグ名,ポイント,種別,メモ'];
  for (const row of res.results ?? []) {
    const jstTime = getJstParts(row.created_at).dateTimeStr.replace(/\//g, '-');
    lines.push(
      [
        escapeCsv(jstTime),
        escapeCsv(row.nfc_id),
        escapeCsv(row.tag_name),
        escapeCsv(row.points),
        escapeCsv(row.event_type),
        escapeCsv(row.note),
      ].join(','),
    );
  }
  return '\uFEFF' + lines.join('\r\n');
}
