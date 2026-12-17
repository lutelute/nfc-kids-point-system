/**
 * Web Audio API による 8bit RPG 効果音シンセサイザー（外部音声ファイル不要）
 */
let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'square',
  volume = 0.08,
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);

  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + startOffset + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.02);
}

/** コイン獲得音（ピコーン！） */
export function playCoinSound(): void {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, 987.77, 0, 0.08, 'square', 0.07); // B5
  playTone(ctx, 1318.51, 0.075, 0.24, 'square', 0.08); // E6
}

/** 大量獲得音（+5pt以上：キラキラ上昇アルペジオ） */
export function playBigBonusSound(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
  notes.forEach((n, idx) => {
    playTone(ctx, n, idx * 0.055, 0.16, 'triangle', 0.11);
  });
}

/** レベルアップファンファーレ */
export function playLevelUpFanfare(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const seq: [number, number, number][] = [
    [523.25, 0.0, 0.11], // C5
    [659.25, 0.11, 0.11], // E5
    [783.99, 0.22, 0.11], // G5
    [1046.5, 0.34, 0.14], // C6
    [783.99, 0.49, 0.1], // G5
    [1046.5, 0.6, 0.42], // C6 long
  ];
  for (const [freq, start, dur] of seq) {
    playTone(ctx, freq, start, dur, 'square', 0.07);
    playTone(ctx, freq / 2, start, dur, 'triangle', 0.07);
  }
}

/** ご褒美交換（宝箱オープン風） */
export function playRewardSound(): void {
  const ctx = getCtx();
  if (!ctx) return;
  const seq: [number, number, number][] = [
    [440, 0.0, 0.09],
    [554.37, 0.09, 0.09],
    [659.25, 0.18, 0.09],
    [880, 0.27, 0.3],
  ];
  for (const [freq, start, dur] of seq) {
    playTone(ctx, freq, start, dur, 'triangle', 0.11);
  }
}

/** 取り消し音 */
export function playUndoSound(): void {
  const ctx = getCtx();
  if (!ctx) return;
  playTone(ctx, 440, 0, 0.08, 'sine', 0.08);
  playTone(ctx, 311.13, 0.08, 0.14, 'sine', 0.07);
}
