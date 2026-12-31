// Compatibility facade: callers no longer depend on individual champion logic.
import type { GameEngineContext } from '../systems/context';
import type { CombatSkill } from '../types';
import { getIonianCombatKit } from './ionianCombatKits';
export { isPlayableIonianAlly } from './ionianCombatKits';
export * from './ionianChampionState';
export * from './ionianChampionCatalog';
export { cancelIreliaW } from './ireliaPlayerCombat';
export { KARMA_MANTRA_W_RADIUS } from './karmaPlayerCombat';
export { IRELIA_W_MAX_HOLD } from './ireliaWBalance';
export const SHEN_Q_EMPOWER_STACKS = 3;

export function tryBasicAttackAllyChampion(ctx: GameEngineContext, directional = false): void {
  getIonianCombatKit(ctx.getChampion())?.basic(ctx, directional);
}

export function tryCastAllyChampionSkill(ctx: GameEngineContext, skill: CombatSkill, holdIreliaW = false): void {
  getIonianCombatKit(ctx.getChampion())?.cast(ctx, skill, holdIreliaW);
}

export function updateAllyChampionCombat(ctx: GameEngineContext, dt: number, ireliaWHeld = false): void {
  const state = ctx.allyChampion;
  const kit = getIonianCombatKit(ctx.getChampion());
  kit?.beforeTimers?.(ctx, dt);
  if (!kit?.handleActionTimer?.(ctx, dt, ireliaWHeld) && state.actionTimer > 0) {
    state.actionTimer = Math.max(0, state.actionTimer - dt);
    if (state.actionTimer === 0) state.actionKind = 'none';
  }
  if (state.shenLandingTimer > 0) state.shenLandingTimer = Math.max(0, state.shenLandingTimer - dt);
  if (state.hurtAnimTimer > 0) state.hurtAnimTimer = Math.max(0, state.hurtAnimTimer - dt);
  if (state.shenDomeTimer > 0) state.shenDomeTimer = Math.max(0, state.shenDomeTimer - dt);
  if (state.moveBoostTimer > 0) state.moveBoostTimer = Math.max(0, state.moveBoostTimer - dt);
  if (state.beamEffect) {
    state.beamEffect.life -= dt;
    if (state.beamEffect.life <= 0) state.beamEffect = null;
  }
  if (state.ringEffect) {
    state.ringEffect.life -= dt;
    if (state.ringEffect.life <= 0) state.ringEffect = null;
  }
  kit?.afterTimers?.(ctx, dt);
}
