import { useEffect, useState } from 'react';
import type { KidDetailResponse } from '../../shared/types';
import { api } from '../lib/api';
import { KID_COLOR_PALETTES } from '../lib/theme';
import { PixelAvatar, PixelCoin, PixelFlame } from './PixelSprites';
import { DetailBarChart, DetailLineChart } from './RpgCharts';

const HOUR_LABELS = Array.from({ length: 24 }, (_, h) => `${h}時`);
const WEEKDAY_LABELS = ['日', '月', '火', '水', '木', '金', '土'];

export function KidDetailView({
  kidId,
  isDark,
  isAdmin,
  refreshVersion,
  onBack,
  onQuickAdd,
  onUndo,
}: {
  kidId: string;
  isDark: boolean;
  isAdmin: boolean;
  refreshVersion: number;
  onBack: () => void;
  onQuickAdd: (kidId: string, kidName: string, points: number) => Promise<void>;
  onUndo: (eventId: number) => Promise<void>;
}) {
  const [detail, setDetail] = useState<KidDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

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
      <div className="game-window p-10 text-center">
        <div className="font-game text-lg font-bold">ぼうけんのきろく を よみこみちゅう...</div>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="game-window p-8 text-center">
        <p className="font-game font-bold text-[#e8515d]">{error || 'ぼうけんしゃが みつかりません'}</p>
        <button type="button" onClick={onBack} className="game-btn game-btn-gold mt-4 px-4 py-2 text-sm">
          ◀ もどる
        </button>
      </div>
    );
  }

  const { kid } = detail;
  const palette = KID_COLOR_PALETTES[kid.color];
  const unlockedCount = kid.badges.filter((b) => b.unlocked).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={onBack} className="game-btn px-4 py-2 text-sm">
          ◀ ギルドにもどる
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
                className="game-btn game-btn-gold px-3 py-1.5 text-sm"
              >
                +{pt}pt
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Hero Status Sheet */}
      <section className="game-window p-5">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="game-window-sm flex h-20 w-20 items-center justify-center">
                <PixelAvatar avatar={kid.avatar} size={58} />
              </div>
              <span
                className={`font-game absolute -right-2 -bottom-2 border-2 border-[var(--win-border)] px-2 py-0.5 text-xs font-bold ${palette.tagClass}`}
              >
                LV.{kid.level.level}
              </span>
            </div>

            <div>
              <h2 className="font-game text-3xl font-bold">{kid.name}</h2>
              <div className="mt-1 flex flex-wrap items-center gap-2.5">
                <span className={`font-game text-sm font-bold ${palette.accentText}`}>{kid.level.title}</span>
                {kid.streakDays >= 1 && (
                  <span className="font-game inline-flex items-center gap-1 text-xs font-bold text-[#c2410c] dark:text-[#fdba74]">
                    <PixelFlame size={14} />
                    {kid.streakDays}日れんぞく
                  </span>
                )}
              </div>
              {kid.nfcTags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {kid.nfcTags.map((t) => (
                    <span key={t.nfcId} className="game-window-sm px-2 py-0.5 font-mono text-[11px] text-[var(--ink-sub)]">
                      NFC: {t.nfcId}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="game-window-sm grid grid-cols-3 divide-x-2 divide-[var(--win-inner)] text-center">
            <div className="px-4 py-2.5">
              <div className="font-game text-[11px] text-[var(--ink-sub)]">もちコイン</div>
              <div className="font-game tabular-nums mt-1 flex items-center justify-center gap-1 text-xl font-bold text-[#b45309] dark:text-[#fde047]">
                <PixelCoin size={18} />
                {kid.balance}G
              </div>
            </div>
            <div className="px-4 py-2.5">
              <div className="font-game text-[11px] text-[var(--ink-sub)]">るいけいEXP</div>
              <div className="font-game tabular-nums mt-1 text-xl font-bold">{kid.totalEarned}</div>
            </div>
            <div className="px-4 py-2.5">
              <div className="font-game text-[11px] text-[var(--ink-sub)]">きょう</div>
              <div className="font-game tabular-nums mt-1 text-xl font-bold text-[#c81e30] dark:text-[#fda4af]">
                +{kid.todayPoints}
              </div>
            </div>
          </div>
        </div>

        {/* EXP Bar */}
        <div className="mt-5">
          <div className="font-game mb-1.5 flex items-center justify-between text-xs font-bold">
            <span>
              EXP {kid.level.currentXp} / {kid.level.nextLevelXp}
            </span>
            <span className="text-[var(--ink-sub)]">
              LV.{kid.level.level + 1} まであと {kid.level.nextLevelXp - kid.level.currentXp} PT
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
      </section>

      {/* Achievement Badges Wall */}
      <section className="game-window p-5">
        <div className="mb-3 flex items-center justify-between border-b-2 border-[var(--win-inner)] pb-2">
          <h3 className="font-game text-base font-bold">
            ▶ 実績バッジ ({unlockedCount} / {kid.badges.length})
          </h3>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {kid.badges.map((b) => (
            <div
              key={b.id}
              className={`game-window-sm p-3 ${
                b.unlocked
                  ? 'border-[#d97706] dark:border-[#fde047]'
                  : 'opacity-45 grayscale'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xl">{b.icon}</span>
                <span className="font-game text-[10px] font-bold text-[var(--ink-sub)]">
                  {b.unlocked ? 'GET!' : '???'}
                </span>
              </div>
              <div className="font-game mt-1.5 text-sm font-bold">{b.name}</div>
              <div className="mt-0.5 text-[11px] text-[var(--ink-sub)]">{b.description}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="game-window p-5 lg:col-span-2">
          <h3 className="font-game mb-3 text-base font-bold">▶ 日別ポイント推移（直近30日間・JST）</h3>
          <div className="game-window-sm p-3">
            <DetailLineChart
              series={detail.dailySeries}
              color={kid.color}
              todayDate={detail.todayDateJst}
              isDark={isDark}
            />
          </div>
        </section>

        <section className="game-window p-5">
          <h3 className="font-game mb-3 text-base font-bold">▶ 時間帯別アクティビティ（JST）</h3>
          <div className="game-window-sm p-3">
            <DetailBarChart
              labels={HOUR_LABELS}
              values={detail.hourlyPoints}
              barColor="#38bdf8"
              isDark={isDark}
            />
          </div>
        </section>

        <section className="game-window p-5">
          <h3 className="font-game mb-3 text-base font-bold">▶ 曜日別ポイント統計（JST）</h3>
          <div className="game-window-sm p-3">
            <DetailBarChart
              labels={WEEKDAY_LABELS}
              values={detail.weekdayPoints}
              barColor="#f6b823"
              isDark={isDark}
            />
          </div>
        </section>
      </div>

      {/* Event History */}
      <section className="game-window p-5">
        <h3 className="font-game mb-3 border-b-2 border-[var(--win-inner)] pb-2 text-base font-bold">
          ▶ ぼうけんのきろく（最新60件）
        </h3>
        {detail.events.length === 0 ? (
          <p className="font-game py-6 text-center text-sm text-[var(--ink-sub)]">まだ きろく が ありません</p>
        ) : (
          <div className="divide-y divide-[var(--win-inner)]">
            {detail.events.map((ev) => (
              <div key={ev.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <div className="font-game text-sm font-bold">
                    <span className="mr-1 text-[#d97706] dark:text-[#fde047]">▶</span>
                    {ev.note || (ev.eventType === 'redeem' ? 'ご褒美交換' : 'クエスト達成')}
                  </div>
                  <div className="font-game mt-0.5 text-[11px] text-[var(--ink-sub)]">
                    {ev.createdAtJst} ・ {ev.source.toUpperCase()}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`font-game tabular-nums text-base font-bold ${
                      ev.points >= 0
                        ? 'text-[#1b8a4b] dark:text-[#6ee7a0]'
                        : 'text-[#be123c] dark:text-[#fda4af]'
                    }`}
                  >
                    {ev.points > 0 ? `+${ev.points} PT` : `${ev.points} G`}
                  </span>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => void onUndo(ev.id)}
                      className="game-btn px-2 py-0.5 text-xs"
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
