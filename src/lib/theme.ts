import type { KidColor } from '../../shared/types';

export interface ColorPalette {
  name: string;
  solid: string;
  barColor: string;
  chartLine: string;
  chartFillDark: string;
  chartFillLight: string;
  tagClass: string;
  accentText: string;
}

export const KID_COLOR_PALETTES: Record<KidColor, ColorPalette> = {
  emerald: {
    name: 'エメラルド',
    solid: '#2fb86c',
    barColor: '#2fb86c',
    chartLine: '#2fb86c',
    chartFillDark: 'rgba(47, 184, 108, 0.24)',
    chartFillLight: 'rgba(47, 184, 108, 0.2)',
    tagClass: 'bg-[#2fb86c] text-[#091f12]',
    accentText: 'text-[#1b8a4b] dark:text-[#6ee7a0]',
  },
  amber: {
    name: 'ゴールド',
    solid: '#f59e0b',
    barColor: '#f59e0b',
    chartLine: '#f59e0b',
    chartFillDark: 'rgba(245, 158, 11, 0.24)',
    chartFillLight: 'rgba(245, 158, 11, 0.2)',
    tagClass: 'bg-[#f6b823] text-[#241606]',
    accentText: 'text-[#b45309] dark:text-[#fde047]',
  },
  sky: {
    name: 'スカイ',
    solid: '#3b82f6',
    barColor: '#38bdf8',
    chartLine: '#38bdf8',
    chartFillDark: 'rgba(56, 189, 248, 0.24)',
    chartFillLight: 'rgba(56, 189, 248, 0.2)',
    tagClass: 'bg-[#38bdf8] text-[#082032]',
    accentText: 'text-[#0369a1] dark:text-[#7dd3fc]',
  },
  rose: {
    name: 'ルビー',
    solid: '#e8515d',
    barColor: '#f43f5e',
    chartLine: '#f43f5e',
    chartFillDark: 'rgba(244, 63, 94, 0.24)',
    chartFillLight: 'rgba(244, 63, 94, 0.18)',
    tagClass: 'bg-[#e8515d] text-white',
    accentText: 'text-[#be123c] dark:text-[#fda4af]',
  },
  violet: {
    name: 'マジック',
    solid: '#8b5cf6',
    barColor: '#a78bfa',
    chartLine: '#a78bfa',
    chartFillDark: 'rgba(167, 139, 250, 0.24)',
    chartFillLight: 'rgba(139, 92, 246, 0.18)',
    tagClass: 'bg-[#a78bfa] text-[#1e1038]',
    accentText: 'text-[#6d28d9] dark:text-[#c4b5fd]',
  },
  cyan: {
    name: 'クリスタル',
    solid: '#06b6d4',
    barColor: '#22d3ee',
    chartLine: '#22d3ee',
    chartFillDark: 'rgba(34, 211, 238, 0.24)',
    chartFillLight: 'rgba(6, 182, 212, 0.18)',
    tagClass: 'bg-[#22d3ee] text-[#08222a]',
    accentText: 'text-[#0e7490] dark:text-[#67e8f9]',
  },
};

export const AVATAR_PRESETS = ['🐉', '🦊', '🚀', '⭐', '🛡️', '🐱', '🦄', '🍄', '⚔️', '👑', '🦖', '🐧'];
export const REWARD_ICON_PRESETS = ['🍦', '🎮', '🍿', '📚', '🎡', '🍰', '🎨', '🧩', '🎁', '🏖️', '🧸', '🍕'];
export const COLOR_OPTIONS: KidColor[] = ['emerald', 'amber', 'sky', 'rose', 'violet', 'cyan'];
