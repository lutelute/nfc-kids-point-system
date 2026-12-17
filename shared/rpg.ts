import type { BadgeInfo, DailySeriesPoint, LevelProgress, PointEventRow } from './types';

export const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

/**
 * Date/ISO文字列から JST の各要素を取り出す（実行環境のローカルタイムゾーンに非依存）
 */
export function getJstParts(dateInput: Date | string | number): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: number; // 0=Sun..6=Sat
  dateKey: string; // YYYY/MM/DD
  isoDate: string; // YYYY-MM-DD
  dateTimeStr: string; // YYYY/MM/DD HH:mm:ss
} {
  let raw: Date;
  if (dateInput instanceof Date) {
    raw = dateInput;
  } else if (typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(dateInput.trim())) {
    raw = new Date(dateInput.trim().replace(' ', 'T') + 'Z');
  } else {
    raw = new Date(dateInput);
  }
  const shifted = new Date(raw.getTime() + JST_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth() + 1;
  const day = shifted.getUTCDate();
  const hour = shifted.getUTCHours();
  const minute = shifted.getUTCMinutes();
  const second = shifted.getUTCSeconds();
  const weekday = shifted.getUTCDay();

  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  const hh = String(hour).padStart(2, '0');
  const mi = String(minute).padStart(2, '0');
  const ss = String(second).padStart(2, '0');

  return {
    year,
    month,
    day,
    hour,
    minute,
    second,
    weekday,
    dateKey: `${year}/${mm}/${dd}`,
    isoDate: `${year}-${mm}-${dd}`,
    dateTimeStr: `${year}/${mm}/${dd} ${hh}:${mi}:${ss}`,
  };
}

/**
 * JST 日付キー（YYYY/MM/DD）から UTC の当日 00:00 JST タイムスタンプ(ms)を得る
 */
export function jstDateKeyToUtcMs(dateKey: string): number {
  const [y, m, d] = dateKey.split('/').map(Number);
  return Date.UTC(y, m - 1, d, 0, 0, 0) - JST_OFFSET_MS;
}

/**
 * 基準時刻(now)に対する JST の N 日前の YYYY/MM/DD キーを返す
 */
export function shiftJstDateKey(now: Date, deltaDays: number): string {
  const todayParts = getJstParts(now);
  const startMs = jstDateKeyToUtcMs(todayParts.dateKey);
  return getJstParts(startMs + deltaDays * 86_400_000).dateKey;
}

/**
 * 直近 N 日間（今日含む）の 0 埋め済み日別シリーズを生成する
 */
export function buildDailySeries(
  events: Pick<PointEventRow, 'points' | 'event_type' | 'created_at'>[],
  now: Date,
  days: number,
): DailySeriesPoint[] {
  const map = new Map<string, { points: number; count: number }>();

  for (const ev of events) {
    if (ev.event_type === 'redeem' || ev.points <= 0) continue;
    const key = getJstParts(ev.created_at).dateKey;
    const curr = map.get(key) ?? { points: 0, count: 0 };
    curr.points += ev.points;
    curr.count += 1;
    map.set(key, curr);
  }

  const series: DailySeriesPoint[] = [];
  for (let offset = -(days - 1); offset <= 0; offset++) {
    const key = shiftJstDateKey(now, offset);
    const entry = map.get(key) ?? { points: 0, count: 0 };
    series.push({ date: key, points: entry.points, count: entry.count });
  }
  return series;
}

/**
 * RPG レベル計算（必要EXPは緩やかに上昇し、Lv.15以降は一律150EXP）
 */
export function xpRequiredForLevel(level: number): number {
  return Math.min(15 + (level - 1) * 10, 150);
}

export function getRpgTitle(level: number): string {
  if (level >= 20) return 'レジェンド勇者';
  if (level >= 15) return 'ギルドマスター';
  if (level >= 11) return 'ロイヤルパラディン';
  if (level >= 8) return 'スターレンジャー';
  if (level >= 5) return 'お手伝いナイト';
  if (level >= 3) return 'かけだし勇者';
  return 'みならい冒険者';
}

export function calculateLevelProgress(totalXpInput: number): LevelProgress {
  const totalXp = Math.max(0, Math.floor(totalXpInput));
  let level = 1;
  let remaining = totalXp;

  while (true) {
    const needed = xpRequiredForLevel(level);
    if (remaining < needed) {
      return {
        level,
        title: getRpgTitle(level),
        currentXp: remaining,
        nextLevelXp: needed,
        progressPercent: Math.min(100, Math.round((remaining / needed) * 100)),
        totalXp,
      };
    }
    remaining -= needed;
    level += 1;
  }
}

/**
 * 連続獲得ストリーク日数（今日または昨日から遡って途切れるまで）
 */
export function calculateStreakDays(
  events: Pick<PointEventRow, 'points' | 'event_type' | 'created_at'>[],
  now: Date,
): number {
  const activeDates = new Set<string>();
  for (const ev of events) {
    if (ev.event_type === 'redeem' || ev.points <= 0) continue;
    activeDates.add(getJstParts(ev.created_at).dateKey);
  }
  if (activeDates.size === 0) return 0;

  const todayKey = shiftJstDateKey(now, 0);
  const yesterdayKey = shiftJstDateKey(now, -1);

  let startOffset = 0;
  if (activeDates.has(todayKey)) {
    startOffset = 0;
  } else if (activeDates.has(yesterdayKey)) {
    startOffset = -1;
  } else {
    return 0;
  }

  let streak = 0;
  for (let offset = startOffset; offset >= -365; offset--) {
    if (activeDates.has(shiftJstDateKey(now, offset))) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

/**
 * 実績バッジの解除状態を評価
 */
export function evaluateBadges(
  events: Pick<PointEventRow, 'points' | 'event_type' | 'created_at'>[],
  totalEarned: number,
  streakDays: number,
): BadgeInfo[] {
  const earnEvents = events.filter((e) => e.event_type !== 'redeem' && e.points > 0);
  const redeemEvents = events.filter((e) => e.event_type === 'redeem');

  const dailyTotals = new Map<string, number>();
  let hasEarlyMorning = false;
  let hasBigBonus = false;

  for (const ev of earnEvents) {
    const parts = getJstParts(ev.created_at);
    dailyTotals.set(parts.dateKey, (dailyTotals.get(parts.dateKey) ?? 0) + ev.points);
    if (parts.hour >= 5 && parts.hour < 9) hasEarlyMorning = true;
    if (ev.points >= 5) hasBigBonus = true;
  }

  let maxDaily = 0;
  for (const val of dailyTotals.values()) {
    if (val > maxDaily) maxDaily = val;
  }

  return [
    {
      id: 'first_quest',
      icon: '🎯',
      name: 'はじめての冒険',
      description: 'ポイントを1回以上ゲット！',
      unlocked: earnEvents.length >= 1,
    },
    {
      id: 'streak_3',
      icon: '🔥',
      name: '3日連続クエスト',
      description: '3日つづけてポイント獲得',
      unlocked: streakDays >= 3,
    },
    {
      id: 'streak_7',
      icon: '⚡',
      name: '7日連続マスター',
      description: '1週間まいにち継続達成',
      unlocked: streakDays >= 7,
    },
    {
      id: 'daily_10',
      icon: '🌟',
      name: '1日10PT突破',
      description: '1日で合計10ポイント以上獲得',
      unlocked: maxDaily >= 10,
    },
    {
      id: 'early_bird',
      icon: '🌅',
      name: '朝活ヒーロー',
      description: '朝5:00〜8:59にポイント記録',
      unlocked: hasEarlyMorning,
    },
    {
      id: 'big_bonus',
      icon: '💎',
      name: 'ビッグボーナス',
      description: '1回で5ポイント以上ゲット',
      unlocked: hasBigBonus,
    },
    {
      id: 'total_50',
      icon: '🛡️',
      name: '累計50PT達成',
      description: '累計獲得EXPが50を突破',
      unlocked: totalEarned >= 50,
    },
    {
      id: 'total_100',
      icon: '👑',
      name: '累計100PT達成',
      description: '累計獲得EXPが100を突破',
      unlocked: totalEarned >= 100,
    },
    {
      id: 'total_300',
      icon: '🐉',
      name: '累計300PT達成',
      description: '伝説級の累計300EXP達成',
      unlocked: totalEarned >= 300,
    },
    {
      id: 'first_reward',
      icon: '🎁',
      name: 'はじめてのご褒美',
      description: 'ショップでご褒美を交換した',
      unlocked: redeemEvents.length >= 1,
    },
  ];
}
