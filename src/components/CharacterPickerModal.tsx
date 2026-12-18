import { useState } from 'react';
import type { KidColor } from '../../shared/types';
import { AVATAR_CATALOG, COLOR_OPTIONS, KID_COLOR_PALETTES } from '../lib/theme';
import { AvatarGlyphPreview, MemberAvatar } from './ModernIcons';

export function CharacterPickerModal({
  kidName,
  initialAvatar,
  initialColor,
  level,
  levelTitle,
  onSave,
  onClose,
}: {
  kidName: string;
  initialAvatar: string;
  initialColor: KidColor;
  level: number;
  levelTitle: string;
  onSave: (avatar: string, color: KidColor) => Promise<void>;
  onClose: () => void;
}) {
  const [avatar, setAvatar] = useState(initialAvatar);
  const [color, setColor] = useState<KidColor>(initialColor);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const palette = KID_COLOR_PALETTES[color];

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      await onSave(avatar, color);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存に失敗しました');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="card relative max-h-[90vh] w-full max-w-lg overflow-y-auto p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          className="btn absolute top-4 right-4 h-8 w-8 text-xs"
          aria-label="閉じる"
        >
          ×
        </button>

        <h2 className="text-base font-bold">キャラ・カラーをえらぶ</h2>
        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
          好きなアイコンとテーマカラーにいつでも変更できます
        </p>

        {/* Live Preview Card */}
        <div className="card-subtle mt-4 flex items-center gap-4 p-4">
          <MemberAvatar avatar={avatar} color={color} size={56} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-lg font-bold">{kidName}</div>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <span className="font-display font-bold" style={{ color: palette.hex }}>
                LV.{String(level).padStart(2, '0')}
              </span>
              <span>{levelTitle}</span>
            </div>
            <div className="progress-track mt-2.5">
              <div className="progress-fill" style={{ width: '72%', backgroundColor: palette.hex }} />
            </div>
          </div>
        </div>

        {/* Color Swatches */}
        <div className="mt-5">
          <div className="mb-2 text-xs font-bold text-[var(--text-muted)]">カラー</div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {COLOR_OPTIONS.map((c) => {
              const p = KID_COLOR_PALETTES[c];
              const active = color === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border py-2.5 text-[11px] font-medium transition ${
                    active
                      ? 'border-[var(--text)] bg-[var(--surface-subtle)] font-bold'
                      : 'border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <span
                    className="h-5 w-5 rounded-full"
                    style={{
                      backgroundColor: p.hex,
                      boxShadow: active ? `0 0 0 2px var(--surface), 0 0 0 4px ${p.hex}` : 'none',
                    }}
                  />
                  <span>{p.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 16 Character Grid */}
        <div className="mt-5">
          <div className="mb-2 text-xs font-bold text-[var(--text-muted)]">キャラクター（16種類）</div>
          <div className="grid grid-cols-4 gap-2">
            {AVATAR_CATALOG.map((item) => {
              const active = avatar === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAvatar(item.id)}
                  className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border px-2 py-3 transition ${
                    active
                      ? 'border-[var(--text)] bg-[var(--surface-subtle)]'
                      : 'border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]'
                  }`}
                >
                  <span style={{ color: active ? palette.hex : 'currentColor' }}>
                    <AvatarGlyphPreview avatar={item.id} size={24} />
                  </span>
                  <span className={`text-[11px] ${active ? 'font-bold text-[var(--text)]' : ''}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {error && <p className="mt-3 text-center text-xs font-bold text-rose-500">{error}</p>}

        <div className="mt-6 flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} disabled={saving} className="btn px-4 py-2 text-xs">
            キャンセル
          </button>
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={saving}
            className="btn btn-primary px-6 py-2 text-xs"
          >
            {saving ? '保存中...' : 'これにする！'}
          </button>
        </div>
      </div>
    </div>
  );
}
