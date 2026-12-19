import { useCallback, useEffect, useRef, useState } from 'react';
import type { AuthStatusResponse, DashboardResponse, KidDashboardStats, RewardRow } from '../shared/types';
import { AdminPanelView } from './components/AdminPanelView';
import { CelebrationOverlay, type CelebrationState } from './components/CelebrationOverlay';
import { CharacterPickerModal } from './components/CharacterPickerModal';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { KidCard } from './components/KidCard';
import { KidDetailView } from './components/KidDetailView';
import { MemberAvatar, MinimalIcon } from './components/ModernIcons';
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
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );
  const [cardViewOverride, setCardViewOverride] = useState<'compact' | 'detailed' | null>(() => {
    if (typeof window === 'undefined') return null;
    const saved = window.localStorage.getItem('qp-card-view');
    return saved === 'compact' || saved === 'detailed' ? saved : null;
  });
  const [showAllRecent, setShowAllRecent] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [selectedKidId, setSelectedKidId] = useState<string | null>(null);

  const [auth, setAuth] = useState<AuthStatusResponse | null>(null);
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAdminPinModal, setShowAdminPinModal] = useState(false);
  const [customizingKid, setCustomizingKid] = useState<KidDashboardStats | null>(null);
  const [busyKidId, setBusyKidId] = useState<string | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);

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

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobileViewport(e.matches);
    setIsMobileViewport(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const effectiveCardView: 'compact' | 'detailed' = kioskMode
    ? 'detailed'
    : (cardViewOverride ?? (isMobileViewport ? 'compact' : 'detailed'));

  const handleSelectCardView = (mode: 'compact' | 'detailed') => {
    setCardViewOverride(mode);
    window.localStorage.setItem('qp-card-view', mode);
  };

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
            color: ev.kidColor,
            points: ev.points,
            note: ev.note || (ev.source === 'nfc' ? 'NFC タッチ' : undefined),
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
      const matched = dashboard?.kids.find((k) => k.id === kid.id);
      triggerCelebration({
        id: res.eventId,
        kidName: res.kid.name,
        avatar: res.kid.avatar,
        color: matched?.color,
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
        avatar: kid.avatar,
        color: kid.color,
        points: -reward.cost,
        note: `${reward.title} と交換`,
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
        title="ファミリーロック"
        description="ポイントボードを表示するには家族パスコードを入力してください。"
        dismissible={false}
        onSubmit={async (pin) => {
          await api.loginFamily(pin);
          await fetchAll(false);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen pb-24 sm:pb-16">
      <ConfettiCanvas burstKey={confettiState.key} intense={confettiState.intense} />
      <CelebrationOverlay celebration={celebration} />

      {/* 1-tap Floating Undo Toast */}
      {undoBanner && auth?.adminAuthenticated && (
        <div className="card fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-50 flex items-center justify-between gap-3 px-4 py-2.5 text-xs font-medium shadow-xl sm:inset-x-auto sm:right-4 sm:bottom-5 sm:justify-start">
          <span className="truncate">{undoBanner.label}</span>
          <button
            type="button"
            onClick={() => void handleUndo(undoBanner.eventId, true)}
            className="btn btn-primary shrink-0 px-3 py-1 text-xs"
          >
            <MinimalIcon name="undo" size={13} />
            元に戻す
          </button>
        </div>
      )}

      {showAdminPinModal && (
        <PinModal
          title="親モード認証"
          description="編集・ごほうび交換・取り消しを行うには親パスコードを入力してください。"
          hint="ローカル初期パスコード: 1234"
          onClose={() => setShowAdminPinModal(false)}
          onSubmit={async (pin) => {
            await api.loginAdmin(pin);
            setShowAdminPinModal(false);
            await fetchAll(true);
          }}
        />
      )}

      {customizingKid && (
        <CharacterPickerModal
          kidName={customizingKid.name}
          initialAvatar={customizingKid.avatar}
          initialColor={customizingKid.color}
          level={customizingKid.level.level}
          levelTitle={customizingKid.level.title}
          onClose={() => setCustomizingKid(null)}
          onSave={async (avatar, color) => {
            await api.updateKidAppearance(customizingKid.id, { avatar, color });
            if (soundEnabled) playCoinSound();
            broadcastSync();
            await fetchAll(true);
          }}
        />
      )}

      {/* Minimalist Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/95 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:gap-3 sm:px-4 sm:py-2.5">
          {/* Brand Mark */}
          <button
            type="button"
            onClick={() => {
              setSelectedKidId(null);
              setActiveTab('dashboard');
            }}
            className="flex min-w-0 cursor-pointer items-center gap-2 text-left sm:gap-2.5"
          >
            <img src="/icon.svg" alt="" className="h-8 w-8 shrink-0 rounded-xl shadow-xs sm:h-9 sm:w-9" />
            <div className="min-w-0">
              <div className="font-display truncate text-xs leading-none font-bold tracking-wider sm:text-sm">
                KIDS POINTS
              </div>
              <div className="mt-0.5 flex items-center gap-1 text-[10px] text-[var(--text-muted)] sm:gap-1.5">
                <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                <span className="font-display">LIVE</span>
                <span>·</span>
                <span className="font-display truncate">{dashboard?.serverTimeJst?.slice(5, 16) || '--/-- --:--'}</span>
              </div>
            </div>
          </button>

          {/* Desktop Segmented Tabs */}
          {!kioskMode && (
            <nav className="hidden items-center rounded-xl bg-[var(--surface-subtle)] p-1 sm:flex">
              {(
                [
                  { id: 'dashboard', label: 'ホーム', icon: 'home' },
                  { id: 'shop', label: 'ごほうび', icon: 'gift' },
                  { id: 'admin', label: '設定', icon: 'settings' },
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
                    className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs'
                        : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    <MinimalIcon name={tab.icon} size={14} />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Utility Actions */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              title={soundEnabled ? '効果音 ON' : '効果音 OFF'}
              className="btn h-8 w-8"
            >
              <MinimalIcon name={soundEnabled ? 'volumeOn' : 'volumeOff'} size={15} />
            </button>

            <button
              type="button"
              onClick={() => setIsDark((v) => !v)}
              title={isDark ? 'ライトモードに切替' : 'ダークモードに切替'}
              className="btn h-8 w-8"
            >
              <MinimalIcon name={isDark ? 'sun' : 'moon'} size={15} />
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedKidId(null);
                setActiveTab('dashboard');
                setKioskMode((v) => !v);
              }}
              title="TV / iPad 常時表示モード"
              className={`btn hidden h-8 px-2.5 text-xs sm:inline-flex ${kioskMode ? 'btn-primary' : ''}`}
            >
              <MinimalIcon name="tv" size={14} />
              <span className="hidden md:inline">{kioskMode ? 'TV解除' : 'TVモード'}</span>
            </button>

            {!kioskMode && (
              <>
                <button
                  type="button"
                  onClick={() => void fetchAll(true)}
                  title="更新"
                  className="btn h-8 w-8"
                >
                  <MinimalIcon name="refresh" size={14} />
                </button>

                {auth?.adminAuthenticated ? (
                  <button
                    type="button"
                    onClick={async () => {
                      await api.logout('admin');
                      await fetchAll(true);
                    }}
                    className="btn btn-primary h-8 px-3 text-xs"
                  >
                    <MinimalIcon name="unlock" size={13} />
                    <span className="hidden sm:inline">親解除中</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowAdminPinModal(true)}
                    className="btn h-8 px-3 text-xs"
                  >
                    <MinimalIcon name="lock" size={13} />
                    <span className="hidden sm:inline">親モード</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={`mx-auto px-3 pt-3 sm:px-4 sm:pt-5 ${kioskMode ? 'max-w-[1520px]' : 'max-w-7xl'}`}>
        {loading && !dashboard ? (
          <div className="card p-12 text-center text-sm text-[var(--text-muted)]">読み込み中...</div>
        ) : error ? (
          <div className="card p-10 text-center">
            <p className="text-sm font-bold text-rose-500">{error}</p>
            <button
              type="button"
              onClick={() => void fetchAll(false)}
              className="btn btn-primary mt-4 px-4 py-2 text-xs"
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
              onCustomize={(kid) => setCustomizingKid(kid)}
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
                const matched = dashboard.kids.find((k) => k.name === res.kid.name);
                triggerCelebration({
                  id: res.eventId,
                  kidName: res.kid.name,
                  avatar: res.kid.avatar,
                  color: matched?.color,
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
            <div className="space-y-3.5 sm:space-y-5">
              {/* Kiosk Live Status Bar */}
              {kioskMode && (
                <div className="card flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs sm:px-5 sm:py-3">
                  <div className="flex items-center gap-2 font-medium">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>TVモード稼働中 — NFCタグをかざすと即座に反映されます</span>
                  </div>
                  <div className="flex items-center gap-3 text-[var(--text-muted)]">
                    {wakeLockActive && <span className="font-semibold text-emerald-500">スリープ防止ON</span>}
                    <span className="font-display">{dashboard.serverTimeJst} JST</span>
                  </div>
                </div>
              )}

              {/* Compact 1-Row Summary Strip (4 cols on mobile, 5 cols on tablet/desktop) */}
              <section className="card grid grid-cols-4 divide-x divide-[var(--border)] sm:grid-cols-5">
                <div className="px-2 py-2.5 text-center sm:px-5 sm:py-3.5 sm:text-left">
                  <div className="truncate text-[10px] font-medium text-[var(--text-muted)] sm:text-[11px]">
                    きょう
                    <span className="hidden sm:inline"> · {dashboard.summary.todayCount}回</span>
                  </div>
                  <div className="font-display mt-0.5 text-base leading-tight font-bold text-emerald-500 sm:mt-1 sm:text-2xl">
                    +{dashboard.summary.todayPoints}
                    <span className="ml-0.5 text-[10px] font-normal text-[var(--text-muted)] sm:ml-1 sm:text-xs">pt</span>
                  </div>
                </div>
                <div className="px-2 py-2.5 text-center sm:px-5 sm:py-3.5 sm:text-left">
                  <div className="truncate text-[10px] font-medium text-[var(--text-muted)] sm:text-[11px]">
                    きのう
                    <span className="hidden sm:inline"> · {dashboard.summary.yesterdayCount}回</span>
                  </div>
                  <div className="font-display mt-0.5 text-base leading-tight font-bold sm:mt-1 sm:text-2xl">
                    {dashboard.summary.yesterdayPoints}
                    <span className="ml-0.5 text-[10px] font-normal text-[var(--text-muted)] sm:ml-1 sm:text-xs">pt</span>
                  </div>
                </div>
                <div className="hidden px-5 py-3.5 sm:block">
                  <div className="text-[11px] font-medium text-[var(--text-muted)]">
                    3日間 · {dashboard.summary.threeDaysCount}回
                  </div>
                  <div className="font-display mt-1 text-2xl leading-tight font-bold">
                    {dashboard.summary.threeDaysPoints}
                    <span className="ml-1 text-xs font-normal text-[var(--text-muted)]">pt</span>
                  </div>
                </div>
                <div className="px-2 py-2.5 text-center sm:px-5 sm:py-3.5 sm:text-left">
                  <div className="truncate text-[10px] font-medium text-[var(--text-muted)] sm:text-[11px]">
                    7日間
                    <span className="hidden sm:inline"> · {dashboard.summary.sevenDaysCount}回</span>
                  </div>
                  <div className="font-display mt-0.5 text-base leading-tight font-bold sm:mt-1 sm:text-2xl">
                    {dashboard.summary.sevenDaysPoints}
                    <span className="ml-0.5 text-[10px] font-normal text-[var(--text-muted)] sm:ml-1 sm:text-xs">pt</span>
                  </div>
                </div>
                <div className="px-2 py-2.5 text-center sm:px-5 sm:py-3.5 sm:text-left">
                  <div className="truncate text-[10px] font-medium text-[var(--text-muted)] sm:text-[11px]">
                    <span className="sm:hidden">残高計</span>
                    <span className="hidden sm:inline">残高合計</span>
                  </div>
                  <div className="font-display mt-0.5 text-base leading-tight font-bold sm:mt-1 sm:text-2xl">
                    {dashboard.summary.totalBalance.toLocaleString()}
                    <span className="ml-0.5 text-[10px] font-normal text-[var(--text-muted)] sm:ml-1 sm:text-xs">pt</span>
                  </div>
                </div>
              </section>

              {/* Members Section Header + View Switcher */}
              {dashboard.kids.length > 0 && !kioskMode && (
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-muted)]">
                    <span>メンバー</span>
                    <span className="font-display rounded-md bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[10px]">
                      {dashboard.kids.length}
                    </span>
                  </div>

                  <div
                    role="group"
                    aria-label="表示切替"
                    className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectCardView('compact')}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold transition ${
                        effectiveCardView === 'compact'
                          ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs'
                          : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      <MinimalIcon name="grid" size={12} />
                      一覧
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectCardView('detailed')}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold transition ${
                        effectiveCardView === 'detailed'
                          ? 'bg-[var(--surface)] text-[var(--text)] shadow-xs'
                          : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      <MinimalIcon name="chart" size={12} />
                      グラフ
                    </button>
                  </div>
                </div>
              )}

              {/* Member Cards Grid */}
              {dashboard.kids.length === 0 ? (
                <div className="card p-10 text-center sm:p-12">
                  <h2 className="text-base font-bold">メンバーがまだ登録されていません</h2>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    NFCタグをスキャンするか、「設定」タブからメンバーを追加・CSV移行してください。
                  </p>
                </div>
              ) : (
                <section
                  className={
                    effectiveCardView === 'compact'
                      ? 'grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-4'
                      : 'grid grid-cols-1 gap-3.5 sm:gap-4 md:grid-cols-2 xl:grid-cols-4'
                  }
                >
                  {dashboard.kids.map((kid) => (
                    <KidCard
                      key={kid.id}
                      kid={kid}
                      todayDate={dashboard.todayDateJst}
                      isDark={isDark}
                      isAdmin={Boolean(auth?.adminAuthenticated)}
                      kioskMode={kioskMode}
                      compact={effectiveCardView === 'compact'}
                      busyKidId={busyKidId}
                      onSelect={(id) => setSelectedKidId(id)}
                      onCustomize={(k) => setCustomizingKid(k)}
                      onQuickAdd={(k, pt) => void handleQuickAdd(k, pt)}
                    />
                  ))}
                </section>
              )}

              {/* Clean Activity Timeline */}
              <section className="card p-3.5 sm:p-5">
                <div className="mb-2.5 flex items-center justify-between sm:mb-3.5">
                  <h2 className="text-xs font-bold sm:text-sm">最近の記録</h2>
                  <span className="font-display text-[11px] text-[var(--text-muted)] sm:text-xs">
                    累計 {dashboard.summary.totalEarned.toLocaleString()} pt
                  </span>
                </div>
                {dashboard.recentEvents.length === 0 ? (
                  <p className="py-4 text-center text-xs text-[var(--text-muted)]">まだ記録がありません</p>
                ) : (
                  <>
                    <div className="divide-y divide-[var(--border)]">
                      {dashboard.recentEvents
                        .slice(0, kioskMode ? 6 : showAllRecent ? 12 : isMobileViewport ? 5 : 10)
                        .map((ev) => {
                          const isRedeem = ev.eventType === 'redeem' || ev.points < 0;
                          const cleanNote = (ev.note || '')
                            .replace(/\s*と交換$/, '')
                            .replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F]+\s*/u, '')
                            .trim();

                          return (
                            <div key={ev.id} className="flex items-center justify-between gap-2.5 py-2 sm:gap-3 sm:py-2.5">
                              <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                                <MemberAvatar avatar={ev.kidAvatar} color={ev.kidColor} size={28} />
                                <div className="min-w-0">
                                  <div className="flex items-baseline gap-1.5 text-xs sm:gap-2 sm:text-sm">
                                    <span className="shrink-0 font-bold">{ev.kidName}</span>
                                    <span className="truncate text-[var(--text-muted)]">
                                      {cleanNote || (isRedeem ? 'ごほうび交換' : 'ポイント獲得')}
                                    </span>
                                  </div>
                                  <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] text-[var(--text-faint)] sm:gap-2 sm:text-[11px]">
                                    <span>{ev.createdAtJst.slice(5, 16)}</span>
                                    <span className="uppercase">{ev.source}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
                                <span
                                  className={`font-display text-xs font-bold sm:text-sm ${
                                    isRedeem ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'
                                  }`}
                                >
                                  {ev.points > 0 ? `+${ev.points} pt` : `${ev.points} pt`}
                                </span>
                                {auth?.adminAuthenticated && !kioskMode && (
                                  <button
                                    type="button"
                                    onClick={() => void handleUndo(ev.id)}
                                    title="取り消す"
                                    className="btn px-2 py-0.5 text-[10px] sm:py-1 sm:text-[11px]"
                                  >
                                    取消
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                    {!kioskMode && dashboard.recentEvents.length > (isMobileViewport ? 5 : 10) && (
                      <button
                        type="button"
                        onClick={() => setShowAllRecent((v) => !v)}
                        className="btn mt-2.5 w-full py-1.5 text-[11px] text-[var(--text-muted)]"
                      >
                        {showAllRecent ? '折りたたむ' : `さらに表示（全${Math.min(12, dashboard.recentEvents.length)}件）`}
                      </button>
                    )}
                  </>
                )}
              </section>
            </div>
          )
        ) : null}
      </main>

      {/* Native iOS-style Mobile Bottom Tab Bar */}
      {!kioskMode && (
        <nav
          aria-label="メインナビゲーション"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--surface)]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden"
        >
          <div className="grid grid-cols-3">
            {(
              [
                { id: 'dashboard', label: 'ホーム', icon: 'home' },
                { id: 'shop', label: 'ごほうび', icon: 'gift' },
                { id: 'admin', label: '設定', icon: 'settings' },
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
                  className={`flex cursor-pointer flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-bold transition ${
                    active ? 'text-[var(--text)]' : 'text-[var(--text-faint)]'
                  }`}
                >
                  <MinimalIcon name={tab.icon} size={20} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
export default App;
