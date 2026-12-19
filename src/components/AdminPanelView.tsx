import { useMemo, useState } from 'react';
import { parseLegacySheetsCsv } from '../../shared/csv';
import type { KidColor, KidDashboardStats, RewardRow } from '../../shared/types';
import { api } from '../lib/api';
import { AVATAR_PRESETS, COLOR_OPTIONS, KID_COLOR_PALETTES, REWARD_ICON_PRESETS } from '../lib/theme';
import { AvatarGlyphPreview, MemberAvatar, MinimalIcon, RewardVectorIcon } from './ModernIcons';

const QUICK_ACTIVITIES = [
  { label: 'はみがき', points: 1 },
  { label: '音読・読書', points: 2 },
  { label: 'お手伝い', points: 3 },
  { label: '宿題完了', points: 5 },
  { label: '特別ボーナス', points: 10 },
];

export function AdminPanelView({
  kids,
  rewards,
  isAdmin,
  apiKeyConfigured,
  onRequestAdminUnlock,
  onRefresh,
  onSimulatedNfcSuccess,
}: {
  kids: KidDashboardStats[];
  rewards: RewardRow[];
  isAdmin: boolean;
  apiKeyConfigured: boolean;
  onRequestAdminUnlock: () => void;
  onRefresh: () => Promise<void>;
  onSimulatedNfcSuccess: (res: {
    eventId: number;
    points: number;
    note?: string;
    kid: { name: string; avatar: string; level: number; title: string; leveledUp: boolean };
  }) => void;
}) {
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [manualKidId, setManualKidId] = useState(kids[0]?.id ?? '');
  const [manualPoints, setManualPoints] = useState(1);
  const [manualNote, setManualNote] = useState('');

  const [newKidName, setNewKidName] = useState('');
  const [newKidAvatar, setNewKidAvatar] = useState('art:dino');
  const [newKidColor, setNewKidColor] = useState<KidColor>('emerald');
  const [newKidNfcId, setNewKidNfcId] = useState('');

  const [editingKidId, setEditingKidId] = useState<string | null>(null);
  const [editKidName, setEditKidName] = useState('');
  const [editKidAvatar, setEditKidAvatar] = useState('🐉');
  const [editKidColor, setEditKidColor] = useState<KidColor>('emerald');

  const [tagKidId, setTagKidId] = useState(kids[0]?.id ?? '');
  const [tagNfcId, setTagNfcId] = useState('');
  const [tagLabel, setTagLabel] = useState('');

  const [rewardTitle, setRewardTitle] = useState('');
  const [rewardIcon, setRewardIcon] = useState('🍦');
  const [rewardCost, setRewardCost] = useState(20);
  const [rewardDesc, setRewardDesc] = useState('');

  const [csvText, setCsvText] = useState('');
  const [csvFallbackName, setCsvFallbackName] = useState('');
  const [importing, setImporting] = useState(false);

  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [shortcutKidId, setShortcutKidId] = useState(kids[0]?.id ?? '');

  const csvPreview = useMemo(() => {
    if (!csvText.trim()) return null;
    return parseLegacySheetsCsv(csvText, csvFallbackName || undefined);
  }, [csvText, csvFallbackName]);

  const apiEndpoint = typeof window !== 'undefined' ? `${window.location.origin}/api/points` : '/api/points';
  const selectedShortcutKid = kids.find((k) => k.id === shortcutKidId) ?? kids[0];
  const sampleJson = JSON.stringify(
    {
      nfcId: selectedShortcutKid?.nfcTags[0]?.nfcId ?? `nfc-${selectedShortcutKid?.name ?? 'taro'}-001`,
      tagName: selectedShortcutKid?.name ?? 'たろう',
      points: 1,
      note: 'お手伝い',
    },
    null,
    2,
  );

  const notify = (type: 'ok' | 'err', text: string) => {
    setStatusMsg({ type, text });
    window.setTimeout(() => setStatusMsg(null), 5000);
  };

  const copyText = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(label);
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      notify('err', 'クリップボードへのコピーに失敗しました');
    }
  };

  if (!isAdmin) {
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <div className="card-subtle mx-auto flex h-12 w-12 items-center justify-center">
          <MinimalIcon name="lock" size={20} />
        </div>
        <h2 className="mt-4 text-lg font-bold">設定・管理</h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
          メンバーやごほうびの編集、手動ポイント調整、CSVデータ移行には親パスコードが必要です。
        </p>
        <button
          type="button"
          onClick={onRequestAdminUnlock}
          className="btn btn-primary mt-5 px-5 py-2.5 text-xs"
        >
          親パスコードを入力する
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {statusMsg && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-bold ${
            statusMsg.type === 'ok'
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              : 'border-rose-500/40 bg-rose-500/10 text-rose-500'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* 1. Manual Point Adjustment */}
      <section className="card p-4 sm:p-6">
        <h3 className="text-sm font-bold">手動ポイント付与・調整</h3>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-4">
          <select
            value={manualKidId || kids[0]?.id || ''}
            onChange={(e) => setManualKidId(e.target.value)}
            className="field font-medium"
          >
            {kids.map((k) => (
              <option key={k.id} value={k.id}>
                {k.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            value={manualPoints}
            onChange={(e) => setManualPoints(Number(e.target.value))}
            min={-500}
            max={500}
            className="field font-display font-bold"
            placeholder="ポイント数"
          />
          <input
            type="text"
            value={manualNote}
            onChange={(e) => setManualNote(e.target.value)}
            placeholder="メモ（例: 宿題がんばった）"
            className="field"
          />
          <button
            type="button"
            onClick={async () => {
              const targetId = manualKidId || kids[0]?.id;
              if (!targetId) return;
              try {
                const res = await api.recordPoints({
                  kidId: targetId,
                  points: manualPoints,
                  note: manualNote,
                  source: 'web',
                });
                onSimulatedNfcSuccess({
                  eventId: res.eventId,
                  points: res.points,
                  note: manualNote || undefined,
                  kid: res.kid,
                });
                setManualNote('');
                await onRefresh();
                notify('ok', res.message);
              } catch (err) {
                notify('err', err instanceof Error ? err.message : '送信エラー');
              }
            }}
            className="btn btn-primary px-4 py-2 text-xs"
          >
            記録する
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {QUICK_ACTIVITIES.map((act) => (
            <button
              key={act.label}
              type="button"
              onClick={() => {
                setManualPoints(act.points);
                setManualNote(act.label);
              }}
              className="btn px-2.5 py-1 text-[11px] font-medium"
            >
              {act.label} +{act.points}
            </button>
          ))}
        </div>
      </section>

      {/* 2. Members + NFC Tags & Rewards */}
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        {/* Members CRUD */}
        <section className="card p-4 sm:p-6">
          <h3 className="text-sm font-bold">メンバー管理</h3>

          <div className="mt-4 space-y-3">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                value={newKidName}
                onChange={(e) => setNewKidName(e.target.value)}
                placeholder="なまえ（例: たろう）"
                className="field font-medium"
              />
              <input
                type="text"
                value={newKidNfcId}
                onChange={(e) => setNewKidNfcId(e.target.value)}
                placeholder="NFC ID（任意）"
                className="field font-mono"
              />
            </div>

            <div>
              <div className="mb-1.5 text-[11px] text-[var(--text-muted)]">アイコン</div>
              <div className="flex flex-wrap gap-1.5">
                {AVATAR_PRESETS.map((av) => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => setNewKidAvatar(av)}
                    className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border transition ${
                      newKidAvatar === av
                        ? 'border-[var(--text)] bg-[var(--surface-subtle)]'
                        : 'border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <AvatarGlyphPreview avatar={av} size={18} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1.5 text-[11px] text-[var(--text-muted)]">カラー</div>
              <div className="flex flex-wrap gap-1.5">
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewKidColor(c)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                      newKidColor === c
                        ? 'border-[var(--text)] bg-[var(--surface-subtle)]'
                        : 'border-[var(--border)] text-[var(--text-muted)]'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: KID_COLOR_PALETTES[c].hex }}
                    />
                    {KID_COLOR_PALETTES[c].name}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={async () => {
                if (!newKidName.trim()) {
                  notify('err', 'なまえを入力してください');
                  return;
                }
                try {
                  await api.createKid({
                    name: newKidName.trim(),
                    avatar: newKidAvatar,
                    color: newKidColor,
                    nfcId: newKidNfcId.trim() || undefined,
                  });
                  setNewKidName('');
                  setNewKidNfcId('');
                  await onRefresh();
                  notify('ok', 'メンバーを追加しました');
                } catch (err) {
                  notify('err', err instanceof Error ? err.message : '追加に失敗しました');
                }
              }}
              className="btn btn-primary px-4 py-2 text-xs"
            >
              <MinimalIcon name="plus" size={14} />
              メンバーを追加
            </button>
          </div>

          {/* Member List */}
          <div className="mt-5 divide-y divide-[var(--border)] border-t border-[var(--border)] pt-3">
            {kids.map((k) => {
              const isEditing = editingKidId === k.id;
              return (
                <div key={k.id} className="py-3">
                  {isEditing ? (
                    <div className="card-subtle space-y-2.5 p-3">
                      <input
                        type="text"
                        value={editKidName}
                        onChange={(e) => setEditKidName(e.target.value)}
                        className="field w-full font-medium"
                      />
                      <div className="flex flex-wrap gap-1">
                        {AVATAR_PRESETS.map((av) => (
                          <button
                            key={av}
                            type="button"
                            onClick={() => setEditKidAvatar(av)}
                            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border ${
                              editKidAvatar === av
                                ? 'border-[var(--text)] bg-[var(--surface)]'
                                : 'border-[var(--border)] text-[var(--text-muted)]'
                            }`}
                          >
                            <AvatarGlyphPreview avatar={av} size={16} />
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {COLOR_OPTIONS.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setEditKidColor(c)}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                              editKidColor === c
                                ? 'border-[var(--text)] bg-[var(--surface)]'
                                : 'border-[var(--border)] text-[var(--text-muted)]'
                            }`}
                          >
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: KID_COLOR_PALETTES[c].hex }}
                            />
                            {KID_COLOR_PALETTES[c].name}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await api.updateKid(k.id, {
                                name: editKidName.trim(),
                                avatar: editKidAvatar,
                                color: editKidColor,
                              });
                              setEditingKidId(null);
                              await onRefresh();
                              notify('ok', 'プロフィールを更新しました');
                            } catch (err) {
                              notify('err', err instanceof Error ? err.message : '更新に失敗しました');
                            }
                          }}
                          className="btn btn-primary px-3 py-1 text-xs"
                        >
                          保存
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingKidId(null)}
                          className="btn px-3 py-1 text-xs"
                        >
                          キャンセル
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-3">
                        <MemberAvatar avatar={k.avatar} color={k.color} size={36} />
                        <div>
                          <div className="flex items-center gap-2 text-sm font-bold">
                            <span>{k.name}</span>
                            <span className="font-display text-xs text-[var(--text-muted)]">
                              LV.{String(k.level.level).padStart(2, '0')}
                            </span>
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)]">
                            残高 {k.balance}pt · 累計 {k.totalEarned}pt
                          </div>
                          {k.nfcTags.length > 0 && (
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {k.nfcTags.map((t) => (
                                <span
                                  key={t.nfcId}
                                  className="card-subtle inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] text-[var(--text-muted)]"
                                >
                                  {t.nfcId}
                                  <button
                                    type="button"
                                    title="タグ紐付けを解除"
                                    onClick={async () => {
                                      await api.deleteTag(t.nfcId);
                                      await onRefresh();
                                      notify('ok', `タグ ${t.nfcId} を解除しました`);
                                    }}
                                    className="cursor-pointer font-bold text-rose-500"
                                  >
                                    ×
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingKidId(k.id);
                            setEditKidName(k.name);
                            setEditKidAvatar(k.avatar);
                            setEditKidColor(k.color);
                          }}
                          className="btn px-2.5 py-1 text-[11px]"
                        >
                          編集
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm(`${k.name} とその履歴をすべて削除しますか？`)) return;
                            await api.deleteKid(k.id);
                            await onRefresh();
                            notify('ok', `${k.name} を削除しました`);
                          }}
                          className="btn btn-danger px-2.5 py-1 text-[11px]"
                        >
                          削除
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Column: NFC Tags & Rewards */}
        <div className="space-y-4 sm:space-y-6">
          <section className="card p-4 sm:p-6">
            <h3 className="text-sm font-bold">NFCタグ紐付け</h3>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <select
                value={tagKidId || kids[0]?.id || ''}
                onChange={(e) => setTagKidId(e.target.value)}
                className="field font-medium"
              >
                {kids.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={tagNfcId}
                onChange={(e) => setTagNfcId(e.target.value)}
                placeholder="NFC ID"
                className="field font-mono"
              />
              <input
                type="text"
                value={tagLabel}
                onChange={(e) => setTagLabel(e.target.value)}
                placeholder="メモ"
                className="field"
              />
            </div>
            <button
              type="button"
              onClick={async () => {
                const kidId = tagKidId || kids[0]?.id;
                if (!kidId || !tagNfcId.trim()) {
                  notify('err', 'NFC ID を入力してください');
                  return;
                }
                await api.upsertTag({ nfcId: tagNfcId.trim(), kidId, label: tagLabel.trim() });
                setTagNfcId('');
                setTagLabel('');
                await onRefresh();
                notify('ok', 'NFCタグを紐付けました');
              }}
              className="btn btn-primary mt-3 px-4 py-1.5 text-xs"
            >
              タグを追加
            </button>
          </section>

          <section className="card p-4 sm:p-6">
            <h3 className="text-sm font-bold">ごほうび管理</h3>
            <div className="mt-3 space-y-2.5">
              <div className="flex flex-wrap gap-1">
                {REWARD_ICON_PRESETS.slice(0, 6).map((ic) => (
                  <button
                    key={ic}
                    type="button"
                    onClick={() => setRewardIcon(ic)}
                    className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border ${
                      rewardIcon === ic
                        ? 'border-[var(--text)] bg-[var(--surface-subtle)]'
                        : 'border-[var(--border)] text-[var(--text-muted)]'
                    }`}
                  >
                    <RewardVectorIcon icon={ic} size={18} />
                  </button>
                ))}
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  value={rewardTitle}
                  onChange={(e) => setRewardTitle(e.target.value)}
                  placeholder="ごほうび名"
                  className="field font-medium sm:col-span-2"
                />
                <input
                  type="number"
                  min={1}
                  value={rewardCost}
                  onChange={(e) => setRewardCost(Number(e.target.value))}
                  placeholder="必要pt"
                  className="field font-display font-bold"
                />
              </div>
              <input
                type="text"
                value={rewardDesc}
                onChange={(e) => setRewardDesc(e.target.value)}
                placeholder="説明（任意）"
                className="field w-full"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!rewardTitle.trim()) {
                    notify('err', 'ごほうび名を入力してください');
                    return;
                  }
                  await api.createReward({
                    title: rewardTitle.trim(),
                    icon: rewardIcon,
                    cost: rewardCost,
                    description: rewardDesc.trim(),
                  });
                  setRewardTitle('');
                  setRewardDesc('');
                  await onRefresh();
                  notify('ok', 'ごほうびを追加しました');
                }}
                className="btn btn-primary px-4 py-1.5 text-xs"
              >
                ごほうびを追加
              </button>
            </div>

            <div className="mt-4 divide-y divide-[var(--border)] border-t border-[var(--border)] pt-2">
              {rewards.map((r) => (
                <div key={r.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div className="flex items-center gap-2.5 font-medium">
                    <span className="text-[var(--text-muted)]">
                      <RewardVectorIcon icon={r.icon} size={16} />
                    </span>
                    <span>{r.title}</span>
                    <span className="font-display text-xs text-[var(--text-muted)]">{r.cost} pt</span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.deleteReward(r.id);
                      await onRefresh();
                      notify('ok', `「${r.title}」を削除しました`);
                    }}
                    className="btn btn-danger px-2 py-0.5 text-[11px]"
                  >
                    削除
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* 3. iPhone NFC Shortcut Helper */}
      <section className="card p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold">iPhone NFC オートメーション連携</h3>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              apiKeyConfigured
                ? 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                : 'bg-amber-500/12 text-amber-600 dark:text-amber-400'
            }`}
          >
            {apiKeyConfigured ? 'APIキー認証 有効' : 'API_KEY 未設定'}
          </span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
          ショートカットの「Webの内容を取得」（方法: <strong>POST</strong>）の URL を各メンバーの専用リンクへ差し替えるだけで即反映されます。
        </p>

        {/* Per-Member Dedicated Links */}
        {kids.length > 0 && (
          <div className="mt-4 space-y-2">
            <div className="text-[11px] font-bold text-[var(--text-muted)]">メンバー別 専用 POST URL</div>
            <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)]">
              {kids.map((k) => {
                const tag = k.nfcTags[0]?.nfcId || k.name;
                const memberUrl = `${apiEndpoint}/${encodeURIComponent(tag)}?apiKey=<API_KEY>`;
                return (
                  <div key={k.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <MemberAvatar avatar={k.avatar} color={k.color} size={26} />
                      <span className="text-xs font-bold">{k.name}</span>
                    </div>
                    <div className="flex w-full min-w-0 items-center justify-between gap-2 sm:w-auto sm:flex-1 sm:justify-end">
                      <code className="card-subtle min-w-0 flex-1 truncate px-2.5 py-1 font-mono text-[11px] sm:flex-initial">
                        {memberUrl}
                      </code>
                      <button
                        type="button"
                        onClick={() => copyText(`url-${k.id}`, memberUrl)}
                        className="btn shrink-0 px-2.5 py-1 text-[11px]"
                      >
                        {copiedField === `url-${k.id}` ? 'コピー済' : 'コピー'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <div>
              <div className="mb-1 text-[11px] text-[var(--text-muted)]">POST URL</div>
              <div className="flex items-center gap-2">
                <code className="card-subtle flex-1 overflow-x-auto px-3 py-2 font-mono text-xs">
                  {apiEndpoint}
                </code>
                <button
                  type="button"
                  onClick={() => copyText('url', apiEndpoint)}
                  className="btn shrink-0 px-3 py-2 text-xs"
                >
                  {copiedField === 'url' ? 'コピー済' : 'コピー'}
                </button>
              </div>
            </div>
            <div>
              <div className="mb-1 text-[11px] text-[var(--text-muted)]">HTTP ヘッダ</div>
              <pre className="card-subtle overflow-x-auto p-3 font-mono text-xs">
{`Content-Type: application/json
X-API-Key: <Cloudflare に設定した API_KEY>`}
              </pre>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[var(--text-muted)]">JSON サンプル</span>
              {kids.length > 0 && (
                <select
                  value={shortcutKidId || kids[0]?.id || ''}
                  onChange={(e) => setShortcutKidId(e.target.value)}
                  className="field py-1 text-xs"
                >
                  {kids.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.name} 用
                    </option>
                  ))}
                </select>
              )}
            </div>
            <pre className="card-subtle overflow-x-auto p-3 font-mono text-xs">{sampleJson}</pre>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => copyText('json', sampleJson)}
                className="btn px-3 py-1.5 text-xs"
              >
                {copiedField === 'json' ? 'コピー済' : 'JSONコピー'}
              </button>
              {selectedShortcutKid && (
                <button
                  type="button"
                  onClick={async () => {
                    const res = await api.recordPoints({
                      nfcId: selectedShortcutKid.nfcTags[0]?.nfcId ?? `nfc-${selectedShortcutKid.name}-001`,
                      tagName: selectedShortcutKid.name,
                      points: 1,
                      note: 'NFCテストスキャン',
                      source: 'nfc',
                    });
                    onSimulatedNfcSuccess({
                      eventId: res.eventId,
                      points: res.points,
                      note: 'NFCテストスキャン',
                      kid: res.kid,
                    });
                    await onRefresh();
                    notify('ok', `テスト送信完了: ${res.message}`);
                  }}
                  className="btn btn-primary px-3 py-1.5 text-xs"
                >
                  テスト送信 (+1pt)
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Legacy Sheets CSV Import & Export */}
      <section className="card p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold">Google スプレッドシート CSV 移行・バックアップ</h3>
          <a href="/api/admin/export-csv" className="btn px-3.5 py-1.5 text-xs">
            CSV バックアップ出力
          </a>
        </div>
        <p className="mt-1.5 text-xs text-[var(--text-muted)]">
          旧スプレッドシートの各シートを CSV 保存し、まとめて選択すると過去履歴を重複なく一括移行できます。
        </p>

        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="btn px-4 py-2 text-xs">
              CSVファイルを選択（複数可）
              <input
                type="file"
                accept=".csv,text/csv"
                multiple
                className="hidden"
                onChange={async (e) => {
                  const files = Array.from(e.target.files ?? []);
                  if (files.length === 0) return;
                  if (files.length === 1 && !csvFallbackName) {
                    setCsvFallbackName(files[0].name.replace(/\.csv$/i, ''));
                  }
                  const chunks: string[] = [];
                  for (const file of files) {
                    const text = await file.text();
                    const fallback = file.name.replace(/\.csv$/i, '');
                    const parsed = parseLegacySheetsCsv(text, fallback);
                    for (const r of parsed.rows) {
                      chunks.push(`${r.timestamp},${r.nfcId},${r.tagName},${r.points},${r.note ?? ''}`);
                    }
                  }
                  setCsvText(chunks.join('\n'));
                  notify('ok', `${files.length}ファイルから ${chunks.length}件を読み込みました`);
                }}
              />
            </label>
            <input
              type="text"
              value={csvFallbackName}
              onChange={(e) => setCsvFallbackName(e.target.value)}
              placeholder="タグ名が空のときの補完名（任意）"
              className="field w-full min-w-0 text-xs sm:w-64"
            />
          </div>

          <textarea
            rows={4}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder={`タイムスタンプ,NFC ID,タグ名,ポイント\n2025-11-18 09:30:15,nfc-taro-001,たろう,3`}
            className="field w-full font-mono text-xs"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[var(--text-muted)]">
              {csvPreview
                ? `プレビュー: 取込対象 ${csvPreview.rows.length}件 / スキップ ${csvPreview.skipped}件`
                : 'CSVファイルを選択するかテキストを貼り付けてください'}
            </div>
            <button
              type="button"
              disabled={!csvPreview || csvPreview.rows.length === 0 || importing}
              onClick={async () => {
                setImporting(true);
                try {
                  const res = await api.importCsv({
                    csvText,
                    fallbackKidName: csvFallbackName.trim() || undefined,
                  });
                  setCsvText('');
                  await onRefresh();
                  notify(
                    'ok',
                    `CSVインポート完了（新規 ${res.imported}件 / 重複スキップ ${res.duplicatesSkipped}件）`,
                  );
                } catch (err) {
                  notify('err', err instanceof Error ? err.message : 'インポートに失敗しました');
                } finally {
                  setImporting(false);
                }
              }}
              className="btn btn-primary px-5 py-2 text-xs"
            >
              {importing ? 'インポート中...' : 'インポートを実行'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
