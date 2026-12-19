export type KidColor = 'emerald' | 'amber' | 'sky' | 'rose' | 'violet' | 'cyan';

export type EventType = 'earn' | 'redeem' | 'adjust';

export interface KidRow {
  id: string;
  name: string;
  avatar: string;
  color: KidColor;
  sort_order: number;
  created_at: string;
}

export interface NfcTagRow {
  nfc_id: string;
  kid_id: string;
  label: string;
  default_points: number;
  created_at: string;
}

export interface RewardRow {
  id: string;
  title: string;
  icon: string;
  cost: number;
  description: string;
  active: number;
  sort_order: number;
  created_at: string;
}

export interface PointEventRow {
  id: number;
  kid_id: string;
  nfc_id: string | null;
  tag_name: string;
  points: number;
  event_type: EventType;
  note: string;
  reward_id: string | null;
  source: string;
  created_at: string;
  undone_at: string | null;
}

export interface RankTier {
  minLevel: number;
  title: string;
  group: string;
}

export interface LevelProgress {
  level: number;
  title: string;
  nextRankLevel: number | null;
  nextRankTitle: string | null;
  currentXp: number;
  nextLevelXp: number;
  progressPercent: number;
  totalXp: number;
}

export interface BadgeInfo {
  id: string;
  icon: string;
  name: string;
  description: string;
  unlocked: boolean;
}

export interface DailySeriesPoint {
  date: string; // YYYY/MM/DD (JST)
  points: number;
  count: number;
}

export interface KidDashboardStats {
  id: string;
  name: string;
  avatar: string;
  color: KidColor;
  sortOrder: number;
  totalEarned: number; // Cumulative EXP (never decreases on redeem)
  totalSpent: number;
  balance: number; // Spendable coins
  totalCount: number;
  todayPoints: number;
  todayCount: number;
  yesterdayPoints: number;
  yesterdayCount: number;
  threeDaysPoints: number;
  threeDaysCount: number;
  sevenDaysPoints: number;
  sevenDaysCount: number;
  streakDays: number;
  level: LevelProgress;
  badges: BadgeInfo[];
  recentDaily: DailySeriesPoint[]; // Last 14 days sorted ascending with 0-fill
  nfcTags: { nfcId: string; label: string; defaultPoints: number }[];
}

export interface ActivityFeedItem {
  id: number;
  kidId: string;
  kidName: string;
  kidAvatar: string;
  kidColor: KidColor;
  points: number;
  eventType: EventType;
  note: string;
  source: string;
  createdAt: string;
  createdAtJst: string;
}

export interface DashboardSummary {
  kidCount: number;
  totalEarned: number;
  totalBalance: number;
  totalCount: number;
  todayPoints: number;
  todayCount: number;
  yesterdayPoints: number;
  yesterdayCount: number;
  threeDaysPoints: number;
  threeDaysCount: number;
  sevenDaysPoints: number;
  sevenDaysCount: number;
}

export interface DashboardResponse {
  appTitle: string;
  serverTimeJst: string;
  todayDateJst: string;
  latestEventId: number;
  summary: DashboardSummary;
  kids: KidDashboardStats[];
  rewards: RewardRow[];
  recentEvents: ActivityFeedItem[];
}

export interface KidDetailResponse {
  kid: KidDashboardStats;
  dailySeries: DailySeriesPoint[]; // Up to 60 days sorted ascending with 0-fill
  hourlyPoints: number[]; // length 24 (0..23 JST)
  weekdayPoints: number[]; // length 7 (Sun..Sat JST)
  events: ActivityFeedItem[];
  todayDateJst: string;
}

export interface AuthStatusResponse {
  familyLocked: boolean;
  familyAuthenticated: boolean;
  adminAuthenticated: boolean;
  apiKeyConfigured: boolean;
}

export interface LiveSyncResponse {
  latestEventId: number;
  latestEvent: ActivityFeedItem | null;
  serverTimeJst: string;
}

export interface CsvImportRow {
  timestamp: string;
  nfcId: string;
  tagName: string;
  points: number;
  note?: string;
}
