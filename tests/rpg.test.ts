import { describe, expect, it } from 'vitest';
import {
  MAX_LEVEL,
  RANK_TIERS,
  buildDailySeries,
  calculateLevelProgress,
  calculateStreakDays,
  evaluateBadges,
  getJstParts,
  shiftJstDateKey,
  totalXpForLevel,
} from '../shared/rpg';

describe('RPG level & progression engine', () => {
  it('calculates levels and progressive EXP thresholds accurately', () => {
    const lv1 = calculateLevelProgress(0);
    expect(lv1.level).toBe(1);
    expect(lv1.currentXp).toBe(0);
    expect(lv1.nextLevelXp).toBe(15);
    expect(lv1.title).toBe('ルーキー');

    const lv2 = calculateLevelProgress(15);
    expect(lv2.level).toBe(2);
    expect(lv2.currentXp).toBe(0);
    expect(lv2.nextLevelXp).toBe(25);

    const lv3 = calculateLevelProgress(40);
    expect(lv3.level).toBe(3);
    expect(lv3.title).toBe('チャレンジャー');
    expect(lv3.nextRankTitle).toBe('ランナー');

    const lv5 = calculateLevelProgress(120);
    expect(lv5.level).toBe(5);
    expect(lv5.title).toBe('スプリンター');

    const lv17 = calculateLevelProgress(1537);
    expect(lv17.level).toBe(17);
    expect(lv17.title).toBe('サファイア');
    expect(lv17.nextRankTitle).toBe('ルビー');
  });

  it('supports progression up to LV.999 across all 75 rank tiers without overflowing', () => {
    expect(MAX_LEVEL).toBe(999);
    expect(RANK_TIERS).toHaveLength(75);
    expect(RANK_TIERS[0].minLevel).toBe(1);
    expect(RANK_TIERS[RANK_TIERS.length - 1].minLevel).toBe(MAX_LEVEL);
    for (let i = 1; i < RANK_TIERS.length; i++) {
      expect(RANK_TIERS[i].minLevel).toBeGreaterThan(RANK_TIERS[i - 1].minLevel);
    }

    const lv100 = calculateLevelProgress(totalXpForLevel(100));
    expect(lv100.level).toBe(100);
    expect(lv100.title).toBe('センチュリオン');
    expect(lv100.currentXp).toBe(0);
    expect(lv100.nextRankLevel).toBe(110);

    const lv500 = calculateLevelProgress(totalXpForLevel(500));
    expect(lv500.level).toBe(500);
    expect(lv500.title).toBe('ハーフミレニアム');

    const lv777 = calculateLevelProgress(totalXpForLevel(777));
    expect(lv777.level).toBe(777);
    expect(lv777.title).toBe('ラッキー 777');

    const lv999 = calculateLevelProgress(totalXpForLevel(999));
    expect(lv999.level).toBe(MAX_LEVEL);
    expect(lv999.title).toBe('エターナル 999');
    expect(lv999.progressPercent).toBe(100);
    expect(lv999.nextRankLevel).toBeNull();
    expect(lv999.nextRankTitle).toBeNull();

    const overflow = calculateLevelProgress(999_999);
    expect(overflow.level).toBe(MAX_LEVEL);
    expect(overflow.title).toBe('エターナル 999');
    expect(overflow.progressPercent).toBe(100);
    expect(overflow.nextRankTitle).toBeNull();
    expect(overflow.totalXp).toBe(999_999);
  });

  it('computes JST dates and exact 3-day / 7-day boundaries without timezone drift', () => {
    // 2026-12-17 15:30:00Z == 2026-12-18 00:30:00 JST
    const utcNow = new Date('2026-12-17T15:30:00.000Z');
    const parts = getJstParts(utcNow);
    expect(parts.dateKey).toBe('2026/12/18');
    expect(parts.hour).toBe(0);
    expect(shiftJstDateKey(utcNow, -1)).toBe('2026/12/17');
    expect(shiftJstDateKey(utcNow, -2)).toBe('2026/12/16');
  });

  it('zero-fills missing days in daily series and ignores redemptions', () => {
    const now = new Date('2026-12-18T03:00:00.000Z'); // 12:00 JST
    const series = buildDailySeries(
      [
        { points: 5, event_type: 'earn', created_at: '2026-12-16T01:00:00.000Z' },
        { points: -10, event_type: 'redeem', created_at: '2026-12-17T01:00:00.000Z' },
        { points: 3, event_type: 'earn', created_at: '2026-12-18T01:00:00.000Z' },
      ],
      now,
      3,
    );
    expect(series).toEqual([
      { date: '2026/12/16', points: 5, count: 1 },
      { date: '2026/12/17', points: 0, count: 0 },
      { date: '2026/12/18', points: 3, count: 1 },
    ]);
  });

  it('calculates streak days and unlocks badges properly', () => {
    const now = new Date('2026-12-18T03:00:00.000Z');
    const events = [
      { points: 5, event_type: 'earn' as const, created_at: '2026-12-15T22:00:00.000Z' }, // 12/16 07:00 JST (early bird!)
      { points: 6, event_type: 'earn' as const, created_at: '2026-12-17T02:00:00.000Z' }, // 12/17 11:00 JST
      { points: 10, event_type: 'earn' as const, created_at: '2026-12-18T02:00:00.000Z' }, // 12/18 11:00 JST
      { points: -15, event_type: 'redeem' as const, created_at: '2026-12-18T02:30:00.000Z' },
    ];
    const streak = calculateStreakDays(events, now);
    expect(streak).toBe(3);

    const badges = evaluateBadges(events, 21, streak);
    const unlockedIds = badges.filter((b) => b.unlocked).map((b) => b.id);
    expect(unlockedIds).toContain('first_quest');
    expect(unlockedIds).toContain('streak_3');
    expect(unlockedIds).toContain('daily_10');
    expect(unlockedIds).toContain('early_bird');
    expect(unlockedIds).toContain('big_bonus');
    expect(unlockedIds).toContain('first_reward');
    expect(unlockedIds).not.toContain('total_50');
  });
});
