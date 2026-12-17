import type { KidColor } from '../../shared/types';

export interface ColorPalette {
  name: string;
  ring: string;
  badgeBg: string;
  barFrom: string;
  barTo: string;
  chartLine: string;
  chartFillDark: string;
  chartFillLight: string;
  accentText: string;
  glowShadow: string;
}

export const KID_COLOR_PALETTES: Record<KidColor, ColorPalette> = {
  emerald: {
    name: 'エメラルド',
    ring: 'ring-emerald-400/70',
    badgeBg: 'from-emerald-400 to-teal-500',
    barFrom: '#34d399',
    barTo: '#059669',
    chartLine: '#10b981',
    chartFillDark: 'rgba(16, 185, 129, 0.22)',
    chartFillLight: 'rgba(16, 185, 129, 0.16)',
    accentText: 'text-emerald-600 dark:text-emerald-400',
    glowShadow: 'hover:shadow-emerald-500/20',
  },
  amber: {
    name: 'ゴールド',
    ring: 'ring-amber-400/70',
    badgeBg: 'from-amber-400 to-orange-500',
    barFrom: '#fbbf24',
    barTo: '#ea580c',
    chartLine: '#f59e0b',
    chartFillDark: 'rgba(245, 158, 11, 0.24)',
    chartFillLight: 'rgba(245, 158, 11, 0.16)',
    accentText: 'text-amber-600 dark:text-amber-400',
    glowShadow: 'hover:shadow-amber-500/20',
  },
  sky: {
    name: 'スカイ',
    ring: 'ring-sky-400/70',
    badgeBg: 'from-sky-400 to-indigo-500',
    barFrom: '#38bdf8',
    barTo: '#3b82f6',
    chartLine: '#0ea5e9',
    chartFillDark: 'rgba(14, 165, 233, 0.24)',
    chartFillLight: 'rgba(14, 165, 233, 0.16)',
    accentText: 'text-sky-600 dark:text-sky-400',
    glowShadow: 'hover:shadow-sky-500/20',
  },
  rose: {
    name: 'ルビー',
    ring: 'ring-rose-400/70',
    badgeBg: 'from-rose-400 to-pink-600',
    barFrom: '#fb7185',
    barTo: '#e11d48',
    chartLine: '#f43f5e',
    chartFillDark: 'rgba(244, 63, 94, 0.22)',
    chartFillLight: 'rgba(244, 63, 94, 0.15)',
    accentText: 'text-rose-600 dark:text-rose-400',
    glowShadow: 'hover:shadow-rose-500/20',
  },
  violet: {
    name: 'マジック',
    ring: 'ring-violet-400/70',
    badgeBg: 'from-violet-400 to-purple-600',
    barFrom: '#a78bfa',
    barTo: '#7c3aed',
    chartLine: '#8b5cf6',
    chartFillDark: 'rgba(139, 92, 246, 0.24)',
    chartFillLight: 'rgba(139, 92, 246, 0.16)',
    accentText: 'text-violet-600 dark:text-violet-400',
    glowShadow: 'hover:shadow-violet-500/20',
  },
  cyan: {
    name: 'クリスタル',
    ring: 'ring-cyan-400/70',
    badgeBg: 'from-cyan-400 to-blue-500',
    barFrom: '#22d3ee',
    barTo: '#0284c7',
    chartLine: '#06b6d4',
    chartFillDark: 'rgba(6, 182, 212, 0.24)',
    chartFillLight: 'rgba(6, 182, 212, 0.16)',
    accentText: 'text-cyan-600 dark:text-cyan-400',
    glowShadow: 'hover:shadow-cyan-500/20',
  },
};

export const AVATAR_PRESETS = ['🐉', '🦊', '🚀', '⭐', '🛡️', '🐱', '🦄', '🍄', '⚔️', '👑', '🦖', '🐧'];
export const REWARD_ICON_PRESETS = ['🍦', '🎮', '🍿', '📚', '🎡', '🍰', '🎨', '🧩', '🎁', '🏖️', '🧸', '🍕'];
export const COLOR_OPTIONS: KidColor[] = ['emerald', 'amber', 'sky', 'rose', 'violet', 'cyan'];
