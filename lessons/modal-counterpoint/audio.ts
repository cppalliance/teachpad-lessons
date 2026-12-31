// Simple Web Audio keyboard synthesizer for hearing intervals, cantus firmi
// and two-voice counterpoint offline. No-ops gracefully when AudioContext is
// absent (such as in JSDOM tests).

const FREQUENCIES: Readonly<Record<string, number>> = {
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  "C♯5": 554.37,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
};

interface ActivePlayback {
  readonly id: string;
  readonly timers: ReturnType<typeof setTimeout>[];
  readonly oscillators: OscillatorNode[];
  readonly onFinish: () => void;
}

let audioCtx: AudioContext | undefined;
let current: ActivePlayback | undefined;

function getAudioContext(): AudioContext | undefined {
  if (audioCtx) return audioCtx;
  if (typeof window === "undefined" || typeof window.AudioContext !== "function") {
    return undefined;
  }
  try {
    audioCtx = new window.AudioContext();
    return audioCtx;
  } catch {
    return undefined;
  }
}

export function stopAudio(): void {
  if (!current) return;
  const active = current;
  current = undefined;
  for (const timer of active.timers) {
    clearTimeout(timer);
  }
  for (const osc of active.oscillators) {
    try {
      osc.stop();
      osc.disconnect();
    } catch {
      /* Already stopped. */
    }
  }
  active.onFinish();
}

export function activeClipId(): string | undefined {
  return current?.id;
}

function scheduleTone(
  ctx: AudioContext,
  freq: number,
  startAt: number,
  durationSec: number,
  oscillators: OscillatorNode[],
): void {
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, startAt);
  master.gain.linearRampToValueAtTime(0.13, startAt + 0.025);
  master.gain.exponentialRampToValueAtTime(0.06, startAt + durationSec * 0.55);
  master.gain.exponentialRampToValueAtTime(0.0001, startAt + durationSec);
  master.connect(ctx.destination);

  const main = ctx.createOscillator();
  main.type = "triangle";
  main.frequency.setValueAtTime(freq, startAt);
  main.connect(master);

  const overtoneGain = ctx.createGain();
  overtoneGain.gain.setValueAtTime(0.28, startAt);
  overtoneGain.connect(master);

  const overtone = ctx.createOscillator();
  overtone.type = "sine";
  overtone.frequency.setValueAtTime(freq * 2, startAt);
  overtone.connect(overtoneGain);

  main.start(startAt);
  overtone.start(startAt);
  main.stop(startAt + durationSec + 0.02);
  overtone.stop(startAt + durationSec + 0.02);
  oscillators.push(main, overtone);
}

export function toggleClip(
  id: string,
  bars: readonly { readonly upper?: string; readonly lower?: string }[],
  callbacks: {
    onBar?: (index: number | undefined) => void;
    onStateChange: () => void;
  },
): void {
  if (current?.id === id) {
    stopAudio();
    return;
  }
  stopAudio();
  if (bars.length === 0) return;

  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {
      /* Browser may block autoplay before interaction. */
    });
  }

  const stepDuration = bars.length === 1 ? 1.25 : 0.86;
  const startBase = ctx.currentTime + 0.03;
  const oscillators: OscillatorNode[] = [];
  const timers: ReturnType<typeof setTimeout>[] = [];

  for (const [i, bar] of bars.entries()) {
    const startAt = startBase + i * stepDuration;
    const toneLen = stepDuration * 0.92;
    if (bar.lower !== undefined) {
      const f = FREQUENCIES[bar.lower];
      if (f !== undefined) scheduleTone(ctx, f, startAt, toneLen, oscillators);
    }
    if (bar.upper !== undefined) {
      const f = FREQUENCIES[bar.upper];
      if (f !== undefined) scheduleTone(ctx, f, startAt, toneLen, oscillators);
    }
    if (callbacks.onBar) {
      const onBar = callbacks.onBar;
      timers.push(setTimeout(() => onBar(i), Math.max(0, i * stepDuration * 1000)));
    }
  }

  const finishMs = Math.ceil(bars.length * stepDuration * 1000) + 40;
  timers.push(
    setTimeout(() => {
      if (current?.id === id) {
        stopAudio();
      }
    }, finishMs),
  );

  current = {
    id,
    timers,
    oscillators,
    onFinish: () => {
      callbacks.onBar?.(undefined);
      callbacks.onStateChange();
    },
  };
  callbacks.onStateChange();
}
