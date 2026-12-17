/**
 * Web Audio API によるモダン＆クリアなチャイムシンセサイザー
 * 柔らかいサイン波＋倍音で Nintendo Switch / モダンUI風の心地よい操作音を鳴らす
 */
let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) audioCtx = new Ctor();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playChime(ctx: AudioContext, freq: number, delay: number, duration: number, volume = 0.1): void {
  const osc = ctx.createOscillator();
  const overtone = ctx.createOscillator();
  const gain = ctx.createGain();
  const overGain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);

  overtone.type = 'triangle';
  overtone.frequency.setValueAtTime(freq * 2, ctx.currentTime + delay);

  gain.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
  gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + delay + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);

  overGain.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
  overGain.gain.linearRampToValueAtTime(volume * 0.22, ctx.currentTime + delay + 0.012);
  overGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration * 0.65);

  osc.connect(gain);
  overtone.connect(overGain);
  overGain.connect(gain);
  gain.connect(ctx.destination);

  osc.start(ctx.currentTime + delay);
  overtone.start(ctx.currentTime + delay);
  osc.stop(ctx.currentTime + delay + duration + 0.03);
  overtone.stop(ctx.currentTime + delay + duration + 0.03);
}

/** ポイント獲得（軽やかな2音チャイム） */
export function playCoinSound(): void {
  const ctx = getCtx();
  if (!ctx) return;
  playChime(ctx, 880, 0, 0.14, 0.09); // A5
  playChime(ctx, 1318.5, 0.08, 0.28, 0.1); // E6
}

/** ボーナス獲得（+5pt以上：澄んだコードアルペジオ） */
export function playBigBonusSound(): void {
  const ctx = getCtx();
  if (!ctx) return;
  [587.33, 739.99, 880, 1174.66].forEach((f, idx) => {
    playChime(ctx, f, idx * 0.06, 0.26, 0.09);
  });
}

/** レベルアップ（爽やかな上昇ハーモニー） */
export function playLevelUpFanfare(): void {
  const ctx = getCtx();
  if (!ctx) return;
  playChime(ctx, 523.25, 0.0, 0.18, 0.09);
  playChime(ctx, 659.25, 0.1, 0.18, 0.09);
  playChime(ctx, 783.99, 0.2, 0.18, 0.09);
  playChime(ctx, 1046.5, 0.32, 0.45, 0.11);
  playChime(ctx, 1318.5, 0.32, 0.45, 0.07);
}

/** ごほうび交換 */
export function playRewardSound(): void {
  const ctx = getCtx();
  if (!ctx) return;
  playChime(ctx, 659.25, 0.0, 0.15, 0.09);
  playChime(ctx, 880, 0.09, 0.15, 0.09);
  playChime(ctx, 1174.66, 0.18, 0.34, 0.1);
}

/** 取り消し */
export function playUndoSound(): void {
  const ctx = getCtx();
  if (!ctx) return;
  playChime(ctx, 493.88, 0, 0.12, 0.07);
  playChime(ctx, 392.0, 0.08, 0.18, 0.07);
}
