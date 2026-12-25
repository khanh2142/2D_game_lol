import type { EnemyEntity } from '../types';
import { spawnBurst, spawnFloatingText } from './combat';
import type { GameEngineContext } from './context';
import {
  KEYSTONE_ORDER,
  KEYSTONE_RUNES,
  KEYSTONE_STORAGE_KEY,
  loadKeystoneRune,
  saveKeystoneRune,
  type KeystoneDef,
  type KeystoneRuneId,
  type RuneHudState,
  type RuneRuntimeState,
} from './runeLoadoutTypes';

export {
  KEYSTONE_ORDER,
  KEYSTONE_RUNES,
  KEYSTONE_STORAGE_KEY,
  loadKeystoneRune,
  saveKeystoneRune,
  type KeystoneDef,
  type KeystoneRuneId,
  type RuneHudState,
  type RuneRuntimeState,
};

export function createRuneState(keystone: KeystoneRuneId = loadKeystoneRune()): RuneRuntimeState {
  return {
    keystone,
    conquerorStacks: 0,
    conquerorTimer: 0,
    comboHits: 0,
    comboWindow: 0,
    electrocuteCd: 0,
    lethalStacks: 0,
    lethalTimer: 0,
    graspTimer: 0,
    graspReady: false,
    darkHarvestStacks: 0,
    darkHarvestCd: 0,
    phaseRushCd: 0,
    phaseRushActive: 0,
  };
}

export function ensureRuneState(ctx: GameEngineContext): RuneRuntimeState {
  if (!ctx.runeState) {
    ctx.runeState = createRuneState();
  }
  return ctx.runeState;
}

export function applyRuneOutgoingDamage(ctx: GameEngineContext, rawDamage: number): number {
  const rs = ctx.runeState;
  if (!rs || rs.keystone !== 'conqueror' || rs.conquerorStacks <= 0) return rawDamage;
  return rawDamage * (1 + rs.conquerorStacks * 0.02);
}

export function getRuneMoveSpeedMultiplier(ctx: GameEngineContext): number {
  const rs = ctx.runeState;
  if (!rs || rs.keystone !== 'phase_rush' || rs.phaseRushActive <= 0) return 1;
  return 1.35;
}

export function getRuneAttackSpeedMultiplier(ctx: GameEngineContext): number {
  const rs = ctx.runeState;
  if (!rs || rs.keystone !== 'lethal_tempo' || rs.lethalStacks <= 0) return 1;
  return 1 + rs.lethalStacks * 0.07;
}

export function tickRuneState(ctx: GameEngineContext, dt: number): void {
  const rs = ctx.runeState;
  if (!rs || rs.keystone === 'none') return;

  if (rs.conquerorTimer > 0) {
    rs.conquerorTimer = Math.max(0, rs.conquerorTimer - dt);
    if (rs.conquerorTimer === 0) rs.conquerorStacks = 0;
  }
  if (rs.comboWindow > 0) {
    rs.comboWindow = Math.max(0, rs.comboWindow - dt);
    if (rs.comboWindow === 0) rs.comboHits = 0;
  }
  if (rs.electrocuteCd > 0) rs.electrocuteCd = Math.max(0, rs.electrocuteCd - dt);
  if (rs.lethalTimer > 0) {
    rs.lethalTimer = Math.max(0, rs.lethalTimer - dt);
    if (rs.lethalTimer === 0) rs.lethalStacks = 0;
  }
  if (rs.darkHarvestCd > 0) rs.darkHarvestCd = Math.max(0, rs.darkHarvestCd - dt);
  if (rs.phaseRushCd > 0) rs.phaseRushCd = Math.max(0, rs.phaseRushCd - dt);
  if (rs.phaseRushActive > 0) rs.phaseRushActive = Math.max(0, rs.phaseRushActive - dt);

  if (rs.keystone === 'grasp') {
    const inCombat = rs.graspTimer > 0 || ctx.enemies.some((e) => !e.dead && (e.bossEngaged || Math.abs(e.x - ctx.player.x) < 420));
    if (inCombat && !rs.graspReady) {
      rs.graspTimer += dt;
      if (rs.graspTimer >= 4) {
        rs.graspReady = true;
        rs.graspTimer = 0;
      }
    }
  }
}

