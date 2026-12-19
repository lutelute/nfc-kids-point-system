import type { BadgeInfo, DailySeriesPoint, LevelProgress, PointEventRow, RankTier } from './types';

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

export const MAX_LEVEL = 999;

/**
 * 全75階級ランクテーブル（LV.1 〜 LV.999 までカンストせずに駆け上がれる構成）
 */
export const RANK_TIERS: RankTier[] = [
  // LV.1 - LV.30 (1レベルごとに昇格)
  { minLevel: 1, title: 'ルーキー', group: 'ビギナー' },
  { minLevel: 2, title: 'ルーキー＋', group: 'ビギナー' },
  { minLevel: 3, title: 'チャレンジャー', group: 'ビギナー' },
  { minLevel: 4, title: 'ランナー', group: 'ビギナー' },
  { minLevel: 5, title: 'スプリンター', group: 'ビギナー' },
  { minLevel: 6, title: 'ブロンズ', group: 'ブロンズ' },
  { minLevel: 7, title: 'ブロンズエース', group: 'ブロンズ' },
  { minLevel: 8, title: 'シルバー', group: 'シルバー' },
  { minLevel: 9, title: 'シルバースター', group: 'シルバー' },
  { minLevel: 10, title: 'シルバーエース', group: 'シルバー' },
  { minLevel: 11, title: 'ゴールド', group: 'ゴールド' },
  { minLevel: 12, title: 'ゴールドスター', group: 'ゴールド' },
  { minLevel: 13, title: 'ゴールドエース', group: 'ゴールド' },
  { minLevel: 14, title: 'プラチナ', group: 'プラチナ' },
  { minLevel: 15, title: 'プラチナスター', group: 'プラチナ' },
  { minLevel: 16, title: 'エメラルド', group: 'ジュエル' },
  { minLevel: 17, title: 'サファイア', group: 'ジュエル' },
  { minLevel: 18, title: 'ルビー', group: 'ジュエル' },
  { minLevel: 19, title: 'ダイヤモンド', group: 'ジュエル' },
  { minLevel: 20, title: 'ダイヤマスター', group: 'ジュエル' },
  { minLevel: 21, title: 'マスター I', group: 'マスター' },
  { minLevel: 22, title: 'マスター II', group: 'マスター' },
  { minLevel: 23, title: 'マスター III', group: 'マスター' },
  { minLevel: 24, title: 'グランドマスター', group: 'マスター' },
  { minLevel: 25, title: 'スーパースター', group: 'スター' },
  { minLevel: 26, title: 'ヒーロー', group: 'スター' },
  { minLevel: 27, title: 'スーパーヒーロー', group: 'スター' },
  { minLevel: 28, title: 'チャンピオン', group: 'チャンピオン' },
  { minLevel: 29, title: 'グランドチャンピオン', group: 'チャンピオン' },
  { minLevel: 30, title: 'ロイヤルエース', group: 'チャンピオン' },

  // LV.32 - LV.95 (コスモ・アストラル帯)
  { minLevel: 32, title: 'コスモスター', group: 'コスモ' },
  { minLevel: 35, title: 'ギャラクシー', group: 'コスモ' },
  { minLevel: 38, title: 'ノヴァ', group: 'コスモ' },
  { minLevel: 41, title: 'スーパーノヴァ', group: 'コスモ' },
  { minLevel: 44, title: 'メテオ', group: 'コスモ' },
  { minLevel: 47, title: 'コメット', group: 'コスモ' },
  { minLevel: 50, title: 'ステラマスター', group: 'コスモ' },
  { minLevel: 55, title: 'オーロラ', group: 'アストラル' },
  { minLevel: 60, title: 'プリズム', group: 'アストラル' },
  { minLevel: 65, title: 'ミラージュ', group: 'アストラル' },
  { minLevel: 70, title: 'エクリプス', group: 'アストラル' },
  { minLevel: 75, title: 'セレスティアル', group: 'アストラル' },
  { minLevel: 80, title: 'ソラリス', group: 'アストラル' },
  { minLevel: 85, title: 'ルナリス', group: 'アストラル' },
  { minLevel: 90, title: 'ヴァルキリー', group: 'アストラル' },
  { minLevel: 95, title: 'アストラルキング', group: 'アストラル' },

  // LV.100 - LV.499 (レジェンド・ミシック・ディメンション帯)
  { minLevel: 100, title: 'センチュリオン', group: 'センチュリー' },
  { minLevel: 110, title: 'レジェンド I', group: 'レジェンド' },
  { minLevel: 120, title: 'レジェンド II', group: 'レジェンド' },
  { minLevel: 130, title: 'レジェンド III', group: 'レジェンド' },
  { minLevel: 140, title: 'レジェンド EX', group: 'レジェンド' },
  { minLevel: 150, title: 'ミシック I', group: 'ミシック' },
  { minLevel: 165, title: 'ミシック II', group: 'ミシック' },
  { minLevel: 180, title: 'ミシック EX', group: 'ミシック' },
  { minLevel: 200, title: 'ダブルセンチュリー', group: 'クラウン' },
  { minLevel: 225, title: 'エンペラー', group: 'クラウン' },
  { minLevel: 250, title: 'グランドエンペラー', group: 'クラウン' },
  { minLevel: 275, title: 'ロイヤルクラウン', group: 'クラウン' },
  { minLevel: 300, title: 'トライスター', group: 'ネビュラ' },
  { minLevel: 330, title: 'ネビュラ', group: 'ネビュラ' },
  { minLevel: 360, title: 'クエーサー', group: 'ネビュラ' },
  { minLevel: 400, title: 'フォースマスター', group: 'ディメンション' },
  { minLevel: 450, title: 'クロノス', group: 'ディメンション' },

  // LV.500 - LV.999 (ハーフミレニアム〜エターナル999)
  { minLevel: 500, title: 'ハーフミレニアム', group: 'ミレニアム' },
  { minLevel: 550, title: 'アペックス', group: 'ミレニアム' },
  { minLevel: 600, title: 'オリジン', group: 'オリジン' },
  { minLevel: 650, title: 'クォンタム', group: 'オリジン' },
  { minLevel: 700, title: 'セブンスター', group: 'アルティメット' },
  { minLevel: 777, title: 'ラッキー 777', group: 'アルティメット' },
  { minLevel: 800, title: 'インフィニティ I', group: 'インフィニティ' },
  { minLevel: 850, title: 'インフィニティ II', group: 'インフィニティ' },
  { minLevel: 900, title: 'アルカディア', group: 'ファイナル' },
  { minLevel: 950, title: 'ゼロポイント', group: 'ファイナル' },
  { minLevel: 990, title: 'ラストチャレンジャー', group: 'ファイナル' },
  { minLevel: 999, title: 'エターナル 999', group: 'MAX' },
];

