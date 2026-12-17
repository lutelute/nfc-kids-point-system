import { useCallback, useEffect, useRef, useState } from 'react';
import type { AuthStatusResponse, DashboardResponse, KidDashboardStats, RewardRow } from '../shared/types';
import { AdminPanelView } from './components/AdminPanelView';
import { CelebrationOverlay, type CelebrationState } from './components/CelebrationOverlay';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { KidCard } from './components/KidCard';
import { KidDetailView } from './components/KidDetailView';
import { PinModal } from './components/PinModal';
import { PixelAvatar, PixelCoin } from './components/PixelSprites';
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

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel('quest-points-sync');
    ch.onmessage = () => {
      void fetchAll(true);
    };
    return () => ch.close();
  }, [fetchAll]);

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
      if (sentinel) sentinel.release().catch(() => {});
    };
  }, [kioskMode]);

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
            note: ev.note || (ev.source === 'nfc' ? 'NFCタッチでかくとく！' : undefined),
            leveledUp,
            newLevel: updatedKid?.level.level,
            levelTitle: updatedKid?.level.title,
            isRedeem: ev.eventType === 'redeem',
          });
        }
      } catch {
        // ignore transient errors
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
        note: `${reward.title} を てにいれた！`,
        isRedeem: true,
      });
      showUndoToast(res.eventId, `${kid.name} が「${reward.title}」と交換`);
      broadcastSync();
      await fetchAll(true);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : '交換に失敗しました');
    }
  };

  if (auth?.familyLocked && !auth.familyAuthenticated) {
    return (
      <PinModal
        title="かぞくロック"
        description="ぼうけんのしょを ひらくには かぞくパスコードを いれてください。"
        dismissible={false}
        onSubmit={async (pin) => {
          await api.loginFamily(pin);
          await fetchAll(false);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen pb-14">
      <ConfettiCanvas burstKey={confettiState.key} intense={confettiState.intense} />
      <CelebrationOverlay celebration={celebration} />

      {/* 1-tap Floating Undo Toast */}
      {undoBanner && auth?.adminAuthenticated && (
        <div className="game-window fixed right-4 bottom-4 z-50 flex items-center gap-3 px-4 py-3 text-sm font-bold">
          <span className="font-game">{undoBanner.label}</span>
          <button
            type="button"
            onClick={() => void handleUndo(undoBanner.eventId, true)}
            className="game-btn game-btn-gold px-3 py-1 text-xs"
          >
            元に戻す
          </button>
        </div>
      )}

      {showAdminPinModal && (
        <PinModal
          title="おやモード にんしょう"
          description="おやパスコードを いれると へんしゅう・ごほうびこうかん・とりけしが できます。"
          hint="ローカル初期パスコード: 1234"
          onClose={() => setShowAdminPinModal(false)}
          onSubmit={async (pin) => {
            await api.loginAdmin(pin);
            setShowAdminPinModal(false);
            await fetchAll(true);
          }}
        />
      )}

      {/* Top RPG Command Header */}
      <header className="sticky top-0 z-40 border-b-3 border-[var(--win-border)] bg-[var(--win-bg)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          {/* Title Cartridge */}
          <button
            type="button"
            onClick={() => {
              setSelectedKidId(null);
              setActiveTab('dashboard');
            }}
            className="flex cursor-pointer items-center gap-2.5 text-left"
          >
            <div className="game-window-sm flex h-10 w-10 items-center justify-center">
              <PixelAvatar avatar="⚔️" size={28} />
            </div>
            <div>
              <div className="font-game text-lg leading-tight font-bold">
                おてつだいクエスト
              </div>
              <div className="font-game flex items-center gap-1.5 text-[11px] text-[var(--ink-sub)]">
                <span className="inline-block h-2 w-2 bg-[#2fb86c]" />
                LIVE ・ {dashboard?.serverTimeJst?.slice(5, 16) || 'せつぞくちゅう'}
              </div>
            </div>
          </button>

          {/* Classic RPG Command Menu Tabs */}
          {!kioskMode && (
            <nav className="order-3 flex w-full items-center gap-2 sm:order-2 sm:w-auto">
              {(
                [
                  { id: 'dashboard', label: 'ギルド' },
                  { id: 'shop', label: 'ご褒美' },
                  { id: 'admin', label: '管理' },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id && !selectedKidId;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setSelectedKidId(null);
                      setActiveTab(tab.id);
                    }}
                    className={`game-btn flex-1 px-3.5 py-1.5 text-sm sm:flex-initial ${
                      active ? 'game-btn-gold' : ''
                    }`}
                  >
                    {active && <span className="cursor-blink text-xs">▶</span>}
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Right Utility Switches */}
          <div className="order-2 flex items-center gap-1.5 sm:order-3">
            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              title={soundEnabled ? '効果音 ON' : '効果音 OFF'}
              className="game-btn px-2.5 py-1.5 text-xs"
            >
              {soundEnabled ? '♪ON' : '♪OFF'}
            </button>

            <button
              type="button"
              onClick={() => setIsDark((v) => !v)}
              title={isDark ? 'ライトモードに切替' : 'ダークモードに切替'}
              className="game-btn px-2.5 py-1.5 text-xs"
            >
              {isDark ? 'ひる' : 'よる'}
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedKidId(null);
                setActiveTab('dashboard');
                setKioskMode((v) => !v);
              }}
              title="リビング常時表示（TV / iPad キオスクモード）"
              className={`game-btn px-2.5 py-1.5 text-xs ${kioskMode ? 'game-btn-green' : ''}`}
            >
              {kioskMode ? 'TV解除' : 'TVモード'}
            </button>

            {!kioskMode && (
              <>
                <button
                  type="button"
                  onClick={() => void fetchAll(true)}
                  title="手動更新"
                  className="game-btn px-2.5 py-1.5 text-xs"
                >
                  更新
                </button>

                {auth?.adminAuthenticated ? (
                  <button
                    type="button"
                    onClick={async () => {
                      await api.logout('admin');
                      await fetchAll(true);
                    }}
                    className="game-btn game-btn-green px-3 py-1.5 text-xs"
                  >
                    親解除中
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowAdminPinModal(true)}
                    className="game-btn px-3 py-1.5 text-xs"
                  >
                    親モード
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={`mx-auto px-4 pt-5 ${kioskMode ? 'max-w-[1600px]' : 'max-w-7xl'}`}>
        {loading && !dashboard ? (
          <div className="game-window p-10 text-center">
            <div className="font-game text-lg font-bold">ぼうけんのしょ を よみこみちゅう...</div>
          </div>
        ) : error ? (
          <div className="game-window p-8 text-center">
            <p className="font-game font-bold text-[#e8515d]">{error}</p>
            <button
              type="button"
              onClick={() => void fetchAll(false)}
              className="game-btn game-btn-gold mt-4 px-5 py-2 text-sm"
            >
              もういちど よみこむ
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
              onUndo={(evId) => handleUndo(evId)}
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
            <div className="space-y-5">
              {/* Kiosk Live Header Banner */}
              {kioskMode && (
                <div className="game-window flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
                  <div className="font-game flex items-center gap-2 text-sm font-bold">
                    <span className="inline-block h-2.5 w-2.5 bg-[#2fb86c]" />
                    <span>リビング・リアルタイムボード稼働中 — NFCタグをかざすと即はんえい！</span>
                  </div>
                  <div className="font-game flex items-center gap-3 text-xs text-[var(--ink-sub)]">
                    {wakeLockActive && <span className="text-[#1b8a4b] dark:text-[#6ee7a0]">スリープ防止ON</span>}
                    <span>最終同期: {dashboard.serverTimeJst} JST</span>
                  </div>
                </div>
              )}

              {/* Unified RPG Guild HUD Bar (replaces SaaS KPI card clutter) */}
              <section className="game-window overflow-hidden">
                <div className="grid grid-cols-2 divide-y-2 divide-[var(--win-inner)] sm:grid-cols-5 sm:divide-x-2 sm:divide-y-0">
                  <div className="flex items-center justify-between px-4 py-2.5 sm:flex-col sm:items-start sm:justify-center">
                    <span className="font-game text-xs text-[var(--ink-sub)]">きょう ({dashboard.summary.todayCount}かい)</span>
                    <span className="font-game tabular-nums text-xl font-bold text-[#c81e30] dark:text-[#fda4af]">
                      +{dashboard.summary.todayPoints} PT
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-2.5 sm:flex-col sm:items-start sm:justify-center">
                    <span className="font-game text-xs text-[var(--ink-sub)]">きのう ({dashboard.summary.yesterdayCount}かい)</span>
                    <span className="font-game tabular-nums text-xl font-bold text-[#b45309] dark:text-[#fde047]">
                      {dashboard.summary.yesterdayPoints} PT
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-2.5 sm:flex-col sm:items-start sm:justify-center">
                    <span className="font-game text-xs text-[var(--ink-sub)]">3日間 ({dashboard.summary.threeDaysCount}かい)</span>
                    <span className="font-game tabular-nums text-xl font-bold text-[#0369a1] dark:text-[#7dd3fc]">
                      {dashboard.summary.threeDaysPoints} PT
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-2.5 sm:flex-col sm:items-start sm:justify-center">
                    <span className="font-game text-xs text-[var(--ink-sub)]">7日間 ({dashboard.summary.sevenDaysCount}かい)</span>
                    <span className="font-game tabular-nums text-xl font-bold text-[#1b8a4b] dark:text-[#6ee7a0]">
                      {dashboard.summary.sevenDaysPoints} PT
                    </span>
                  </div>
                  <div className="col-span-2 flex items-center justify-between px-4 py-2.5 sm:col-span-1 sm:flex-col sm:items-start sm:justify-center">
                    <span className="font-game text-xs text-[var(--ink-sub)]">みんなのコイン</span>
                    <span className="font-game tabular-nums flex items-center gap-1.5 text-xl font-bold text-[#b45309] dark:text-[#fde047]">
                      <PixelCoin size={18} />
                      {dashboard.summary.totalBalance} G
                    </span>
                  </div>
                </div>
              </section>

              {/* Party Member Status Windows */}
              {dashboard.kids.length === 0 ? (
                <div className="game-window p-10 text-center">
                  <PixelAvatar avatar="🛡️" size={52} />
                  <h2 className="font-game mt-3 text-xl font-bold">まだ ぼうけんしゃ が いません</h2>
                  <p className="mt-1 text-sm text-[var(--ink-sub)]">
                    NFCタグをスキャンするか、「管理」タブから冒険者を追加・CSVインポートしてください。
                  </p>
                </div>
              ) : (
                <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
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

              {/* Authentic JRPG Adventure Message Box */}
              <section className="game-window p-4">
                <div className="mb-3 flex items-center justify-between border-b-2 border-[var(--win-inner)] pb-2">
                  <h2 className="font-game text-base font-bold">▶ ぼうけんのきろく</h2>
                  <span className="font-game text-xs text-[var(--ink-sub)]">
                    パーティーるいけい {dashboard.summary.totalEarned} EXP
                  </span>
                </div>
                {dashboard.recentEvents.length === 0 ? (
                  <p className="font-game py-4 text-center text-sm text-[var(--ink-sub)]">
                    まだ きろく が ありません
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--win-inner)]">
                    {dashboard.recentEvents.slice(0, kioskMode ? 6 : 12).map((ev) => {
                      const isRedeem = ev.eventType === 'redeem' || ev.points < 0;
                      const cleanNote = (ev.note || '').replace(/\s*と交換$/, '').trim();
                      const actionText = isRedeem
                        ? `${ev.kidName} は ${Math.abs(ev.points)} G で「${cleanNote || 'ご褒美'}」を こうかんした！`
                        : `${ev.kidName} は「${cleanNote || 'クエスト'}」で +${ev.points} PT を てにいれた！`;

                      return (
                        <div key={ev.id} className="flex items-center justify-between gap-3 py-2.5">
                          <div className="flex min-w-0 items-center gap-3">
                            <PixelAvatar avatar={ev.kidAvatar} size={28} />
                            <div className="min-w-0">
                              <div className="font-game text-sm font-bold leading-snug">
                                <span className="mr-1 text-[#d97706] dark:text-[#fde047]">▶</span>
                                {actionText}
                              </div>
                              <div className="font-game mt-0.5 text-[11px] text-[var(--ink-sub)]">
                                {ev.createdAtJst} ・ {ev.source.toUpperCase()}
                              </div>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <span
                              className={`font-game tabular-nums text-sm font-bold ${
                                isRedeem
                                  ? 'text-[#be123c] dark:text-[#fda4af]'
                                  : 'text-[#1b8a4b] dark:text-[#6ee7a0]'
                              }`}
                            >
                              {ev.points > 0 ? `+${ev.points} PT` : `${ev.points} G`}
                            </span>
                            {auth?.adminAuthenticated && !kioskMode && (
                              <button
                                type="button"
                                onClick={() => void handleUndo(ev.id)}
                                title="この記録を取り消す"
                                className="game-btn px-2 py-0.5 text-[11px]"
                              >
                                取消
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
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