export function onRuneHitLanded(
  ctx: GameEngineContext,
  target: EnemyEntity,
  hitType: 'basic' | 'skill',
  dealtDamage: number
): void {
  const rs = ctx.runeState;
  if (!rs || rs.keystone === 'none' || dealtDamage <= 0 || target.dead) return;

  if (rs.keystone === 'conqueror') {
    const gain = hitType === 'skill' ? 2 : 1;
    rs.conquerorStacks = Math.min(10, rs.conquerorStacks + gain);
    rs.conquerorTimer = 5;
    if (rs.conquerorStacks >= 10 && ctx.player.hp > 0 && ctx.player.hp < ctx.player.maxHp) {
      const heal = Math.max(1, Math.round(dealtDamage * 0.08));
      ctx.player.hp = Math.min(ctx.player.maxHp, ctx.player.hp + heal);
      ctx.hudVitalDirty = true;
    }
    return;
  }

  if (rs.keystone === 'lethal_tempo' && hitType === 'basic') {
    rs.lethalStacks = Math.min(6, rs.lethalStacks + 1);
    rs.lethalTimer = 5;
    return;
  }

  if (rs.keystone === 'grasp' && hitType === 'basic' && rs.graspReady) {
    rs.graspReady = false;
    rs.graspTimer = 0;
    const bonus = Math.round(ctx.player.maxHp * 0.04);
    const heal = Math.round(ctx.player.maxHp * 0.03);
    if (!target.isDummy) target.hp -= bonus;
    ctx.player.hp = Math.min(ctx.player.maxHp, ctx.player.hp + heal);
    ctx.hudVitalDirty = true;
    spawnFloatingText(ctx, target.x + target.w / 2, target.y - 26, `BẤT DIỆT +${bonus}`, '#4ade80', 0.88);
    return;
  }

  if (rs.keystone === 'dark_harvest' && rs.darkHarvestCd <= 0 && target.hp < target.maxHp * 0.5) {
    const bonus = 35 + ctx.save.level * 5 + rs.darkHarvestStacks * 12;
    rs.darkHarvestStacks += 1;
    rs.darkHarvestCd = 12;
    if (!target.isDummy) target.hp -= bonus;
    spawnBurst(ctx, target.x + target.w / 2, target.y + target.h * 0.4, '#c084fc', 14, 190);
    spawnFloatingText(ctx, target.x + target.w / 2, target.y - 30, `GẶT HỒN +${bonus}`, '#d8b4fe', 0.95, true);
    return;
  }

  if (rs.keystone === 'electrocute' && rs.electrocuteCd <= 0) {
    rs.comboWindow = 3;
    rs.comboHits += 1;
    if (rs.comboHits >= 3) {
      rs.comboHits = 0;
      rs.comboWindow = 0;
      rs.electrocuteCd = 10;
      const bonus = 45 + ctx.save.level * 8;
      if (!target.isDummy) target.hp -= bonus;
      spawnBurst(ctx, target.x + target.w / 2, target.y + target.h * 0.4, '#fb7185', 16, 210);
      spawnFloatingText(ctx, target.x + target.w / 2, target.y - 32, `SỐC ĐIỆN +${bonus}`, '#fda4af', 0.95, true);
    }
    return;
  }

  if (rs.keystone === 'phase_rush' && rs.phaseRushCd <= 0) {
    rs.comboWindow = 3;
    rs.comboHits += 1;
    if (rs.comboHits >= 3) {
      rs.comboHits = 0;
      rs.comboWindow = 0;
      rs.phaseRushCd = 10;
      rs.phaseRushActive = 3;
      spawnFloatingText(ctx, ctx.player.x + ctx.player.w / 2, ctx.player.y - 28, 'TĂNG TỐC PHA!', '#7dd3fc', 0.9);
    }
  }
}

export function onRuneTakedown(ctx: GameEngineContext): void {
  const rs = ctx.runeState;
  if (!rs) return;
  if (rs.keystone === 'dark_harvest') {
    rs.darkHarvestCd = 0;
  }
}

export function buildRuneHudSnapshot(ctx: GameEngineContext): RuneHudState | undefined {
  const rs = ctx.runeState;
  if (!rs || rs.keystone === 'none') return undefined;
  const def = KEYSTONE_RUNES[rs.keystone];
  if (rs.keystone === 'conqueror') {
    return { id: rs.keystone, name: def.name, accent: def.accent, stacks: rs.conquerorStacks, active: rs.conquerorStacks >= 10 };
  }
  if (rs.keystone === 'lethal_tempo') {
    return { id: rs.keystone, name: def.name, accent: def.accent, stacks: rs.lethalStacks, active: rs.lethalStacks > 0 };
  }
  if (rs.keystone === 'dark_harvest') {
    return { id: rs.keystone, name: def.name, accent: def.accent, stacks: rs.darkHarvestStacks, cooldown: Math.ceil(rs.darkHarvestCd), ready: rs.darkHarvestCd <= 0 };
  }
  if (rs.keystone === 'electrocute') {
    return { id: rs.keystone, name: def.name, accent: def.accent, cooldown: Math.ceil(rs.electrocuteCd), ready: rs.electrocuteCd <= 0 };
  }
  if (rs.keystone === 'grasp') {
    return { id: rs.keystone, name: def.name, accent: def.accent, ready: rs.graspReady };
  }
  return { id: rs.keystone, name: def.name, accent: def.accent, active: rs.phaseRushActive > 0, cooldown: Math.ceil(rs.phaseRushCd) };
}
