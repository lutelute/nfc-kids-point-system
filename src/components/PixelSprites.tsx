/**
 * 手作りの 16x16 ドット絵 SVG スプライト集 (shape-rendering="crispEdges")
 * 汎用絵文字に頼らず、ファミコン〜SFC期RPG風のくっきりしたドットアイコンを描画する
 */

type PixelRow = string;

function renderPixelGrid(rows: PixelRow[], palette: Record<string, string>, size: number, className = '') {
  const rects: { x: number; y: number; fill: string }[] = [];
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      const fill = palette[ch];
      if (fill) rects.push({ x, y, fill });
    }
  });
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${rows[0].length} ${rows.length}`}
      shapeRendering="crispEdges"
      className={`inline-block shrink-0 ${className}`}
      aria-hidden="true"
    >
      {rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={1} height={1} fill={r.fill} />
      ))}
    </svg>
  );
}

// 12x12〜16x16 のキャラクタードット絵
const AVATAR_SPRITES: Record<string, { rows: PixelRow[]; palette: Record<string, string> }> = {
  // ドラゴン（はると等）
  '🐉': {
    palette: { K: '#1b1b24', G: '#2fb86c', L: '#7ee79f', D: '#1b7544', Y: '#fbbf24', W: '#ffffff', R: '#ef4444' },
    rows: [
      '....KK....KK....',
      '...KYYK..KYYK...',
      '...KGGKKKKGGK...',
      '..KGGGGGGGGGGK..',
      '..KGGLLGGLLGGK..',
      '.KGGWKGKKGWKGGK.',
      '.KGGKKGGGGKKGGK.',
      '.KGGGGGGGGGGGGK.',
      '..KGGYYYYYYGGK..',
      '..KDDYWWWWYDDK..',
      '...KDDYYYYDDK...',
      '..KGGDDDDDDGGK..',
      '..KGGKDDDDKGGK..',
      '...KK.KDDK.KK...',
      '......KYYK......',
      '......KKKK......',
    ],
  },
  // きつね（ゆな等）
  '🦊': {
    palette: { K: '#1f1610', O: '#f97316', L: '#fdba74', W: '#fffdf5', B: '#9a3412', P: '#fb7185' },
    rows: [
      '..KK........KK..',
      '.KOOK......KOOK.',
      '.KOWOKKKKKKOWOK.',
      '.KOOOOLOOLOOOOK.',
      '..KOOOOOOOOOOK..',
      '.KOOOKWOOOWKOOK.',
      '.KOOOKKOOOKKOOK.',
      '.KOOWWWKKWWWOOK.',
      '..KWWWWWWWWWWK..',
      '...KWWWWWPPWK...',
      '...KOBBBBBOK....',
      '..KOOOWWWWOOOK..',
      '..KOOOWWWWOOOK..',
      '...KK.KOOOK.KK..',
      '......KWWWK.....',
      '......KKKKK.....',
    ],
  },
  // ロケット（そうた等）
  '🚀': {
    palette: { K: '#181e2c', W: '#f8fafc', S: '#cbd5e1', R: '#ef4444', B: '#38bdf8', Y: '#fbbf24', O: '#f97316' },
    rows: [
      '.......KK.......',
      '......KRRK......',
      '.....KRRRRK.....',
      '....KWWWWWWK....',
      '....KWWBBWWK....',
      '...KWWBBBBWWK...',
      '...KWWBBBBWWK...',
      '...KWWWWWWWWK...',
      '..KRKWWWWWWKRK..',
      '.KRRKWWSSWWKRRK.',
      '.KRRKWWWWWWKRRK.',
      '.KRRKKKKKKKKRRK.',
      '..KK..KYYK..KK..',
      '.....KOYOYK.....',
      '......KOYK......',
      '.......KK.......',
    ],
  },
  // スター
  '⭐': {
    palette: { K: '#241c15', Y: '#fbbf24', L: '#fef08a', O: '#d97706', W: '#ffffff' },
    rows: [
      '.......KK.......',
      '......KYYK......',
      '......KLYK......',
      '.....KLLYYK.....',
      '.KKKKKLLYYKKKKK.',
      'KYYYYLLLLYYYYYOK',
      '.KYYYYWYYWYYYOK.',
      '..KYYYKYYKYYOK..',
      '...KYYYYYYYYK...',
      '...KYYYYYYYOK...',
      '..KYYYYOKYYYYK..',
      '..KYYYK..KYYOK..',
      '.KYYOK....KYYOK.',
      '.KKKK......KKKK.',
      '................',
      '................',
    ],
  },
  // ナイト（盾＆兜）
  '🛡️': {
    palette: { K: '#181e2c', S: '#e2e8f0', D: '#64748b', B: '#3b82f6', G: '#fbbf24', W: '#ffffff' },
    rows: [
      '.....KKKKKK.....',
      '....KBBBBBBK....',
      '...KSSSSSSSSK...',
      '..KSSWWWWWWSSK..',
      '..KSSKKKKKKSSK..',
      '..KSSKBBBBKSSK..',
      '..KSSDDDDDDSSK..',
      '...KSSGGGGSSK...',
      '..KBBKGGGGKBBK..',
      '..KBBKSSSSKBBK..',
      '..KBBKSSSSKBBK..',
      '...KKKDDDDKKK...',
      '....KDDKKDDK....',
      '....KSSKKSSK....',
      '....KKKKKKKK....',
      '................',
    ],
  },
  // ねこ
  '🐱': {
    palette: { K: '#241c15', C: '#fde68a', D: '#d97706', P: '#fb7185', W: '#ffffff' },
    rows: [
      '..KK........KK..',
      '.KCCK......KCCK.',
      '.KCPCKKKKKKCPCK.',
      '.KCCCDCCCCDCCCK.',
      '..KCCCCCCCCCCK..',
      '.KCCCKCCCCKCCCK.',
      '.KCCCKCCCCKCCCK.',
      '.KCCCCCPPPCCCCK.',
      '..KCCWWCCWWCCK..',
      '...KCCCCCCCCK...',
      '...KPPDDDDPPK...',
      '..KCCCCCCCCCCK..',
      '..KCCKCCCCKCCK..',
      '...KK.KKKK.KK...',
      '................',
      '................',
    ],
  },
  // ユニコーン
  '🦄': {
    palette: { K: '#241c15', W: '#ffffff', P: '#f472b6', V: '#a78bfa', C: '#38bdf8', Y: '#fbbf24' },
    rows: [
      '......KK........',
      '.....KYYK.......',
      '....KYYKPPK.....',
      '...KWWWWPPPK....',
      '..KWWWWWWVVK....',
      '..KWWKWWWWCCK...',
      '..KWWWWWWWCCK...',
      '..KWWWWWWWWVK...',
      '...KWWPPWWWWK...',
      '....KWWWWWWK....',
      '...KWWVVWWWWK...',
      '...KWWCCWWWWK...',
      '...KWWK..KWWK...',
      '...KKK....KKK...',
      '................',
      '................',
    ],
  },
  // きのこ
  '🍄': {
    palette: { K: '#241c15', R: '#ef4444', W: '#ffffff', B: '#fde68a', D: '#b91c1c' },
    rows: [
      '....KKKKKKKK....',
      '..KKRRWWWWRRKK..',
      '.KRRWWWWWWRRRRK.',
      'KRRRWWWWWWRRWWRK',
      'KWRRRRRRRRRWWWRK',
      'KWWRRRRRRRRRWWRK',
      'KRRDDDDDDDDDDRRK',
      '.KKKKKKKKKKKKKK.',
      '...KBBBBBBBBK...',
      '...KBKBBBBKBK...',
      '...KBKBBBBKBK...',
      '...KBBBBBBBBK...',
      '....KBBBBBBK....',
      '.....KKKKKK.....',
      '................',
      '................',
    ],
  },
  // 勇者の剣
  '⚔️': {
    palette: { K: '#181e2c', W: '#f8fafc', S: '#94a3b8', G: '#fbbf24', B: '#2563eb' },
    rows: [
      '...........KKK..',
      '..........KWWK..',
      '.........KWWWK..',
      '........KWWWSK..',
      '.......KWWWSK...',
      '......KWWWSK....',
      '.....KWWWSK.....',
      '..KKKWWWSK......',
      '..KGGWWSK.......',
      '...KGGGK........',
      '..KBBKGGK.......',
      '.KBBK..KK.......',
      '.KGGK...........',
      '..KK............',
      '................',
      '................',
    ],
  },
  // おうかん
  '👑': {
    palette: { K: '#241c15', Y: '#fbbf24', L: '#fef08a', R: '#ef4444', B: '#38bdf8', O: '#b45309' },
    rows: [
      '................',
      '.......KK.......',
      '.KK...KYYK...KK.',
      'KYYK..KLYK..KYYK',
      'KYYK.KYYYYK.KYYK',
      'KYYKKYYYYYYKKYYK',
      'KYYYYYYYYYYYYYYK',
      'KYYRYYYBBYYYRYYK',
      'KYYYYYYYYYYYYYYK',
      'KOOOOOOOOOOOOOOK',
      '.KKKKKKKKKKKKKK.',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
  },
  // きょうりゅう
  '🦖': {
    palette: { K: '#181e2c', G: '#22c55e', L: '#86efac', D: '#15803d', Y: '#fde047', W: '#ffffff' },
    rows: [
      '......KKKKKK....',
      '.....KGGGGGGK...',
      '....KGGWKGKKGK..',
      '....KGGGGGGGGK..',
      '....KGGGGGWWWK..',
      '....KGGGGKKKK...',
      '...KGGGGGGK.....',
      '..KGGGGYYGK.....',
      '.KGGGGGYYGGK....',
      'KDDGGGGYYGK.....',
      '.KDDGGGGGK......',
      '..KKGGKGGK......',
      '....KK.KK.......',
      '................',
      '................',
      '................',
    ],
  },
  // ぺんぎん
  '🐧': {
    palette: { K: '#181e2c', B: '#334155', W: '#ffffff', O: '#f97316', S: '#38bdf8' },
    rows: [
      '....KKKKKKKK....',
      '...KBBBBBBBBK...',
      '..KBBWWWWWWBBK..',
      '..KBWKWBBWKWBK..',
      '..KBWWWOOWWWBK..',
      '..KBBBWOOWBBBK..',
      '.KBBBWWWWWWBBBK.',
      '.KBBWWWWWWWWBBK.',
      '.KBBWWWWWWWWBBK.',
      '..KBWWWWWWWWBK..',
      '...KWWWWWWWWK...',
      '...KBBBBBBBBK...',
      '...KOOK..KOOK...',
      '...KKKK..KKKK...',
      '................',
      '................',
    ],
  },
};

// UI・アイテム用ドット絵
const ICON_SPRITES: Record<string, { rows: PixelRow[]; palette: Record<string, string> }> = {
  coin: {
    palette: { K: '#241c15', Y: '#fbbf24', L: '#fef08a', O: '#b45309' },
    rows: [
      '...KKKKKK...',
      '..KLLYYYYK..',
      '.KLYYLLYYOK.',
      '.KLYLOOYYOK.',
      'KLYYLOOYYYOK',
      'KLYYLOOYYYOK',
      'KLYYLOOYYYOK',
      'KLYYLOOYYYOK',
      '.KLYLOOYYOK.',
      '.KYYYOOYYOK.',
      '..KYYYYOOK..',
      '...KKKKKK...',
    ],
  },
  chest: {
    palette: { K: '#241c15', B: '#b45309', L: '#d97706', Y: '#fbbf24', W: '#fef08a' },
    rows: [
      '..KKKKKKKK..',
      '.KLLLLLLLLK.',
      'KLLYYYYYYLLK',
      'KBBBBBBBBBBK',
      'KKKKKKKKKKKK',
      'KBBBBWWBBBBK',
      'KBBBBYYBBBBK',
      'KBBBBYYBBBBK',
      'KBBBBBBBBBBK',
      '.KKKKKKKKKK.',
      '............',
      '............',
    ],
  },
  flame: {
    palette: { K: '#241c15', R: '#ef4444', O: '#f97316', Y: '#fde047' },
    rows: [
      '.....KK.....',
      '....KRRK....',
      '...KRRRK....',
      '..KRORRRK...',
      '.KROOORRRK..',
      '.KROYYORRK..',
      'KROYYYYORRK.',
      'KROYYYYORRK.',
      '.KROYYORRK..',
      '..KROOORK...',
      '...KKKKK....',
      '............',
    ],
  },
  icecream: {
    palette: { K: '#241c15', P: '#f472b6', W: '#fffdf5', B: '#d97706', L: '#fde68a' },
    rows: [
      '....KKKK....',
      '...KPPPPK...',
      '..KPPWWPPK..',
      '..KPPPPPPK..',
      '..KKKKKKKK..',
      '...KBLBLBK..',
      '...KLLBLLK..',
      '....KBLBK...',
      '....KLLBK...',
      '.....KBK....',
      '......K.....',
      '............',
    ],
  },
  gamepad: {
    palette: { K: '#181e2c', S: '#cbd5e1', D: '#64748b', R: '#ef4444', B: '#3b82f6' },
    rows: [
      '............',
      '..KKKKKKKK..',
      '.KSSSSSSSSK.',
      'KSSKSSSSBKSK',
      'KSKKKSSKSSSK',
      'KSSKSSSRKSKK',
      'KSSSDDDDSSSK',
      '.KSSK..KSSK.',
      '..KK....KK..',
      '............',
      '............',
      '............',
    ],
  },
  book: {
    palette: { K: '#241c15', B: '#2563eb', L: '#60a5fa', W: '#fffdf5', Y: '#fbbf24' },
    rows: [
      '..KKKKKKKK..',
      '.KBBBBBBBBK.',
      '.KBLYYYYLBK.',
      '.KBLLLLLLBK.',
      '.KBBBBBBBBK.',
      '.KBBBBBBBBK.',
      '.KBBBBBBBBK.',
      '.KWWWWWWWWK.',
      '.KBBBBBBBBK.',
      '..KKKKKKKK..',
      '............',
      '............',
    ],
  },
  popcorn: {
    palette: { K: '#241c15', Y: '#fde047', W: '#fffdf5', R: '#ef4444' },
    rows: [
      '...KK..KK...',
      '..KYYKKWWK..',
      '.KWWYYYYWWK.',
      '.KYYYYWWYYK.',
      '..KKKKKKKK..',
      '..KRWRWRWK..',
      '..KRWRWRWK..',
      '...KRWRWK...',
      '...KRWRWK...',
      '...KRWRWK...',
      '...KKKKKK...',
      '............',
    ],
  },
  ferris: {
    palette: { K: '#241c15', B: '#38bdf8', R: '#ef4444', Y: '#fbbf24', G: '#2fb86c', S: '#cbd5e1' },
    rows: [
      '....KKKK....',
      '..KKYSSYKK..',
      '.KRSSKKSSRK.',
      '.KSSKBBKSSK.',
      'KGSKBYYBKSGK',
      '.KSSKBBKSSK.',
      '.KBSSKKSSBK.',
      '..KKKSSKKK..',
      '...KSKKSR...',
      '..KSK..KSK..',
      '.KKKKKKKKKK.',
      '............',
    ],
  },
};

const REWARD_EMOJI_TO_SPRITE: Record<string, string> = {
  '🍦': 'icecream',
  '🎮': 'gamepad',
  '🍿': 'popcorn',
  '📚': 'book',
  '🎡': 'ferris',
  '🎁': 'chest',
};

export function PixelAvatar({ avatar, size = 44, className = '' }: { avatar: string; size?: number; className?: string }) {
  const sprite = AVATAR_SPRITES[avatar];
  if (sprite) {
    return renderPixelGrid(sprite.rows, sprite.palette, size, className);
  }
  return (
    <span
      className={`inline-flex items-center justify-center leading-none ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.72) }}
    >
      {avatar}
    </span>
  );
}

export function PixelCoin({ size = 18, className = '' }: { size?: number; className?: string }) {
  const s = ICON_SPRITES.coin;
  return renderPixelGrid(s.rows, s.palette, size, className);
}

export function PixelChest({ size = 20, className = '' }: { size?: number; className?: string }) {
  const s = ICON_SPRITES.chest;
  return renderPixelGrid(s.rows, s.palette, size, className);
}

export function PixelFlame({ size = 16, className = '' }: { size?: number; className?: string }) {
  const s = ICON_SPRITES.flame;
  return renderPixelGrid(s.rows, s.palette, size, className);
}

export function PixelRewardIcon({ icon, size = 34 }: { icon: string; size?: number }) {
  const mapped = REWARD_EMOJI_TO_SPRITE[icon];
  if (mapped && ICON_SPRITES[mapped]) {
    const s = ICON_SPRITES[mapped];
    return renderPixelGrid(s.rows, s.palette, size);
  }
  return (
    <span className="inline-flex items-center justify-center leading-none" style={{ width: size, height: size, fontSize: Math.round(size * 0.78) }}>
      {icon}
    </span>
  );
}
