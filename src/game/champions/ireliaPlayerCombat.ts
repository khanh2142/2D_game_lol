import { healingScale } from '../systems/grievousWounds';
import { limitSkillTravelX } from '../systems/skillTerrain';
import { IRELIA_E_MAGIC_RATIO, ireliaQAttackRatio, IRELIA_R_ATTACK_RATIO } from './ireliaSkillBalance';
import { IRELIA_R_BLADE_LAYOUT, IRELIA_R_FLIGHT_SECONDS, IRELIA_R_FLIGHT_SPEED, IRELIA_R_PLAYER_WINDUP, newIreliaRVolleyVisual } from '../systems/ireliaRVisual';
import { IRELIA_E_CUT_DELAY_SECONDS, IRELIA_E_STUN_SECONDS, endIreliaE, ireliaECutBlocked, ireliaECutHits, ireliaELineBounds, placeIreliaE, type IreliaEPlacement } from '../systems/ireliaE';
import { ireliaPassiveAttackBonus, newIreliaPassiveCast, tickIreliaPassive } from './ireliaPassive';
import { IRELIA_W_COOLDOWN, IRELIA_W_MAX_HOLD, ireliaWStrikeRatio } from './ireliaWBalance';
import { IRELIA_W_ORBIT_SECONDS } from '../systems/ireliaWOrbit';
import { recordIreliaBasicVisual } from '../systems/ireliaBasicVisual';
import { ireliaQInRange, planIreliaQDash, healIreliaQKill, IRELIA_Q_MISS_DISTANCE } from './ireliaQ';
import { beginIreliaQVisual, sampleIreliaQVisual } from '../systems/ireliaQVisual';
import { getLockedBasicTarget, isBasicTargetable } from '../systems/meleeTargeting';
import { soundFX } from '../audio';
import type { CombatSkill, EnemyEntity } from '../types';
import { IRELIA_BASIC_REACH } from '../worldData';
import { addShake, computeChampionStats, damageEnemy, pushDevLog, spawnBurst, spawnFloatingText } from '../systems/combat';
import type { GameEngineContext } from '../systems/context';
import { handleEnemyDeath } from '../systems/quests';
import { beginLegacyBasic, beginLegacyCast, getEffectiveCd, hitEnemiesInBox } from './ionianPlayerActions';
import { ALLY_CHAMPION_COOLDOWNS } from './ionianChampionCatalog';

const IRELIA_W_RECOVERY = .42;

export function fireIreliaPlayerBasic(ctx: GameEngineContext, directional = false): void {
  const champ = 'irelia' as const;
  const action = beginLegacyBasic(ctx, champ, directional);
  if (!action) return;
  const { p, state, onlyUid, stats, px, py } = action;
  soundFX.playIonianCue(champ, 'basic', () => soundFX.playSlash());
  const minX = p.facing === 1 ? px - 16 : px - IRELIA_BASIC_REACH;
  const maxX = p.facing === 1 ? px + IRELIA_BASIC_REACH : px + 16;
  const hits = hitEnemiesInBox(
    ctx, minX, maxX, p.y - 18, p.y + p.h + 12,
    (stats.attack + ireliaPassiveAttackBonus(state.ireliaPassiveStacks)) * 0.88,
    'Đánh thường',
    'physical',
    'basic',
    { onlyUid, ireliaPassive: 'basic' }
  );
  const struck = hits.reduce<EnemyEntity | undefined>((closest, e) =>
    !closest || Math.abs(e.x + e.w / 2 - px) < Math.abs(closest.x + closest.w / 2 - px) ? e : closest, undefined);
  recordIreliaBasicVisual(state, ctx.time, p.facing,
    struck ? { x: struck.x + struck.w / 2, y: struck.y + struck.h * .45 } : { x: px + p.facing * 76, y: py },
    struck !== undefined);
}

