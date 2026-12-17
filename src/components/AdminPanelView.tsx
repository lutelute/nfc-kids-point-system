import { useMemo, useState } from 'react';
import { parseLegacySheetsCsv } from '../../shared/csv';
import type { KidColor, KidDashboardStats, RewardRow } from '../../shared/types';
import { api } from '../lib/api';
import { AVATAR_PRESETS, COLOR_OPTIONS, KID_COLOR_PALETTES, REWARD_ICON_PRESETS } from '../lib/theme';
import { PixelAvatar, PixelRewardIcon } from './PixelSprites';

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

  // Manual Point Form
  const [manualKidId, setManualKidId] = useState(kids[0]?.id ?? '');
  const [manualPoints, setManualPoints] = useState(1);
  const [manualNote, setManualNote] = useState('');

  // Add Kid Form
  const [newKidName, setNewKidName] = useState('');
  const [newKidAvatar, setNewKidAvatar] = useState('🐉');
  const [newKidColor, setNewKidColor] = useState<KidColor>('emerald');
  const [newKidNfcId, setNewKidNfcId] = useState('');

  // Edit Kid state
  const [editingKidId, setEditingKidId] = useState<string | null>(null);
  const [editKidName, setEditKidName] = useState('');
  const [editKidAvatar, setEditKidAvatar] = useState('🐉');
  const [editKidColor, setEditKidColor] = useState<KidColor>('emerald');

  // Add NFC Tag Form
  const [tagKidId, setTagKidId] = useState(kids[0]?.id ?? '');
  const [tagNfcId, setTagNfcId] = useState('');
  const [tagLabel, setTagLabel] = useState('');

  // Add Reward Form
  const [rewardTitle, setRewardTitle] = useState('');
  const [rewardIcon, setRewardIcon] = useState('🍦');
  const [rewardCost, setRewardCost] = useState(20);
  const [rewardDesc, setRewardDesc] = useState('');

  // CSV Import
  const [csvText, setCsvText] = useState('');
  const [csvFallbackName, setCsvFallbackName] = useState('');
  const [importing, setImporting] = useState(false);

  // Shortcut Copy state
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
      <div className="game-window mx-auto max-w-lg p-8 text-center">
        <div className="game-window-sm mx-auto flex h-16 w-16 items-center justify-center">
          <PixelAvatar avatar="👑" size={44} />
        </div>
        <h2 className="font-game mt-4 text-2xl font-bold">おや管理メニュー</h2>
        <p className="mt-2 text-sm text-[var(--ink-sub)]">
          冒険者・ご褒美の編集や手動ポイント付与、CSVデータ移行を行うには、親パスコードでロック解除してください。
        </p>
        <button
          type="button"
          onClick={onRequestAdminUnlock}
          className="game-btn game-btn-gold mt-5 px-6 py-2.5 text-sm"
        >
          ▶ 親パスコードを入力する
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {statusMsg && (
        <div
          className={`game-window font-game px-4 py-3 text-sm font-bold ${
            statusMsg.type === 'ok'
              ? 'text-[#1b8a4b] dark:text-[#6ee7a0]'
              : 'text-[#e8515d]'
          }`}
        >
          ▶ {statusMsg.text}
        </div>
      )}

      {/* 1. Manual Point Adjustment */}
      <section className="game-window p-5">
        <h3 className="font-game border-b-2 border-[var(--win-inner)] pb-2 text-base font-bold">
          ▶ 手動ポイント付与・調整
        </h3>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-4">
          <select
            value={manualKidId || kids[0]?.id || ''}
            onChange={(e) => setManualKidId(e.target.value)}
            className="game-input font-bold"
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
            className="game-input font-game font-bold"
            placeholder="ポイント数"
          />
          <input
            type="text"
            value={manualNote}
            onChange={(e) => setManualNote(e.target.value)}
            placeholder="メモ（例: 宿題がんばった）"
            className="game-input"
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
            className="game-btn game-btn-gold px-4 py-2 text-sm"
          >
            記録する
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK_ACTIVITIES.map((act) => (
            <button
              key={act.label}
              type="button"
              onClick={() => {
                setManualPoints(act.points);
                setManualNote(act.label);
              }}
              className="game-btn px-2.5 py-1 text-xs"
            >
              {act.label} (+{act.points})
            </button>
          ))}
        </div>
      </section>

      {/* 2. Kids & Tags + Rewards */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Kids CRUD */}
        <section className="game-window p-5">
          <h3 className="font-game border-b-2 border-[var(--win-inner)] pb-2 text-base font-bold">
            ▶ 冒険者（子供）の登録・編集
          </h3>

          <div className="mt-4 space-y-3">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                value={newKidName}
                onChange={(e) => setNewKidName(e.target.value)}
                placeholder="なまえ（例: たろう）"
                className="game-input font-bold"
              />
              <input
                type="text"
                value={newKidNfcId}
                onChange={(e) => setNewKidNfcId(e.target.value)}
                placeholder="NFC ID（任意: nfc-taro-001）"
                className="game-input font-mono"
              />
            </div>

            <div>
              <div className="font-game mb-1 text-xs text-[var(--ink-sub)]">ドットキャラをえらぶ</div>
              <div className="flex flex-wrap gap-1.5">
                {AVATAR_PRESETS.map((av) => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => setNewKidAvatar(av)}
                    className={`flex h-10 w-10 cursor-pointer items-center justify-center border-2 ${
                      newKidAvatar === av
                        ? 'border-[#d97706] bg-[#f6b823]/25 dark:border-[#fde047]'
                        : 'border-[var(--win-inner)] bg-[var(--win-sub)]'
                    }`}
                  >
                    <PixelAvatar avatar={av} size={28} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="font-game mb-1 text-xs text-[var(--ink-sub)]">テーマカラー</div>
              <div className="flex flex-wrap gap-1.5">
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewKidColor(c)}
                    className={`font-game cursor-pointer border-2 px-2.5 py-1 text-xs font-bold ${
                      newKidColor === c
                        ? 'border-[#d97706] bg-[#f6b823]/25 dark:border-[#fde047]'
                        : 'border-[var(--win-inner)] bg-[var(--win-sub)]'
                    }`}
                  >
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
                  notify('ok', '新しい冒険者を登録しました！');
                } catch (err) {
                  notify('err', err instanceof Error ? err.message : '登録に失敗しました');
                }
              }}
              className="game-btn game-btn-green px-4 py-2 text-sm"
            >
              ＋ 冒険者を追加
            </button>
          </div>

          {/* Existing Kids List */}
          <div className="mt-5 divide-y divide-[var(--win-inner)] border-t-2 border-[var(--win-inner)] pt-3">
            {kids.map((k) => {
              const isEditing = editingKidId === k.id;
              return (
                <div key={k.id} className="py-2.5">
                  {isEditing ? (
                    <div className="game-window-sm space-y-2.5 p-3">
                      <input
                        type="text"
                        value={editKidName}
                        onChange={(e) => setEditKidName(e.target.value)}
                        className="game-input w-full font-bold"
                      />
                      <div className="flex flex-wrap gap-1">
                        {AVATAR_PRESETS.map((av) => (
                          <button
                            key={av}
                            type="button"
                            onClick={() => setEditKidAvatar(av)}
                            className={`flex h-9 w-9 cursor-pointer items-center justify-center border-2 ${
                              editKidAvatar === av
                                ? 'border-[#d97706] bg-[#f6b823]/25 dark:border-[#fde047]'
                                : 'border-[var(--win-inner)] bg-[var(--win-bg)]'
                            }`}
                          >
                            <PixelAvatar avatar={av} size={24} />
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {COLOR_OPTIONS.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setEditKidColor(c)}
                            className={`font-game cursor-pointer border-2 px-2 py-0.5 text-[11px] font-bold ${
                              editKidColor === c
                                ? 'border-[#d97706] bg-[#f6b823]/25 dark:border-[#fde047]'
                                : 'border-[var(--win-inner)] bg-[var(--win-bg)]'
                            }`}
                          >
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
                          className="game-btn game-btn-green px-3 py-1 text-xs"
                        >
                          保存
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingKidId(null)}
                          className="game-btn px-3 py-1 text-xs"
                        >
                          キャンセル
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <PixelAvatar avatar={k.avatar} size={32} />
                        <div>
                          <div className="font-game text-base font-bold">
                            {k.name}{' '}
                            <span className="text-xs text-[#d97706] dark:text-[#fde047]">LV.{k.level.level}</span>
                          </div>
                          <div className="font-game text-[11px] text-[var(--ink-sub)]">
                            残高 {k.balance}G / 累計 {k.totalEarned}pt
                          </div>
                          {k.nfcTags.length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-1">
                              {k.nfcTags.map((t) => (
                                <span
                                  key={t.nfcId}
                                  className="game-window-sm inline-flex items-center gap-1 px-1.5 py-0.5 font-mono text-[10px]"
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
                                    className="cursor-pointer font-bold text-[#e8515d]"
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
                          className="game-btn px-2 py-1 text-xs"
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
                          className="game-btn game-btn-red px-2 py-1 text-xs"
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

        {/* Right Column: NFC Tags + Rewards */}
        <div className="space-y-5">
          <section className="game-window p-5">
            <h3 className="font-game border-b-2 border-[var(--win-inner)] pb-2 text-base font-bold">
              ▶ NFCタグ紐付け管理
            </h3>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <select
                value={tagKidId || kids[0]?.id || ''}
                onChange={(e) => setTagKidId(e.target.value)}
                className="game-input font-bold"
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
                placeholder="NFC ID (例: nfc-taro-hw)"
                className="game-input font-mono"
              />
              <input
                type="text"
                value={tagLabel}
                onChange={(e) => setTagLabel(e.target.value)}
                placeholder="メモ (例: 宿題タグ)"
                className="game-input"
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
              className="game-btn game-btn-blue mt-3 px-4 py-1.5 text-xs"
            >
              ＋ タグを追加
            </button>
          </section>

          <section className="game-window p-5">
            <h3 className="font-game border-b-2 border-[var(--win-inner)] pb-2 text-base font-bold">
              ▶ ご褒美アイテム管理
            </h3>
            <div className="mt-3 space-y-2.5">
              <div className="flex flex-wrap gap-1">
                {REWARD_ICON_PRESETS.map((ic) => (
                  <button
                    key={ic}
                    type="button"
                    onClick={() => setRewardIcon(ic)}
                    className={`flex h-9 w-9 cursor-pointer items-center justify-center border-2 ${
                      rewardIcon === ic
                        ? 'border-[#d97706] bg-[#f6b823]/25 dark:border-[#fde047]'
                        : 'border-[var(--win-inner)] bg-[var(--win-sub)]'
                    }`}
                  >
                    <PixelRewardIcon icon={ic} size={22} />
                  </button>
                ))}
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  value={rewardTitle}
                  onChange={(e) => setRewardTitle(e.target.value)}
                  placeholder="ご褒美名（例: アイス）"
                  className="game-input font-bold sm:col-span-2"
                />
                <input
                  type="number"
                  min={1}
                  value={rewardCost}
                  onChange={(e) => setRewardCost(Number(e.target.value))}
                  placeholder="必要コイン"
                  className="game-input font-game font-bold"
                />
              </div>
              <input
                type="text"
                value={rewardDesc}
                onChange={(e) => setRewardDesc(e.target.value)}
                placeholder="説明（任意）"
                className="game-input w-full"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!rewardTitle.trim()) {
                    notify('err', 'ご褒美名を入力してください');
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
                  notify('ok', 'ご褒美をショップに追加しました！');
                }}
                className="game-btn game-btn-gold px-4 py-1.5 text-xs"
              >
                ＋ ご褒美を追加
              </button>
            </div>

            <div className="mt-4 divide-y divide-[var(--win-inner)] border-t-2 border-[var(--win-inner)] pt-2">
              {rewards.map((r) => (
                <div key={r.id} className="flex items-center justify-between py-2 text-sm">
                  <div className="font-game flex items-center gap-2 font-bold">
                    <PixelRewardIcon icon={r.icon} size={20} />
                    <span>{r.title}</span>
                    <span className="text-xs text-[#b45309] dark:text-[#fde047]">{r.cost} G</span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.deleteReward(r.id);
                      await onRefresh();
                      notify('ok', `「${r.title}」を削除しました`);
                    }}
                    className="game-btn game-btn-red px-2 py-0.5 text-xs"
                  >
                    削除
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* 3. iPhone NFC Automation Helper */}
      <section className="game-window p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[var(--win-inner)] pb-2">
          <h3 className="font-game text-base font-bold">
            ▶ iPhone NFC オートメーション移行設定
          </h3>
          <span
            className={`font-game game-window-sm px-2.5 py-0.5 text-xs font-bold ${
              apiKeyConfigured
                ? 'text-[#1b8a4b] dark:text-[#6ee7a0]'
                : 'text-[#b45309] dark:text-[#fde047]'
            }`}
          >
            {apiKeyConfigured ? 'APIキー認証: 有効' : 'API_KEY未設定（本番設定推奨）'}
          </span>
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-[var(--ink-sub)]">
          既存の iPhone ショートカットの「Webの内容を取得」アクションで、<strong>URL</strong> を下記に差し替え、ヘッダに{' '}
          <code className="game-window-sm px-1.5 py-0.5 font-mono">X-API-Key</code>{' '}
          を追加するだけで、反映速度が数秒→約0.1秒になります（旧二重JSON形式・フォーム送信も互換）。
        </p>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <div>
              <div className="font-game mb-1 text-xs text-[var(--ink-sub)]">POST 先 URL</div>
              <div className="flex items-center gap-2">
                <code className="game-window-sm flex-1 overflow-x-auto px-3 py-2 font-mono text-xs">
                  {apiEndpoint}
                </code>
                <button
                  type="button"
                  onClick={() => copyText('url', apiEndpoint)}
                  className="game-btn shrink-0 px-3 py-2 text-xs"
                >
                  {copiedField === 'url' ? 'OK!' : 'コピー'}
                </button>
              </div>
            </div>

            <div>
              <div className="font-game mb-1 text-xs text-[var(--ink-sub)]">HTTP ヘッダ</div>
              <pre className="game-window-sm overflow-x-auto p-3 font-mono text-xs">
{`Content-Type: application/json
X-API-Key: <Cloudflare に設定した API_KEY>`}
              </pre>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-game text-xs text-[var(--ink-sub)]">送信 JSON サンプル</span>
              {kids.length > 0 && (
                <select
                  value={shortcutKidId || kids[0]?.id || ''}
                  onChange={(e) => setShortcutKidId(e.target.value)}
                  className="game-input py-1 text-xs font-bold"
                >
                  {kids.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.name} 用
                    </option>
                  ))}
                </select>
              )}
            </div>
            <pre className="game-window-sm overflow-x-auto p-3 font-mono text-xs">{sampleJson}</pre>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => copyText('json', sampleJson)}
                className="game-btn px-3 py-1.5 text-xs"
              >
                {copiedField === 'json' ? 'コピー済!' : 'JSONコピー'}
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
                    notify('ok', `テスト送信成功！ ${res.message}`);
                  }}
                  className="game-btn game-btn-blue px-3 py-1.5 text-xs"
                >
                  模擬NFCスキャン (+1pt)
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Legacy Google Sheets CSV Import / Export */}
      <section className="game-window p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[var(--win-inner)] pb-2">
          <h3 className="font-game text-base font-bold">
            ▶ Google スプレッドシート CSV 移行・バックアップ
          </h3>
          <a href="/api/admin/export-csv" className="game-btn game-btn-green px-3.5 py-1.5 text-xs">
            全履歴をCSVバックアップ
          </a>
        </div>
        <p className="mt-2.5 text-xs text-[var(--ink-sub)]">
          旧 Google スプレッドシートの各ユーザーシートを CSV で保存し、まとめて読み込むだけで過去履歴を一括移行できます（同一日時の重複データは自動スキップ）。
        </p>

        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="game-btn px-4 py-2 text-xs">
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
              className="game-input min-w-64 flex-1 text-xs sm:flex-initial"
            />
          </div>

          <textarea
            rows={5}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder={`タイムスタンプ,NFC ID,タグ名,ポイント\n2025-11-18 09:30:15,nfc-taro-001,たろう,3`}
            className="game-input w-full font-mono text-xs"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="font-game text-xs text-[var(--ink-sub)]">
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
                    `CSVインポート完了！ 新規 ${res.imported}件取込（重複スキップ ${res.duplicatesSkipped}件）`,
                  );
                } catch (err) {
                  notify('err', err instanceof Error ? err.message : 'インポートに失敗しました');
                } finally {
                  setImporting(false);
                }
              }}
              className="game-btn game-btn-green px-5 py-2 text-xs"
            >
              {importing ? 'インポート中...' : 'インポートを実行'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
