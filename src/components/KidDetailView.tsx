import { ArrowLeft, Coins, Flame, Plus, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { KidDetailResponse } from '../../shared/types';
import { api } from '../lib/api';
import { KID_COLOR_PALETTES } from '../lib/theme';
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
      <div className="rpg-panel rounded-2xl p-10 text-center">
        <div className="text-lg font-bold text-slate-500 dark:text-slate-300">冒険の記録を読み込み中...</div>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="rpg-panel rounded-2xl p-8 text-center">
        <p className="text-rose-500 font-bold">{error || '冒険者が見つかりません'}</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          ギルドボードに戻る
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
        <button
          type="button"
          onClick={onBack}
          className="rpg-panel inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition hover:scale-[1.02]"
        >
          <ArrowLeft className="h-4 w-4" />
          ギルドボードに戻る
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
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-gradient-to-b from-amber-400 to-amber-500 px-3 py-2 text-xs font-extrabold text-slate-950 shadow transition hover:brightness-105 disabled:opacity-50"
              >
                <Plus className="h-3.5 w-3.5 stroke-[3]" />
                {pt}pt
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Adventurer Hero Card */}
      <section className="rpg-panel relative overflow-hidden rounded-3xl p-6">
        <div
          className="absolute inset-x-0 top-0 h-2"
          style={{ background: `linear-gradient(90deg, ${palette.barFrom}, ${palette.barTo})` }}
        />
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <div className="relative">
              <div
                className={`flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-100 text-5xl ring-4 dark:bg-slate-800 ${palette.ring}`}
              >
                {kid.avatar}
              </div>
              <span
                className={`font-pixel absolute -right-2 -bottom-2 rounded-xl bg-gradient-to-r px-2.5 py-1 text-xs font-bold text-white shadow-lg ${palette.badgeBg}`}
              >
                LV.{kid.level.level}
              </span>
            </div>
            <div>
              <h2 className="text-3xl font-extrabold">{kid.name}</h2>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className={`text-sm font-extrabold ${palette.accentText}`}>{kid.level.title}</span>
                {kid.streakDays >= 1 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-2.5 py-0.5 text-xs font-extrabold text-orange-600 dark:text-orange-300">
                    <Flame className="h-3.5 w-3.5 fill-current" />
                    {kid.streakDays}日連続
                  </span>
                )}
              </div>
              {kid.nfcTags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {kid.nfcTags.map((t) => (
                    <span
                      key={t.nfcId}
                      className="rounded-lg bg-slate-200/80 px-2 py-0.5 font-mono text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    >
                      NFC: {t.nfcId}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-center">
              <div className="flex items-center justify-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-300">
                <Coins className="h-3.5 w-3.5" />
                コイン残高
              </div>
              <div className="font-pixel tabular-nums mt-1 text-2xl font-bold text-amber-600 dark:text-amber-300">
                {kid.balance}
              </div>
            </div>
            <div className="rounded-2xl bg-indigo-500/10 px-4 py-3 text-center">
              <div className="text-xs font-bold text-indigo-600 dark:text-indigo-300">累計EXP</div>
              <div className="font-pixel tabular-nums mt-1 text-2xl font-bold text-indigo-600 dark:text-indigo-300">
                {kid.totalEarned}
              </div>
            </div>
            <div className="rounded-2xl bg-rose-500/10 px-4 py-3 text-center">
              <div className="text-xs font-bold text-rose-600 dark:text-rose-300">きょう</div>
              <div className="font-pixel tabular-nums mt-1 text-2xl font-bold text-rose-600 dark:text-rose-300">
                +{kid.todayPoints}
              </div>
            </div>
          </div>
        </div>

        {/* EXP Bar */}
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-amber-500" />
              EXP {kid.level.currentXp} / {kid.level.nextLevelXp}
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              Lv.{kid.level.level + 1} まであと {kid.level.nextLevelXp - kid.level.currentXp} pt
            </span>
          </div>
          <div className="relative h-4 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="xp-shimmer relative h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.max(4, kid.level.progressPercent)}%`,
                background: `linear-gradient(90deg, ${palette.barFrom}, ${palette.barTo})`,
              }}
            />
          </div>
        </div>
      </section>

      {/* Badges Wall */}
      <section className="rpg-panel rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-lg font-extrabold">
            <Trophy className="h-5 w-5 text-amber-500" />
            実績バッジ ({unlockedCount} / {kid.badges.length})
          </h3>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {kid.badges.map((b) => (
            <div
              key={b.id}
              className={`rounded-2xl border p-3 transition ${
                b.unlocked
                  ? 'border-amber-400/50 bg-amber-400/10 dark:bg-amber-400/12'
                  : 'border-slate-200/80 bg-slate-100/60 opacity-50 grayscale dark:border-slate-800 dark:bg-slate-900/40'
              }`}
            >
              <div className="text-2xl">{b.icon}</div>
              <div className="mt-1 text-sm font-extrabold">{b.name}</div>
              <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-400">{b.description}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Analytics Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rpg-panel rounded-2xl p-5 lg:col-span-2">
          <h3 className="mb-3 text-base font-extrabold">📅 日別ポイント推移（直近30日間・JST）</h3>
          <DetailLineChart
            series={detail.dailySeries}
            color={kid.color}
            todayDate={detail.todayDateJst}
            isDark={isDark}
          />
        </section>

        <section className="rpg-panel rounded-2xl p-5">
          <h3 className="mb-3 text-base font-extrabold">🕐 時間帯別アクティビティ（JST）</h3>
          <DetailBarChart
            labels={HOUR_LABELS}
            values={detail.hourlyPoints}
            barColor="rgba(56, 189, 248, 0.8)"
            isDark={isDark}
          />
        </section>

        <section className="rpg-panel rounded-2xl p-5">
          <h3 className="mb-3 text-base font-extrabold">📆 曜日別ポイント統計（JST）</h3>
          <DetailBarChart
            labels={WEEKDAY_LABELS}
            values={detail.weekdayPoints}
            barColor="rgba(251, 113, 133, 0.8)"
            isDark={isDark}
          />
        </section>
      </div>

      {/* History Log */}
      <section className="rpg-panel rounded-2xl p-5">
        <h3 className="mb-4 text-base font-extrabold">📜 クエスト履歴（最新60件）</h3>
        {detail.events.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">まだ記録がありません</p>
        ) : (
          <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
            {detail.events.map((ev) => (
              <div key={ev.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      {ev.createdAtJst}
                    </span>
                    <span className="rounded-md bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {ev.source}
                    </span>
                  </div>
                  <div className="mt-0.5 text-sm font-bold">
                    {ev.note || (ev.eventType === 'redeem' ? 'ご褒美交換' : 'クエスト達成')}
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span
                    className={`font-pixel tabular-nums text-base font-bold ${
                      ev.points >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-fuchsia-600 dark:text-fuchsia-400'
                    }`}
                  >
                    {ev.points > 0 ? `+${ev.points}` : ev.points}
                  </span>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => onUndo(ev.id)}
                      title="この記録を取り消す"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold text-slate-600 transition hover:border-rose-400 hover:text-rose-500 dark:border-slate-700 dark:text-slate-300"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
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
