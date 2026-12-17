import {
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  Gift,
  Lock,
  Pencil,
  Plus,
  Send,
  Smartphone,
  Tag,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { parseLegacySheetsCsv } from '../../shared/csv';
import type { KidColor, KidDashboardStats, RewardRow } from '../../shared/types';
import { api } from '../lib/api';
import { AVATAR_PRESETS, COLOR_OPTIONS, KID_COLOR_PALETTES, REWARD_ICON_PRESETS } from '../lib/theme';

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
      <div className="rpg-panel mx-auto max-w-lg rounded-3xl p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-500">
          <Lock className="h-8 w-8" />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold">ギルドマスター管理画面</h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          冒険者やご褒美の編集・手動ポイント付与・CSVデータ移行を行うには、親パスコードでロック解除してください。
        </p>
        <button
          type="button"
          onClick={onRequestAdminUnlock}
          className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-3 text-sm font-extrabold text-slate-950 shadow-lg transition hover:brightness-105"
        >
          <Lock className="h-4 w-4" />
          親パスコードを入力する
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {statusMsg && (
        <div
          className={`rounded-2xl border px-4 py-3 text-sm font-bold ${
            statusMsg.type === 'ok'
              ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
              : 'border-rose-400/50 bg-rose-500/15 text-rose-700 dark:text-rose-300'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* 1. Manual Point Adjustment */}
      <section className="rpg-panel rounded-2xl p-5">
        <h3 className="flex items-center gap-2 text-lg font-extrabold">
          <Send className="h-5 w-5 text-amber-500" />
          手動ポイント付与・調整
        </h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <select
            value={manualKidId || kids[0]?.id || ''}
            onChange={(e) => setManualKidId(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-bold dark:border-slate-700 dark:bg-slate-900"
          >
            {kids.map((k) => (
              <option key={k.id} value={k.id}>
                {k.avatar} {k.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            value={manualPoints}
            onChange={(e) => setManualPoints(Number(e.target.value))}
            min={-500}
            max={500}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-bold dark:border-slate-700 dark:bg-slate-900"
            placeholder="ポイント数"
          />
          <input
            type="text"
            value={manualNote}
            onChange={(e) => setManualNote(e.target.value)}
            placeholder="メモ（例: 宿題がんばった）"
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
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
            className="cursor-pointer rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2.5 text-sm font-extrabold text-slate-950 shadow hover:brightness-105"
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
              className="cursor-pointer rounded-lg border border-slate-300/80 px-2.5 py-1 text-xs font-bold hover:border-amber-400 dark:border-slate-700"
            >
              {act.label} (+{act.points})
            </button>
          ))}
        </div>
      </section>

      {/* 2. Kids & NFC Tags Management */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rpg-panel rounded-2xl p-5">
          <h3 className="flex items-center gap-2 text-lg font-extrabold">
            <Users className="h-5 w-5 text-emerald-500" />
            冒険者（子供）の登録・管理
          </h3>

          <div className="mt-4 space-y-3">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                value={newKidName}
                onChange={(e) => setNewKidName(e.target.value)}
                placeholder="なまえ（例: たろう）"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold dark:border-slate-700 dark:bg-slate-900"
              />
              <input
                type="text"
                value={newKidNfcId}
                onChange={(e) => setNewKidNfcId(e.target.value)}
                placeholder="NFC ID（任意: nfc-taro-001）"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-mono dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div>
              <div className="mb-1 text-xs font-bold text-slate-500">アバターを選択</div>
              <div className="flex flex-wrap gap-1.5">
                {AVATAR_PRESETS.map((av) => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => setNewKidAvatar(av)}
                    className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-xl transition ${
                      newKidAvatar === av
                        ? 'bg-amber-400/25 ring-2 ring-amber-400'
                        : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800'
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-1 text-xs font-bold text-slate-500">テーマカラー</div>
              <div className="flex flex-wrap gap-1.5">
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewKidColor(c)}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                      newKidColor === c
                        ? 'ring-2 ring-amber-400 bg-amber-400/20'
                        : 'bg-slate-100 dark:bg-slate-800'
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
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-extrabold text-white shadow hover:bg-emerald-600"
            >
              <Plus className="h-4 w-4" />
              冒険者を追加
            </button>
          </div>

          {/* Existing Kids List */}
          <div className="mt-5 divide-y divide-slate-200/70 border-t border-slate-200/70 pt-3 dark:divide-slate-800 dark:border-slate-800">
            {kids.map((k) => {
              const isEditing = editingKidId === k.id;
              return (
                <div key={k.id} className="py-2.5">
                  {isEditing ? (
                    <div className="space-y-2.5 rounded-xl bg-slate-100/80 p-3 dark:bg-slate-900/70">
                      <input
                        type="text"
                        value={editKidName}
                        onChange={(e) => setEditKidName(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-bold dark:border-slate-700 dark:bg-slate-950"
                      />
                      <div className="flex flex-wrap gap-1">
                        {AVATAR_PRESETS.map((av) => (
                          <button
                            key={av}
                            type="button"
                            onClick={() => setEditKidAvatar(av)}
                            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-lg ${
                              editKidAvatar === av ? 'bg-amber-400/30 ring-2 ring-amber-400' : 'bg-white dark:bg-slate-800'
                            }`}
                          >
                            {av}
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {COLOR_OPTIONS.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setEditKidColor(c)}
                            className={`cursor-pointer rounded-md px-2 py-0.5 text-[11px] font-bold ${
                              editKidColor === c ? 'bg-amber-400/25 ring-2 ring-amber-400' : 'bg-white dark:bg-slate-800'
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
                              notify('ok', '冒険者プロフィールを更新しました');
                            } catch (err) {
                              notify('err', err instanceof Error ? err.message : '更新に失敗しました');
                            }
                          }}
                          className="cursor-pointer rounded-lg bg-emerald-500 px-3 py-1 text-xs font-extrabold text-white"
                        >
                          保存
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingKidId(null)}
                          className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1 text-xs font-bold dark:border-slate-700"
                        >
                          キャンセル
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <span className="text-2xl">{k.avatar}</span>
                        <div>
                          <div className="font-extrabold">
                            {k.name} <span className="font-pixel text-xs text-amber-500">LV.{k.level.level}</span>
                          </div>
                          <div className="text-[11px] text-slate-500">
                            残高 {k.balance} / 累計 {k.totalEarned}pt
                          </div>
                          {k.nfcTags.length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-1">
                              {k.nfcTags.map((t) => (
                                <span
                                  key={t.nfcId}
                                  className="inline-flex items-center gap-1 rounded-md bg-slate-200/80 px-1.5 py-0.5 font-mono text-[10px] dark:bg-slate-800"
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
                                    className="cursor-pointer text-slate-400 hover:text-rose-500"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingKidId(k.id);
                            setEditKidName(k.name);
                            setEditKidAvatar(k.avatar);
                            setEditKidColor(k.color);
                          }}
                          className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-amber-400/15 hover:text-amber-500"
                          title="編集"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm(`${k.name} とその履歴をすべて削除しますか？`)) return;
                            await api.deleteKid(k.id);
                            await onRefresh();
                            notify('ok', `${k.name} を削除しました`);
                          }}
                          className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                          title="削除"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* NFC Tags + Rewards Management */}
        <div className="space-y-6">
          {/* NFC Tag Binding */}
          <section className="rpg-panel rounded-2xl p-5">
            <h3 className="flex items-center gap-2 text-lg font-extrabold">
              <Tag className="h-5 w-5 text-sky-500" />
              NFCタグ紐付け管理
            </h3>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
              <select
                value={tagKidId || kids[0]?.id || ''}
                onChange={(e) => setTagKidId(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold dark:border-slate-700 dark:bg-slate-900"
              >
                {kids.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.avatar} {k.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={tagNfcId}
                onChange={(e) => setTagNfcId(e.target.value)}
                placeholder="NFC ID (例: nfc-taro-hw)"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-900"
              />
              <input
                type="text"
                value={tagLabel}
                onChange={(e) => setTagLabel(e.target.value)}
                placeholder="メモ (例: 宿題タグ)"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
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
              className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-extrabold text-white hover:bg-sky-600"
            >
              <Plus className="h-4 w-4" />
              タグを追加
            </button>
          </section>

          {/* Reward Shop Management */}
          <section className="rpg-panel rounded-2xl p-5">
            <h3 className="flex items-center gap-2 text-lg font-extrabold">
              <Gift className="h-5 w-5 text-fuchsia-500" />
              ご褒美アイテム管理
            </h3>
            <div className="mt-3 space-y-2.5">
              <div className="flex flex-wrap gap-1">
                {REWARD_ICON_PRESETS.map((ic) => (
                  <button
                    key={ic}
                    type="button"
                    onClick={() => setRewardIcon(ic)}
                    className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-lg ${
                      rewardIcon === ic ? 'bg-amber-400/25 ring-2 ring-amber-400' : 'bg-slate-100 dark:bg-slate-800'
                    }`}
                  >
                    {ic}
                  </button>
                ))}
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  value={rewardTitle}
                  onChange={(e) => setRewardTitle(e.target.value)}
                  placeholder="ご褒美名（例: アイス）"
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold sm:col-span-2 dark:border-slate-700 dark:bg-slate-900"
                />
                <input
                  type="number"
                  min={1}
                  value={rewardCost}
                  onChange={(e) => setRewardCost(Number(e.target.value))}
                  placeholder="必要コイン"
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <input
                type="text"
                value={rewardDesc}
                onChange={(e) => setRewardDesc(e.target.value)}
                placeholder="説明（任意）"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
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
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-fuchsia-500 px-4 py-2 text-xs font-extrabold text-white hover:bg-fuchsia-600"
              >
                <Plus className="h-4 w-4" />
                ご褒美を追加
              </button>
            </div>

            <div className="mt-4 divide-y divide-slate-200/70 border-t border-slate-200/70 pt-2 dark:divide-slate-800 dark:border-slate-800">
              {rewards.map((r) => (
                <div key={r.id} className="flex items-center justify-between py-2 text-sm">
                  <div className="flex items-center gap-2 font-bold">
                    <span>{r.icon}</span>
                    <span>{r.title}</span>
                    <span className="font-pixel text-xs text-amber-500">{r.cost} COIN</span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await api.deleteReward(r.id);
                      await onRefresh();
                      notify('ok', `「${r.title}」を削除しました`);
                    }}
                    className="cursor-pointer rounded-lg p-1 text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* 3. iPhone NFC Automation Helper */}
      <section className="rpg-panel rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-lg font-extrabold">
            <Smartphone className="h-5 w-5 text-indigo-500" />
            iPhone NFC オートメーション移行設定（そのまま高速化！）
          </h3>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              apiKeyConfigured
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
            }`}
          >
            {apiKeyConfigured ? '🔒 APIキー認証: 有効' : '⚠️ API_KEY未設定（本番は wrangler secret put API_KEY 推奨）'}
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          既存の iPhone ショートカットの「Webの内容を取得」アクションで、<strong>URL</strong> を下記に差し替え、ヘッダに{' '}
          <code className="rounded bg-slate-200 px-1 py-0.5 dark:bg-slate-800">X-API-Key</code>{' '}
          を追加するだけで、反映速度が数秒→0.1〜0.2秒になります（旧二重JSON形式にも互換対応済み）。
        </p>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <div>
              <div className="mb-1 text-xs font-bold text-slate-500">POST 先 URL</div>
              <div className="flex items-center gap-2">
                <code className="flex-1 overflow-x-auto rounded-xl bg-slate-100 px-3 py-2 font-mono text-xs dark:bg-slate-900">
                  {apiEndpoint}
                </code>
                <button
                  type="button"
                  onClick={() => copyText('url', apiEndpoint)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold dark:border-slate-700"
                >
                  {copiedField === 'url' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                  コピー
                </button>
              </div>
            </div>

            <div>
              <div className="mb-1 text-xs font-bold text-slate-500">HTTP ヘッダ</div>
              <pre className="overflow-x-auto rounded-xl bg-slate-100 p-3 font-mono text-xs dark:bg-slate-900">
{`Content-Type: application/json
X-API-Key: <Cloudflare に設定した API_KEY>`}
              </pre>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">送信 JSON サンプル</span>
              {kids.length > 0 && (
                <select
                  value={shortcutKidId || kids[0]?.id || ''}
                  onChange={(e) => setShortcutKidId(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-bold dark:border-slate-700 dark:bg-slate-900"
                >
                  {kids.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.name} 用
                    </option>
                  ))}
                </select>
              )}
            </div>
            <pre className="overflow-x-auto rounded-xl bg-slate-100 p-3 font-mono text-xs dark:bg-slate-900">
              {sampleJson}
            </pre>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => copyText('json', sampleJson)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold dark:border-slate-700"
              >
                {copiedField === 'json' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                JSONコピー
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
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-indigo-700"
                >
                  ⚡ 模擬NFCスキャン (+1pt)
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Legacy Google Sheets CSV Import / Export */}
      <section className="rpg-panel rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-lg font-extrabold">
            <FileSpreadsheet className="h-5 w-5 text-emerald-500" />
            Google スプレッドシート CSV 移行・バックアップ
          </h3>
          <a
            href="/api/admin/export-csv"
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs font-extrabold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
          >
            <Download className="h-4 w-4" />
            全履歴をCSVバックアップ
          </a>
        </div>
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
          旧 Google スプレッドシートの各ユーザーシートを「ファイル → ダウンロード → カンマ区切り形式 (.csv)」で保存し、読み込むだけで過去履歴を一括移行できます（同一日時の重複データは自動スキップ）。
        </p>

        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-400 px-4 py-2 text-xs font-bold hover:border-amber-400">
              <Upload className="h-4 w-4" />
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
              className="min-w-64 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:flex-initial dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <textarea
            rows={5}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            placeholder={`タイムスタンプ,NFC ID,タグ名,ポイント\n2025-11-18 09:30:15,nfc-taro-001,たろう,3`}
            className="w-full rounded-xl border border-slate-300 bg-white p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-bold text-slate-500">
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
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-extrabold text-white shadow hover:bg-emerald-600 disabled:opacity-40"
            >
              <Upload className="h-4 w-4" />
              {importing ? 'インポート中...' : 'インポートを実行'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
