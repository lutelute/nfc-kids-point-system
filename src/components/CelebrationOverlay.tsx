import { PixelAvatar, PixelCoin } from './PixelSprites';

export interface CelebrationState {
  id: number;
  kidName: string;
  avatar: string;
  points: number;
  note?: string;
  leveledUp?: boolean;
  newLevel?: number;
  levelTitle?: string;
  isRedeem?: boolean;
}

export function CelebrationOverlay({ celebration }: { celebration: CelebrationState | null }) {
  if (!celebration) return null;

  if (celebration.leveledUp) {
    return (
      <div
        key={celebration.id}
        className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4"
      >
        <div className="animate-pop-banner game-window flex items-center gap-4 px-5 py-4">
          <div className="game-window-sm flex h-16 w-16 items-center justify-center">
            <PixelAvatar avatar={celebration.avatar} size={48} />
          </div>
          <div>
            <div className="font-game text-sm font-bold text-[#d97706] dark:text-[#fde047]">
              ★ レベルアップ！！ ★
            </div>
            <div className="font-game mt-0.5 text-xl font-bold">
              {celebration.kidName} は LV.{celebration.newLevel} に なった！
            </div>
            <div className="font-game mt-0.5 text-xs text-[var(--ink-sub)]">
              しょうごう「{celebration.levelTitle}」 ・ +{celebration.points} PT かくとく！
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      key={celebration.id}
      className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4"
    >
      <div className="animate-pop-banner game-window flex items-center gap-3.5 px-5 py-3.5">
        <div className="game-window-sm flex h-12 w-12 items-center justify-center">
          <PixelAvatar avatar={celebration.avatar} size={36} />
        </div>
        <div className="font-game">
          <div className="flex items-center gap-2 text-base font-bold">
            <span className="cursor-blink text-[#d97706] dark:text-[#fde047]">▶</span>
            <span>{celebration.kidName}</span>
            <span
              className={`inline-flex items-center gap-1 ${
                celebration.isRedeem
                  ? 'text-[#be123c] dark:text-[#fda4af]'
                  : 'text-[#1b8a4b] dark:text-[#6ee7a0]'
              }`}
            >
              <PixelCoin size={16} />
              {celebration.points > 0 ? `+${celebration.points} PT` : `${celebration.points} G`}
            </span>
          </div>
          {celebration.note && (
            <div className="mt-0.5 text-xs text-[var(--ink-sub)]">{celebration.note}</div>
          )}
        </div>
      </div>
    </div>
  );
}