export function castIreliaPlayerSkill(ctx: GameEngineContext, skill: CombatSkill, holdIreliaW = false): void {
  const champ = 'irelia' as const;
  const action = beginLegacyCast(ctx, champ, skill);
  if (!action) return;
  const { p, state, stats, px, py, cds, spend } = action;
  const attack = stats.attack + ireliaPassiveAttackBonus(state.ireliaPassiveStacks);
  if (skill === 'Q') {
    spend();
    let { target, missAim } = findIreliaQTarget(ctx);
    const cooldown = getEffectiveCd(ctx, cds.Q);
    const wasMarked = (target?.ireliaMarkTimer ?? 0) > 0;
    const previousDash = state.ireliaQVisual && sampleIreliaQVisual(state.ireliaQVisual, ctx.time);
    const chained = previousDash !== undefined && state.actionKind === 'q';
    const startX = px + (chained ? previousDash.offsetX : 0);
    const startFloor=p.y+p.h+(chained?previousDash.offsetY:0);
    const aim = target ?? missAim;
    const gap = aim ? aim.x + aim.w / 2 - px : 0;
    const travelFacing = gap === 0 ? p.facing : gap > 0 ? 1 : -1;
    let landingFacing=travelFacing;
    if(target){
      const plan=planIreliaQDash(ctx,p,target,travelFacing);
      p.x=plan.x;p.y=plan.y;
      p.vx=p.vy=0;p.onGround=plan.grounded;p.dropThroughTimer=0;
      if(plan.grounded)p.jumpsLeft=2;
      if(!plan.contact)target=null;
      else landingFacing=plan.landingFacing;
    }else p.x=limitSkillTravelX(ctx,p,p.x+travelFacing*IRELIA_Q_MISS_DISTANCE,30);
    state.actionTimer = 0.3;
    state.actionKind = 'q';
    soundFX.playIonianCue(champ, 'q', () => soundFX.playDash());
    state.ireliaQVisual = beginIreliaQVisual(ctx.time, startX, p.x + p.w / 2, p.y + p.h, travelFacing,
      target ? { x: target.x + target.w / 2, y: target.y + target.h / 2 } : undefined, landingFacing, chained,startFloor);
    if (!target) {
      p.facing = travelFacing;
      p.cdQ = cooldown;
      ctx.emitHud();
      return;
    }
    let landed=false;
    const dealt = damageEnemy(ctx, target, attack * ireliaQAttackRatio(wasMarked), false, false, 'Q Đâm Kiếm', 'skill', 'physical', (dead) => handleEnemyDeath(ctx, dead), false, {allowRandomCrit:false,ireliaQOnHit:true,ireliaPassive:newIreliaPassiveCast(),onLanded:()=>{landed=true;}});
    const resetCd = (wasMarked&&landed) || target.dead;
    if (wasMarked&&landed) target.ireliaMarkTimer = 0;
    const heal = target.dead ? healIreliaQKill(p, dealt,healingScale(p,ctx.time)) : 0;
    if (heal > 0) spawnFloatingText(ctx, p.x + p.w / 2, p.y - 16, `+${heal} HP`, '#4ade80', 0.8);
    spawnBurst(ctx, target.x + target.w / 2, target.y + target.h / 2, '#7dd3fc', 12, 160);
    p.cdQ = resetCd ? 0 : cooldown;
    p.facing = landingFacing;
    ctx.emitHud();
    return;
  }

  if (skill === 'W') {
    spend();
    state.actionKind = 'w';
    state.ireliaWFinish = undefined;
    if (holdIreliaW) {
      soundFX.playIreliaWCharge();
      state.ireliaWHold = 0;
      state.ireliaWReleased = false;
      state.actionTimer = state.actionDuration = IRELIA_W_MAX_HOLD;
      p.vx = 0;
      ctx.jumpBufferTimer = 0;
      ctx.emitHud();
    } else releaseIreliaW(ctx);
    return;
  }

  if (skill === 'E') {
    spend();
    state.actionTimer = state.actionDuration = .42;
    state.actionKind = 'e';
    if (state.ireliaEPlacement) {
      placeSecondIreliaE(ctx,state.ireliaEPlacement);
    } else {
      soundFX.playIonianCue('irelia', 'eplace', () => soundFX.playDash());
      state.ireliaEPlacement = placeIreliaE(px,py,p.facing);
      ctx.emitHud();
    }
    return;
  }

  if (skill === 'R') {
    spend();
    p.cdR = getEffectiveCd(ctx, cds.R);
    state.actionTimer = state.actionDuration = .50;
    state.actionKind = 'r';
    state.ireliaRLaunch = { remaining: IRELIA_R_PLAYER_WINDUP, facing: p.facing, attack };
    spawnFloatingText(ctx, px, p.y - 26, 'THANH KIẾM TIÊN PHONG!', '#bae6fd', 0.95, false, 'status');
    ctx.emitHud();
  }
}

