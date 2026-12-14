export const SOUND_KEY = 'lab_sound_v1';

let sharedCtx: AudioContext | null = null;
let lastBeepAt = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const W = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  const Ctx = W.AudioContext || W.webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function isSoundEnabled(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setSoundEnabled(on: boolean): void {
  try {
    localStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
  } catch {
    // ignore storage quota
  }
}

export function uiTone(f1: number, f2: number, dur: number, vol: number): void {
  if (!isSoundEnabled()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f1, t);
    if (f2) {
      osc.frequency.exponentialRampToValueAtTime(f2, t + dur);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch {
    // Web Audio unavailable in sandbox
  }
}

export function playNavSound(kind: 'hover' | 'click'): void {
  if (kind === 'click') {
    uiTone(660, 990, 0.16, 0.12);
  } else {
    uiTone(1040, 1040, 0.06, 0.04);
  }
}

export function playCardSound(kind: 'hover' | 'select' | 'deselect'): void {
  if (kind === 'hover') {
    uiTone(1500, 1900, 0.09, 0.04);
  } else if (kind === 'select') {
    uiTone(523, 523, 0.2, 0.1);
    setTimeout(() => uiTone(784, 784, 0.24, 0.09), 90);
  } else {
    uiTone(784, 523, 0.2, 0.08);
  }
}

export function playFxAdd(): void {
  [523, 659, 784].forEach((f, i) => setTimeout(() => uiTone(f, f, 0.16, 0.11), i * 75));
}

export function playFxRemove(): void {
  uiTone(784, 523, 0.22, 0.1);
}

export function playFxDrop(): void {
  uiTone(880, 1320, 0.12, 0.11);
}

export function playOverdueBeep(): void {
  const now = Date.now();
  if (now - lastBeepAt < 1500) return;
  lastBeepAt = now;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.value = 0.22;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.55);
  } catch {
    // ignore
  }
}
