import type { KidColor } from '../../shared/types';
import { KID_COLOR_PALETTES } from '../lib/theme';

/**
 * カラフルなフラットベクターイラスト（16種類・32x32 viewBox）
 * Nintendo Switch プロフィールアイコン風の親しみやすくスタイリッシュな造形
 */
function ArtIllustration({ id, size }: { id: string; size: number }) {
  const svgProps = { width: size, height: size, viewBox: '0 0 32 32', fill: 'none' };

  switch (id) {
    case 'art:dino':
      return (
        <svg {...svgProps}>
          <path d="M12 6l2.5 2-1.5 2.5" stroke="#f43f5e" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9.5 10l2 1.8" stroke="#f43f5e" strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M14 7h6.5a4.5 4.5 0 0 1 4.5 4.5v1a4.5 4.5 0 0 1-4.5 4.5H19v4a5 5 0 0 1-5 5h-4l2.2-3.5H10a3.5 3.5 0 0 1-3.5-3.5c0-2.5 2-4.5 4.5-4.5h1V10a3 3 0 0 1 2-3z"
            fill="#10b981"
          />
          <path d="M19 13.5h5a2.5 2.5 0 0 1 0 3.5h-5v-3.5z" fill="#ecfdf5" />
          <circle cx="19.5" cy="10.5" r="2.2" fill="#ffffff" />
          <circle cx="20.1" cy="10.5" r="1.1" fill="#141518" />
          <path d="M11 22.5a3.5 3.5 0 0 0 5 0" fill="#a7f3d0" />
        </svg>
      );
    case 'art:toad':
      return (
        <svg {...svgProps}>
          <path d="M5 17C5 9.8 10 5 16 5s11 4.8 11 12H5z" fill="#ef4444" />
          <circle cx="16" cy="10.5" r="3.4" fill="#ffffff" />
          <circle cx="8.8" cy="13.5" r="2.3" fill="#ffffff" />
          <circle cx="23.2" cy="13.5" r="2.3" fill="#ffffff" />
          <rect x="9.5" y="16" width="13" height="10.5" rx="5.5" fill="#fde6c4" />
          <circle cx="13.5" cy="20.5" r="1.2" fill="#1f2937" />
          <circle cx="18.5" cy="20.5" r="1.2" fill="#1f2937" />
          <path d="M14.2 23.2c1 1 2.6 1 3.6 0" stroke="#e11d48" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'art:ice':
      return (
        <svg {...svgProps}>
          <polygon points="16,3 27,9.5 27,22.5 16,29 5,22.5 5,9.5" fill="#06b6d4" fillOpacity="0.22" />
          <path d="M16 5v22M6.5 10.5l19 11M25.5 10.5l-19 11" stroke="#22d3ee" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M13 8l3 3 3-3M13 24l3-3 3 3M8 14l3-1-1-3M24 18l-3 1 1 3" stroke="#67e8f9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="16,11.5 20,16 16,20.5 12,16" fill="#ecfeff" stroke="#0891b2" strokeWidth="1.5" />
        </svg>
      );
    case 'art:fox':
      return (
        <svg {...svgProps}>
          <path d="M6 6l6 5h8l6-5-1.5 12.5L16 26 7.5 18.5 6 6z" fill="#f97316" />
          <path d="M7.5 8.5l3 2.5-2.5 1.5zM24.5 8.5l-3 2.5 2.5 1.5z" fill="#431407" />
          <path d="M8 18.5c2.5-2 5.5-1.5 8 1.5 2.5-3 5.5-3.5 8-1.5L16 26 8 18.5z" fill="#fff7ed" />
          <circle cx="12.5" cy="16.5" r="1.4" fill="#1c1917" />
          <circle cx="19.5" cy="16.5" r="1.4" fill="#1c1917" />
          <circle cx="16" cy="21" r="1.6" fill="#1c1917" />
        </svg>
      );
    case 'art:cat':
      return (
        <svg {...svgProps}>
          <path d="M7 13V6l5.5 4h7L25 6v7a9 9 0 1 1-18 0z" fill="#fbbf24" />
          <path d="M8.8 11.2V8.2l2.6 2zM23.2 11.2V8.2l-2.6 2z" fill="#fda4af" />
          <ellipse cx="16" cy="20.5" rx="5.5" ry="4" fill="#fef3c7" />
          <circle cx="12.5" cy="16.5" r="1.4" fill="#1f2937" />
          <circle cx="19.5" cy="16.5" r="1.4" fill="#1f2937" />
          <polygon points="16,19.8 14.7,18.4 17.3,18.4" fill="#f43f5e" />
          <path d="M14 21.2c.8.8 1.5.6 2 0 .5.6 1.2.8 2 0" stroke="#78350f" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'art:dog':
      return (
        <svg {...svgProps}>
          <ellipse cx="7.5" cy="15.5" rx="3.2" ry="6.2" transform="rotate(14 7.5 15.5)" fill="#b45309" />
          <ellipse cx="24.5" cy="15.5" rx="3.2" ry="6.2" transform="rotate(-14 24.5 15.5)" fill="#b45309" />
          <rect x="7.5" y="7.5" width="17" height="17" rx="8" fill="#f59e0b" />
          <ellipse cx="16" cy="20" rx="5.5" ry="4" fill="#fef3c7" />
          <circle cx="12.5" cy="15.5" r="1.4" fill="#1c1917" />
          <circle cx="19.5" cy="15.5" r="1.4" fill="#1c1917" />
          <ellipse cx="16" cy="18.6" rx="2.1" ry="1.4" fill="#1c1917" />
          <path d="M14.3 21.5c1 1 2.4 1 3.4 0" stroke="#78350f" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'art:panda':
      return (
        <svg {...svgProps}>
          <circle cx="8.5" cy="9" r="3.8" fill="#1f2937" />
          <circle cx="23.5" cy="9" r="3.8" fill="#1f2937" />
          <circle cx="16" cy="17" r="9.5" fill="#f8fafc" />
          <ellipse cx="12" cy="16.2" rx="2.7" ry="3.3" transform="rotate(-14 12 16.2)" fill="#1f2937" />
          <ellipse cx="20" cy="16.2" rx="2.7" ry="3.3" transform="rotate(14 20 16.2)" fill="#1f2937" />
          <circle cx="12.4" cy="15.8" r="1" fill="#ffffff" />
          <circle cx="19.6" cy="15.8" r="1" fill="#ffffff" />
          <ellipse cx="16" cy="19.8" rx="1.8" ry="1.2" fill="#1f2937" />
          <circle cx="9.2" cy="20.2" r="1.5" fill="#fda4af" fillOpacity="0.7" />
          <circle cx="22.8" cy="20.2" r="1.5" fill="#fda4af" fillOpacity="0.7" />
        </svg>
      );
    case 'art:rabbit':
      return (
        <svg {...svgProps}>
          <rect x="9.5" y="3.5" width="4.5" height="12" rx="2.2" fill="#f8fafc" />
          <rect x="18" y="3.5" width="4.5" height="12" rx="2.2" fill="#f8fafc" />
          <rect x="10.8" y="5.5" width="2" height="8" rx="1" fill="#f9a8d4" />
          <rect x="19.2" y="5.5" width="2" height="8" rx="1" fill="#f9a8d4" />
          <circle cx="16" cy="19.5" r="8.5" fill="#f8fafc" />
          <circle cx="12.8" cy="18.5" r="1.3" fill="#1f2937" />
          <circle cx="19.2" cy="18.5" r="1.3" fill="#1f2937" />
          <circle cx="16" cy="21" r="1.3" fill="#f472b6" />
          <circle cx="10" cy="21.5" r="1.5" fill="#fbcfe8" />
          <circle cx="22" cy="21.5" r="1.5" fill="#fbcfe8" />
        </svg>
      );
    case 'art:bear':
      return (
        <svg {...svgProps}>
          <circle cx="8.5" cy="9.5" r="3.8" fill="#92400e" />
          <circle cx="23.5" cy="9.5" r="3.8" fill="#92400e" />
          <circle cx="8.5" cy="9.5" r="1.8" fill="#fde68a" />
          <circle cx="23.5" cy="9.5" r="1.8" fill="#fde68a" />
          <circle cx="16" cy="17.5" r="9.2" fill="#b45309" />
          <ellipse cx="16" cy="20.5" rx="4.5" ry="3.5" fill="#fef3c7" />
          <circle cx="12.5" cy="15.8" r="1.3" fill="#1c1917" />
          <circle cx="19.5" cy="15.8" r="1.3" fill="#1c1917" />
          <ellipse cx="16" cy="19.2" rx="1.8" ry="1.3" fill="#1c1917" />
        </svg>
      );
    case 'art:penguin':
      return (
        <svg {...svgProps}>
          <path d="M7.5 25V14.5a8.5 8.5 0 0 1 17 0V25a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3z" fill="#334155" />
          <ellipse cx="16" cy="19" rx="6" ry="7" fill="#f8fafc" />
          <circle cx="12.8" cy="14" r="1.3" fill="#0f172a" />
          <circle cx="19.2" cy="14" r="1.3" fill="#0f172a" />
          <polygon points="16,19 13.3,16 18.7,16" fill="#f97316" />
          <ellipse cx="11.5" cy="27.2" rx="2.5" ry="1.3" fill="#f97316" />
          <ellipse cx="20.5" cy="27.2" rx="2.5" ry="1.3" fill="#f97316" />
        </svg>
      );
    case 'art:rocket':
      return (
        <svg {...svgProps}>
          <path d="M10 21l-4 3.5V19l4-3zM22 21l4 3.5V19l-4-3z" fill="#ef4444" />
          <path d="M16 4c4.5 3.2 6.5 8.2 6.5 14.5L16 23l-6.5-4.5C9.5 12.2 11.5 7.2 16 4z" fill="#f8fafc" />
          <path d="M16 4c2 1.5 3.4 3.4 4.4 5.5h-8.8C12.6 7.4 14 5.5 16 4z" fill="#ef4444" />
          <circle cx="16" cy="14" r="3" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.4" />
          <path d="M13 23.5L16 29l3-5.5z" fill="#f59e0b" />
          <path d="M14.4 23.5L16 27l1.6-3.5z" fill="#fde047" />
        </svg>
      );
    case 'art:game':
      return (
        <svg {...svgProps}>
          <rect x="3.5" y="9" width="25" height="14" rx="7" fill="#334155" />
          <path d="M10 13.2v5.6M7.2 16h5.6" stroke="#f8fafc" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="21" cy="13.8" r="1.4" fill="#38bdf8" />
          <circle cx="23.8" cy="16" r="1.4" fill="#f43f5e" />
          <circle cx="21" cy="18.2" r="1.4" fill="#10b981" />
          <circle cx="18.2" cy="16" r="1.4" fill="#fbbf24" />
        </svg>
      );
    case 'art:crown':
      return (
        <svg {...svgProps}>
          <path d="M4.5 23L7 10l5.5 5.5L16 8l3.5 7.5L25 10l2.5 13h-23z" fill="#f59e0b" />
          <rect x="4.5" y="21.5" width="23" height="3.2" rx="1.4" fill="#d97706" />
          <circle cx="16" cy="17.5" r="2" fill="#ef4444" />
          <circle cx="10.2" cy="18.5" r="1.4" fill="#38bdf8" />
          <circle cx="21.8" cy="18.5" r="1.4" fill="#38bdf8" />
          <circle cx="16" cy="7.5" r="1.6" fill="#fde047" />
        </svg>
      );
    case 'art:star':
      return (
        <svg {...svgProps}>
          <polygon
            points="16,4 19.6,11.6 28,12.7 21.8,18.5 23.4,26.8 16,22.8 8.6,26.8 10.2,18.5 4,12.7 12.4,11.6"
            fill="#fbbf24"
          />
          <circle cx="13.5" cy="15.5" r="1.2" fill="#78350f" />
          <circle cx="18.5" cy="15.5" r="1.2" fill="#78350f" />
          <path d="M14.2 18.5c1 .9 2.6.9 3.6 0" stroke="#78350f" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'art:soccer':
      return (
        <svg {...svgProps}>
          <circle cx="16" cy="16" r="11" fill="#f8fafc" stroke="#475569" strokeWidth="1.6" />
          <polygon points="16,11.2 20.5,14.5 18.8,19.8 13.2,19.8 11.5,14.5" fill="#1e293b" />
          <path d="M16 5v6.2M26 12.5l-5.5 2M22.5 24.5l-3.7-4.7M9.5 24.5l3.7-4.7M6 12.5l5.5 2" stroke="#475569" strokeWidth="1.4" />
        </svg>
      );
    case 'art:music':
      return (
        <svg {...svgProps}>
          <path d="M12.5 22V9.5l12-2.5v12.5" stroke="#8b5cf6" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12.5 13.5l12-2.5" stroke="#a78bfa" strokeWidth="2.2" />
          <circle cx="9.5" cy="22.5" r="3.6" fill="#ec4899" />
          <circle cx="21.5" cy="20" r="3.6" fill="#8b5cf6" />
        </svg>
      );
    default:
      return (
        <svg {...svgProps}>
          <circle cx="16" cy="16" r="10" fill="#10b981" />
        </svg>
      );
  }
}

/**
 * シンプルな幾何学モノラインアイコン（16種類・24x24 viewBox）
 */
function CharacterGlyph({ avatar, size }: { avatar: string; size: number }) {
  if (avatar.startsWith('art:')) {
    return <ArtIllustration id={avatar} size={size} />;
  }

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
    case '🦖':
      return (
        <svg {...common}>
          <path
            d="M14 4h4a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2v3c0 2.8-2 5-5 5H6l2-3H7c-1.5 0-2.5-1-2.5-2.5 0-2 2-3.5 4.5-3.5h2V6a2 2 0 0 1 2-2h1z"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <circle cx="16.5" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
          <path d="M9 18v2M13 18v2" />
        </svg>
      );
    case '🍄':
      return (
        <svg {...common}>
          <path d="M4 13a8 8 0 0 1 16 0H4z" fill="currentColor" fillOpacity="0.16" />
          <path d="M9 13v5a3 3 0 0 0 6 0v-5" />
          <circle cx="9.5" cy="9.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="14.5" cy="9.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case '❄️':
      return (
        <svg {...common}>
          <path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9" />
          <path d="M9.5 5.5L12 8l2.5-2.5M9.5 18.5L12 16l2.5 2.5" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" fillOpacity="0.2" />
        </svg>
      );
    case '🐉':
      return (
        <svg {...common}>
          <path d="M4 17c2-7 6-11 13-12-1 3.5 0 6 2 8-3 0-5 1.5-6 4 0-1.5-1-2.5-2.5-2.5S8 16 7 18l-3-1z" fill="currentColor" fillOpacity="0.16" />
        </svg>
      );
    case '🦊':
      return (
        <svg {...common}>
          <path d="M4 5l4 4h8l4-4-1 9-7 5-7-5L4 5z" fill="currentColor" fillOpacity="0.16" />
          <circle cx="9.5" cy="12" r="1" fill="currentColor" stroke="none" />
          <circle cx="14.5" cy="12" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case '🐱':
      return (
        <svg {...common}>
          <path d="M5 10V5l4 3h6l4-3v5a7 7 0 0 1-14 0z" fill="currentColor" fillOpacity="0.16" />
          <circle cx="9.5" cy="12.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="14.5" cy="12.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case '🐶':
      return (
        <svg {...common}>
          <path d="M6 8l-2 5 2 1M18 8l2 5-2 1" />
          <rect x="6" y="7" width="12" height="11" rx="5" fill="currentColor" fillOpacity="0.16" />
          <circle cx="9.8" cy="11.5" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="14.2" cy="11.5" r="0.9" fill="currentColor" stroke="none" />
          <path d="M10.8 14.5h2.4" />
        </svg>
      );
    case '🐧':
      return (
        <svg {...common}>
          <path d="M7 18v-7a5 5 0 0 1 10 0v7a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z" fill="currentColor" fillOpacity="0.16" />
          <circle cx="10" cy="10" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="14" cy="10" r="0.9" fill="currentColor" stroke="none" />
          <path d="M11 12.5l1 1 1-1" />
        </svg>
      );
    case '🚀':
      return (
        <svg {...common}>
          <path d="M12 3c3.5 2.5 5 6.5 5 11l-5 3-5-3c0-4.5 1.5-8.5 5-11z" fill="currentColor" fillOpacity="0.16" />
          <circle cx="12" cy="10" r="1.8" />
          <path d="M7 14l-2 3h3M17 14l2 3h-3M10 19l2 2 2-2" />
        </svg>
      );
    case '⭐':
      return (
        <svg {...common}>
          <polygon
            points="12 3 14.8 8.8 21 9.6 16.5 14 17.6 20.2 12 17.2 6.4 20.2 7.5 14 3 9.6 9.2 8.8 12 3"
            fill="currentColor"
            fillOpacity="0.16"
          />
        </svg>
      );
    case '⚡':
      return (
        <svg {...common}>
          <polygon points="13 3 5 14 11 14 10 21 19 10 13 10 13 3" fill="currentColor" fillOpacity="0.16" />
        </svg>
      );
    case '👑':
      return (
        <svg {...common}>
          <path d="M3 17l2-9 4.5 4L12 6l2.5 6L19 8l2 9H3z" fill="currentColor" fillOpacity="0.16" />
        </svg>
      );
    case '🎮':
      return (
        <svg {...common}>
          <rect x="3" y="7" width="18" height="10" rx="5" fill="currentColor" fillOpacity="0.16" />
          <path d="M8 10v4M6 12h4" />
          <circle cx="15.5" cy="11" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="17.5" cy="13" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );
    case '🛡️':
      return (
        <svg {...common}>
          <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" fill="currentColor" fillOpacity="0.16" />
          <path d="M9.5 12l2 2 3.5-4" />
        </svg>
      );
    case '🦄':
      return (
        <svg {...common}>
          <path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2z" fill="currentColor" fillOpacity="0.16" />
        </svg>
      );
    case '🎵':
      return (
        <svg {...common}>
          <path d="M9 17V6l10-2v11" />
          <circle cx="6.5" cy="17.5" r="2.5" fill="currentColor" fillOpacity="0.16" />
          <circle cx="16.5" cy="15.5" r="2.5" fill="currentColor" fillOpacity="0.16" />
        </svg>
      );
    case '⚔️':
      return (
        <svg {...common}>
          <path d="M5 20V5h11l-2.5 4.5L16 14H5" fill="currentColor" fillOpacity="0.16" />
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

  if (avatar.startsWith('data:image/')) {
    return (
      <div
        className="shrink-0 overflow-hidden rounded-xl"
        style={{
          width: size,
          height: size,
          boxShadow: `0 0 0 2px ${palette.hex}`,
        }}
      >
        <img src={avatar} alt="" className="h-full w-full object-cover" />
      </div>
    );
  }

  if (avatar.startsWith('art:')) {
    return (
      <div
        className="flex shrink-0 items-center justify-center rounded-xl"
        style={{
          width: size,
          height: size,
          backgroundColor: palette.softBg,
        }}
      >
        <ArtIllustration id={avatar} size={Math.round(size * 0.78)} />
      </div>
    );
  }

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

export function AvatarGlyphPreview({ avatar, size = 24 }: { avatar: string; size?: number }) {
  if (avatar.startsWith('data:image/')) {
    return <img src={avatar} alt="" className="rounded-lg object-cover" style={{ width: size, height: size }} />;
  }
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
  name:
    | 'sun'
    | 'moon'
    | 'volumeOn'
    | 'volumeOff'
    | 'tv'
    | 'refresh'
    | 'lock'
    | 'unlock'
    | 'arrowLeft'
    | 'chevronRight'
    | 'undo'
    | 'plus'
    | 'home'
    | 'gift'
    | 'settings'
    | 'sparkles'
    | 'camera'
    | 'nfc'
    | 'coin'
    | 'pencil'
    | 'grid'
    | 'chart';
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
    case 'nfc':
      return (
        <svg {...p}>
          <path d="M6 8.5a6.5 6.5 0 0 1 0 7" />
          <path d="M10 6a10 10 0 0 1 0 12" />
          <path d="M14 3.5a13.5 13.5 0 0 1 0 17" />
        </svg>
      );
    case 'coin':
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="8.5" fill="currentColor" fillOpacity="0.18" />
          <path d="M12 7.5v9M9.5 10.5c0-1.1 1.1-2 2.5-2s2.5.9 2.5 2-1.1 1.5-2.5 1.5-2.5.9-2.5 2 1.1 2 2.5 2 2.5-.9 2.5-2" />
        </svg>
      );
    case 'pencil':
      return (
        <svg {...p}>
          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
      );
    case 'home':
      return (
        <svg {...p}>
          <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5z" />
        </svg>
      );
    case 'gift':
      return <RewardVectorIcon icon="🎁" size={size} />;
    case 'settings':
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
    case 'sparkles':
      return (
        <svg {...p}>
          <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
          <path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />
        </svg>
      );
    case 'camera':
      return (
        <svg {...p}>
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
      );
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
    case 'grid':
      return (
        <svg {...p}>
          <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
          <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
          <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
          <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
        </svg>
      );
    case 'chart':
      return (
        <svg {...p}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M7 15l3-3.5 3 2.5 4-5" />
        </svg>
      );
  }
}
