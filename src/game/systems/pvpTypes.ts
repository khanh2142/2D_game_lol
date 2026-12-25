import type { AttackAnimKind, ChampionKind, FloatingText, Particle, Projectile, SlashArcEffect, TornadoProjectile, WindWallEntity } from '../types';
import type { ResourceMeter } from './combatResource';
import type { PracticeSide } from './practiceMode';
import type { KarmaBlast } from '../champions/karmaMantraBlast';
import type { IoniaGear } from './ioniaGear';

export type PvpTransportMode = 'local' | 'lan' | 'online_p2p' | 'online_relay';
export type PvpRole = 'local' | 'host' | 'guest';
export type PvpMatchFormat = 1 | 3 | 5;

export interface PvpInputState {
  left: boolean;
  right: boolean;
  jump: boolean;
  drop: boolean;
  basic: boolean;
  q: boolean;
  w: boolean;
  e: boolean;
  r: boolean;
}

export const EMPTY_PVP_INPUT: Readonly<PvpInputState> = {
  left: false,
  right: false,
  jump: false,
  drop: false,
  basic: false,
  q: false,
  w: false,
  e: false,
  r: false,
};

export function clonePvpInput(src: PvpInputState): PvpInputState {
  return {
    left: Boolean(src.left),
    right: Boolean(src.right),
    jump: Boolean(src.jump),
    drop: Boolean(src.drop),
    basic: Boolean(src.basic),
    q: Boolean(src.q),
    w: Boolean(src.w),
    e: Boolean(src.e),
    r: Boolean(src.r),
  };
}

export interface PvpConfig {
  mode: PvpTransportMode;
  role: PvpRole;
  format: PvpMatchFormat;
  level: number;
  p1: PracticeSide;
  p2: PracticeSide;
  roomCode?: string;
}

export interface PvpCooldowns {
  q: number;
  w: number;
  e: number;
  r: number;
  maxQ: number;
  maxW: number;
  maxE: number;
  maxR: number;
}

export interface PvpFighterHud {
  champion: ChampionKind;
  hp: number;
  maxHp: number;
  shield: number;
  eclipseShield: number;
  resource?: ResourceMeter;
  cooldowns: PvpCooldowns;
  qStacks: number;
  ireliaStacks: number;
  karmaMantraStacks: number;
  karmaMantraActive: boolean;
  spiritTimer: number | null;
  stunRemaining: number;
  tauntRemaining: number;
  airborneRemaining: number;
  gear: IoniaGear[];
}

export interface PvpHudState {
  mode: PvpTransportMode;
  role: PvpRole;
  format: PvpMatchFormat;
  round: number;
  score: [number, number];
  roundWinner: 1 | 2 | null;
  matchWinner: 1 | 2 | null;
  countdown: number;
  pingMs: number | null;
  peerConnected: boolean;
  roomCode?: string;
  p1: PvpFighterHud;
  p2: PvpFighterHud;
}

export interface PvpFighterSnapshot {
  champion: ChampionKind;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  hp: number;
  maxHp: number;
  shield: number;
  shieldTimer: number;
  eclipseShield: number;
  resource?: ResourceMeter;
  attackAnimTimer: number;
  attackAnimKind: AttackAnimKind;
  dashingTimer: number;
  wAnimTimer: number;
  ultTimer: number;
  hitFlashTimer: number;
  qStacks: number;
  qStackTimer: number;
  stunTimer: number;
  airborneTimer: number;
  suspendedTimer: number;
  tauntRemaining: number;
  markedByETimer: number;
  ireliaMarkTimer: number;
  cooldowns: PvpCooldowns;
  gear: IoniaGear[];
  /** Serialized champion-specific visual sub-states (safe plain JSON). */
  yoneVisual?: unknown;
  allyVisual?: unknown;
  zedVisual?: unknown;
  botAction?: unknown;
  botIonianVisual?: unknown;
  botZedVisual?: unknown;
  botSpirit?: unknown;
}

export interface PvpWorldSnapshot {
  seq: number;
  time: number;
  cameraX: number;
  cameraY: number;
  round: number;
  score: [number, number];
  roundWinner: 1 | 2 | null;
  matchWinner: 1 | 2 | null;
  countdown: number;
  p1: PvpFighterSnapshot;
  p2: PvpFighterSnapshot;
  projectiles: Array<Omit<Projectile, 'hitIds' | 'owner' | 'homing' | 'karmaFlight' | 'ireliaPassiveCast' | 'ireliaRVolleyVisual'> & { fromPlayer: boolean }>;
  tornadoes: Array<Omit<TornadoProjectile, 'hitIds' | 'owner'>>;
  windWalls: Array<Omit<WindWallEntity, 'owner'>>;
  slashArcs: SlashArcEffect[];
  karmaBlasts: Array<Omit<KarmaBlast, 'owner'>>;
  floatingTexts: FloatingText[];
  particles: Particle[];
}

export interface PvpLobbyState {
  level: number;
  format: PvpMatchFormat;
  p1: PracticeSide;
  p2: PracticeSide;
}

export type PvpWireMessage =
  | { type: 'room_created'; code: string; role: 'host' }
  | { type: 'room_joined'; code: string; role: 'guest' }
  | { type: 'peer_joined'; code: string }
  | { type: 'peer_left'; code?: string }
  | { type: 'error'; code: string; message: string }
  | { type: 'ping'; ts: number }
  | { type: 'pong'; ts: number }
  | { type: 'peer_ping'; ts: number }
  | { type: 'peer_pong'; ts: number }
  | { type: 'lobby_state'; lobby: PvpLobbyState }
  | { type: 'guest_pick'; side: PracticeSide }
  | { type: 'match_start'; config: PvpConfig }
  | { type: 'input'; seq: number; input: PvpInputState }
  | { type: 'state'; snap: PvpWorldSnapshot }
  | { type: 'rematch' }
  | { type: 'back_to_lobby' };

export interface PvpSessionState {
  config: PvpConfig;
  round: number;
  score: [number, number];
  roundWinner: 1 | 2 | null;
  matchWinner: 1 | 2 | null;
  countdown: number;
  roundOverTimer: number;
  p2Input: PvpInputState;
  p2PrevInput: PvpInputState;
  p2NextInput: PvpInputState;
  p2LastNetInput: PvpInputState;
  p2LatchedPresses: Partial<Record<keyof PvpInputState, boolean>>;
  pingMs: number | null;
  peerConnected: boolean;
  snapshotSeq: number;
  lastAppliedSeq: number;
  remoteSnapshot?: PvpWorldSnapshot;
}

export interface LanUrlInfo {
  label: string;
  kind: 'lan' | 'radmin' | 'tailscale';
  ip: string;
  url: string;
}

export interface PvpServerInfo {
  wsPath: string;
  port: number;
  urls: LanUrlInfo[];
}
