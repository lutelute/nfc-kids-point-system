import { Sparkles } from 'lucide-react';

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
        <div className="animate-float-pop animate-level-glow flex items-center gap-4 rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-indigo-950 via-purple-950 to-amber-950 px-6 py-4 text-white shadow-2xl">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-amber-300 bg-amber-400/20 text-4xl">
            {celebration.avatar}
          </div>
          <div>
            <div className="font-pixel flex items-center gap-1.5 text-sm font-bold text-amber-300">
              <Sparkles className="h-4 w-4" />
              LEVEL UP!!
            </div>
            <div className="mt-0.5 text-xl font-extrabold">
              {celebration.kidName} が Lv.{celebration.newLevel} になった！
            </div>
            <div className="mt-0.5 text-xs font-bold text-amber-200">
              称号「{celebration.levelTitle}」 ・ +{celebration.points} PT ゲット！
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
      <div
        className={`animate-float-pop flex items-center gap-3.5 rounded-2xl border-2 px-5 py-3.5 shadow-2xl ${
          celebration.isRedeem
            ? 'border-fuchsia-300 bg-gradient-to-r from-fuchsia-700 to-purple-700 text-white'
            : 'border-amber-300 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white'
        }`}
      >
        <span className="text-3xl">{celebration.avatar}</span>
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-base font-extrabold">{celebration.kidName}</span>
            <span
              className={`font-pixel text-lg font-bold ${
                celebration.isRedeem ? 'text-fuchsia-200' : 'text-amber-300'
              }`}
            >
              {celebration.points > 0 ? `+${celebration.points} PT` : `${celebration.points} COIN`}
            </span>
          </div>
          {celebration.note && (
            <div className="text-xs font-medium text-slate-200">{celebration.note}</div>
          )}
        </div>
      </div>
    </div>
  );
}
