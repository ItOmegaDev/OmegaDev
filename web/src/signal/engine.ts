/**
 * The signal engine.
 *
 * One mutable store, read by the canvas every frame. React only writes into it
 * (channel changes, pointer, scroll) and never subscribes to it, so a moving
 * waveform never causes a re-render.
 */

export type Channel =
  | 'hero'
  | 'work'
  | 'system'
  | 'engineering'
  | 'services'
  | 'about'
  | 'cv'
  | 'contact'
  | 'case'
  | 'missing';

export interface ModeShape {
  /** Number of stacked traces. */
  traces: number;
  /** Peak amplitude as a fraction of viewport height. */
  amp: number;
  /** Spatial frequency. */
  freq: number;
  /** Time speed. */
  speed: number;
  /** Horizontal skew between traces, makes the field feel volumetric. */
  skew: number;
  /** Secondary harmonic frequency multiplier. */
  harmonic: number;
}

export const MODES: Record<Channel, ModeShape> = {
  hero: { traces: 13, amp: 0.2, freq: 0.0055, speed: 0.55, skew: 0.22, harmonic: 2.4 },
  work: { traces: 19, amp: 0.15, freq: 0.011, speed: 0.95, skew: 0.55, harmonic: 3.1 },
  system: { traces: 7, amp: 0.28, freq: 0.004, speed: 0.32, skew: 0.05, harmonic: 1.7 },
  engineering: { traces: 25, amp: 0.1, freq: 0.016, speed: 1.35, skew: 0.8, harmonic: 3.6 },
  services: { traces: 11, amp: 0.17, freq: 0.008, speed: 0.5, skew: 0.3, harmonic: 2.1 },
  about: { traces: 5, amp: 0.25, freq: 0.0048, speed: 0.28, skew: 0.08, harmonic: 1.5 },
  cv: { traces: 15, amp: 0.13, freq: 0.009, speed: 0.7, skew: 0.42, harmonic: 2.7 },
  contact: { traces: 4, amp: 0.33, freq: 0.003, speed: 0.22, skew: 0, harmonic: 1.4 },
  case: { traces: 17, amp: 0.14, freq: 0.012, speed: 0.8, skew: 0.62, harmonic: 2.9 },
  missing: { traces: 2, amp: 0.03, freq: 0.02, speed: 0.15, skew: 0, harmonic: 1 },
};

interface SignalState {
  channel: Channel;
  target: Channel;
  scrollY: number;
  velocity: number;
  progress: number;
  pointerX: number;
  pointerY: number;
  pointerActive: boolean;
  reduced: boolean;
  theme: 'dark' | 'light';
  /** Set by interactive DOM nodes so the waveform can emphasise them. */
  focus: { x: number; y: number; strength: number };
}

export const signal: SignalState = {
  channel: 'hero',
  target: 'hero',
  scrollY: 0,
  velocity: 0,
  progress: 0,
  pointerX: 0,
  pointerY: 0,
  pointerActive: false,
  reduced: false,
  theme: 'dark',
  focus: { x: 0, y: 0, strength: 0 },
};

export const CHANNEL_LABEL: Record<Channel, string> = {
  hero: 'SIGNAL',
  work: 'SYSTEMS',
  system: 'TOPOLOGY',
  engineering: 'TOOLING',
  services: 'OFFER',
  about: 'OPERATOR',
  cv: 'RECORD',
  contact: 'UPLINK',
  case: 'INSPECT',
  missing: 'NO CARRIER',
};

export const CHANNEL_CODE: Record<Channel, string> = {
  hero: '00',
  work: '01',
  system: '02',
  engineering: '03',
  services: '04',
  about: '05',
  cv: '06',
  contact: '07',
  case: 'REC',
  missing: '--',
};

export function setChannel(channel: Channel) {
  if (signal.target === channel) return;
  signal.target = channel;
}

/** Smoothly interpolates the current shape toward the target channel's shape. */
export function lerpShape(current: ModeShape, target: ModeShape, k: number): ModeShape {
  return {
    traces: current.traces + (target.traces - current.traces) * k,
    amp: current.amp + (target.amp - current.amp) * k,
    freq: current.freq + (target.freq - current.freq) * k,
    speed: current.speed + (target.speed - current.speed) * k,
    skew: current.skew + (target.skew - current.skew) * k,
    harmonic: current.harmonic + (target.harmonic - current.harmonic) * k,
  };
}

/** The shared waveform. Used by both the canvas and the headline letters. */
export function wave(x: number, t: number, shape: ModeShape, phase: number): number {
  const primary = Math.sin(x * shape.freq + t * shape.speed + phase);
  const harmonic = Math.sin(x * shape.freq * shape.harmonic - t * shape.speed * 0.7 + phase * 1.7);
  const drift = Math.sin(x * shape.freq * 0.31 + t * shape.speed * 0.24);
  return primary * 0.62 + harmonic * 0.24 + drift * 0.14;
}

/** 0..1 envelope that swells around a moving window, so traces breathe. */
export function envelope(x: number, t: number): number {
  const centre = 0.5 + 0.34 * Math.sin(t * 0.13);
  const width = 0.26 + 0.12 * Math.sin(t * 0.07 + 1.2);
  const d = Math.abs(x - centre) / width;
  return Math.exp(-d * d);
}
