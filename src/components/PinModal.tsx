import { useState } from 'react';
import { MinimalIcon } from './ModernIcons';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="card relative w-full max-w-sm p-6 shadow-2xl">
        {dismissible && onClose && (
          <button
            type="button"
            onClick={onClose}
            className="btn absolute top-4 right-4 h-7 w-7 text-xs"
            aria-label="閉じる"
          >
            ×
          </button>
        )}

        <div className="card-subtle mx-auto flex h-11 w-11 items-center justify-center">
          <MinimalIcon name="lock" size={18} />
        </div>
        <h2 className="mt-3.5 text-center text-base font-bold">{title}</h2>
        <p className="mt-1 text-center text-xs text-[var(--text-muted)]">{description}</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <input
            type="password"
            inputMode="numeric"
            autoFocus
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="パスコード"
            className="field font-display w-full py-2.5 text-center text-lg tracking-[0.35em]"
          />

          {error && <p className="text-center text-xs font-bold text-rose-500">{error}</p>}
          {hint && <p className="text-center text-[11px] text-[var(--text-faint)]">{hint}</p>}

          <button
            type="submit"
            disabled={submitting || !pin.trim()}
            className="btn btn-primary w-full py-2.5 text-xs"
          >
            {submitting ? '確認中...' : 'ロック解除'}
          </button>
        </form>
      </div>
    </div>
  );
}
