import { DEFAULT_BGM_VOLUME, loadBgmVolume, normalizeGameVolume } from '../settings';
import type { RegionId } from '../types';

export type BgmTheme = 'ionia' | 'noxus_piltover' | 'dark_realm' | 'epic_summit' | 'boss' | 'boss_p2';

export interface BgmThemeConfig {
  bpm: number;
  notes: readonly number[];
  bass: readonly number[];
  wave: OscillatorType;
  bassWave: OscillatorType;
  pulsePercussion: boolean;
}

export const BGM_CROSSFADE_SECONDS = 0.8;

export const BGM_THEMES: Record<BgmTheme, BgmThemeConfig> = {
  ionia: {
    bpm: 84,
    notes: [293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63], // D pentatonic
    bass: [146.83, 146.83, 196.0, 146.83],
    wave: 'sine',
    bassWave: 'triangle',
    pulsePercussion: false,
  },
  noxus_piltover: {
    bpm: 118,
    notes: [220.0, 220.0, 261.63, 293.66, 329.63, 293.66, 246.94, 220.0],
    bass: [110.0, 110.0, 130.81, 146.83],
    wave: 'triangle',
    bassWave: 'sawtooth',
    pulsePercussion: true,
  },
  dark_realm: {
    bpm: 92,
    notes: [164.81, 174.61, 196.0, 155.56, 164.81, 130.81, 146.83, 123.47],
    bass: [82.41, 82.41, 77.78, 73.42],
    wave: 'sine',
    bassWave: 'sawtooth',
    pulsePercussion: false,
  },
  epic_summit: {
    bpm: 104,
    notes: [261.63, 392.0, 329.63, 392.0, 440.0, 392.0, 349.23, 293.66],
    bass: [130.81, 196.0, 174.61, 146.83],
    wave: 'triangle',
    bassWave: 'triangle',
    pulsePercussion: false,
  },
  boss: {
    bpm: 134,
    notes: [220.0, 261.63, 311.13, 329.63, 293.66, 261.63, 246.94, 196.0],
    bass: [110.0, 110.0, 98.0, 103.83],
    wave: 'sawtooth',
    bassWave: 'sawtooth',
    pulsePercussion: true,
  },
  boss_p2: {
    bpm: 152,
    notes: [246.94, 293.66, 329.63, 392.0, 369.99, 329.63, 293.66, 246.94],
    bass: [123.47, 123.47, 110.0, 116.54],
    wave: 'sawtooth',
    bassWave: 'square',
    pulsePercussion: true,
  },
};

export function resolveBgmTheme(
  regionId: RegionId,
  activeBoss?: { hp: number; maxHp: number; isDummy?: boolean } | null
): BgmTheme {
  if (activeBoss && !activeBoss.isDummy && activeBoss.hp > 0 && activeBoss.maxHp > 0) {
    return activeBoss.hp < activeBoss.maxHp * 0.5 ? 'boss_p2' : 'boss';
  }
  if (regionId.startsWith('zaun_') || regionId.startsWith('isles_') || regionId.startsWith('void_')) {
    return 'dark_realm';
  }
  if (regionId.startsWith('freljord_') || regionId.startsWith('targon_')) {
    return 'epic_summit';
  }
  if (
    regionId.startsWith('noxus_') ||
    regionId.startsWith('piltover_') ||
    regionId.startsWith('bilgewater_') ||
    regionId.startsWith('demacia_') ||
    regionId.startsWith('shurima_') ||
    regionId.startsWith('ixtal_')
  ) {
    return 'noxus_piltover';
  }
  return 'ionia';
}

interface ActiveTrack {
  theme: BgmTheme;
  bus: GainNode;
  timer: ReturnType<typeof setInterval>;
  step: number;
  fadeOutTimer?: ReturnType<typeof setTimeout>;
  nodes: Set<OscillatorNode | GainNode>;
}

/**
 * Pure WebAudio procedural BGM synthesizer (0 bytes of external assets).
 * Tracks every node & timer so switching regions or exiting never leaks AudioNodes.
 */
