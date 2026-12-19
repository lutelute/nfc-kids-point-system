import { useState } from 'react';
import type { KidDashboardStats, RewardRow } from '../../shared/types';
import { KID_COLOR_PALETTES } from '../lib/theme';
import { MemberAvatar, MinimalIcon, RewardVectorIcon } from './ModernIcons';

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
    <div className="space-y-4 sm:space-y-6">
      {/* Header & Member Switcher */}
      <section className="card p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight sm:text-xl">ごほうび交換</h2>
            <p className="mt-0.5 text-[11px] text-[var(--text-muted)] sm:mt-1 sm:text-xs">
              残高を使って交換できます（レベルや累計XPは減りません）
            </p>
          </div>
          {!isAdmin && (
            <button
              type="button"
              onClick={onRequestAdminUnlock}
              className="btn btn-primary shrink-0 px-3.5 py-2 text-xs"
            >
              <MinimalIcon name="lock" size={14} />
              親ロック解除して交換
            </button>
          )}
        </div>

        {kids.length > 0 && (
          <div className="mt-3.5 grid grid-cols-2 gap-2 sm:mt-5 sm:gap-2.5 lg:grid-cols-4">
            {kids.map((k) => {
              const active = selectedKid?.id === k.id;
              const palette = KID_COLOR_PALETTES[k.color];
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setSelectedKidId(k.id)}
                  className={`flex min-w-0 cursor-pointer items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left transition sm:px-3.5 sm:py-2.5 ${
                    active
                      ? 'border-[var(--text)] bg-[var(--surface-subtle)]'
                      : 'border-[var(--border)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <MemberAvatar avatar={k.avatar} color={k.color} size={30} />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold sm:text-sm">{k.name}</div>
                      <div className="font-display text-[10px] font-semibold sm:text-[11px]" style={{ color: palette.hex }}>
                        LV.{String(k.level.level).padStart(2, '0')}
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-display text-sm font-bold sm:text-lg">
                      {k.balance.toLocaleString()}
                      <span className="ml-0.5 text-[10px] font-normal text-[var(--text-muted)] sm:text-[11px]">pt</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Rewards Grid */}
      {rewards.length === 0 ? (
        <div className="card p-10 text-center text-sm text-[var(--text-muted)]">
          ごほうびがまだ登録されていません。「設定」タブから追加できます。
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
          {rewards.map((reward) => {
            const balance = selectedKid?.balance ?? 0;
            const canAfford = selectedKid ? balance >= reward.cost : false;
            const progress = Math.min(100, Math.round((balance / Math.max(1, reward.cost)) * 100));
            const remaining = Math.max(0, reward.cost - balance);
            const activePalette = selectedKid ? KID_COLOR_PALETTES[selectedKid.color] : KID_COLOR_PALETTES.emerald;

            return (
              <article key={reward.id} className="card flex flex-col justify-between p-3 sm:p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="card-subtle flex h-9 w-9 shrink-0 items-center justify-center text-[var(--text)] sm:h-11 sm:w-11">
                      <RewardVectorIcon icon={reward.icon} size={19} />
                    </div>
                    <div className="font-display text-base font-bold sm:text-lg">
                      {reward.cost}
                      <span className="ml-0.5 text-[10px] font-normal text-[var(--text-muted)] sm:text-xs">pt</span>
                    </div>
                  </div>

                  <h3 className="mt-2.5 line-clamp-2 text-xs font-bold leading-snug sm:mt-4 sm:text-base">
                    {reward.title}
                  </h3>
                  {reward.description && (
                    <p className="mt-1 hidden text-xs leading-relaxed text-[var(--text-muted)] sm:block">
                      {reward.description}
                    </p>
                  )}
                </div>

                {selectedKid && (
                  <div className="mt-3 sm:mt-5">
                    <div className="mb-1 flex items-center justify-between gap-1 text-[10px] font-medium sm:mb-1.5 sm:text-[11px]">
                      <span className="truncate text-[var(--text-muted)]">{selectedKid.name}</span>
                      <span className={`shrink-0 ${canAfford ? 'font-bold text-emerald-500' : 'text-[var(--text-muted)]'}`}>
                        {canAfford ? '交換OK' : `あと${remaining}pt`}
                      </span>
                    </div>
                    <div className="progress-track !h-[5px] sm:!h-[6px]">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${progress}%`,
                          backgroundColor: canAfford ? '#10b981' : activePalette.hex,
                        }}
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
                      className={`btn mt-2.5 w-full py-1.5 text-[11px] sm:mt-4 sm:py-2 sm:text-xs ${canAfford ? 'btn-primary' : ''}`}
                    >
                      {busyId === reward.id ? (
                        '処理中...'
                      ) : canAfford ? (
                        isAdmin ? (
                          <>
                            <span className="sm:hidden">交換する</span>
                            <span className="hidden sm:inline">{selectedKid.name} と交換する</span>
                          </>
                        ) : (
                          <>
                            <span className="sm:hidden">ロック解除</span>
                            <span className="hidden sm:inline">親ロック解除して交換</span>
                          </>
                        )
                      ) : (
                        `あと ${remaining} pt`
                      )}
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
