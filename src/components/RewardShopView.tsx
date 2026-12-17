import { Coins, Gift, Lock, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { KidDashboardStats, RewardRow } from '../../shared/types';
import { KID_COLOR_PALETTES } from '../lib/theme';

export function RewardShopView({
  kids,
  rewards,
  isAdmin,
  onRequestAdminUnlock,
  onRedeem,
}: {
  kids: KidDashboardStats[];
  rewards: RewardRow[];
  isAdmin: boolean;
  onRequestAdminUnlock: () => void;
  onRedeem: (reward: RewardRow, kid: KidDashboardStats) => Promise<void>;
}) {
  const [selectedKidId, setSelectedKidId] = useState<string>(kids[0]?.id ?? '');
  const [busyId, setBusyId] = useState<string | null>(null);

  const selectedKid = kids.find((k) => k.id === selectedKidId) ?? kids[0];

  return (
    <div className="space-y-6">
      {/* Shop Banner */}
      <section className="rpg-panel rpg-gold-border rounded-3xl p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="font-pixel flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-300">
              <Sparkles className="h-4 w-4" />
              GUILD REWARD SHOP
            </div>
            <h2 className="mt-1 text-2xl font-extrabold">🎁 ご褒美ショップ</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              コインを使ってご褒美と交換しよう！交換しても <strong>レベルや累計EXPは減りません</strong>。
            </p>
          </div>
          {!isAdmin && (
            <button
              type="button"
              onClick={onRequestAdminUnlock}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-400/15 px-4 py-2.5 text-sm font-extrabold text-amber-700 transition hover:bg-amber-400/25 dark:text-amber-300"
            >
              <Lock className="h-4 w-4" />
              親ロック解除して交換する
            </button>
          )}
        </div>

        {/* Kid Wallet Selector */}
        {kids.length > 0 && (
          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {kids.map((k) => {
              const active = selectedKid?.id === k.id;
              const palette = KID_COLOR_PALETTES[k.color];
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setSelectedKidId(k.id)}
                  className={`flex cursor-pointer items-center justify-between rounded-2xl border-2 px-4 py-3 text-left transition ${
                    active
                      ? `border-amber-400 bg-amber-400/15 shadow-md`
                      : 'border-slate-200/80 bg-white/60 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{k.avatar}</span>
                    <div>
                      <div className="font-extrabold">{k.name}</div>
                      <div className={`text-[11px] font-bold ${palette.accentText}`}>LV.{k.level.level}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-pixel tabular-nums flex items-center gap-1 text-lg font-bold text-amber-600 dark:text-amber-300">
                      <Coins className="h-4 w-4" />
                      {k.balance}
                    </div>
                    <div className="text-[10px] text-slate-500">使えるコイン</div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Reward Items Grid */}
      {rewards.length === 0 ? (
        <div className="rpg-panel rounded-2xl p-10 text-center text-slate-500">
          ご褒美がまだ登録されていません。「管理」タブから追加できます。
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rewards.map((reward) => {
            const balance = selectedKid?.balance ?? 0;
            const canAfford = selectedKid ? balance >= reward.cost : false;
            const progress = Math.min(100, Math.round((balance / Math.max(1, reward.cost)) * 100));
            const remaining = Math.max(0, reward.cost - balance);

            return (
              <article
                key={reward.id}
                className="rpg-panel flex flex-col justify-between rounded-2xl p-5 transition hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/15 text-3xl ring-1 ring-amber-400/40">
                      {reward.icon}
                    </div>
                    <div className="rounded-xl bg-amber-400/15 px-3 py-1.5 text-right">
                      <div className="font-pixel tabular-nums flex items-center gap-1 text-base font-bold text-amber-600 dark:text-amber-300">
                        <Coins className="h-4 w-4" />
                        {reward.cost}
                      </div>
                    </div>
                  </div>
                  <h3 className="mt-3 text-lg font-extrabold">{reward.title}</h3>
                  {reward.description && (
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {reward.description}
                    </p>
                  )}
                </div>

                {selectedKid && (
                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-500 dark:text-slate-400">{selectedKid.name} の達成度</span>
                      <span className={canAfford ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-300'}>
                        {canAfford ? '交換できるよ！' : `あと ${remaining} コイン`}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          canAfford
                            ? 'bg-gradient-to-r from-emerald-400 to-teal-500'
                            : 'bg-gradient-to-r from-amber-400 to-orange-500'
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <button
                      type="button"
                      disabled={!canAfford || busyId === reward.id}
                      onClick={async () => {
                        if (!isAdmin) {
                          onRequestAdminUnlock();
                          return;
                        }
                        setBusyId(reward.id);
                        try {
                          await onRedeem(reward, selectedKid);
                        } finally {
                          setBusyId(null);
                        }
                      }}
                      className={`mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold transition ${
                        canAfford
                          ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 shadow-md hover:brightness-105 active:scale-[0.98]'
                          : 'cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
                      }`}
                    >
                      <Gift className="h-4 w-4" />
                      {busyId === reward.id
                        ? '交換中...'
                        : canAfford
                          ? isAdmin
                            ? `${selectedKid.name} に交換する`
                            : '親ロック解除して交換'
                          : `コイン不足（あと${remaining}）`}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
