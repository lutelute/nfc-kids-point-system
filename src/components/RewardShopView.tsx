import { useState } from 'react';
import type { KidDashboardStats, RewardRow } from '../../shared/types';
import { PixelAvatar, PixelChest, PixelCoin, PixelRewardIcon } from './PixelSprites';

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
    <div className="space-y-5">
      {/* Shopkeeper Header */}
      <section className="game-window p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="game-window-sm flex h-14 w-14 items-center justify-center">
              <PixelChest size={36} />
            </div>
            <div>
              <h2 className="font-game text-2xl font-bold">ご褒美ショップ</h2>
              <p className="mt-0.5 text-sm text-[var(--ink-sub)]">
                「いらっしゃい！ためたコインで すきなごほうびと こうかんしよう。<strong>レベルやEXPはへらないよ！</strong>」
              </p>
            </div>
          </div>

          {!isAdmin && (
            <button
              type="button"
              onClick={onRequestAdminUnlock}
              className="game-btn game-btn-gold shrink-0 px-4 py-2 text-sm"
            >
              親ロック解除して交換
            </button>
          )}
        </div>

        {/* Character Selector Bar */}
        {kids.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {kids.map((k) => {
              const active = selectedKid?.id === k.id;
              return (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setSelectedKidId(k.id)}
                  className={`flex cursor-pointer items-center justify-between border-2 px-3 py-2.5 text-left transition ${
                    active
                      ? 'border-[#d97706] bg-[#f6b823]/20 dark:border-[#fde047] dark:bg-[#f6b823]/15'
                      : 'border-[var(--win-inner)] bg-[var(--win-sub)] hover:border-[var(--win-border)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {active && <span className="font-game cursor-blink text-sm text-[#d97706] dark:text-[#fde047]">▶</span>}
                    <PixelAvatar avatar={k.avatar} size={32} />
                    <div>
                      <div className="font-game text-base font-bold">{k.name}</div>
                      <div className="font-game text-[11px] text-[var(--ink-sub)]">LV.{k.level.level}</div>
                    </div>
                  </div>
                  <div className="font-game tabular-nums flex items-center gap-1 text-lg font-bold text-[#b45309] dark:text-[#fde047]">
                    <PixelCoin size={16} />
                    {k.balance}G
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Shop Shelves */}
      {rewards.length === 0 ? (
        <div className="game-window font-game p-10 text-center text-[var(--ink-sub)]">
          まだ しなもの が ありません。「管理」タブから ご褒美を追加してください。
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rewards.map((reward) => {
            const balance = selectedKid?.balance ?? 0;
            const canAfford = selectedKid ? balance >= reward.cost : false;
            const progress = Math.min(100, Math.round((balance / Math.max(1, reward.cost)) * 100));
            const remaining = Math.max(0, reward.cost - balance);

            return (
              <article key={reward.id} className="game-window flex flex-col justify-between p-4">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="game-window-sm flex h-14 w-14 items-center justify-center">
                      <PixelRewardIcon icon={reward.icon} size={36} />
                    </div>
                    <div className="game-window-sm px-3 py-1.5 text-right">
                      <div className="font-game tabular-nums flex items-center gap-1 text-lg font-bold text-[#b45309] dark:text-[#fde047]">
                        <PixelCoin size={16} />
                        {reward.cost} G
                      </div>
                    </div>
                  </div>

                  <h3 className="font-game mt-3 text-lg font-bold">{reward.title}</h3>
                  {reward.description && (
                    <p className="mt-1 text-xs leading-relaxed text-[var(--ink-sub)]">{reward.description}</p>
                  )}
                </div>

                {selectedKid && (
                  <div className="mt-4">
                    <div className="font-game mb-1 flex items-center justify-between text-xs font-bold">
                      <span className="text-[var(--ink-sub)]">{selectedKid.name}</span>
                      <span
                        className={
                          canAfford
                            ? 'text-[#1b8a4b] dark:text-[#6ee7a0]'
                            : 'text-[#b45309] dark:text-[#fde047]'
                        }
                      >
                        {canAfford ? 'こうかんOK！' : `あと ${remaining} G`}
                      </span>
                    </div>
                    <div className="exp-track">
                      <div
                        className="exp-fill"
                        style={{
                          width: `${progress}%`,
                          backgroundColor: canAfford ? '#2fb86c' : '#f59e0b',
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
                      className={`game-btn mt-4 w-full py-2 text-sm ${canAfford ? 'game-btn-gold' : ''}`}
                    >
                      {busyId === reward.id
                        ? 'こうかんちゅう...'
                        : canAfford
                          ? isAdmin
                            ? `▶ ${selectedKid.name} に こうかんする`
                            : '親ロック解除して交換'
                          : `コインぶそく（あと ${remaining} G）`}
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
