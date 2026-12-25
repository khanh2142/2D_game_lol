import { DEFAULT_BGM_VOLUME, loadBgmVolume, normalizeGameVolume } from '../settings';
import type { RegionId } from '../types';

export type BgmTheme =
  | 'wasteland'
  | 'ionia'
  | 'noxus'
  | 'shurima'
  | 'targon'
  | 'ixtal'
  | 'piltover'
  | 'zaun'
  | 'bilgewater'
  | 'isles'
  | 'void'
  | 'demacia'
  | 'freljord'
  | 'boss'
  | 'boss_p2';

export type BgmPercussion = 'none' | 'war_drum' | 'tribal' | 'clockwork' | 'industrial' | 'shanty' | 'march' | 'boss';
export type BgmAmbient = 'none' | 'wind' | 'breeze' | 'cosmic' | 'steam' | 'ocean' | 'mist' | 'void_hum' | 'blizzard';

export interface BgmThemeConfig {
  bpm: number;
  /** 16-step melodic motif in Hz; 0 indicates a rest for natural phrasing. */
  notes: readonly number[];
  /** 8-step bassline in Hz; 0 indicates hold/rest. */
  bass: readonly number[];
  wave: OscillatorType;
  bassWave: OscillatorType;
  /** Per-track lowpass cutoff to keep instruments warm and distinct. */
  filterHz: number;
  filterQ?: number;
  /** Optional harmonic overtone/chorus multiplier for lead notes (e.g. 2.0 bell, 1.004 detune). */
  harmonicRatio?: number;
  harmonicWave?: OscillatorType;
  harmonicGain?: number;
  /** Note envelope decay factor (fraction of step duration). */
  noteDecay?: number;
  leadGain?: number;
  bassGain?: number;
  percussion: BgmPercussion;
  ambient: BgmAmbient;
  pulsePercussion: boolean;
}

export const BGM_THEME_LABELS: Record<BgmTheme, string> = {
  wasteland: 'Đèo Gió Hoang Vắng',
  ionia: 'Ionia · Sáo Trúc & Phong Linh',
  noxus: 'Noxus · Trống Trận Sắt Thép',
  shurima: 'Shurima · Đàn Oud & Gió Cát',
  targon: 'Targon · Chuông Tinh Tú',
  ixtal: 'Ixtal · Marimba Rừng Cổ',
  piltover: 'Piltover · Hextech Đồng Hồ',
  zaun: 'Zaun · Bass Chemtech & Hơi Độc',
  bilgewater: 'Bilgewater · Nhịp Cướp Biển & Sóng',
  isles: 'Quần Đảo Bóng Đêm · Hộp Nhạc Ma',
  void: 'Hư Không · Cộng Hưởng Hắc Ám',
  demacia: 'Demacia · Kèn Đồng Hành Quân',
  freljord: 'Freljord · Sừng Băng & Bão Tuyết',
  boss: 'Giao Tranh Boss',
  boss_p2: 'Giao Tranh Boss · Pha 2',
};

export const BGM_CROSSFADE_SECONDS = 0.85;

