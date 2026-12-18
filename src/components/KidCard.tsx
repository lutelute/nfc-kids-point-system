import type { KidDashboardStats } from '../../shared/types';
import { KID_COLOR_PALETTES } from '../lib/theme';
import { BadgeVectorIcon, MemberAvatar, MinimalIcon } from './ModernIcons';
import { MiniTrendChart } from './RpgCharts';

export function KidCard({
  kid,
  todayDate,
  isDark,
  isAdmin,
  kioskMode,
  busyKidId,
  onSelect,
  onCustomize,
  onQuickAdd,
}: {
  kid: KidDashboardStats;
  todayDate: string;
  isDark: boolean;
  isAdmin: boolean;
  kioskMode: boolean;
  busyKidId: string | null;
  onSelect: (kidId: string) => void;
  onCustomize: (kid: KidDashboardStats) => void;
  onQuickAdd: (kid: KidDashboardStats, points: number) => void;
}) {
  const palette = KID_COLOR_PALETTES[kid.color];
  const unlockedBadges = kid.badges.filter((b) => b.unlocked);
  const isBusy = busyKidId === kid.id;

  return (
    <article className="card group flex flex-col p-5 transition-colors duration-150 hover:border-[var(--border-strong)]">
      {/* Header */}
      <button
        type="button"
        onClick={() => onSelect(kid.id)}
        className="flex w-full cursor-pointer items-start justify-between gap-3 text-left"
      >
        <div className="flex min-w-0 items-center gap-3.5">
          <MemberAvatar avatar={kid.avatar} color={kid.color} size={46} />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate text-lg font-bold tracking-tight">{kid.name}</h3>
              <span className="text-[var(--text-faint)] transition-transform group-hover:translate-x-0.5">
                <MinimalIcon name="chevronRight" size={15} />
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
              <span className="font-display font-semibold" style={{ color: palette.hex }}>
                LV.{String(kid.level.level).padStart(2, '0')}
              </span>
              <span>{kid.level.title}</span>
              {kid.streakDays >= 2 && (
                <span className="inline-flex items-center gap-0.5 font-semibold text-amber-500">
                  <BadgeVectorIcon icon="streak" size={12} />
                  {kid.streakDays}日連続
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Usable Balance */}
        <div className="shrink-0 text-right">
          <div className="text-[11px] font-medium text-[var(--text-muted)]">使える残高</div>
          <div className="font-display mt-0.5 text-2xl leading-none font-bold">
            {kid.balance}
            <span className="ml-0.5 text-xs font-medium text-[var(--text-muted)]">pt</span>
          </div>
        </div>
      </button>

      {/* Precision XP Progress */}
      <div className="mt-5">
        <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-[var(--text-muted)]">
          <span className="font-display">
            XP {kid.level.currentXp} / {kid.level.nextLevelXp}
          </span>
          <span className="tabular-nums">次のレベルまであと {kid.level.nextLevelXp - kid.level.currentXp} pt</span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: `${Math.max(4, kid.level.progressPercent)}%`,
              backgroundColor: palette.hex,
            }}
          />
        </div>
      </div>

      {/* Clean Hairline Metrics Row */}
      <div className="mt-5 grid grid-cols-4 border-y border-[var(--border)] py-3 text-center">
        <div>
          <div className="text-[10px] font-medium text-[var(--text-muted)]">きょう</div>
          <div className="font-display mt-0.5 text-base font-bold">
            {kid.todayPoints > 0 ? `+${kid.todayPoints}` : '0'}
          </div>
        </div>
        <div className="border-l border-[var(--border)]">
          <div className="text-[10px] font-medium text-[var(--text-muted)]">きのう</div>
          <div className="font-display mt-0.5 text-base font-bold text-[var(--text-muted)]">
            {kid.yesterdayPoints}
          </div>
        </div>
        <div className="border-l border-[var(--border)]">
          <div className="text-[10px] font-medium text-[var(--text-muted)]">7日間</div>
          <div className="font-display mt-0.5 text-base font-bold text-[var(--text-muted)]">
            {kid.sevenDaysPoints}
          </div>
        </div>
        <div className="border-l border-[var(--border)]">
          <div className="text-[10px] font-medium text-[var(--text-muted)]">累計</div>
          <div className="font-display mt-0.5 text-base font-bold text-[var(--text-muted)]">
            {kid.totalEarned}
          </div>
        </div>
      </div>

      {/* Minimal Sparkline */}
      <button
        type="button"
        onClick={() => onSelect(kid.id)}
        className="mt-4 block w-full cursor-pointer text-left"
        aria-label={`${kid.name}の詳細を見る`}
      >
        <MiniTrendChart series={kid.recentDaily} color={kid.color} todayDate={todayDate} isDark={isDark} />
      </button>

      {/* Subtle Badge & Self-Customize Footer (single crisp row) */}
      <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
        <div className="flex min-w-0 items-center gap-1.5 overflow-hidden">
          {unlockedBadges.slice(0, 2).map((b) => (
            <span
              key={b.id}
              className="card-subtle inline-flex shrink-0 items-center gap-1 px-2 py-0.5 font-medium"
            >
              <span style={{ color: palette.hex }}>
                <BadgeVectorIcon icon={b.icon} size={11} />
              </span>
              {b.name}
            </span>
          ))}
          {unlockedBadges.length > 2 && (
            <span className="font-display shrink-0 text-[11px] text-[var(--text-faint)]">
              +{unlockedBadges.length - 2}
            </span>
          )}
        </div>
        {!kioskMode && (
          <button
            type="button"
            onClick={() => onCustomize(kid)}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
          >
            <MinimalIcon name="sparkles" size={12} />
            キャラ変更
          </button>
        )}
      </div>

      {/* Admin Quick Add Buttons */}
      {isAdmin && !kioskMode && (
        <div className="mt-4 flex items-center gap-2 border-t border-[var(--border)] pt-3.5">
          {[1, 3, 5].map((pt) => (
            <button
              key={pt}
              type="button"
              disabled={isBusy}
              onClick={() => onQuickAdd(kid, pt)}
              className="btn font-display flex-1 py-1.5 text-xs"
            >
              +{pt} pt
            </button>
          ))}
        </div>
      )}
    </article>
  );
}
