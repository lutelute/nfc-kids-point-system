import type { KidDashboardStats } from '../../shared/types';
import { KID_COLOR_PALETTES } from '../lib/theme';
import { PixelAvatar, PixelCoin, PixelFlame } from './PixelSprites';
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
    <article className="game-window group flex flex-col p-4 transition-transform duration-100 hover:-translate-y-0.5">
      {/* Character Status Header */}
      <button
        type="button"
        onClick={() => onSelect(kid.id)}
        className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
      >
        <div className="flex min-w-0 items-center gap-3">
          {/* Framed Pixel Portrait */}
          <div className="relative shrink-0">
            <div className="game-window-sm flex h-16 w-16 items-center justify-center">
              <PixelAvatar avatar={kid.avatar} size={46} />
            </div>
            <span
              className={`font-game absolute -right-2 -bottom-2 border-2 border-[var(--win-border)] px-1.5 py-0.5 text-[11px] leading-none font-bold ${palette.tagClass}`}
            >
              LV.{kid.level.level}
            </span>
          </div>

          <div className="min-w-0">
            <div className="font-game flex items-center gap-1.5 text-xl font-bold">
              <span className="text-[#d97706] opacity-0 transition-opacity group-hover:opacity-100 dark:text-[#fde047]">
                ▶
              </span>
              <span className="truncate">{kid.name}</span>
            </div>
            <div className={`font-game text-xs font-bold ${palette.accentText}`}>
              {kid.level.title}
            </div>
            {kid.streakDays >= 2 && (
              <div className="font-game mt-1 inline-flex items-center gap-1 text-xs font-bold text-[#c2410c] dark:text-[#fdba74]">
                <PixelFlame size={14} />
                {kid.streakDays}日れんぞく
              </div>
            )}
          </div>
        </div>

        {/* Gold Coin Counter */}
        <div className="game-window-sm shrink-0 px-2.5 py-1.5 text-right">
          <div className="font-game text-[10px] text-[var(--ink-sub)]">もちコイン</div>
          <div className="font-game tabular-nums mt-0.5 flex items-center justify-end gap-1.5 text-xl font-bold text-[#b45309] dark:text-[#fde047]">
            <PixelCoin size={18} />
            <span>{kid.balance}</span>
            <span className="text-xs">G</span>
          </div>
        </div>
      </button>

      {/* Segmented Retro EXP Gauge */}
      <div className="mt-4">
        <div className="font-game mb-1 flex items-center justify-between text-xs font-bold">
          <span>
            EXP {kid.level.currentXp} / {kid.level.nextLevelXp}
          </span>
          <span className="tabular-nums text-[var(--ink-sub)]">
            つぎまで {kid.level.nextLevelXp - kid.level.currentXp}
          </span>
        </div>
        <div className="exp-track">
          <div
            className="exp-fill"
            style={{
              width: `${Math.max(4, kid.level.progressPercent)}%`,
              backgroundColor: palette.barColor,
            }}
          />
        </div>
      </div>

      {/* Classic Unified 4-Column RPG Stat Table */}
      <div className="game-window-sm mt-3.5 grid grid-cols-4 divide-x-2 divide-[var(--win-inner)] text-center">
        <div className="px-1 py-2">
          <div className="font-game text-[10px] text-[var(--ink-sub)]">きょう</div>
          <div className="font-game tabular-nums text-lg font-bold text-[#c81e30] dark:text-[#fda4af]">
            {kid.todayPoints}
          </div>
          <div className="font-game text-[10px] text-[var(--ink-sub)]">{kid.todayCount}かい</div>
        </div>
        <div className="px-1 py-2">
          <div className="font-game text-[10px] text-[var(--ink-sub)]">きのう</div>
          <div className="font-game tabular-nums text-lg font-bold text-[#b45309] dark:text-[#fde047]">
            {kid.yesterdayPoints}
          </div>
          <div className="font-game text-[10px] text-[var(--ink-sub)]">{kid.yesterdayCount}かい</div>
        </div>
        <div className="px-1 py-2">
          <div className="font-game text-[10px] text-[var(--ink-sub)]">7日間</div>
          <div className="font-game tabular-nums text-lg font-bold text-[#0369a1] dark:text-[#7dd3fc]">
            {kid.sevenDaysPoints}
          </div>
          <div className="font-game text-[10px] text-[var(--ink-sub)]">{kid.sevenDaysCount}かい</div>
        </div>
        <div className="px-1 py-2">
          <div className="font-game text-[10px] text-[var(--ink-sub)]">るいけい</div>
          <div className="font-game tabular-nums text-lg font-bold">
            {kid.totalEarned}
          </div>
          <div className="font-game text-[10px] text-[var(--ink-sub)]">{kid.totalCount}かい</div>
        </div>
      </div>

      {/* Earned Badges Strip */}
      {unlockedBadges.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {unlockedBadges.slice(0, 4).map((b) => (
            <span
              key={b.id}
              title={`${b.name}: ${b.description}`}
              className="game-window-sm font-game inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold"
            >
              <span>{b.icon}</span>
              <span>{b.name}</span>
            </span>
          ))}
          {unlockedBadges.length > 4 && (
            <span className="font-game text-[11px] font-bold text-[var(--ink-sub)]">
              ほか{unlockedBadges.length - 4}こ
            </span>
          )}
        </div>
      )}

      {/* Pixel-feel Trend Chart */}
      <button
        type="button"
        onClick={() => onSelect(kid.id)}
        className="game-window-sm mt-3 block w-full cursor-pointer p-2 text-left"
        aria-label={`${kid.name}のくわしい記録をみる`}
      >
        <MiniTrendChart series={kid.recentDaily} color={kid.color} todayDate={todayDate} isDark={isDark} />
      </button>

      {/* Admin Tactile 3D Arcade Buttons */}
      {isAdmin && !kioskMode && (
        <div className="mt-3 flex items-center gap-2 border-t-2 border-[var(--win-inner)] pt-3">
          <span className="font-game text-xs text-[var(--ink-sub)]">あげる:</span>
          {[1, 3, 5].map((pt) => (
            <button
              key={pt}
              type="button"
              disabled={isBusy}
              onClick={() => onQuickAdd(kid, pt)}
              className="game-btn game-btn-gold flex-1 py-1.5 text-sm"
            >
              +{pt}
            </button>
          ))}
        </div>
      )}
    </article>
  );
}