const XP_AT_LV15 = 1120; // sum_{lv=1..14} (15 + (lv-1)*10)

export function totalXpForLevel(targetLevel: number): number {
  const lv = Math.max(1, Math.min(MAX_LEVEL, Math.floor(targetLevel)));
  if (lv <= 15) {
    let sum = 0;
    for (let i = 1; i < lv; i++) sum += xpRequiredForLevel(i);
    return sum;
  }
  return XP_AT_LV15 + (lv - 15) * 150;
}

export function getRpgTitle(level: number): string {
  let current = RANK_TIERS[0].title;
  for (const tier of RANK_TIERS) {
    if (level >= tier.minLevel) current = tier.title;
    else break;
  }
  return current;
}

export function getNextRankTier(level: number): RankTier | null {
  return RANK_TIERS.find((t) => t.minLevel > level) ?? null;
}

export function calculateLevelProgress(totalXpInput: number): LevelProgress {
  const totalXp = Math.max(0, Math.floor(totalXpInput));
  const maxXp = totalXpForLevel(MAX_LEVEL);

  if (totalXp >= maxXp) {
    return {
      level: MAX_LEVEL,
      title: getRpgTitle(MAX_LEVEL),
      nextRankLevel: null,
      nextRankTitle: null,
      currentXp: 150,
      nextLevelXp: 150,
      progressPercent: 100,
      totalXp,
    };
  }

  let level = 1;
  let remaining = totalXp;

  if (totalXp >= XP_AT_LV15) {
    const extraLevels = Math.floor((totalXp - XP_AT_LV15) / 150);
    level = 15 + extraLevels;
    remaining = (totalXp - XP_AT_LV15) % 150;
  } else {
    while (true) {
      const needed = xpRequiredForLevel(level);
      if (remaining < needed) break;
      remaining -= needed;
      level += 1;
    }
  }

  const needed = xpRequiredForLevel(level);
  const nextRank = getNextRankTier(level);
  return {
    level,
    title: getRpgTitle(level),
    nextRankLevel: nextRank ? nextRank.minLevel : null,
    nextRankTitle: nextRank ? nextRank.title : null,
    currentXp: remaining,
    nextLevelXp: needed,
    progressPercent: Math.min(100, Math.round((remaining / needed) * 100)),
    totalXp,
  };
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
      icon: 'first',
      name: 'ファーストポイント',
      description: 'はじめてポイントを記録',
      unlocked: earnEvents.length >= 1,
    },
    {
      id: 'streak_3',
      icon: 'streak',
      name: '3日連続',
      description: '3日つづけて達成',
      unlocked: streakDays >= 3,
    },
    {
      id: 'streak_7',
      icon: 'bolt',
      name: '7日連続',
      description: '1週間まいにち達成',
      unlocked: streakDays >= 7,
    },
    {
      id: 'daily_10',
      icon: 'star',
      name: '1日10pt突破',
      description: '1日で合計10pt以上を獲得',
      unlocked: maxDaily >= 10,
    },
    {
      id: 'early_bird',
      icon: 'sun',
      name: 'モーニングスター',
      description: '朝5:00〜8:59に記録',
      unlocked: hasEarlyMorning,
    },
    {
      id: 'big_bonus',
      icon: 'gem',
      name: 'ビッグボーナス',
      description: '1回で5pt以上を獲得',
      unlocked: hasBigBonus,
    },
    {
      id: 'total_50',
      icon: 'medal',
      name: '累計50pt',
      description: '累計獲得が50ptに到達',
      unlocked: totalEarned >= 50,
    },
    {
      id: 'total_100',
      icon: 'crown',
      name: '累計100pt',
      description: '累計獲得が100ptに到達',
      unlocked: totalEarned >= 100,
    },
    {
      id: 'total_300',
      icon: 'trophy',
      name: '累計300pt',
      description: '累計獲得が300ptに到達',
      unlocked: totalEarned >= 300,
    },
    {
      id: 'first_reward',
      icon: 'gift',
      name: 'はじめてのごほうび',
      description: 'ごほうび交換を1回以上利用',
      unlocked: redeemEvents.length >= 1,
    },
  ];
}