export class DynamicBgmEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private active: ActiveTrack | null = null;
  private fading: Set<ActiveTrack> = new Set();
  private bgmVolume = loadBgmVolume();
  private gameVolume = 0.55;
  private muted = false;
  private currentTheme: BgmTheme | null = null;
  private unlocked = false;

  public getVolume(): number {
    return this.bgmVolume;
  }

  public getCurrentTheme(): BgmTheme | null {
    return this.currentTheme;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getActiveNodeCount(): number {
    let count = this.active?.nodes.size ?? 0;
    for (const track of this.fading) count += track.nodes.size;
    return count;
  }

  public setVolume(value: number): void {
    this.bgmVolume = normalizeGameVolume(value, DEFAULT_BGM_VOLUME);
    this.syncMasterGain();
  }

  public unlock(): void {
    this.unlocked = true;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume?.().catch(() => {});
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted || this.gameVolume <= 0 || this.bgmVolume <= 0) return null;
    if (!this.unlocked) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.effectiveGain();
        this.master.connect(this.ctx.destination);
      } catch {
        return null;
      }
    }
    return this.ctx;
  }

  private effectiveGain(): number {
    if (this.muted) return 0;
    return Math.max(0, Math.min(1, this.gameVolume * this.bgmVolume * 0.24));
  }

  private syncMasterGain(): void {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(this.effectiveGain(), now, 0.08);
  }

  public sync(
    regionId: RegionId,
    activeBoss: { hp: number; maxHp: number; isDummy?: boolean } | null | undefined,
    muted: boolean,
    gameVolume: number
  ): BgmTheme {
    this.muted = muted;
    this.gameVolume = normalizeGameVolume(gameVolume, 0.55);
    const theme = resolveBgmTheme(regionId, activeBoss);
    const themeChanged = theme !== this.currentTheme;
    this.currentTheme = theme;
    this.syncMasterGain();

    if (this.muted || this.gameVolume <= 0 || this.bgmVolume <= 0) {
      this.stopTracksOnly();
      return theme;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.master) return theme;
    if (themeChanged || !this.active) {
      this.startTheme(ctx, theme);
    }
    return theme;
  }

  private startTheme(ctx: AudioContext, theme: BgmTheme): void {
    if (!this.master) return;
    if (this.active) {
      this.fadeOutAndDispose(ctx, this.active);
      this.active = null;
    }

    const cfg = BGM_THEMES[theme];
    const bus = ctx.createGain();
    const now = ctx.currentTime;
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(1, now + BGM_CROSSFADE_SECONDS);
    bus.connect(this.master);

    const nodes = new Set<OscillatorNode | GainNode>();
    const track: ActiveTrack = {
      theme,
      bus,
      timer: undefined as unknown as ReturnType<typeof setInterval>,
      step: 0,
      nodes,
    };

    const stepMs = Math.max(120, Math.round((60_000 / cfg.bpm) * 0.5));
    const tick = () => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime;
      const dur = stepMs / 1000;
      const noteFreq = cfg.notes[track.step % cfg.notes.length];
      this.playTone(this.ctx, track, noteFreq, cfg.wave, t, dur * 0.85, 0.16);
      if (track.step % 2 === 0) {
        const bassFreq = cfg.bass[Math.floor(track.step / 2) % cfg.bass.length];
        this.playTone(this.ctx, track, bassFreq, cfg.bassWave, t, dur * 1.65, 0.11);
      }
      if (cfg.pulsePercussion && track.step % 2 === 1) {
        this.playTone(this.ctx, track, 68, 'sine', t, 0.08, 0.22);
      }
      track.step += 1;
    };

    tick();
    track.timer = setInterval(tick, stepMs);
    this.active = track;
  }

  private playTone(
    ctx: AudioContext,
    track: ActiveTrack,
    freq: number,
    type: OscillatorType,
    startTime: number,
    duration: number,
    peak: number
  ): void {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peak, startTime + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.05, duration));
    osc.connect(env);
    env.connect(track.bus);
    track.nodes.add(osc);
    track.nodes.add(env);
    osc.onended = () => {
      try { osc.disconnect(); } catch { /* noop */ }
      try { env.disconnect(); } catch { /* noop */ }
      track.nodes.delete(osc);
      track.nodes.delete(env);
    };
    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  private fadeOutAndDispose(ctx: AudioContext, track: ActiveTrack): void {
    clearInterval(track.timer);
    const now = ctx.currentTime;
    try {
      track.bus.gain.cancelScheduledValues(now);
      track.bus.gain.setValueAtTime(Math.max(0.0001, track.bus.gain.value), now);
      track.bus.gain.linearRampToValueAtTime(0.0001, now + BGM_CROSSFADE_SECONDS);
    } catch { /* noop */ }
    this.fading.add(track);
    track.fadeOutTimer = setTimeout(() => {
      this.disposeTrack(track);
      this.fading.delete(track);
    }, Math.round(BGM_CROSSFADE_SECONDS * 1000) + 100);
  }

  private disposeTrack(track: ActiveTrack): void {
    clearInterval(track.timer);
    if (track.fadeOutTimer) clearTimeout(track.fadeOutTimer);
    for (const node of track.nodes) {
      try {
        if ('stop' in node && typeof node.stop === 'function') node.stop();
      } catch { /* already stopped */ }
      try { node.disconnect(); } catch { /* noop */ }
    }
    track.nodes.clear();
    try { track.bus.disconnect(); } catch { /* noop */ }
  }

  private stopTracksOnly(): void {
    if (this.active) {
      this.disposeTrack(this.active);
      this.active = null;
    }
    for (const track of this.fading) {
      this.disposeTrack(track);
    }
    this.fading.clear();
  }

  public stop(): void {
    this.stopTracksOnly();
    this.currentTheme = null;
  }

  public destroy(): void {
    this.stop();
    if (this.master) {
      try { this.master.disconnect(); } catch { /* noop */ }
      this.master = null;
    }
    if (this.ctx) {
      void this.ctx.close?.().catch(() => {});
      this.ctx = null;
    }
  }
}

export const dynamicBgm = new DynamicBgmEngine();