function findIreliaQTarget(ctx: GameEngineContext) {
  const p = ctx.player;
  const px = p.x + p.w / 2, py = p.y + p.h / 2;
  let marked: EnemyEntity | null = null, markedDist = Infinity;
  let ordinary: EnemyEntity | null = null, ordinaryDist = Infinity;
  let distantMark: EnemyEntity | null = null, distantDist = Infinity;
  let continuing: EnemyEntity | null = null, continuingDist = Infinity;
  const visual = ctx.allyChampion.ireliaQVisual;
  const resumeDirection = visual && ctx.allyChampion.actionKind === 'q' && sampleIreliaQVisual(visual, ctx.time)
    ? visual.direction : undefined;
  for (const enemy of ctx.enemies) {
    if (!isBasicTargetable(ctx, enemy)) continue;
    const dx = enemy.x + enemy.w / 2 - px, dy = enemy.y + enemy.h / 2 - py;
    const dist = Math.hypot(dx, dy);
    const hasMark = (enemy.ireliaMarkTimer ?? 0) > 0;
    if (!ireliaQInRange(p,enemy)) {
      if (hasMark && dist < distantDist) { distantMark = enemy; distantDist = dist; }
      continue;
    }
    if (hasMark) {
      if (dist < markedDist) { marked = enemy; markedDist = dist; }
    } else {
      if (resumeDirection && dx * resumeDirection > 0 && dist < continuingDist) {
        continuing = enemy; continuingDist = dist;
      }
      if (dx * p.facing >= -48 && dist < ordinaryDist) {
        ordinary = enemy; ordinaryDist = dist;
      }
    }
  }
  if (marked) return { target: marked, missAim: null };
  const focus = getLockedBasicTarget(ctx);
  if (focus) {
    const reachable = ireliaQInRange(p,focus);
    return { target: reachable ? focus : null, missAim: reachable ? null : focus };
  }
  return { target: continuing ?? ordinary, missAim: distantMark };
}

function tickIreliaRLaunch(ctx: GameEngineContext, dt: number): void {
  const state = ctx.allyChampion, p = ctx.player, launch = state.ireliaRLaunch;
  if (!launch) return;
  if (p.hp <= 0 || ctx.duelKnockup > 0 || ctx.duelStunnedUntilLanding || (ctx.duelStunTimer ?? 0) > 0 || (ctx.duelRoot ?? 0) > 0) {
    state.ireliaRLaunch = undefined;
    if (state.actionKind === 'r') { state.actionTimer = 0; state.actionKind = 'none'; }
    return;
  }
  launch.remaining -= dt;
  if (launch.remaining > 1e-8) return;
  state.ireliaRLaunch = undefined;
  const { facing, attack } = launch;
  p.facing = facing;
  const px = p.x + p.w / 2, py = p.y + p.h * .44;
  soundFX.playIonianCue('irelia', 'r', () => soundFX.playLevelUp());
  addShake(ctx, 6, 0.16);
  const ireliaRVolleyVisual = newIreliaRVolleyVisual(facing);
  const ireliaPassiveCast = newIreliaPassiveCast();
  for (const blade of IRELIA_R_BLADE_LAYOUT) {
    ctx.projectiles.push({
      x: px + facing * (24 + blade.x),
      y: py + blade.y,
      vx: IRELIA_R_FLIGHT_SPEED * facing,
      vy: 0,
      ireliaRBladeId: blade.id,
      radius: 11,
      damage: attack * IRELIA_R_ATTACK_RATIO,
      ireliaPassiveCast, ireliaRVolleyVisual,
      color: '#e0f2fe',
      glowColor: 'rgba(56, 189, 248, 0.9)',
      fromPlayer: true,
      life: IRELIA_R_FLIGHT_SECONDS,
      style: 'arrow',
      isSkill: true,
      sourceName: 'R Thanh Kiếm Tiên Phong',
      damageKind: 'magic',
      piercing: false,
      markOnHit: true,
      hitIds: new Set<number>(),
    });
  }
  spawnBurst(ctx, px + facing * 26, py, '#7dd3fc', 20, 190);
}


