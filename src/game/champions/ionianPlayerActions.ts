import {isSkillHittable} from '../systems/meleeTargeting';
import {mercurialImmune} from '../systems/mercurialState';
import { type ThornStrike } from '../systems/grievousWounds';
import { guinsooAttackSpeed } from '../systems/guinsoo';
import { botCrowdControlScale } from '../systems/devBotGear';
import { shenQSpeed } from './shenKit';
import { canSpendResource, championSkillCost, spendResource, playerSkillResourceCost } from '../systems/combatResource';
import { IRELIA_MARK_SECONDS, ireliaPassiveAttackSpeedMultiplier, type IreliaPassiveCast } from './ireliaPassive';
import { aimMeleeBasicAttack, isBasicTargetable } from '../systems/meleeTargeting';
import { selectRangedBasicTarget } from '../systems/rangedBasicTarget';
import type { CombatSkill, EnemyEntity } from '../types';
import { getChampionBasicAttackTime } from '../worldData';
import { computeChampionStats, damageEnemy, knockupEnemy, spawnFloatingText } from '../systems/combat';
import type { GameEngineContext } from '../systems/context';
import { handleEnemyDeath } from '../systems/quests';
import { getAllyChampionCooldowns } from './ionianChampionCatalog';

type LegacyChampion = "karma" | "shen" | "irelia";

export function beginLegacyBasic(ctx: GameEngineContext, champ: LegacyChampion, directional = false) {
  const p = ctx.player;
  const state = ctx.allyChampion;
  if (p.basicAttackCooldown > 0 || p.hp <= 0 || state.ireliaWHold !== undefined || state.ireliaRLaunch !== undefined || state.shenR !== undefined) return;

  const target = selectRangedBasicTarget(champ, p, ctx.enemies, ctx.rangedBasicTargetUid, undefined, true);
  if (champ === 'karma' && !target) return;
  const onlyUid = champ !== 'karma' ? aimMeleeBasicAttack(ctx, directional) : undefined;

  const stats = computeChampionStats(ctx.save.level, champ, ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks);
  const attackSpeed = champ === 'irelia' ? ireliaPassiveAttackSpeedMultiplier(state.ireliaPassiveStacks) : champ === 'shen' ? shenQSpeed(state) : 1;
  p.basicAttackCooldown = getChampionBasicAttackTime(champ,ctx.save.level,attackSpeed,ctx.save.ioniaGear,guinsooAttackSpeed(ctx.save.ioniaGear,ctx.guinsoo,ctx.time));
  const effectiveSpeed=getChampionBasicAttackTime(champ,ctx.save.level)/p.basicAttackCooldown;
  const basicDur = Math.min(p.basicAttackCooldown,(champ === 'karma' ? 0.5 : 0.3) / effectiveSpeed);
  p.attackAnimTimer = basicDur;
  p.attackAnimKind = 'basic';
  state.actionTimer = basicDur;
  state.actionDuration = basicDur;
  state.actionKind = 'basic';

  const px = p.x + p.w / 2;
  const py = p.y + p.h * 0.44;
  return { p, state, target, onlyUid, stats, px, py };
}

export function beginLegacyCast(ctx: GameEngineContext, champ: LegacyChampion, skill: CombatSkill) {
  const p = ctx.player;
  const state = ctx.allyChampion;
  if (p.hp <= 0 || state.ireliaWHold !== undefined || state.ireliaRLaunch !== undefined || state.shenR !== undefined) return;

  const stats = computeChampionStats(ctx.save.level, champ, ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks);
  const px = p.x + p.w / 2;
  const py = p.y + p.h * 0.44;
  const cds = getAllyChampionCooldowns(champ, ctx.save.level);

  if (skill === 'Q' && p.cdQ > 0) return;
  if (skill === 'W' && p.cdW > 0) return;
  if (skill === 'E' && (p.cdE > 0 || state.ireliaECutDelay !== undefined)) return;
  if (skill === 'R' && p.cdR > 0) return;

  const cost = playerSkillResourceCost(ctx,championSkillCost(champ, skill, Boolean(state.ireliaEPlacement)));
  if (!canSpendResource(p.resource, cost)) {
    spawnFloatingText(ctx, px, p.y - 24, champ === 'shen' ? 'THIẾU NỘI NĂNG' : 'THIẾU MANA', champ === 'shen' ? '#facc15' : '#7dd3fc', .65, false, 'status');
    return;
  }
  const spend = () => spendResource(p.resource, cost);
  return { p, state, stats, px, py, cds, spend };
}

export function getEffectiveCd(ctx: GameEngineContext, baseCd: number): number {
  return ctx.dev.isDevMode && ctx.dev.noCooldown ? 0 : baseCd;
}

export function hitEnemiesInBox(
  ctx: GameEngineContext,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  rawDamage: number,
  label: string,
  kind: 'physical' | 'magic',
  hitType: 'basic' | 'skill' = 'skill',
  opts: { onlyUid?: number; heavy?: boolean; knockup?: boolean; suspendSec?: number; ireliaMark?: boolean; stunSec?: number; filter?: (enemy: EnemyEntity) => boolean; fixedRatio?: boolean; ireliaPassive?: IreliaPassiveCast | 'basic'; onDamage?: (dealt: number) => void; thornStrike?:ThornStrike } = {}
): EnemyEntity[] {
  const hit: EnemyEntity[] = [];
  for (const e of ctx.enemies) {
    if (!(hitType==='basic'||opts.onlyUid!==undefined?isBasicTargetable(ctx,e):isSkillHittable(ctx,e)) || (opts.onlyUid !== undefined && e.uid !== opts.onlyUid)) continue;
    if (e.x + e.w >= minX && e.x <= maxX && e.y + e.h >= minY && e.y <= maxY && (!opts.filter || opts.filter(e))) {
      hit.push(e);
      if (opts.ireliaMark&&!mercurialImmune(e,ctx.time)) e.ireliaMarkTimer = IRELIA_MARK_SECONDS;
      const dealt = damageEnemy(ctx, e, rawDamage, false, Boolean(opts.heavy), label, hitType, kind, (dead) => handleEnemyDeath(ctx, dead),
        false, {ireliaPassive: opts.ireliaPassive, thornStrike:opts.thornStrike, ...(opts.fixedRatio ? {allowRandomCrit:false,applyArmorPenBonus:false} : {})});
      opts.onDamage?.(dealt);
      if (!e.dead && opts.stunSec&&!mercurialImmune(e,ctx.time)) stunEnemy(e,opts.stunSec,ctx.time);
      if (!e.dead && opts.knockup) knockupEnemy(ctx, e);
      if (!e.dead && opts.suspendSec&&!mercurialImmune(e,ctx.time)) {
        if(opts.suspendSec>=e.suspendedTimer)e.suspendedMaxDuration=opts.suspendSec;
        e.suspendedTimer = Math.max(e.suspendedTimer, opts.suspendSec);
        e.vx = 0;
      }
    }
  }
  return hit;
}

export function stunEnemy(target: EnemyEntity, seconds: number,now?:number): void {
  const duration=seconds*botCrowdControlScale(target,now);
  if(duration >= (target.stunTimer??0))target.stunMaxDuration=duration;
  target.stunTimer = Math.max(target.stunTimer ?? 0, duration);
  target.vx = 0;
  if (target.aiState === 'windup') { target.aiState = 'patrol'; target.aiTimer = 0; }
}
