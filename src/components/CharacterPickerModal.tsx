import { useState } from 'react';
import type { KidColor } from '../../shared/types';
import { ART_AVATAR_CATALOG, AVATAR_CATALOG, COLOR_OPTIONS, KID_COLOR_PALETTES } from '../lib/theme';
import { AvatarGlyphPreview, MemberAvatar, MinimalIcon } from './ModernIcons';

type PickerTab = 'art' | 'simple' | 'photo';

/**
 * 選択した画像・写真を中央トリミング＆160x160の軽量 Data URL に圧縮変換する
 */
async function resizeImageToDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('画像を読み込めませんでした'));
      el.src = objectUrl;
    });

    const size = 160;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('画像処理に失敗しました');

    const minSide = Math.min(img.width, img.height);
    const sx = (img.width - minSide) / 2;
    const sy = (img.height - minSide) / 2;
    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

    let dataUrl = canvas.toDataURL('image/webp', 0.84);
    if (!dataUrl.startsWith('data:image/webp')) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    }
    if (dataUrl.length > 62_000) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.65);
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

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
  const [tab, setTab] = useState<PickerTab>(() => {
    if (initialAvatar.startsWith('data:image/')) return 'photo';
    if (initialAvatar.startsWith('art:')) return 'art';
    return 'art';
  });
  const [avatar, setAvatar] = useState(initialAvatar);
  const [color, setColor] = useState<KidColor>(initialColor);
  const [saving, setSaving] = useState(false);
  const [processingPhoto, setProcessingPhoto] = useState(false);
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="card relative max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-b-none p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-2xl sm:rounded-b-2xl sm:p-6">
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          className="btn absolute top-4 right-4 h-8 w-8 text-xs"
          aria-label="閉じる"
        >
          ×
        </button>

        <h2 className="flex items-center gap-2 text-base font-bold">
          <MinimalIcon name="sparkles" size={16} />
          アイコン・カラーをえらぶ
        </h2>
        <p className="mt-0.5 text-xs text-[var(--text-muted)]">
          イラスト・シンプルアイコン・好きな写真からいつでも変更できます
        </p>

        {/* Live Preview Card */}
        <div className="card-subtle mt-4 flex items-center gap-4 p-4">
          <MemberAvatar avatar={avatar} color={color} size={60} />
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
          <div className="mb-2 text-xs font-bold text-[var(--text-muted)]">テーマカラー</div>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {COLOR_OPTIONS.map((c) => {
              const p = KID_COLOR_PALETTES[c];
              const active = color === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border py-2 text-[11px] font-medium transition ${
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

        {/* Icon Style Tabs */}
        <div className="mt-5 flex rounded-xl bg-[var(--surface-subtle)] p-1">
          {(
            [
              { id: 'art', label: 'イラスト (16)' },
              { id: 'simple', label: 'シンプル (16)' },
              { id: 'photo', label: '写真・画像' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex-1 cursor-pointer rounded-lg py-1.5 text-xs font-bold transition ${
                tab === t.id
                  ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        {tab === 'art' && (
          <div className="mt-3 grid grid-cols-4 gap-2">
            {ART_AVATAR_CATALOG.map((item) => {
              const active = avatar === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAvatar(item.id)}
                  className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border px-2 py-2.5 transition ${
                    active
                      ? 'border-[var(--text)] bg-[var(--surface-subtle)]'
                      : 'border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]'
                  }`}
                >
                  <AvatarGlyphPreview avatar={item.id} size={34} />
                  <span className={`text-[11px] ${active ? 'font-bold text-[var(--text)]' : ''}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {tab === 'simple' && (
          <div className="mt-3 grid grid-cols-4 gap-2">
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
        )}

        {tab === 'photo' && (
          <div className="mt-4 rounded-xl border border-dashed border-[var(--border-strong)] p-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--surface-subtle)] text-[var(--text-muted)]">
              <MinimalIcon name="camera" size={22} />
            </div>
            <p className="mt-3 text-xs font-bold">iPhone・PC の写真やキャラ画像をそのままアイコンに</p>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">
              自動で正方形にトリミング＆軽量化されます（amiibo の写真や自分の写真もOK）
            </p>
            <label className="btn btn-primary mt-4 px-5 py-2 text-xs">
              <MinimalIcon name="camera" size={14} />
              {processingPhoto ? '読み込み中...' : '写真・画像をえらぶ'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={processingPhoto}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setProcessingPhoto(true);
                  setError(null);
                  try {
                    const dataUrl = await resizeImageToDataUrl(file);
                    setAvatar(dataUrl);
                  } catch (err) {
                    setError(err instanceof Error ? err.message : '画像の読み込みに失敗しました');
                  } finally {
                    setProcessingPhoto(false);
                  }
                }}
              />
            </label>
          </div>
        )}

        {error && <p className="mt-3 text-center text-xs font-bold text-rose-500">{error}</p>}

        <div className="mt-6 flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} disabled={saving} className="btn px-4 py-2 text-xs">
            キャンセル
          </button>
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={saving || processingPhoto}
            className="btn btn-primary px-6 py-2 text-xs"
          >
            {saving ? '保存中...' : 'これにする！'}
          </button>
        </div>
      </div>
    </div>
  );
}
