import type { KidColor } from '../../shared/types';
import { MemberAvatar } from './ModernIcons';

export interface CelebrationState {
  id: number;
  kidName: string;
  avatar: string;
  color?: KidColor;
  points: number;
  note?: string;
  leveledUp?: boolean;
  newLevel?: number;
  levelTitle?: string;
  isRedeem?: boolean;
}

export function CelebrationOverlay({ celebration }: { celebration: CelebrationState | null }) {
  if (!celebration) return null;

  return (
    <div
      key={celebration.id}
      className="pointer-events-none fixed inset-x-0 top-16 z-50 flex justify-center px-4"
    >
      <div className="animate-toast card flex items-center gap-3.5 px-5 py-3 shadow-xl">
        <MemberAvatar avatar={celebration.avatar} color={celebration.color ?? 'amber'} size={40} />
        <div>
          {celebration.leveledUp ? (
            <>
              <div className="font-display text-[11px] font-bold tracking-widest text-amber-500 uppercase">
                LEVEL UP · LV.{celebration.newLevel}
              </div>
              <div className="text-sm font-bold">
                {celebration.kidName} が「{celebration.levelTitle}」にランクアップ！
              </div>
            </>
          ) : (
            <>
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-bold">{celebration.kidName}</span>
                <span
                  className={`font-display text-base font-bold ${
                    celebration.isRedeem ? 'text-rose-500' : 'text-emerald-500'
                  }`}
                >
                  {celebration.points > 0 ? `+${celebration.points} pt` : `${celebration.points} pt`}
                </span>
              </div>
              {celebration.note && (
                <div className="text-xs text-[var(--text-muted)]">{celebration.note}</div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