function recordIreliaWFinish(ctx: GameEngineContext, candidates?: EnemyEntity[]): void {
  const p = ctx.player, state = ctx.allyChampion;
  const px = p.x + p.w / 2, py = p.y + p.h * .50;
  const nearest = (candidates ?? ctx.enemies.filter(e => isBasicTargetable(ctx, e) &&
    (e.x + e.w / 2 - px) * p.facing >= -24 && Math.abs(e.x + e.w / 2 - px) <= 205 &&
    Math.abs(e.y + e.h / 2 - py) <= 76))
    .reduce<EnemyEntity | undefined>((best, e) => !best ||
      Math.hypot(e.x + e.w / 2 - px, e.y + e.h / 2 - py) < Math.hypot(best.x + best.w / 2 - px, best.y + best.h / 2 - py) ? e : best, undefined);
  state.ireliaWFinish = {
    at: ctx.time, facing: p.facing, origin: { x: px, y: p.y + p.h },
    aim: nearest ? {x:nearest.x + nearest.w / 2, y:nearest.y + nearest.h / 2} : {x:px + p.facing * 108, y:py},
    turns: (state.ireliaWHold ?? 0) / IRELIA_W_ORBIT_SECONDS,
  };
}

export function cancelIreliaW(ctx: GameEngineContext, showFinish = false): void {
  const state = ctx.allyChampion;
  if (state.ireliaWHold === undefined) return;
  if (showFinish) {
    recordIreliaWFinish(ctx);
    soundFX.playIonianCue('irelia', 'w', () => soundFX.playSlash());
  }
  state.ireliaWHold = undefined;
  ctx.player.cdW = getEffectiveCd(ctx, IRELIA_W_COOLDOWN);
  state.actionKind = 'none';
  state.actionTimer = 0;
  ctx.emitHud();
}

function releaseIreliaW(ctx: GameEngineContext, heldSeconds = 0): void {
  const state = ctx.allyChampion;
  const p = ctx.player;
  p.cdW = getEffectiveCd(ctx, IRELIA_W_COOLDOWN);
  state.ireliaWReleased = true;
  state.actionKind = 'w';
  state.actionDuration = state.actionTimer = IRELIA_W_RECOVERY;
  const stats = computeChampionStats(ctx.save.level, 'irelia', ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks);
  const px = p.x + p.w / 2;
  const py = p.y + p.h * .44;
  soundFX.playIonianCue('irelia', 'w', () => soundFX.playSlash());
  const minX = p.facing === 1 ? px - 24 : px - 205;
  const maxX = p.facing === 1 ? px + 205 : px + 24;
  const hits = hitEnemiesInBox(ctx, minX, maxX, p.y - 24, p.y + p.h + 16, Math.floor((stats.attack + ireliaPassiveAttackBonus(state.ireliaPassiveStacks)) * ireliaWStrikeRatio(heldSeconds)), 'W Vũ Điệu Thách Thức', 'physical', 'skill', { heavy: true, fixedRatio: true, ireliaMark: true, ireliaPassive: newIreliaPassiveCast() });
  recordIreliaWFinish(ctx, hits);
  state.ireliaWHold = undefined;
  spawnBurst(ctx, px + p.facing * 90, py, '#7dd3fc', 14, 150);
  ctx.emitHud();
}

function placeSecondIreliaE(ctx: GameEngineContext, first: IreliaEPlacement): void {
  const state = ctx.allyChampion;
  state.ireliaEPlacement = undefined;
  const p = ctx.player;
  state.ireliaECut = endIreliaE(first, p.x + p.w / 2, p.y + p.h * .44, p.facing, ctx.time + IRELIA_E_CUT_DELAY_SECONDS);
  state.ireliaECutDelay = IRELIA_E_CUT_DELAY_SECONDS;
  p.cdE = getEffectiveCd(ctx, ALLY_CHAMPION_COOLDOWNS.irelia.E);
  ctx.emitHud();
}

