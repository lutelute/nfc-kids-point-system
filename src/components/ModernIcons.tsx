import type { KidColor } from '../../shared/types';
import { KID_COLOR_PALETTES } from '../lib/theme';

/**
 * スタイリッシュなフラット幾何学ベクターアイコン群（24x24 viewBox）
 * DBの既存絵文字キーと互換性を保ちつつ、洗練された統一感のあるモノライン／幾何学マークを描画する
 */
function CharacterGlyph({ avatar, size }: { avatar: string; size: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (avatar) {
    case '🐉': // Geometric Dragon / Bolt Crest
      return (
        <svg {...common}>
          <path d="M5 17c1-5 4-9 9-11l-1 4h5l-6 9 1-4H5z" fill="currentColor" fillOpacity="0.16" />
        </svg>
      );
    case '🦊': // Minimal Geometric Fox Head
      return (
        <svg {...common}>
          <path d="M4 5l4 4h8l4-4-1 9-7 5-7-5L4 5z" fill="currentColor" fillOpacity="0.16" />
          <circle cx="9.5" cy="12" r="1" fill="currentColor" stroke="none" />
          <circle cx="14.5" cy="12" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case '🚀': // Sleek Rocket
      return (
        <svg {...common}>
          <path d="M12 3c3.5 2.5 5 6.5 5 11l-5 3-5-3c0-4.5 1.5-8.5 5-11z" fill="currentColor" fillOpacity="0.16" />
          <circle cx="12" cy="10" r="1.8" />
          <path d="M7 14l-2 3h3M17 14l2 3h-3M10 19l2 2 2-2" />
        </svg>
      );
    case '⭐': // Crisp 4-point / 5-point Star
      return (
        <svg {...common}>
          <polygon
            points="12 3 14.8 8.8 21 9.6 16.5 14 17.6 20.2 12 17.2 6.4 20.2 7.5 14 3 9.6 9.2 8.8 12 3"
            fill="currentColor"
            fillOpacity="0.16"
          />
        </svg>
      );
    case '🛡️': // Minimal Shield
      return (
        <svg {...common}>
          <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" fill="currentColor" fillOpacity="0.16" />
          <path d="M9.5 12l2 2 3.5-4" />
        </svg>
      );
    case '🐱': // Minimal Cat
      return (
        <svg {...common}>
          <path d="M5 10V5l4 3h6l4-3v5a7 7 0 0 1-14 0z" fill="currentColor" fillOpacity="0.16" />
          <circle cx="9.5" cy="12.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="14.5" cy="12.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case '🦄': // Spark / Diamond
      return (
        <svg {...common}>
          <path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2z" fill="currentColor" fillOpacity="0.16" />
        </svg>
      );
    case '🍄': // Dome / Planet
      return (
        <svg {...common}>
          <path d="M4 13a8 8 0 0 1 16 0H4z" fill="currentColor" fillOpacity="0.16" />
          <path d="M9 13v5a3 3 0 0 0 6 0v-5" />
        </svg>
      );
    case '⚔️': // Wing / Flag
      return (
        <svg {...common}>
          <path d="M5 20V5h11l-2.5 4.5L16 14H5" fill="currentColor" fillOpacity="0.16" />
        </svg>
      );
    case '👑': // Crown
      return (
        <svg {...common}>
          <path d="M3 17l2-9 4.5 4L12 6l2.5 6L19 8l2 9H3z" fill="currentColor" fillOpacity="0.16" />
        </svg>
      );
    case '🦖': // Geometric Paw / Leaf
      return (
        <svg {...common}>
          <path d="M6 19C6 11 11 5 19 5c0 8-5 14-13 14z" fill="currentColor" fillOpacity="0.16" />
          <path d="M6 19l6-6" />
        </svg>
      );
    case '🐧': // Minimal Bird / Wave
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="7" fill="currentColor" fillOpacity="0.16" />
          <path d="M10 10h.01M14 10h.01M10.5 14l1.5 1.5 1.5-1.5" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="7" fill="currentColor" fillOpacity="0.16" />
        </svg>
      );
  }
}

export function MemberAvatar({
  avatar,
  color,
  size = 44,
}: {
  avatar: string;
  color: KidColor;
  size?: number;
}) {
  const palette = KID_COLOR_PALETTES[color];
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-xl"
      style={{
        width: size,
        height: size,
        backgroundColor: palette.softBg,
        color: palette.hex,
      }}
    >
      <CharacterGlyph avatar={avatar} size={Math.round(size * 0.56)} />
    </div>
  );
}

export function AvatarGlyphPreview({ avatar, size = 20 }: { avatar: string; size?: number }) {
  return <CharacterGlyph avatar={avatar} size={size} />;
}

export function RewardVectorIcon({ icon, size = 22 }: { icon: string; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (icon) {
    case '🍦':
    case '🍰':
      return (
        <svg {...common}>
          <path d="M8 11a4 4 0 0 1 8 0H8z" fill="currentColor" fillOpacity="0.14" />
          <path d="M9 11l3 9 3-9" />
        </svg>
      );
    case '🎮':
      return (
        <svg {...common}>
          <rect x="3" y="7" width="18" height="10" rx="5" fill="currentColor" fillOpacity="0.14" />
          <path d="M8 10v4M6 12h4" />
          <circle cx="15.5" cy="11" r="0.8" fill="currentColor" />
          <circle cx="17.5" cy="13" r="0.8" fill="currentColor" />
        </svg>
      );
    case '🍿':
      return (
        <svg {...common}>
          <rect x="4" y="6" width="16" height="12" rx="2.5" fill="currentColor" fillOpacity="0.14" />
          <polygon points="10 9.5 15 12 10 14.5 10 9.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case '📚':
      return (
        <svg {...common}>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22V5.5z" fill="currentColor" fillOpacity="0.14" />
          <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5a2.5 2.5 0 0 1 2.5 2V5.5z" />
        </svg>
      );
    case '🎡':
    case '🏖️':
      return (
        <svg {...common}>
          <circle cx="12" cy="10" r="6" fill="currentColor" fillOpacity="0.14" />
          <path d="M12 4v12M6 10h12M8 20l4-4 4 4" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="3" y="8" width="18" height="4" rx="1" fill="currentColor" fillOpacity="0.14" />
          <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7M12 8v13" />
          <path d="M12 8H8.5a2 2 0 1 1 0-4C11 4 12 8 12 8zM12 8h3.5a2 2 0 1 0 0-4C13 4 12 8 12 8z" />
        </svg>
      );
  }
}

export function BadgeVectorIcon({ icon, size = 16 }: { icon: string; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (icon) {
    case 'streak':
      return (
        <svg {...common}>
          <path d="M12 3c2 3 5 5.2 5 9a5 5 0 1 1-10 0c0-2 1-4 2.5-5.5C9.5 8 10.5 9 11 9c0-2.5.3-4.5 1-6z" />
        </svg>
      );
    case 'bolt':
      return (
        <svg {...common}>
          <polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2" />
        </svg>
      );
    case 'sun':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      );
    case 'crown':
    case 'trophy':
      return (
        <svg {...common}>
          <path d="M3 17l2-9 4.5 4L12 6l2.5 6L19 8l2 9H3z" />
        </svg>
      );
    case 'gift':
      return <RewardVectorIcon icon="🎁" size={size} />;
    default:
      return (
        <svg {...common}>
          <polygon points="12 3 14.8 8.8 21 9.6 16.5 14 17.6 20.2 12 17.2 6.4 20.2 7.5 14 3 9.6 9.2 8.8 12 3" />
        </svg>
      );
  }
}

export function MinimalIcon({
  name,
  size = 16,
}: {
  name: 'sun' | 'moon' | 'volumeOn' | 'volumeOff' | 'tv' | 'refresh' | 'lock' | 'unlock' | 'arrowLeft' | 'chevronRight' | 'undo' | 'plus';
  size?: number;
}) {
  const p = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (name) {
    case 'sun':
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      );
    case 'moon':
      return (
        <svg {...p}>
          <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
        </svg>
      );
    case 'volumeOn':
      return (
        <svg {...p}>
          <path d="M11 5L6 9H3v6h3l5 4V5z" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" />
        </svg>
      );
    case 'volumeOff':
      return (
        <svg {...p}>
          <path d="M11 5L6 9H3v6h3l5 4V5zM22 9l-6 6M16 9l6 6" />
        </svg>
      );
    case 'tv':
      return (
        <svg {...p}>
          <rect x="2" y="4" width="20" height="13" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </svg>
      );
    case 'refresh':
      return (
        <svg {...p}>
          <path d="M20 11a8 8 0 1 0-2 5.3M20 4v7h-7" />
        </svg>
      );
    case 'lock':
      return (
        <svg {...p}>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 1 1 8 0v4" />
        </svg>
      );
    case 'unlock':
      return (
        <svg {...p}>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 7.6-1.7" />
        </svg>
      );
    case 'arrowLeft':
      return (
        <svg {...p}>
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
      );
    case 'chevronRight':
      return (
        <svg {...p}>
          <path d="M9 18l6-6-6-6" />
        </svg>
      );
    case 'undo':
      return (
        <svg {...p}>
          <path d="M3 7v6h6M21 17a9 9 0 0 0-15-6.7L3 13" />
        </svg>
      );
    case 'plus':
      return (
        <svg {...p}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
  }
}
