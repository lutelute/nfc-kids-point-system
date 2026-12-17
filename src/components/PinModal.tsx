import { Lock, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';

export function PinModal({
  title,
  description,
  hint,
  onSubmit,
  onClose,
  dismissible = true,
}: {
  title: string;
  description: string;
  hint?: string;
  onSubmit: (pin: string) => Promise<void>;
  onClose?: () => void;
  dismissible?: boolean;
}) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(pin.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'パスコードが正しくありません');
      setPin('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="rpg-panel relative w-full max-w-sm rounded-3xl p-6 shadow-2xl">
        {dismissible && onClose && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
            aria-label="閉じる"
          >
            <X className="h-5 w-5" />
          </button>
        )}

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-500">
          <Lock className="h-7 w-7" />
        </div>
        <h2 className="mt-3 text-center text-xl font-extrabold">{title}</h2>
        <p className="mt-1 text-center text-xs text-slate-600 dark:text-slate-300">{description}</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <input
            type="password"
            inputMode="numeric"
            autoFocus
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="パスコードを入力"
            className="w-full rounded-xl border-2 border-slate-300 bg-white px-4 py-3 text-center font-mono text-xl tracking-[0.35em] focus:border-amber-400 focus:outline-none dark:border-slate-700 dark:bg-slate-900"
          />

          {error && <p className="text-center text-xs font-bold text-rose-500">{error}</p>}
          {hint && <p className="text-center text-[11px] text-slate-400">{hint}</p>}

          <button
            type="submit"
            disabled={submitting || !pin.trim()}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-3 text-sm font-extrabold text-slate-950 shadow-lg transition hover:brightness-105 disabled:opacity-50"
          >
            <ShieldCheck className="h-4 w-4" />
            {submitting ? '確認中...' : 'ロック解除'}
          </button>
        </form>
      </div>
    </div>
  );
}
