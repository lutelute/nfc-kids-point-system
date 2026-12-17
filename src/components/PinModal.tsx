import { useState } from 'react';
import { PixelAvatar } from './PixelSprites';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="game-window relative w-full max-w-sm p-6">
        {dismissible && onClose && (
          <button
            type="button"
            onClick={onClose}
            className="game-btn absolute top-3 right-3 px-2 py-0.5 text-xs"
            aria-label="閉じる"
          >
            ×
          </button>
        )}

        <div className="game-window-sm mx-auto flex h-14 w-14 items-center justify-center">
          <PixelAvatar avatar="👑" size={38} />
        </div>
        <h2 className="font-game mt-3 text-center text-xl font-bold">{title}</h2>
        <p className="mt-1 text-center text-xs text-[var(--ink-sub)]">{description}</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <input
            type="password"
            inputMode="numeric"
            autoFocus
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="パスコード"
            className="game-input font-game w-full py-2.5 text-center text-xl tracking-[0.35em]"
          />

          {error && <p className="font-game text-center text-xs font-bold text-[#e8515d]">{error}</p>}
          {hint && <p className="font-game text-center text-[11px] text-[var(--ink-sub)]">{hint}</p>}

          <button
            type="submit"
            disabled={submitting || !pin.trim()}
            className="game-btn game-btn-gold w-full py-2.5 text-sm"
          >
            {submitting ? 'かくにんちゅう...' : '▶ ロック解除'}
          </button>
        </form>
      </div>
    </div>
  );
}