export const BGM_THEMES: Record<BgmTheme, BgmThemeConfig> = {
  // D Dorian sparse desert flute
  wasteland: {
    bpm: 78,
    notes: [293.66, 0, 329.63, 0, 349.23, 0, 440.0, 392.0, 0, 329.63, 0, 293.66, 261.63, 0, 293.66, 0],
    bass: [146.83, 0, 146.83, 0, 130.81, 0, 146.83, 0],
    wave: 'sine',
    bassWave: 'triangle',
    filterHz: 950,
    noteDecay: 1.5,
    leadGain: 0.34,
    bassGain: 0.22,
    percussion: 'none',
    ambient: 'wind',
    pulsePercussion: false,
  },
  // D Pentatonic bamboo flute + soft koto octave shimmer
  ionia: {
    bpm: 84,
    notes: [293.66, 329.63, 392.0, 0, 440.0, 523.25, 440.0, 0, 392.0, 329.63, 293.66, 392.0, 440.0, 0, 329.63, 0],
    bass: [146.83, 0, 196.0, 0, 146.83, 0, 164.81, 146.83],
    wave: 'sine',
    bassWave: 'triangle',
    filterHz: 1400,
    harmonicRatio: 2.0,
    harmonicWave: 'triangle',
    harmonicGain: 0.14,
    noteDecay: 1.25,
    leadGain: 0.34,
    bassGain: 0.22,
    percussion: 'none',
    ambient: 'breeze',
    pulsePercussion: false,
  },
  // D Phrygian dark war-brass + heavy war drums
  noxus: {
    bpm: 112,
    notes: [146.83, 146.83, 155.56, 0, 220.0, 0, 196.0, 155.56, 146.83, 0, 196.0, 220.0, 233.08, 0, 196.0, 155.56],
    bass: [73.42, 73.42, 77.78, 73.42, 110.0, 98.0, 77.78, 73.42],
    wave: 'sawtooth',
    bassWave: 'sawtooth',
    filterHz: 780,
    filterQ: 2.2,
    harmonicRatio: 1.5,
    harmonicWave: 'sawtooth',
    harmonicGain: 0.12,
    noteDecay: 0.9,
    leadGain: 0.30,
    bassGain: 0.26,
    percussion: 'war_drum',
    ambient: 'none',
    pulsePercussion: true,
  },
  // D Hijaz (Double Harmonic) plucked oud + desert wind
  shurima: {
    bpm: 100,
    notes: [293.66, 0, 311.13, 369.99, 392.0, 0, 440.0, 466.16, 440.0, 392.0, 369.99, 0, 311.13, 369.99, 293.66, 0],
    bass: [146.83, 0, 155.56, 0, 146.83, 185.0, 155.56, 146.83],
    wave: 'triangle',
    bassWave: 'sawtooth',
    filterHz: 1150,
    filterQ: 1.8,
    harmonicRatio: 2.0,
    harmonicWave: 'sine',
    harmonicGain: 0.18,
    noteDecay: 0.72,
    leadGain: 0.36,
    bassGain: 0.22,
    percussion: 'tribal',
    ambient: 'wind',
    pulsePercussion: true,
  },
  // C Lydian (#4 F#) celestial chimes & ethereal pad
  targon: {
    bpm: 76,
    notes: [261.63, 0, 329.63, 369.99, 392.0, 0, 493.88, 0, 523.25, 0, 392.0, 369.99, 329.63, 0, 293.66, 0],
    bass: [130.81, 0, 196.0, 0, 185.0, 0, 164.81, 0],
    wave: 'sine',
    bassWave: 'sine',
    filterHz: 2400,
    harmonicRatio: 2.0,
    harmonicWave: 'sine',
    harmonicGain: 0.26,
    noteDecay: 2.2,
    leadGain: 0.32,
    bassGain: 0.24,
    percussion: 'none',
    ambient: 'cosmic',
    pulsePercussion: false,
  },
  // G Mixolydian jungle marimba wood-pluck + tribal drums
  ixtal: {
    bpm: 108,
    notes: [392.0, 440.0, 0, 493.88, 349.23, 0, 392.0, 493.88, 523.25, 0, 493.88, 440.0, 349.23, 392.0, 0, 293.66],
    bass: [196.0, 0, 174.61, 0, 196.0, 146.83, 174.61, 0],
    wave: 'triangle',
    bassWave: 'triangle',
    filterHz: 1550,
    noteDecay: 0.52,
    leadGain: 0.38,
    bassGain: 0.25,
    percussion: 'tribal',
    ambient: 'breeze',
    pulsePercussion: true,
  },
  // C Major bright Hextech arpeggio + crisp clockwork tick-tock
  piltover: {
    bpm: 120,
    notes: [261.63, 329.63, 392.0, 523.25, 493.88, 392.0, 329.63, 293.66, 261.63, 349.23, 440.0, 523.25, 493.88, 440.0, 392.0, 329.63],
    bass: [130.81, 0, 164.81, 0, 174.61, 0, 196.0, 0],
    wave: 'triangle',
    bassWave: 'triangle',
    filterHz: 2200,
    harmonicRatio: 2.0,
    harmonicWave: 'sine',
    harmonicGain: 0.14,
    noteDecay: 0.65,
    leadGain: 0.32,
    bassGain: 0.24,
    percussion: 'clockwork',
    ambient: 'none',
    pulsePercussion: true,
  },
  // E Locrian gritty Chemtech bass + industrial clang + steam hiss
  zaun: {
    bpm: 104,
    notes: [164.81, 0, 174.61, 164.81, 196.0, 0, 155.56, 0, 164.81, 220.0, 0, 196.0, 174.61, 164.81, 0, 146.83],
    bass: [82.41, 82.41, 87.31, 0, 98.0, 77.78, 82.41, 0],
    wave: 'sawtooth',
    bassWave: 'square',
    filterHz: 620,
    filterQ: 4.0,
    noteDecay: 0.78,
    leadGain: 0.28,
    bassGain: 0.24,
    percussion: 'industrial',
    ambient: 'steam',
    pulsePercussion: true,
  },
  // D Dorian lively Bilgewater sea shanty + rolling ocean waves
  bilgewater: {
    bpm: 128,
    notes: [293.66, 329.63, 349.23, 392.0, 440.0, 0, 392.0, 349.23, 329.63, 0, 261.63, 329.63, 293.66, 349.23, 329.63, 0],
    bass: [146.83, 0, 174.61, 0, 130.81, 0, 146.83, 0],
    wave: 'triangle',
    bassWave: 'sawtooth',
    filterHz: 1450,
    harmonicRatio: 1.004,
    harmonicWave: 'triangle',
    harmonicGain: 0.16,
    noteDecay: 0.68,
    leadGain: 0.34,
    bassGain: 0.24,
    percussion: 'shanty',
    ambient: 'ocean',
    pulsePercussion: true,
  },
  // A Harmonic Minor haunting music-box chimes + dark mist
  isles: {
    bpm: 74,
    notes: [440.0, 0, 523.25, 0, 493.88, 0, 415.3, 0, 440.0, 0, 349.23, 0, 329.63, 415.3, 329.63, 0],
    bass: [110.0, 0, 110.0, 0, 87.31, 0, 82.41, 0],
    wave: 'sine',
    bassWave: 'sawtooth',
    filterHz: 1900,
    harmonicRatio: 2.0,
    harmonicWave: 'sine',
    harmonicGain: 0.28,
    noteDecay: 1.8,
    leadGain: 0.30,
    bassGain: 0.20,
    percussion: 'none',
    ambient: 'mist',
    pulsePercussion: false,
  },
  // Alien whole-tone/diminished detuned Void shimmer + sub hum
  void: {
    bpm: 82,
    notes: [185.0, 0, 220.0, 207.65, 0, 155.56, 0, 174.61, 146.83, 0, 207.65, 0, 164.81, 0, 138.59, 0],
    bass: [69.3, 0, 65.41, 0, 73.42, 0, 61.74, 0],
    wave: 'sine',
    bassWave: 'sawtooth',
    filterHz: 880,
    filterQ: 3.0,
    harmonicRatio: 1.006,
    harmonicWave: 'triangle',
    harmonicGain: 0.28,
    noteDecay: 1.9,
    leadGain: 0.30,
    bassGain: 0.24,
    percussion: 'none',
    ambient: 'void_hum',
    pulsePercussion: false,
  },
  // G Major heroic Demacian horn fanfare + marching snare
  demacia: {
    bpm: 114,
    notes: [196.0, 0, 246.94, 293.66, 392.0, 0, 369.99, 293.66, 329.63, 0, 293.66, 246.94, 293.66, 0, 392.0, 0],
    bass: [98.0, 0, 123.47, 146.83, 130.81, 0, 146.83, 98.0],
    wave: 'sawtooth',
    bassWave: 'triangle',
    filterHz: 1100,
    filterQ: 1.4,
    harmonicRatio: 1.004,
    harmonicWave: 'sawtooth',
    harmonicGain: 0.16,
    noteDecay: 1.15,
    leadGain: 0.28,
    bassGain: 0.26,
    percussion: 'march',
    ambient: 'none',
    pulsePercussion: true,
  },
  // D Aeolian Nordic war-horn + icy bells + blizzard wind
  freljord: {
    bpm: 80,
    notes: [293.66, 0, 349.23, 0, 440.0, 0, 392.0, 349.23, 261.63, 0, 293.66, 0, 329.63, 0, 220.0, 0],
    bass: [73.42, 0, 73.42, 0, 65.41, 0, 87.31, 0],
    wave: 'triangle',
    bassWave: 'sawtooth',
    filterHz: 1200,
    harmonicRatio: 2.0,
    harmonicWave: 'sine',
    harmonicGain: 0.24,
    noteDecay: 1.75,
    leadGain: 0.34,
    bassGain: 0.26,
    percussion: 'war_drum',
    ambient: 'blizzard',
    pulsePercussion: true,
  },
  // High-tension Boss Phase 1 battle ostinato
  boss: {
    bpm: 136,
    notes: [220.0, 261.63, 311.13, 329.63, 293.66, 261.63, 246.94, 196.0, 220.0, 261.63, 329.63, 392.0, 369.99, 329.63, 311.13, 246.94],
    bass: [110.0, 110.0, 98.0, 103.83, 110.0, 110.0, 87.31, 82.41],
    wave: 'sawtooth',
    bassWave: 'sawtooth',
    filterHz: 1250,
    filterQ: 2.0,
    harmonicRatio: 1.5,
    harmonicWave: 'sawtooth',
    harmonicGain: 0.14,
    noteDecay: 0.85,
    leadGain: 0.32,
    bassGain: 0.28,
    percussion: 'boss',
    ambient: 'none',
    pulsePercussion: true,
  },
  // Frantic Boss Phase 2 climax
  boss_p2: {
    bpm: 156,
    notes: [246.94, 293.66, 329.63, 392.0, 369.99, 329.63, 293.66, 246.94, 246.94, 329.63, 392.0, 493.88, 440.0, 392.0, 369.99, 329.63],
    bass: [123.47, 123.47, 110.0, 116.54, 123.47, 98.0, 110.0, 123.47],
    wave: 'sawtooth',
    bassWave: 'square',
    filterHz: 1650,
    filterQ: 2.5,
    harmonicRatio: 2.0,
    harmonicWave: 'sawtooth',
    harmonicGain: 0.16,
    noteDecay: 0.78,
    leadGain: 0.34,
    bassGain: 0.28,
    percussion: 'boss',
    ambient: 'none',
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
  if (regionId.startsWith('wasteland_')) return 'wasteland';
  if (regionId.startsWith('noxus_')) return 'noxus';
  if (regionId.startsWith('shurima_')) return 'shurima';
  if (regionId.startsWith('targon_')) return 'targon';
  if (regionId.startsWith('ixtal_')) return 'ixtal';
  if (regionId.startsWith('piltover_')) return 'piltover';
  if (regionId.startsWith('zaun_')) return 'zaun';
  if (regionId.startsWith('bilgewater_')) return 'bilgewater';
  if (regionId.startsWith('isles_')) return 'isles';
  if (regionId.startsWith('void_')) return 'void';
  if (regionId.startsWith('demacia_')) return 'demacia';
  if (regionId.startsWith('freljord_')) return 'freljord';
  return 'ionia';
}

interface ActiveTrack {
  theme: BgmTheme;
  bus: GainNode;
  filter: BiquadFilterNode;
  timer: ReturnType<typeof setInterval>;
  step: number;
  fadeOutTimer?: ReturnType<typeof setTimeout>;
  nodes: Set<AudioNode>;
}

/**
 * Multi-layer procedural WebAudio regional soundscape synthesizer (0 bytes of external audio).
 * Every AudioNode & timer is tracked per track and cleanly disposed on region switch/mute/stop.
 */
export class DynamicBgmEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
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

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
    if (this.noiseBuffer) return this.noiseBuffer;
    if (typeof ctx.createBuffer !== 'function') return null;
    try {
      const len = Math.floor(ctx.sampleRate * 2);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuffer = buf;
      return buf;
    } catch {
      return null;
    }
  }

  private effectiveGain(): number {
    if (this.muted) return 0;
    return Math.max(0, Math.min(1, this.gameVolume * this.bgmVolume * 0.75));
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
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cfg.filterHz;
    filter.Q.value = cfg.filterQ ?? 1.0;

    const now = ctx.currentTime;
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(1, now + BGM_CROSSFADE_SECONDS);
    filter.connect(bus);
    bus.connect(this.master);

    const nodes = new Set<AudioNode>([filter]);
    const track: ActiveTrack = {
      theme,
      bus,
      filter,
      timer: undefined as unknown as ReturnType<typeof setInterval>,
      step: 0,
      nodes,
    };

    if (cfg.ambient !== 'none') {
      this.startAmbient(ctx, track, cfg.ambient);
    }

    const stepMs = Math.max(115, Math.round((60_000 / cfg.bpm) * 0.5));
    const tick = () => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime;
      const dur = stepMs / 1000;
      const s = track.step;

      const noteFreq = cfg.notes[s % cfg.notes.length];
      if (noteFreq > 0) {
        const decay = dur * (cfg.noteDecay ?? 0.9);
        this.playTone(this.ctx, track, track.filter, noteFreq, cfg.wave, t, decay, cfg.leadGain ?? 0.34);
        if (cfg.harmonicRatio && cfg.harmonicWave && cfg.harmonicGain) {
          this.playTone(
            this.ctx,
            track,
            track.filter,
            noteFreq * cfg.harmonicRatio,
            cfg.harmonicWave,
            t,
            decay * 0.92,
            cfg.harmonicGain
          );
        }
      }

      if (s % 2 === 0) {
        const bassFreq = cfg.bass[Math.floor(s / 2) % cfg.bass.length];
        if (bassFreq > 0) {
          this.playTone(this.ctx, track, track.filter, bassFreq, cfg.bassWave, t, dur * 1.9, cfg.bassGain ?? 0.26);
        }
      }

      if (cfg.percussion !== 'none') {
        this.playPercussion(this.ctx, track, cfg.percussion, s, t);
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
    dest: AudioNode,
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
    env.gain.linearRampToValueAtTime(peak, startTime + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.max(0.05, duration));
    osc.connect(env);
    env.connect(dest);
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

  private playDrum(
    ctx: AudioContext,
    track: ActiveTrack,
    startFreq: number,
    endFreq: number,
    startTime: number,
    duration: number,
    peak: number
  ): void {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(24, endFreq), startTime + duration);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peak, startTime + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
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
    osc.stop(startTime + duration + 0.02);
  }

  private playNoiseHit(
    ctx: AudioContext,
    track: ActiveTrack,
    filterType: BiquadFilterType,
    freq: number,
    q: number,
    startTime: number,
    duration: number,
    peak: number
  ): void {
    const buf = this.getNoiseBuffer(ctx);
    if (!buf) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = filterType;
    filt.frequency.value = freq;
    filt.Q.value = q;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peak, startTime + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    src.connect(filt);
    filt.connect(env);
    env.connect(track.bus);
    track.nodes.add(src);
    track.nodes.add(filt);
    track.nodes.add(env);
    src.onended = () => {
      try { src.disconnect(); } catch { /* noop */ }
      try { filt.disconnect(); } catch { /* noop */ }
      try { env.disconnect(); } catch { /* noop */ }
      track.nodes.delete(src);
      track.nodes.delete(filt);
      track.nodes.delete(env);
    };
    src.start(startTime, Math.random() * 0.8, duration + 0.02);
  }

  private playPercussion(
    ctx: AudioContext,
    track: ActiveTrack,
    kit: BgmPercussion,
    step: number,
    t: number
  ): void {
    const m = step % 8;
    switch (kit) {
      case 'war_drum':
        if (m === 0 || m === 4) this.playDrum(ctx, track, 105, 42, t, 0.22, 0.40);
        else if (m === 6) this.playDrum(ctx, track, 92, 46, t, 0.16, 0.28);
        break;
      case 'tribal':
        if (m === 0) this.playDrum(ctx, track, 128, 56, t, 0.16, 0.34);
        else if (m === 3 || m === 6) this.playDrum(ctx, track, 185, 92, t, 0.11, 0.24);
        if (m % 2 === 1) this.playNoiseHit(ctx, track, 'highpass', 4200, 1.0, t, 0.04, 0.10);
        break;
      case 'clockwork':
        this.playNoiseHit(ctx, track, 'bandpass', m % 2 === 0 ? 3400 : 4800, 6.0, t, 0.025, 0.18);
        if (m === 0 || m === 4) this.playDrum(ctx, track, 130, 58, t, 0.09, 0.20);
        break;
      case 'industrial':
        if (m === 0 || m === 3) this.playDrum(ctx, track, 92, 38, t, 0.15, 0.34);
        if (m === 2 || m === 6) this.playNoiseHit(ctx, track, 'bandpass', 1450, 3.2, t, 0.10, 0.20);
        break;
      case 'shanty':
        if (m === 0 || m === 4) this.playDrum(ctx, track, 120, 50, t, 0.13, 0.32);
        if (m === 2 || m === 6) this.playNoiseHit(ctx, track, 'bandpass', 1800, 1.4, t, 0.08, 0.22);
        break;
      case 'march':
        if (m === 0 || m === 4) this.playDrum(ctx, track, 118, 48, t, 0.16, 0.34);
        if (m === 2 || m === 6 || m === 7) this.playNoiseHit(ctx, track, 'highpass', 1900, 0.8, t, 0.065, m === 7 ? 0.11 : 0.18);
        break;
      case 'boss':
        if (m === 0 || m === 2 || m === 4 || m === 6) this.playDrum(ctx, track, 115, 40, t, 0.12, 0.36);
        if (m === 2 || m === 6) this.playNoiseHit(ctx, track, 'bandpass', 2200, 1.2, t, 0.075, 0.22);
        if (m % 2 === 1) this.playNoiseHit(ctx, track, 'highpass', 5000, 1.0, t, 0.035, 0.10);
        break;
      default:
        break;
    }
  }

  private startAmbient(ctx: AudioContext, track: ActiveTrack, ambient: BgmAmbient): void {
    const buf = this.getNoiseBuffer(ctx);
    if (!buf) return;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filt = ctx.createBiquadFilter();
    const ambGain = ctx.createGain();
    let baseGain = 0.08;
    let lfoHz = 0.16;
    let lfoDepth = 0.04;

    switch (ambient) {
      case 'wind':
        filt.type = 'bandpass'; filt.frequency.value = 520; filt.Q.value = 1.6;
        baseGain = 0.11; lfoHz = 0.14; lfoDepth = 0.06;
        break;
      case 'blizzard':
        filt.type = 'bandpass'; filt.frequency.value = 880; filt.Q.value = 2.0;
        baseGain = 0.14; lfoHz = 0.22; lfoDepth = 0.08;
        break;
      case 'ocean':
        filt.type = 'lowpass'; filt.frequency.value = 420; filt.Q.value = 0.9;
        baseGain = 0.15; lfoHz = 0.15; lfoDepth = 0.09;
        break;
      case 'mist':
        filt.type = 'bandpass'; filt.frequency.value = 380; filt.Q.value = 2.8;
        baseGain = 0.10; lfoHz = 0.10; lfoDepth = 0.05;
        break;
      case 'steam':
        filt.type = 'highpass'; filt.frequency.value = 2400; filt.Q.value = 1.2;
        baseGain = 0.06; lfoHz = 0.28; lfoDepth = 0.04;
        break;
      case 'breeze':
        filt.type = 'bandpass'; filt.frequency.value = 720; filt.Q.value = 1.2;
        baseGain = 0.07; lfoHz = 0.18; lfoDepth = 0.04;
        break;
      case 'cosmic':
        filt.type = 'bandpass'; filt.frequency.value = 1100; filt.Q.value = 4.0;
        baseGain = 0.06; lfoHz = 0.09; lfoDepth = 0.03;
        break;
      case 'void_hum':
        filt.type = 'lowpass'; filt.frequency.value = 180; filt.Q.value = 3.5;
        baseGain = 0.16; lfoHz = 0.12; lfoDepth = 0.07;
        break;
      default:
        return;
    }

    ambGain.gain.value = baseGain;
    src.connect(filt);
    filt.connect(ambGain);
    ambGain.connect(track.bus);

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = lfoHz;
    lfoGain.gain.value = lfoDepth;
    lfo.connect(lfoGain);
    lfoGain.connect(ambGain.gain);

    track.nodes.add(src);
    track.nodes.add(filt);
    track.nodes.add(ambGain);
    track.nodes.add(lfo);
    track.nodes.add(lfoGain);

    src.start();
    lfo.start();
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
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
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
    this.noiseBuffer = null;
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
