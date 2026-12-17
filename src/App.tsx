import {
  Coins,
  Gift,
  Lock,
  Monitor,
  Moon,
  Radio,
  RefreshCw,
  RotateCcw,
  Settings,
  Sun,
  Swords,
  Unlock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { AuthStatusResponse, DashboardResponse, KidDashboardStats, RewardRow } from '../shared/types';
import { AdminPanelView } from './components/AdminPanelView';
import { CelebrationOverlay, type CelebrationState } from './components/CelebrationOverlay';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { KidCard } from './components/KidCard';
import { KidDetailView } from './components/KidDetailView';
import { PinModal } from './components/PinModal';
import { RewardShopView } from './components/RewardShopView';
import { api } from './lib/api';
import {
  playBigBonusSound,
  playCoinSound,
  playLevelUpFanfare,
  playRewardSound,
  playUndoSound,
} from './lib/sound';

type Tab = 'dashboard' | 'shop' | 'admin';

export function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = window.localStorage.getItem('qp-theme');
    return saved ? saved === 'dark' : true;
  });
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = window.localStorage.getItem('qp-sound');
    return saved ? saved === 'on' : true;
  });
  const [kioskMode, setKioskMode] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [selectedKidId, setSelectedKidId] = useState<string | null>(null);

  const [auth, setAuth] = useState<AuthStatusResponse | null>(null);
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAdminPinModal, setShowAdminPinModal] = useState(false);
  const [busyKidId, setBusyKidId] = useState<string | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);

  // Live celebration state
  const [confettiState, setConfettiState] = useState({ key: 0, intense: false });
  const [celebration, setCelebration] = useState<CelebrationState | null>(null);
  const [undoBanner, setUndoBanner] = useState<{ eventId: number; label: string } | null>(null);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const lastSeenEventIdRef = useRef<number>(0);
  const celebrationTimerRef = useRef<number | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  const showUndoToast = useCallback((eventId: number, label: string) => {
    setUndoBanner({ eventId, label });
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = window.setTimeout(() => setUndoBanner(null), 8000);
  }, []);

  const broadcastSync = useCallback(() => {
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const ch = new BroadcastChannel('quest-points-sync');
        ch.postMessage({ type: 'refresh', ts: Date.now() });
        ch.close();
      } catch {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    window.localStorage.setItem('qp-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    window.localStorage.setItem('qp-sound', soundEnabled ? 'on' : 'off');
  }, [soundEnabled]);

  const triggerCelebration = useCallback(
    (payload: CelebrationState) => {
      setCelebration(payload);
      setConfettiState((prev) => ({
        key: prev.key + 1,
        intense: Boolean(payload.leveledUp || payload.points >= 5),
      }));

      if (soundEnabled) {
        if (payload.leveledUp) playLevelUpFanfare();
        else if (payload.isRedeem) playRewardSound();
        else if (payload.points >= 5) playBigBonusSound();
        else if (payload.points > 0) playCoinSound();
      }

      if (celebrationTimerRef.current) {
        window.clearTimeout(celebrationTimerRef.current);
      }
      celebrationTimerRef.current = window.setTimeout(() => {
        setCelebration(null);
      }, 3700);
    },
    [soundEnabled],
  );

  const fetchAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const authStatus = await api.getAuthStatus();
      setAuth(authStatus);
      if (authStatus.familyLocked && !authStatus.familyAuthenticated) {
        setDashboard(null);
        setError(null);
        return;
      }
      const data = await api.getDashboard();
      setDashboard(data);
      lastSeenEventIdRef.current = Math.max(lastSeenEventIdRef.current, data.latestEventId);
      setRefreshVersion((v) => v + 1);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'データの読み込みに失敗しました');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchAll(false);
  }, [fetchAll]);

  // 同一端末内の別タブ間で0ms即時同期
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel('quest-points-sync');
    ch.onmessage = () => {
      void fetchAll(true);
    };
    return () => ch.close();
  }, [fetchAll]);

  // TV（キオスク）モード中は Screen Wake Lock で画面スリープを防止
  useEffect(() => {
    if (!kioskMode || typeof navigator === 'undefined' || !('wakeLock' in navigator)) {
      setWakeLockActive(false);
      return;
    }
    let sentinel: { release: () => Promise<void> } | null = null;
    let cancelled = false;

    const acquire = async () => {
      try {
        const wl = await (
          navigator as unknown as { wakeLock: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } }
        ).wakeLock.request('screen');
        if (cancelled) {
          await wl.release();
          return;
        }
        sentinel = wl;
        setWakeLockActive(true);
      } catch {
        setWakeLockActive(false);
      }
    };

    void acquire();
    const onVis = () => {
      if (document.visibilityState === 'visible') void acquire();
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVis);
      setWakeLockActive(false);
      if (sentinel) {
        sentinel.release().catch(() => {});
      }
    };
  }, [kioskMode]);

  // 2秒間隔の軽量ライブ同期（タブ表示中のみ・1行読み取り）
  useEffect(() => {
    if (!dashboard || (auth?.familyLocked && !auth.familyAuthenticated)) return;

    const timer = window.setInterval(async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const live = await api.getLiveSync();
        if (live.latestEventId > lastSeenEventIdRef.current && live.latestEvent) {
          const prevKidLevels = new Map(dashboard.kids.map((k) => [k.id, k.level.level]));
          lastSeenEventIdRef.current = live.latestEventId;
          const fresh = await api.getDashboard();
          setDashboard(fresh);
          setRefreshVersion((v) => v + 1);

          const ev = live.latestEvent;
          const updatedKid = fresh.kids.find((k) => k.id === ev.kidId);
          const prevLevel = prevKidLevels.get(ev.kidId) ?? updatedKid?.level.level ?? 1;
          const leveledUp = Boolean(updatedKid && updatedKid.level.level > prevLevel);

          triggerCelebration({
            id: ev.id,
            kidName: ev.kidName,
            avatar: ev.kidAvatar,
            points: ev.points,
            note: ev.note || (ev.source === 'nfc' ? 'NFCタッチで獲得！' : undefined),
            leveledUp,
            newLevel: updatedKid?.level.level,
            levelTitle: updatedKid?.level.title,
            isRedeem: ev.eventType === 'redeem',
          });
        }
      } catch {
        // 一時的なネットワーク断は無視して次回再試行
      }
    }, 2000);

    return () => window.clearInterval(timer);
  }, [dashboard, auth, triggerCelebration]);

  const handleQuickAdd = async (kid: KidDashboardStats | { id: string; name: string }, points: number) => {
    setBusyKidId(kid.id);
    try {
      const res = await api.recordPoints({
        kidId: kid.id,
        points,
        note: 'クイック付与',
        source: 'web',
      });
      lastSeenEventIdRef.current = Math.max(lastSeenEventIdRef.current, res.eventId);
      triggerCelebration({
        id: res.eventId,
        kidName: res.kid.name,
        avatar: res.kid.avatar,
        points: res.points,
        note: 'クイック付与',
        leveledUp: res.kid.leveledUp,
        newLevel: res.kid.level,
        levelTitle: res.kid.title,
      });
      showUndoToast(res.eventId, `${res.kid.name} +${res.points}pt を記録`);
      broadcastSync();
      await fetchAll(true);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'ポイント追加に失敗しました');
    } finally {
      setBusyKidId(null);
    }
  };

  const handleUndo = async (eventId: number, skipConfirm = false) => {
    if (!skipConfirm && !window.confirm('この記録を取り消しますか？')) return;
    try {
      await api.undoEvent(eventId);
      if (undoBanner?.eventId === eventId) setUndoBanner(null);
      if (soundEnabled) playUndoSound();
      broadcastSync();
      await fetchAll(true);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : '取り消しに失敗しました');
    }
  };

  const handleRedeem = async (reward: RewardRow, kid: KidDashboardStats) => {
    try {
      const res = await api.redeemReward(reward.id, kid.id);
      lastSeenEventIdRef.current = Math.max(lastSeenEventIdRef.current, res.eventId);
      triggerCelebration({
        id: res.eventId,
        kidName: kid.name,
        avatar: reward.icon,
        points: -reward.cost,
        note: `🎁 ${reward.title} をゲット！`,
        isRedeem: true,
      });
      showUndoToast(res.eventId, `${kid.name} が「${reward.title}」と交換`);
      broadcastSync();
      await fetchAll(true);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : '交換に失敗しました');
    }
  };

  // Family Lock Gate (when FAMILY_PIN is configured)
  if (auth?.familyLocked && !auth.familyAuthenticated) {
    return (
      <PinModal
        title="QUEST POINTS 家族ロック"
        description="このギルドボードを見るには家族パスコードを入力してください。"
        dismissible={false}
        onSubmit={async (pin) => {
          await api.loginFamily(pin);
          await fetchAll(false);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen pb-16">
      <ConfettiCanvas burstKey={confettiState.key} intense={confettiState.intense} />
      <CelebrationOverlay celebration={celebration} />

      {/* 1-tap Floating Undo Toast */}
      {undoBanner && auth?.adminAuthenticated && (
        <div className="fixed right-4 bottom-4 z-50 flex items-center gap-3 rounded-2xl border border-amber-400/50 bg-slate-900/95 px-4 py-3 text-sm font-bold text-white shadow-2xl backdrop-blur">
          <span>{undoBanner.label}</span>
          <button
            type="button"
            onClick={() => void handleUndo(undoBanner.eventId, true)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-amber-400 px-3 py-1 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            元に戻す
          </button>
        </div>
      )}

      {showAdminPinModal && (
        <PinModal
          title="ギルドマスター認証"
          description="親パスコードを入力すると編集・ご褒美交換・取り消しができます。"
          hint="ローカル開発の初期パスコード: 1234"
          onClose={() => setShowAdminPinModal(false)}
          onSubmit={async (pin) => {
            await api.loginAdmin(pin);
            setShowAdminPinModal(false);
            await fetchAll(true);
          }}
        />
      )}

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-amber-500/20 bg-white/80 backdrop-blur-md dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => {
              setSelectedKidId(null);
              setActiveTab('dashboard');
            }}
            className="flex cursor-pointer items-center gap-2.5 text-left"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-xl shadow-md">
              ⚔️
            </div>
            <div>
              <div className="font-pixel text-base font-bold tracking-wider text-amber-600 dark:text-amber-300">
                {dashboard?.appTitle || 'QUEST POINTS'}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                LIVE SYNC ・ {dashboard?.serverTimeJst?.slice(5, 16) || '接続中'}
              </div>
            </div>
          </button>

          {/* Navigation Tabs (hidden in Kiosk mode) */}
          {!kioskMode && (
            <nav className="order-3 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-slate-200/75 p-1 sm:order-2 sm:w-auto dark:bg-slate-900/90">
              <button
                type="button"
                onClick={() => {
                  setSelectedKidId(null);
                  setActiveTab('dashboard');
                }}
                className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition sm:flex-initial ${
                  activeTab === 'dashboard'
                    ? 'bg-white text-indigo-600 shadow dark:bg-indigo-600 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                <Swords className="h-4 w-4" />
                ギルド
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedKidId(null);
                  setActiveTab('shop');
                }}
                className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition sm:flex-initial ${
                  activeTab === 'shop'
                    ? 'bg-white text-amber-600 shadow dark:bg-amber-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                <Gift className="h-4 w-4" />
                ご褒美
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedKidId(null);
                  setActiveTab('admin');
                }}
                className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition sm:flex-initial ${
                  activeTab === 'admin'
                    ? 'bg-white text-emerald-600 shadow dark:bg-emerald-500 dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                }`}
              >
                <Settings className="h-4 w-4" />
                管理
              </button>
            </nav>
          )}

          {/* Action Controls */}
          <div className="order-2 flex items-center gap-1.5 sm:order-3">
            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              title={soundEnabled ? '効果音 ON' : '効果音 OFF'}
              className="cursor-pointer rounded-xl border border-slate-300/80 p-2 text-slate-700 transition hover:border-amber-400 dark:border-slate-700 dark:text-slate-200"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4 text-amber-500" /> : <VolumeX className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setIsDark((v) => !v)}
              title={isDark ? 'ライトモードに切替' : 'ダークモードに切替'}
              className="cursor-pointer rounded-xl border border-slate-300/80 p-2 text-slate-700 transition hover:border-amber-400 dark:border-slate-700 dark:text-slate-200"
            >
              {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-600" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedKidId(null);
                setActiveTab('dashboard');
                setKioskMode((v) => !v);
              }}
              title="リビング常時表示（TV / iPad キオスクモード）"
              className={`inline-flex cursor-pointer items-center gap-1 rounded-xl border px-2.5 py-2 text-xs font-extrabold transition ${
                kioskMode
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
                  : 'border-slate-300/80 text-slate-700 hover:border-amber-400 dark:border-slate-700 dark:text-slate-200'
              }`}
            >
              <Monitor className="h-4 w-4" />
              <span className="hidden md:inline">{kioskMode ? 'TV解除' : 'TVモード'}</span>
            </button>

            {!kioskMode && (
              <>
                <button
                  type="button"
                  onClick={() => void fetchAll(true)}
                  title="手動更新"
                  className="cursor-pointer rounded-xl border border-slate-300/80 p-2 text-slate-700 transition hover:border-amber-400 dark:border-slate-700 dark:text-slate-200"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>

                {auth?.adminAuthenticated ? (
                  <button
                    type="button"
                    onClick={async () => {
                      await api.logout('admin');
                      await fetchAll(true);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-emerald-500/15 px-3 py-2 text-xs font-extrabold text-emerald-700 ring-1 ring-emerald-500/40 hover:bg-emerald-500/25 dark:text-emerald-300"
                  >
                    <Unlock className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">親解除中</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowAdminPinModal(true)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-amber-400/15 px-3 py-2 text-xs font-extrabold text-amber-700 ring-1 ring-amber-400/40 hover:bg-amber-400/25 dark:text-amber-300"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">親モード</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={`mx-auto px-4 pt-6 ${kioskMode ? 'max-w-[1600px]' : 'max-w-7xl'}`}>
        {loading && !dashboard ? (
          <div className="rpg-panel rounded-3xl p-12 text-center">
            <div className="font-pixel text-lg font-bold text-amber-500">LOADING GUILD...</div>
            <p className="mt-2 text-sm text-slate-500">冒険の書をひらいています</p>
          </div>
        ) : error ? (
          <div className="rpg-panel rounded-3xl p-8 text-center">
            <p className="font-bold text-rose-500">{error}</p>
            <button
              type="button"
              onClick={() => void fetchAll(false)}
              className="mt-4 cursor-pointer rounded-xl bg-indigo-600 px-5 py-2 text-sm font-bold text-white"
            >
              再読み込み
            </button>
          </div>
        ) : dashboard ? (
          selectedKidId ? (
            <KidDetailView
              kidId={selectedKidId}
              isDark={isDark}
              isAdmin={Boolean(auth?.adminAuthenticated)}
              refreshVersion={refreshVersion}
              onBack={() => setSelectedKidId(null)}
              onQuickAdd={(id, name, pt) => handleQuickAdd({ id, name }, pt)}
              onUndo={handleUndo}
            />
          ) : activeTab === 'shop' ? (
            <RewardShopView
              kids={dashboard.kids}
              rewards={dashboard.rewards}
              isAdmin={Boolean(auth?.adminAuthenticated)}
              onRequestAdminUnlock={() => setShowAdminPinModal(true)}
              onRedeem={handleRedeem}
            />
          ) : activeTab === 'admin' ? (
            <AdminPanelView
              kids={dashboard.kids}
              rewards={dashboard.rewards}
              isAdmin={Boolean(auth?.adminAuthenticated)}
              apiKeyConfigured={Boolean(auth?.apiKeyConfigured)}
              onRequestAdminUnlock={() => setShowAdminPinModal(true)}
              onRefresh={() => fetchAll(true)}
              onSimulatedNfcSuccess={(res) => {
                lastSeenEventIdRef.current = Math.max(lastSeenEventIdRef.current, res.eventId);
                triggerCelebration({
                  id: res.eventId,
                  kidName: res.kid.name,
                  avatar: res.kid.avatar,
                  points: res.points,
                  note: res.note,
                  leveledUp: res.kid.leveledUp,
                  newLevel: res.kid.level,
                  levelTitle: res.kid.title,
                });
                showUndoToast(
                  res.eventId,
                  `${res.kid.name} ${res.points > 0 ? `+${res.points}` : res.points}pt を記録`,
                );
                broadcastSync();
              }}
            />
          ) : (
            <div className="space-y-6">
              {/* Kiosk Live Header Banner */}
              {kioskMode && (
                <div className="rpg-panel rpg-gold-border flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-3">
                  <div className="flex items-center gap-2.5 text-sm font-extrabold">
                    <Radio className="h-5 w-5 animate-pulse text-emerald-500" />
                    <span>リビング・リアルタイムボード稼働中 — NFCタグをかざすと即座に反映＆ファンファーレ！</span>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-xs text-slate-500 dark:text-slate-400">
                    {wakeLockActive && (
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-sans font-bold text-emerald-600 dark:text-emerald-300">
                        スリープ防止ON
                      </span>
                    )}
                    <span>最終同期: {dashboard.serverTimeJst} JST</span>
                  </div>
                </div>
              )}

              {/* Guild Summary Stats Strip */}
              <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                <div className="rpg-panel rounded-2xl p-4 text-center">
                  <div className="font-pixel tabular-nums text-2xl font-bold text-indigo-600 dark:text-indigo-300">
                    {dashboard.summary.kidCount}
                  </div>
                  <div className="mt-1 text-xs font-bold text-slate-600 dark:text-slate-300">冒険者</div>
                </div>
                <div className="rpg-panel rounded-2xl p-4 text-center">
                  <div className="font-pixel tabular-nums flex items-center justify-center gap-1 text-2xl font-bold text-amber-600 dark:text-amber-300">
                    <Coins className="h-5 w-5" />
                    {dashboard.summary.totalBalance}
                  </div>
                  <div className="mt-1 text-xs font-bold text-slate-600 dark:text-slate-300">合計コイン残高</div>
                </div>
                <div className="rpg-panel rounded-2xl p-4 text-center">
                  <div className="font-pixel tabular-nums text-2xl font-bold text-rose-600 dark:text-rose-400">
                    +{dashboard.summary.todayPoints}
                  </div>
                  <div className="mt-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                    きょう ({dashboard.summary.todayCount}回)
                  </div>
                </div>
                <div className="rpg-panel rounded-2xl p-4 text-center">
                  <div className="font-pixel tabular-nums text-2xl font-bold text-orange-500 dark:text-amber-400">
                    {dashboard.summary.yesterdayPoints}
                  </div>
                  <div className="mt-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                    きのう ({dashboard.summary.yesterdayCount}回)
                  </div>
                </div>
                <div className="rpg-panel rounded-2xl p-4 text-center">
                  <div className="font-pixel tabular-nums text-2xl font-bold text-sky-600 dark:text-sky-400">
                    {dashboard.summary.threeDaysPoints}
                  </div>
                  <div className="mt-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                    直近3日間 ({dashboard.summary.threeDaysCount}回)
                  </div>
                </div>
                <div className="rpg-panel rounded-2xl p-4 text-center">
                  <div className="font-pixel tabular-nums text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                    {dashboard.summary.sevenDaysPoints}
                  </div>
                  <div className="mt-1 text-xs font-bold text-slate-600 dark:text-slate-300">
                    直近7日間 ({dashboard.summary.sevenDaysCount}回)
                  </div>
                </div>
              </section>

              {/* Party Member Cards */}
              {dashboard.kids.length === 0 ? (
                <div className="rpg-panel rounded-3xl p-10 text-center">
                  <div className="text-4xl">🛡️</div>
                  <h2 className="mt-3 text-xl font-extrabold">まだ冒険者がいません</h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    NFCタグをスキャンするか、「管理」タブから冒険者を追加・CSVインポートしてください。
                  </p>
                </div>
              ) : (
                <section
                  className={`grid gap-5 ${
                    kioskMode
                      ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
                      : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
                  }`}
                >
                  {dashboard.kids.map((kid) => (
                    <KidCard
                      key={kid.id}
                      kid={kid}
                      todayDate={dashboard.todayDateJst}
                      isDark={isDark}
                      isAdmin={Boolean(auth?.adminAuthenticated)}
                      kioskMode={kioskMode}
                      busyKidId={busyKidId}
                      onSelect={(id) => setSelectedKidId(id)}
                      onQuickAdd={(k, pt) => void handleQuickAdd(k, pt)}
                    />
                  ))}
                </section>
              )}

              {/* Live Quest Activity Feed */}
              <section className="rpg-panel rounded-2xl p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-base font-extrabold">📜 さいきんのクエストログ</h2>
                  <span className="text-xs font-bold text-slate-500">累計 {dashboard.summary.totalEarned} EXP</span>
                </div>
                {dashboard.recentEvents.length === 0 ? (
                  <p className="py-4 text-center text-sm text-slate-500">まだアクティビティがありません</p>
                ) : (
                  <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
                    {dashboard.recentEvents.slice(0, kioskMode ? 6 : 12).map((ev) => (
                      <div key={ev.id} className="flex items-center justify-between gap-3 py-2.5">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="text-2xl">{ev.kidAvatar}</span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 text-sm font-extrabold">
                              <span>{ev.kidName}</span>
                              <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                                {ev.note || (ev.eventType === 'redeem' ? 'ご褒美交換' : 'クエスト達成')}
                              </span>
                            </div>
                            <div className="font-mono text-[11px] text-slate-400">
                              {ev.createdAtJst} ・ {ev.source.toUpperCase()}
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <span
                            className={`font-pixel tabular-nums text-base font-bold ${
                              ev.points >= 0
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-fuchsia-600 dark:text-fuchsia-400'
                            }`}
                          >
                            {ev.points > 0 ? `+${ev.points} PT` : `${ev.points} COIN`}
                          </span>
                          {auth?.adminAuthenticated && !kioskMode && (
                            <button
                              type="button"
                              onClick={() => void handleUndo(ev.id)}
                              title="直前の操作を取り消す"
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold text-slate-500 hover:border-rose-400 hover:text-rose-500 dark:border-slate-700"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )
        ) : null}
      </main>
    </div>
  );
}
export default App;
