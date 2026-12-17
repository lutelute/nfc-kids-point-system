import { ChevronRight, Coins, Flame, Plus, Sparkles } from 'lucide-react';
import type { KidDashboardStats } from '../../shared/types';
import { KID_COLOR_PALETTES } from '../lib/theme';
import { MiniTrendChart } from './RpgCharts';

export function KidCard({
  kid,
  todayDate,
  isDark,
  isAdmin,
  kioskMode,
  busyKidId,
  onSelect,
  onQuickAdd,
}: {
  kid: KidDashboardStats;
  todayDate: string;
  isDark: boolean;
  isAdmin: boolean;
  kioskMode: boolean;
  busyKidId: string | null;
  onSelect: (kidId: string) => void;
  onQuickAdd: (kid: KidDashboardStats, points: number) => void;
}) {
  const palette = KID_COLOR_PALETTES[kid.color];
  const unlockedBadges = kid.badges.filter((b) => b.unlocked);
  const isBusy = busyKidId === kid.id;

  return (
    <article
      className={`rpg-panel group relative flex flex-col overflow-hidden rounded-2xl p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl ${palette.glowShadow}`}
    >
      {/* Top gradient accent bar */}
      <div
        className="absolute inset-x-0 top-0 h-1.5"
        style={{ background: `linear-gradient(90deg, ${palette.barFrom}, ${palette.barTo})` }}
      />

      {/* Header: Avatar + Name + Level + Coins */}
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelect(kid.id)}
          className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
        >
          <div className="relative shrink-0">
            <div
              className={`flex h-15 w-15 items-center justify-center rounded-2xl bg-slate-100 text-3xl ring-2 dark:bg-slate-800/90 ${palette.ring}`}
            >
              {kid.avatar}
            </div>
            <span
              className={`font-pixel absolute -right-2 -bottom-2 rounded-lg bg-gradient-to-r px-2 py-0.5 text-[11px] font-bold text-white shadow-md ${palette.badgeBg}`}
            >
              LV.{kid.level.level}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate text-xl font-extrabold tracking-tight">{kid.name}</h3>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1" />
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
              <span className={`text-xs font-bold ${palette.accentText}`}>
                {kid.level.title}
              </span>
              {kid.streakDays >= 2 && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-orange-500/15 px-2 py-0.5 text-[11px] font-extrabold text-orange-600 dark:text-orange-300">
                  <Flame className="h-3 w-3 fill-current" />
                  {kid.streakDays}日連続
                </span>
              )}
            </div>
          </div>
        </button>

        {/* Spendable Coin Wallet */}
        <div className="shrink-0 rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-1.5 text-right dark:bg-amber-400/15">
          <div className="flex items-center justify-end gap-1 text-[10px] font-bold text-amber-700 dark:text-amber-300">
            <Coins className="h-3 w-3" />
            コイン残高
          </div>
          <div className="font-pixel tabular-nums text-xl font-bold text-amber-600 dark:text-amber-300">
            {kid.balance}
          </div>
        </div>
      </div>

      {/* EXP Progress Bar */}
      <div className="mt-4">
        <div className="mb-1 flex items-center justify-between text-xs font-bold">
          <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            EXP {kid.level.currentXp} / {kid.level.nextLevelXp}
          </span>
          <span className="tabular-nums text-slate-500 dark:text-slate-400">
            つぎのLvまであと {kid.level.nextLevelXp - kid.level.currentXp} pt
          </span>
        </div>
        <div className="relative h-3.5 w-full overflow-hidden rounded-full bg-slate-200/90 p-0.5 dark:bg-slate-800">
          <div
            className="xp-shimmer relative h-full rounded-full transition-all duration-500"
            style={{
              width: `${Math.max(4, kid.level.progressPercent)}%`,
              background: `linear-gradient(90deg, ${palette.barFrom}, ${palette.barTo})`,
            }}
          />
        </div>
      </div>

      {/* Key Period Stats */}
      <div className="mt-4 grid grid-cols-4 gap-2">
        <div className="rounded-xl bg-rose-500/10 px-2 py-2 text-center dark:bg-rose-500/15">
          <div className="tabular-nums text-lg font-extrabold text-rose-600 dark:text-rose-400">
            {kid.todayPoints}
          </div>
          <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300">きょう</div>
          <div className="text-[10px] text-slate-400">{kid.todayCount}回</div>
        </div>
        <div className="rounded-xl bg-amber-500/10 px-2 py-2 text-center dark:bg-amber-500/15">
          <div className="tabular-nums text-lg font-extrabold text-amber-600 dark:text-amber-400">
            {kid.yesterdayPoints}
          </div>
          <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300">きのう</div>
          <div className="text-[10px] text-slate-400">{kid.yesterdayCount}回</div>
        </div>
        <div className="rounded-xl bg-sky-500/10 px-2 py-2 text-center dark:bg-sky-500/15">
          <div className="tabular-nums text-lg font-extrabold text-sky-600 dark:text-sky-400">
            {kid.sevenDaysPoints}
          </div>
          <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300">7日間</div>
          <div className="text-[10px] text-slate-400">{kid.sevenDaysCount}回</div>
        </div>
        <div className="rounded-xl bg-indigo-500/10 px-2 py-2 text-center dark:bg-indigo-500/15">
          <div className="tabular-nums text-lg font-extrabold text-indigo-600 dark:text-indigo-300">
            {kid.totalEarned}
          </div>
          <div className="text-[10px] font-bold text-slate-600 dark:text-slate-300">累計EXP</div>
          <div className="text-[10px] text-slate-400">{kid.totalCount}回</div>
        </div>
      </div>

      {/* Unlocked Badges Preview */}
      {unlockedBadges.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {unlockedBadges.slice(0, 4).map((b) => (
            <span
              key={b.id}
              title={`${b.name}: ${b.description}`}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-xs font-bold"
            >
              <span>{b.icon}</span>
              <span className="text-[11px]">{b.name}</span>
            </span>
          ))}
          {unlockedBadges.length > 4 && (
            <span className="rounded-lg bg-slate-200/70 px-2 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              +{unlockedBadges.length - 4}
            </span>
          )}
        </div>
      )}

      {/* 14-day Mini Chart */}
      <button
        type="button"
        onClick={() => onSelect(kid.id)}
        className="mt-3 block w-full text-left"
        aria-label={`${kid.name}の詳細グラフを開く`}
      >
        <MiniTrendChart series={kid.recentDaily} color={kid.color} todayDate={todayDate} isDark={isDark} />
      </button>

      {/* Admin Quick Add Bar */}
      {isAdmin && !kioskMode && (
        <div className="mt-3 flex items-center gap-2 border-t border-slate-200/80 pt-3 dark:border-slate-700/60">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">クイック付与:</span>
          {[1, 3, 5].map((pt) => (
            <button
              key={pt}
              type="button"
              disabled={isBusy}
              onClick={() => onQuickAdd(kid, pt)}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-0.5 rounded-xl bg-gradient-to-b from-amber-400 to-amber-500 px-2.5 py-1.5 text-xs font-extrabold text-slate-950 shadow-sm transition hover:brightness-105 active:scale-95 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5 stroke-[3]" />
              {pt}pt
            </button>
          ))}
        </div>
      )}
    </article>
  );
}
