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
    <div className="space-y-6">
      {/* Header & Member Switcher */}
      <section className="card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight">ごほうび交換</h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              貯めたポイント残高を使って交換できます。交換してもレベルや累計XPは減りません。
            </p>
          </div>
          {!isAdmin && (
            <button
              type="button"
              onClick={onRequestAdminUnlock}
              className="btn btn-primary shrink-0 px-4 py-2 text-xs"
            >
              <MinimalIcon name="lock" size={14} />
              親ロック解除して交換
            </button>
          )}
        </div>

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
                  className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                    active
                      ? 'border-[var(--text)] bg-[var(--surface-subtle)]'
                      : 'border-[var(--border)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <MemberAvatar avatar={k.avatar} color={k.color} size={34} />
                    <div>
                      <div className="text-sm font-bold">{k.name}</div>
                      <div className="font-display text-[11px] font-semibold" style={{ color: palette.hex }}>
                        LV.{String(k.level.level).padStart(2, '0')}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-lg font-bold">
                      {k.balance}
                      <span className="ml-0.5 text-[11px] font-normal text-[var(--text-muted)]">pt</span>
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rewards.map((reward) => {
            const balance = selectedKid?.balance ?? 0;
            const canAfford = selectedKid ? balance >= reward.cost : false;
            const progress = Math.min(100, Math.round((balance / Math.max(1, reward.cost)) * 100));
            const remaining = Math.max(0, reward.cost - balance);
            const activePalette = selectedKid ? KID_COLOR_PALETTES[selectedKid.color] : KID_COLOR_PALETTES.emerald;

            return (
              <article key={reward.id} className="card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="card-subtle flex h-11 w-11 items-center justify-center text-[var(--text)]">
                      <RewardVectorIcon icon={reward.icon} size={22} />
                    </div>
                    <div className="font-display text-lg font-bold">
                      {reward.cost}
                      <span className="ml-0.5 text-xs font-normal text-[var(--text-muted)]">pt</span>
                    </div>
                  </div>

                  <h3 className="mt-4 text-base font-bold">{reward.title}</h3>
                  {reward.description && (
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                      {reward.description}
                    </p>
                  )}
                </div>

                {selectedKid && (
                  <div className="mt-5">
                    <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium">
                      <span className="text-[var(--text-muted)]">{selectedKid.name}</span>
                      <span className={canAfford ? 'font-bold text-emerald-500' : 'text-[var(--text-muted)]'}>
                        {canAfford ? '交換できます' : `あと ${remaining} pt`}
                      </span>
                    </div>
                    <div className="progress-track">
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
                      className={`btn mt-4 w-full py-2 text-xs ${canAfford ? 'btn-primary' : ''}`}
                    >
                      {busyId === reward.id
                        ? '処理中...'
                        : canAfford
                          ? isAdmin
                            ? `${selectedKid.name} と交換する`
                            : '親ロック解除して交換'
                          : `あと ${remaining} pt`}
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
