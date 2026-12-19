import { useEffect, useState } from 'react';
import { RANK_TIERS, totalXpForLevel } from '../../shared/rpg';
import type { KidDashboardStats, KidDetailResponse } from '../../shared/types';
import { api } from '../lib/api';
import { KID_COLOR_PALETTES } from '../lib/theme';
import { BadgeVectorIcon, MemberAvatar, MinimalIcon } from './ModernIcons';
import { DetailBarChart, DetailLineChart } from './RpgCharts';

const HOUR_LABELS = Array.from({ length: 24 }, (_, h) => `${h}時`);
const WEEKDAY_LABELS = ['日', '月', '火', '水', '木', '金', '土'];

export function KidDetailView({
  kidId,
  isDark,
  isAdmin,
  refreshVersion,
  onBack,
  onCustomize,
  onQuickAdd,
  onUndo,
}: {
  kidId: string;
  isDark: boolean;
  isAdmin: boolean;
  refreshVersion: number;
  onBack: () => void;
  onCustomize: (kid: KidDashboardStats) => void;
  onQuickAdd: (kidId: string, kidName: string, points: number) => Promise<void>;
  onUndo: (eventId: number) => Promise<void>;
}) {
  const [detail, setDetail] = useState<KidDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showAllRanks, setShowAllRanks] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api
      .getKidDetail(kidId)
      .then((res) => {
        if (active) setDetail(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : '読み込みに失敗しました');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [kidId, refreshVersion]);

  if (loading && !detail) {
    return (
      <div className="card p-12 text-center text-sm text-[var(--text-muted)]">
        読み込み中...
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="card p-10 text-center">
        <p className="text-sm font-bold text-rose-500">{error || 'メンバーが見つかりません'}</p>
        <button type="button" onClick={onBack} className="btn mt-4 px-4 py-2 text-xs">
          <MinimalIcon name="arrowLeft" size={14} />
          ホームへ戻る
        </button>
      </div>
    );
  }

  const { kid } = detail;
  const palette = KID_COLOR_PALETTES[kid.color];
  const unlockedCount = kid.badges.filter((b) => b.unlocked).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={onBack} className="btn px-3.5 py-2 text-xs">
          <MinimalIcon name="arrowLeft" size={14} />
          ホームに戻る
        </button>

        {isAdmin && (
          <div className="flex items-center gap-2">
            {[1, 3, 5, 10].map((pt) => (
              <button
                key={pt}
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onQuickAdd(kid.id, kid.name, pt);
                  } finally {
                    setBusy(false);
                  }
                }}
                className="btn btn-primary font-display px-3 py-1.5 text-xs"
              >
                +{pt} pt
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Profile Header */}
      <section className="card p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onCustomize(kid)}
              title="キャラ・カラーを変更"
              className="group relative cursor-pointer transition-transform hover:scale-105"
            >
              <MemberAvatar avatar={kid.avatar} color={kid.color} size={60} />
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-2xl font-bold tracking-tight">{kid.name}</h2>
                <button
                  type="button"
                  onClick={() => onCustomize(kid)}
                  className="btn px-2.5 py-1 text-[11px]"
                >
                  <MinimalIcon name="sparkles" size={12} />
                  キャラ変更
                </button>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-[var(--text-muted)]">
                <span className="font-display font-bold" style={{ color: palette.hex }}>
                  LV.{String(kid.level.level).padStart(2, '0')}
                </span>
                <span>{kid.level.title}</span>
                {kid.streakDays >= 1 && (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-500">
                    <BadgeVectorIcon icon="streak" size={12} />
                    {kid.streakDays}日連続
                  </span>
                )}
              </div>
              {kid.nfcTags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {kid.nfcTags.map((t) => (
                    <span key={t.nfcId} className="card-subtle px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                      {t.nfcId}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-[var(--border)] rounded-xl border border-[var(--border)]">
            <div className="px-5 py-3 text-center">
              <div className="text-[11px] text-[var(--text-muted)]">使える残高</div>
              <div className="font-display mt-0.5 text-2xl font-bold">
                {kid.balance}
                <span className="ml-0.5 text-xs font-normal text-[var(--text-muted)]">pt</span>
              </div>
            </div>
            <div className="px-5 py-3 text-center">
              <div className="text-[11px] text-[var(--text-muted)]">累計獲得</div>
              <div className="font-display mt-0.5 text-2xl font-bold">{kid.totalEarned}</div>
            </div>
            <div className="px-5 py-3 text-center">
              <div className="text-[11px] text-[var(--text-muted)]">きょう</div>
              <div className="font-display mt-0.5 text-2xl font-bold" style={{ color: palette.hex }}>
                +{kid.todayPoints}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <span className="font-display font-medium">
              XP {kid.level.currentXp} / {kid.level.nextLevelXp}
            </span>
            <span>
              {kid.level.nextRankTitle && kid.level.nextRankLevel === kid.level.level + 1
                ? `次の階級「${kid.level.nextRankTitle}」まであと ${kid.level.nextLevelXp - kid.level.currentXp} pt`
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
      </section>

      {/* 37-Tier Rank Ladder */}
      <section className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold">階級ランク一覧（全{RANK_TIERS.length}階級）</h3>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              現在 <strong style={{ color: palette.hex }}>LV.{String(kid.level.level).padStart(2, '0')} {kid.level.title}</strong>
              {kid.level.nextRankTitle && kid.level.nextRankLevel
                ? ` → 次の階級: LV.${String(kid.level.nextRankLevel).padStart(2, '0')} ${kid.level.nextRankTitle}`
                : '（最高階級に到達！）'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAllRanks((v) => !v)}
            className="btn px-3 py-1.5 text-xs"
          >
            {showAllRanks ? '現在地まわりだけ表示' : `全${RANK_TIERS.length}階級をすべて見る`}
          </button>
        </div>

        {(() => {
          const currentIdx = RANK_TIERS.reduce(
            (best, tier, idx) => (kid.level.level >= tier.minLevel ? idx : best),
            0,
          );
          const visibleTiers = showAllRanks
            ? RANK_TIERS
            : RANK_TIERS.slice(Math.max(0, currentIdx - 2), Math.min(RANK_TIERS.length, currentIdx + 6));

          return (
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {visibleTiers.map((tier) => {
                const tierIdx = RANK_TIERS.indexOf(tier);
                const isCurrent = tierIdx === currentIdx;
                const isCleared = tierIdx < currentIdx;
                const reqXp = totalXpForLevel(tier.minLevel);
                return (
                  <div
                    key={tier.minLevel}
                    className={`rounded-xl border px-3 py-2.5 transition ${
                      isCurrent
                        ? 'bg-[var(--surface-subtle)]'
                        : isCleared
                          ? 'border-[var(--border)] bg-[var(--surface-subtle)]/50'
                          : 'border-[var(--border)] opacity-55'
                    }`}
                    style={isCurrent ? { borderColor: palette.hex } : undefined}
                  >
                    <div className="flex items-center justify-between text-[10px]">
                      <span
                        className="font-display font-bold"
                        style={{ color: isCurrent || isCleared ? palette.hex : 'var(--text-muted)' }}
                      >
                        LV.{String(tier.minLevel).padStart(2, '0')}
                      </span>
                      <span className="font-display font-bold text-[var(--text-faint)]">
                        {isCurrent ? 'NOW' : isCleared ? 'CLEAR' : `${reqXp.toLocaleString()}pt`}
                      </span>
                    </div>
                    <div className="mt-1 truncate text-xs font-bold">{tier.title}</div>
                    <div className="text-[10px] text-[var(--text-faint)]">{tier.group}</div>
                  </div>
                );
              })}
            </div>
          );
        })()}
      </section>

      {/* Achievements Grid */}
      <section className="card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-bold">実績バッジ</h3>
          <span className="font-display text-xs text-[var(--text-muted)]">
            {unlockedCount} / {kid.badges.length}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {kid.badges.map((b) => (
            <div
              key={b.id}
              className={`rounded-xl border p-3.5 transition ${
                b.unlocked
                  ? 'border-[var(--border-strong)] bg-[var(--surface-subtle)]'
                  : 'border-[var(--border)] opacity-40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span style={{ color: b.unlocked ? palette.hex : 'var(--text-faint)' }}>
                  <BadgeVectorIcon icon={b.icon} size={18} />
                </span>
                {b.unlocked && (
                  <span className="font-display text-[10px] font-bold tracking-wider uppercase" style={{ color: palette.hex }}>
                    CLEAR
                  </span>
                )}
              </div>
              <div className="mt-2 text-xs font-bold">{b.name}</div>
              <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">{b.description}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6 lg:col-span-2">
          <h3 className="mb-4 text-sm font-bold">日別ポイント推移（直近30日）</h3>
          <DetailLineChart
            series={detail.dailySeries}
            color={kid.color}
            todayDate={detail.todayDateJst}
            isDark={isDark}
          />
        </section>

        <section className="card p-6">
          <h3 className="mb-4 text-sm font-bold">時間帯別</h3>
          <DetailBarChart
            labels={HOUR_LABELS}
            values={detail.hourlyPoints}
            barColor={palette.hex}
            isDark={isDark}
          />
        </section>

        <section className="card p-6">
          <h3 className="mb-4 text-sm font-bold">曜日別</h3>
          <DetailBarChart
            labels={WEEKDAY_LABELS}
            values={detail.weekdayPoints}
            barColor={palette.hex}
            isDark={isDark}
          />
        </section>
      </div>

      {/* History */}
      <section className="card p-6">
        <h3 className="mb-4 text-sm font-bold">履歴（最新60件）</h3>
        {detail.events.length === 0 ? (
          <p className="py-6 text-center text-xs text-[var(--text-muted)]">まだ記録がありません</p>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {detail.events.map((ev) => (
              <div key={ev.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium">
                    {(ev.note || (ev.eventType === 'redeem' ? 'ごほうび交換' : 'ポイント獲得'))
                      .replace(/\s*と交換$/, '')
                      .replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F]+\s*/u, '')
                      .trim()}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-[var(--text-muted)]">
                    <span>{ev.createdAtJst}</span>
                    <span className="uppercase">{ev.source}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`font-display text-sm font-bold ${
                      ev.points >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                    }`}
                  >
                    {ev.points > 0 ? `+${ev.points} pt` : `${ev.points} pt`}
                  </span>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => void onUndo(ev.id)}
                      className="btn px-2.5 py-1 text-[11px]"
                    >
                      取消
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