function tickIreliaECut(ctx: GameEngineContext, dt: number): void {
  const state = ctx.allyChampion;
  const cut = state.ireliaECut;
  if (state.ireliaECutDelay === undefined || !cut) return;
  state.ireliaECutDelay -= dt;
  if (state.ireliaECutDelay > 1e-8) return;
  state.ireliaECutDelay = undefined;
  cut.at = ctx.time;
  const {magicPower} = computeChampionStats(ctx.save.level,'irelia',ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks);
  const wall = ireliaECutBlocked(cut,ctx.windWalls,true);
  if (wall) {
    state.ireliaECut = undefined;
    if (!soundFX.playYasuoSfx('wBlock')) soundFX.playBlockProjectile();
    spawnBurst(ctx,wall.x+wall.w/2,wall.y+wall.h/2,'#5eead4',10,140);
    spawnFloatingText(ctx,wall.x+wall.w/2,wall.y-10,'CHẶN!','#5eead4',.85);
    if (ctx.dev.isDevMode) pushDevLog(ctx,{sourceName:'Irelia · E',targetName:'Tường Gió (W)',direction:'outgoing',sourceChampion:'irelia',targetChampion:'yasuo',damageKind:'magic',hpDamage:0,shieldAbsorbed:0,hitType:'skill',rawDamage:Math.round(magicPower * IRELIA_E_MAGIC_RATIO),finalDamage:0,note:'Chặn bởi Tường Gió (W)'});
    ctx.emitHud();
    return;
  }
  const {left,right,top,bottom} = ireliaELineBounds(cut);

  soundFX.playIonianCue('irelia','e',()=>soundFX.playBlockProjectile());
  hitEnemiesInBox(ctx,left,right,top,bottom,magicPower * IRELIA_E_MAGIC_RATIO,
    'E Bước Nhảy Hoàn Vũ','magic','skill',
    {heavy:true,stunSec:IRELIA_E_STUN_SECONDS,ireliaMark:true,filter: enemy => ireliaECutHits(cut, enemy),ireliaPassive:newIreliaPassiveCast()});
  ctx.emitHud();
}

export function tickIreliaPlayer(ctx: GameEngineContext, dt: number): void {
  const state = ctx.allyChampion;
  tickIreliaPassive(state,dt);
  tickIreliaRLaunch(ctx, dt);
  if (state.ireliaECutDelay !== undefined) tickIreliaECut(ctx, dt);
  else if (state.ireliaEPlacement && (state.ireliaEPlacement.remaining -= dt) <= 1e-8) {
    const first = state.ireliaEPlacement;
    const overshoot = Math.max(0, -first.remaining);
    placeSecondIreliaE(ctx, first);
    if (overshoot > 0) tickIreliaECut(ctx, overshoot);
  }
}

export function tickIreliaWAction(ctx: GameEngineContext, dt: number, ireliaWHeld: boolean): boolean {
  const state = ctx.allyChampion;
  if (state.ireliaWHold === undefined) return false;
  if (ctx.player.hp <= 0) {
    cancelIreliaW(ctx);
  } else if (ctx.duelKnockup > 0 || ctx.duelStunnedUntilLanding || (ctx.duelStunTimer ?? 0) > 0 || (ctx.duelRoot ?? 0) > 0) {
    cancelIreliaW(ctx, true);
  } else {
    const elapsed = (state.ireliaWHold ?? 0) + dt;
    if (!ireliaWHeld) releaseIreliaW(ctx, state.ireliaWHold);
    else if (elapsed >= IRELIA_W_MAX_HOLD - 1e-8) releaseIreliaW(ctx, IRELIA_W_MAX_HOLD);
    else {
      state.ireliaWHold = elapsed;
      state.actionTimer = IRELIA_W_MAX_HOLD - elapsed;
      ctx.player.vx = 0;
    }
  }
  return true;
}
