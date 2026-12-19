import { MAX_LEVEL } from '../../shared/rpg';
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
  compact = false,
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
  compact?: boolean;
  busyKidId: string | null;
  onSelect: (kidId: string) => void;
  onCustomize: (kid: KidDashboardStats) => void;
  onQuickAdd: (kid: KidDashboardStats, points: number) => void;
}) {
  const palette = KID_COLOR_PALETTES[kid.color];
  const unlockedBadges = kid.badges.filter((b) => b.unlocked);
  const isBusy = busyKidId === kid.id;
  const primaryTag = kid.nfcTags[0]?.nfcId;
  const remainingXp = Math.max(0, kid.level.nextLevelXp - kid.level.currentXp);

  if (compact) {
    return (
      <article className="card group relative flex flex-col overflow-hidden transition-colors duration-150 hover:border-[var(--border-strong)]">
        <div className="h-1 w-full" style={{ backgroundColor: palette.hex }} />

        <div className="flex flex-1 flex-col p-3">
          {/* Top Row: Avatar + Today Badge */}
          <div className="flex items-start justify-between gap-1.5">
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => (kioskMode ? onSelect(kid.id) : onCustomize(kid))}
                title={kioskMode ? `${kid.name}の詳細を見る` : 'タップしてアイコン・カラーを変更'}
                className="block cursor-pointer transition-transform active:scale-95"
              >
                <MemberAvatar avatar={kid.avatar} color={kid.color} size={42} />
              </button>
              {!kioskMode && (
                <button
                  type="button"
                  onClick={() => onCustomize(kid)}
                  aria-label="キャラ変更"
                  title="キャラ変更"
                  className="absolute -right-1 -bottom-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)] shadow-xs"
                >
                  <MinimalIcon name="pencil" size={9} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => onSelect(kid.id)}
              className="card-subtle shrink-0 cursor-pointer px-2 py-1 text-right transition active:scale-95"
            >
              <div className="text-[9px] leading-none font-medium text-[var(--text-muted)]">きょう</div>
              <div
                className="font-display mt-0.5 text-sm leading-tight font-bold"
                style={{ color: kid.todayPoints > 0 ? palette.hex : 'var(--text-muted)' }}
              >
                {kid.todayPoints > 0 ? `+${kid.todayPoints}` : '0'}
              </div>
            </button>
          </div>

          {/* Clickable Core Stats */}
          <button
            type="button"
            onClick={() => onSelect(kid.id)}
            className="mt-2.5 flex flex-1 cursor-pointer flex-col text-left"
          >
            <div className="flex items-center justify-between gap-1">
              <h3 className="truncate text-[13px] leading-snug font-bold tracking-tight">{kid.name}</h3>
              <span className="shrink-0 text-[var(--text-faint)]">
                <MinimalIcon name="chevronRight" size={13} />
              </span>
            </div>

            <div className="mt-0.5 flex min-w-0 items-center gap-1">
              <span
                className="font-display shrink-0 rounded-full px-1.5 py-0.5 text-[10px] leading-none font-bold"
                style={{ backgroundColor: palette.softBg, color: palette.hex }}
              >
                LV.{String(kid.level.level).padStart(2, '0')}
              </span>
              <span className="truncate text-[10px] font-semibold text-[var(--text-muted)]">
                {kid.level.title}
              </span>
            </div>

            {/* Prominent Point Balance */}
            <div className="mt-2 flex items-baseline justify-between gap-1">
              <span className="font-display inline-flex items-center gap-1 text-lg leading-none font-bold text-amber-500">
                <MinimalIcon name="coin" size={14} />
                {kid.balance.toLocaleString()}
                <span className="text-[10px] font-medium text-[var(--text-muted)]">pt</span>
              </span>
              {kid.streakDays >= 2 && (
                <span className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-bold text-orange-500">
                  <BadgeVectorIcon icon="streak" size={11} />
                  {kid.streakDays}日
                </span>
              )}
            </div>

            {/* Slim XP Progress + Mini Footer */}
            <div className="mt-auto pt-2">
              <div className="progress-track !h-[5px]">
                <div
                  className="progress-fill"
                  style={{
                    width: `${Math.max(4, kid.level.progressPercent)}%`,
                    backgroundColor: palette.hex,
                  }}
                />
              </div>
              <div className="mt-1 flex items-center justify-between gap-1 text-[10px] text-[var(--text-faint)] tabular-nums">
                <span className="truncate">7日 {kid.sevenDaysPoints}</span>
                <span className="shrink-0 font-medium">
                  {kid.level.level >= MAX_LEVEL ? 'MAX' : `あと${remainingXp}pt`}
                </span>
              </div>
            </div>
          </button>

          {/* Compact Admin Quick Add */}
          {isAdmin && !kioskMode && (
            <div className="mt-2.5 flex items-center gap-1 border-t border-[var(--border)] pt-2">
              {[1, 3, 5].map((pt) => (
                <button
                  key={pt}
                  type="button"
                  disabled={isBusy}
                  onClick={() => onQuickAdd(kid, pt)}
                  className="btn font-display flex-1 py-1 text-[11px]"
                >
                  +{pt}
                </button>
              ))}
            </div>
          )}
        </div>
      </article>
    );
  }

  return (
    <article className="card group relative flex flex-col overflow-hidden transition-colors duration-150 hover:border-[var(--border-strong)]">
      {/* Subtle NFC Card Top Accent */}
      <div className="h-1 w-full" style={{ backgroundColor: palette.hex }} />

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {/* Digital NFC Card Meta Strip */}
        <div className="mb-3.5 flex items-center justify-between gap-2 text-[11px] text-[var(--text-faint)]">
          <span className="font-display inline-flex items-center gap-1 font-medium tracking-wider uppercase">
            <span style={{ color: palette.hex }}>
              <MinimalIcon name="nfc" size={13} />
            </span>
            NFC CARD {primaryTag ? `· ${primaryTag}` : ''}
          </span>
          <span
            className="font-display inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold"
            style={{ backgroundColor: palette.softBg, color: palette.hex }}
          >
            LV.{String(kid.level.level).padStart(2, '0')} · {kid.level.title}
          </span>
        </div>

        {/* Hero Row: Prominent Tappable Character Icon + Name + Balance */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            {/* Big Avatar Icon with Direct Edit Badge */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => (kioskMode ? onSelect(kid.id) : onCustomize(kid))}
                title={kioskMode ? `${kid.name}の詳細を見る` : 'タップしてアイコン・カラーを変更'}
                className="block cursor-pointer transition-transform active:scale-95"
              >
                <MemberAvatar avatar={kid.avatar} color={kid.color} size={62} />
              </button>
              {!kioskMode && (
                <button
                  type="button"
                  onClick={() => onCustomize(kid)}
                  aria-label="キャラ変更"
                  title="キャラ変更"
                  className="absolute -right-1.5 -bottom-1.5 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)] shadow-sm transition hover:scale-110"
                >
                  <MinimalIcon name="pencil" size={11} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => onSelect(kid.id)}
              className="min-w-0 cursor-pointer text-left"
            >
              <div className="flex items-center gap-1">
                <h3 className="truncate text-lg font-bold tracking-tight">{kid.name}</h3>
                <span className="text-[var(--text-faint)] transition-transform group-hover:translate-x-0.5">
                  <MinimalIcon name="chevronRight" size={15} />
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-display inline-flex items-center gap-1 font-bold text-amber-500">
                  <MinimalIcon name="coin" size={14} />
                  {kid.balance.toLocaleString()}
                  <span className="text-[11px] font-medium text-[var(--text-muted)]">pt</span>
                </span>
                {kid.streakDays >= 2 && (
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-orange-500">
                    <BadgeVectorIcon icon="streak" size={12} />
                    {kid.streakDays}日
                  </span>
                )}
              </div>
            </button>
          </div>

          {/* Today Big Badge */}
          <button
            type="button"
            onClick={() => onSelect(kid.id)}
            className="card-subtle shrink-0 cursor-pointer px-3 py-2 text-right transition hover:opacity-85"
          >
            <div className="text-[10px] font-medium text-[var(--text-muted)]">きょう</div>
            <div
              className="font-display text-lg leading-tight font-bold"
              style={{ color: kid.todayPoints > 0 ? palette.hex : 'var(--text-muted)' }}
            >
              {kid.todayPoints > 0 ? `+${kid.todayPoints}` : '0'}
            </div>
          </button>
        </div>

        {/* Precision XP Progress */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-medium text-[var(--text-muted)]">
            <span className="font-display shrink-0">
              {kid.level.level >= MAX_LEVEL
                ? `LV.${MAX_LEVEL} MAX`
                : `XP ${kid.level.currentXp} / ${kid.level.nextLevelXp}`}
            </span>
            <span className="truncate tabular-nums">
              {kid.level.level >= MAX_LEVEL
                ? '最高階級到達！'
                : kid.level.nextRankTitle && kid.level.nextRankLevel === kid.level.level + 1
                  ? `つぎ: ${kid.level.nextRankTitle}（あと ${kid.level.nextLevelXp - kid.level.currentXp} pt）`
                  : `LV.${kid.level.level + 1} まであと ${kid.level.nextLevelXp - kid.level.currentXp} pt`}
            </span>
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

        {/* Clean 3-Column Metrics Row */}
        <div className="mt-4 grid grid-cols-3 border-y border-[var(--border)] py-2.5 text-center">
          <div>
            <div className="text-[10px] font-medium text-[var(--text-muted)]">きのう</div>
            <div className="font-display mt-0.5 text-sm font-bold text-[var(--text-muted)]">
              {kid.yesterdayPoints}
            </div>
          </div>
          <div className="border-l border-[var(--border)]">
            <div className="text-[10px] font-medium text-[var(--text-muted)]">7日間</div>
            <div className="font-display mt-0.5 text-sm font-bold text-[var(--text-muted)]">
              {kid.sevenDaysPoints}
            </div>
          </div>
          <div className="border-l border-[var(--border)]">
            <div className="text-[10px] font-medium text-[var(--text-muted)]">累計</div>
            <div className="font-display mt-0.5 text-sm font-bold">
              {kid.totalEarned.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Minimal Sparkline */}
        <button
          type="button"
          onClick={() => onSelect(kid.id)}
          className="mt-3.5 block w-full cursor-pointer text-left"
          aria-label={`${kid.name}の詳細を見る`}
        >
          <MiniTrendChart series={kid.recentDaily} color={kid.color} todayDate={todayDate} isDark={isDark} />
        </button>

        {/* Visual Icon Medals & Customize Bar */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {unlockedBadges.slice(0, 6).map((b) => (
              <span
                key={b.id}
                title={`${b.name}: ${b.description}`}
                className="flex h-7 w-7 items-center justify-center rounded-lg"
                style={{ backgroundColor: palette.softBg, color: palette.hex }}
              >
                <BadgeVectorIcon icon={b.icon} size={14} />
              </span>
            ))}
            {unlockedBadges.length === 0 && (
              <span className="text-[11px] text-[var(--text-faint)]">メダル未獲得</span>
            )}
          </div>
          {!kioskMode && (
            <button
              type="button"
              onClick={() => onCustomize(kid)}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-[var(--text-muted)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
            >
              <MinimalIcon name="sparkles" size={12} />
              アイコン
            </button>
          )}
        </div>

        {/* Admin Quick Add Buttons */}
        {isAdmin && !kioskMode && (
          <div className="mt-3.5 flex items-center gap-2 border-t border-[var(--border)] pt-3.5">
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
      </div>
    </article>
  );
}
