import type { KidColor } from '../../shared/types';

export interface ColorPalette {
  name: string;
  hex: string;
  softBg: string;
  chartFillDark: string;
  chartFillLight: string;
  textClass: string;
}

export const KID_COLOR_PALETTES: Record<KidColor, ColorPalette> = {
  emerald: {
    name: 'エメラルド',
    hex: '#10b981',
    softBg: 'rgba(16, 185, 129, 0.14)',
    chartFillDark: 'rgba(16, 185, 129, 0.16)',
    chartFillLight: 'rgba(16, 185, 129, 0.12)',
    textClass: 'text-emerald-600 dark:text-emerald-400',
  },
  amber: {
    name: 'アンバー',
    hex: '#f59e0b',
    softBg: 'rgba(245, 158, 11, 0.14)',
    chartFillDark: 'rgba(245, 158, 11, 0.16)',
    chartFillLight: 'rgba(245, 158, 11, 0.12)',
    textClass: 'text-amber-600 dark:text-amber-400',
  },
  sky: {
    name: 'コバルト',
    hex: '#3b82f6',
    softBg: 'rgba(59, 130, 246, 0.14)',
    chartFillDark: 'rgba(59, 130, 246, 0.16)',
    chartFillLight: 'rgba(59, 130, 246, 0.12)',
    textClass: 'text-blue-600 dark:text-blue-400',
  },
  rose: {
    name: 'コーラル',
    hex: '#f43f5e',
    softBg: 'rgba(244, 63, 94, 0.14)',
    chartFillDark: 'rgba(244, 63, 94, 0.16)',
    chartFillLight: 'rgba(244, 63, 94, 0.12)',
    textClass: 'text-rose-600 dark:text-rose-400',
  },
  violet: {
    name: 'インディゴ',
    hex: '#8b5cf6',
    softBg: 'rgba(139, 92, 246, 0.14)',
    chartFillDark: 'rgba(139, 92, 246, 0.16)',
    chartFillLight: 'rgba(139, 92, 246, 0.12)',
    textClass: 'text-violet-600 dark:text-violet-400',
  },
  cyan: {
    name: 'ティール',
    hex: '#06b6d4',
    softBg: 'rgba(6, 182, 212, 0.14)',
    chartFillDark: 'rgba(6, 182, 212, 0.16)',
    chartFillLight: 'rgba(6, 182, 212, 0.12)',
    textClass: 'text-cyan-600 dark:text-cyan-400',
  },
};

export interface AvatarOption {
  id: string;
  label: string;
}

export const ART_AVATAR_CATALOG: AvatarOption[] = [
  { id: 'art:dino', label: 'きょうりゅう' },
  { id: 'art:toad', label: 'キノコ' },
  { id: 'art:ice', label: 'こおり' },
  { id: 'art:fox', label: 'キツネ' },
  { id: 'art:cat', label: 'ネコ' },
  { id: 'art:dog', label: 'イヌ' },
  { id: 'art:panda', label: 'パンダ' },
  { id: 'art:rabbit', label: 'うさぎ' },
  { id: 'art:bear', label: 'くま' },
  { id: 'art:penguin', label: 'ペンギン' },
  { id: 'art:rocket', label: 'ロケット' },
  { id: 'art:game', label: 'ゲーム' },
  { id: 'art:crown', label: 'クラウン' },
  { id: 'art:star', label: 'スター' },
  { id: 'art:soccer', label: 'サッカー' },
  { id: 'art:music', label: 'おんぷ' },
];

export const AVATAR_CATALOG: AvatarOption[] = [
  { id: '🦖', label: 'きょうりゅう' },
  { id: '🍄', label: 'キノコ' },
  { id: '❄️', label: 'クリスタル' },
  { id: '🦊', label: 'キツネ' },
  { id: '🐱', label: 'ネコ' },
  { id: '🐶', label: 'イヌ' },
  { id: '🐧', label: 'ペンギン' },
  { id: '🐉', label: 'ドラゴン' },
  { id: '🚀', label: 'ロケット' },
  { id: '⭐', label: 'スター' },
  { id: '⚡', label: 'サンダー' },
  { id: '👑', label: 'クラウン' },
  { id: '🎮', label: 'ゲーム' },
  { id: '🛡️', label: 'シールド' },
  { id: '🦄', label: 'スパーク' },
  { id: '🎵', label: 'おんぷ' },
];

export const AVATAR_PRESETS = ART_AVATAR_CATALOG.map((a) => a.id);
export const REWARD_ICON_PRESETS = ['🍦', '🎮', '🍿', '📚', '🎡', '🍰', '🎨', '🧩', '🎁', '🏖️', '🧸', '🍕'];
export const COLOR_OPTIONS: KidColor[] = ['emerald', 'amber', 'sky', 'rose', 'violet', 'cyan'];
