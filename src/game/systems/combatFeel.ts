import { spawnBurst, spawnFloatingText } from './combat';
import type { GameEngineContext } from './context';

export type ComboRank = 'D' | 'C' | 'B' | 'A' | 'S' | 'S+';

export interface PerfectRingEffect {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface CombatFeelState {
  comboCount: number;
  styleScore: number;
  rank: ComboRank;
  lastMoveKey: string;
  decayTimer: number;
  perfectCd: number;
  lastDefenseAt: number;
  lastDefenseKind: 'deflect' | 'dodge';
  hitstopVisualTimer: number;
  kickX: number;
  kickY: number;
  perfectRing: PerfectRingEffect | null;
}

export interface CombatFeelHudState {
  comboCount: number;
  rank: ComboRank;
  styleScore: number;
  decayRatio: number;
  goldBonusPct: number;
}

export const DEFENSE_WINDOW_SECONDS = 0.18;
export const PERFECT_INTERNAL_CD = 3.0;
export const COMBO_DECAY_SECONDS = 4.0;

const RANK_THRESHOLDS: ReadonlyArray<{ rank: ComboRank; score: number }> = [
  { rank: 'D', score: 0 },
  { rank: 'C', score: 35 },
  { rank: 'B', score: 80 },
  { rank: 'A', score: 140 },
  { rank: 'S', score: 220 },
  { rank: 'S+', score: 320 },
];

const RANK_ORDER: readonly ComboRank[] = ['D', 'C', 'B', 'A', 'S', 'S+'];

export function createCombatFeelState(): CombatFeelState {
  return {
    comboCount: 0,
    styleScore: 0,
    rank: 'D',
    lastMoveKey: '',
    decayTimer: 0,
    perfectCd: 0,
    lastDefenseAt: -999,
    lastDefenseKind: 'deflect',
    hitstopVisualTimer: 0,
    kickX: 0,
    kickY: 0,
    perfectRing: null,
  };
}

export function ensureCombatFeel(ctx: GameEngineContext): CombatFeelState {
  if (!ctx.combatFeel) ctx.combatFeel = createCombatFeelState();
  return ctx.combatFeel;
}

export function scoreToComboRank(score: number): ComboRank {
  let out: ComboRank = 'D';
  for (const t of RANK_THRESHOLDS) {
    if (score >= t.score) out = t.rank;
  }
  return out;
}

export function comboGoldMultiplier(rank: ComboRank | undefined): number {
  if (rank === 'S+') return 1.08;
  if (rank === 'S') return 1.05;
  return 1;
}

export function recordDefensiveAction(ctx: GameEngineContext, kind: 'deflect' | 'dodge'): void {
  const cf = ensureCombatFeel(ctx);
  cf.lastDefenseAt = ctx.time;
  cf.lastDefenseKind = kind;
}

export function triggerHitFeedback(
  ctx: GameEngineContext,
  tier: 'normal' | 'heavy' | 'finisher',
  dirX = 1,
): void {
  if (ctx.combatFeelEnabled === false) return;
  const cf = ensureCombatFeel(ctx);
  const sign = dirX >= 0 ? 1 : -1;
  if (tier === 'heavy') {
    cf.hitstopVisualTimer = Math.max(cf.hitstopVisualTimer, 0.03);
    cf.kickX = sign * 5;
    cf.kickY = -1.5;
  } else if (tier === 'finisher') {
    cf.hitstopVisualTimer = Math.max(cf.hitstopVisualTimer, 0.075);
    cf.kickX = sign * 11;
    cf.kickY = -4;
  }
}

export function tryPerfectDeflectOrDodge(
  ctx: GameEngineContext,
  kind: 'deflect' | 'dodge',
  x: number,
  y: number,
  forceWindow = false,
): boolean {
  const cf = ensureCombatFeel(ctx);
  if (cf.perfectCd > 0) return false;
  const inWindow = forceWindow || (ctx.time - cf.lastDefenseAt <= DEFENSE_WINDOW_SECONDS && ctx.time >= cf.lastDefenseAt);
  if (!inWindow) return false;

  cf.perfectCd = PERFECT_INTERNAL_CD;
  ctx.player.cdQ = Math.max(0, ctx.player.cdQ - 1.5);
  if (ctx.player.resource && ctx.player.resource.max > 0) {
    ctx.player.resource.current = Math.min(ctx.player.resource.max, ctx.player.resource.current + 15);
  }

  cf.styleScore += 32;
  cf.rank = scoreToComboRank(cf.styleScore);
  cf.decayTimer = COMBO_DECAY_SECONDS;

  if (ctx.combatFeelEnabled !== false) {
    cf.hitstopVisualTimer = Math.max(cf.hitstopVisualTimer, 0.055);
    cf.perfectRing = {
      x,
      y,
      radius: 16,
      maxRadius: 96,
      life: 0.34,
      maxLife: 0.34,
      color: kind === 'deflect' ? '#fde047' : '#67e8f9',
    };
  }
  const label = kind === 'deflect' ? 'PHẢN ĐÒN CHUẨN!' : 'NÉ CHUẨN!';
  spawnFloatingText(ctx, x, y - 34, label, kind === 'deflect' ? '#fde047' : '#67e8f9', 0.98, true);
  spawnBurst(ctx, x, y, kind === 'deflect' ? '#fde047' : '#67e8f9', 14, 190);
  ctx.hudVitalDirty = true;
  return true;
}

export function recordComboHit(ctx: GameEngineContext, moveKey: string, heavy = false): void {
  const cf = ensureCombatFeel(ctx);
  cf.comboCount += 1;
  const varied = moveKey !== cf.lastMoveKey;
  const gain = (varied ? 18 : 7) + (heavy ? 10 : 0);
  cf.styleScore = Math.min(420, cf.styleScore + gain);
  cf.lastMoveKey = moveKey;
  cf.rank = scoreToComboRank(cf.styleScore);
  cf.decayTimer = COMBO_DECAY_SECONDS;
}

export function onPlayerDamagedCombo(ctx: GameEngineContext): void {
  const cf = ctx.combatFeel;
  if (!cf) return;
  cf.comboCount = 0;
  const idx = RANK_ORDER.indexOf(cf.rank);
  const nextIdx = Math.max(0, idx - 1);
  cf.rank = RANK_ORDER[nextIdx];
  cf.styleScore = RANK_THRESHOLDS[nextIdx].score;
  cf.decayTimer = cf.styleScore > 0 ? COMBO_DECAY_SECONDS * 0.75 : 0;
}

export function tickCombatFeel(ctx: GameEngineContext, dt: number): void {
  const cf = ctx.combatFeel;
  if (!cf || dt <= 0) return;
  cf.perfectCd = Math.max(0, cf.perfectCd - dt);
  cf.hitstopVisualTimer = Math.max(0, cf.hitstopVisualTimer - dt);
  cf.kickX *= Math.pow(0.001, dt);
  cf.kickY *= Math.pow(0.001, dt);
  if (Math.abs(cf.kickX) < 0.1) cf.kickX = 0;
  if (Math.abs(cf.kickY) < 0.1) cf.kickY = 0;

  if (cf.perfectRing) {
    cf.perfectRing.life -= dt;
    const progress = 1 - Math.max(0, cf.perfectRing.life / cf.perfectRing.maxLife);
    cf.perfectRing.radius = 16 + (cf.perfectRing.maxRadius - 16) * (1 - (1 - progress) * (1 - progress));
    if (cf.perfectRing.life <= 0) cf.perfectRing = null;
  }

  if (cf.decayTimer > 0) {
    cf.decayTimer = Math.max(0, cf.decayTimer - dt);
    if (cf.decayTimer === 0) {
      cf.comboCount = 0;
      cf.styleScore = 0;
      cf.rank = 'D';
      cf.lastMoveKey = '';
    }
  }
}

export function buildCombatFeelHud(ctx: GameEngineContext): CombatFeelHudState | undefined {
  const cf = ctx.combatFeel;
  if (!cf || cf.comboCount <= 0) return undefined;
  return {
    comboCount: cf.comboCount,
    rank: cf.rank,
    styleScore: Math.round(cf.styleScore),
    decayRatio: Math.max(0, Math.min(1, cf.decayTimer / COMBO_DECAY_SECONDS)),
    goldBonusPct: cf.rank === 'S+' ? 8 : cf.rank === 'S' ? 5 : 0,
  };
}
