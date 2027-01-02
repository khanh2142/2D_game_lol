import {mercurialImmune,mercurialUntargetable} from '../systems/mercurialState';
import {shieldGainScale} from '../systems/shieldReaver';
import {healingScale,type ThornStrike} from '../systems/grievousWounds';
import {guinsooAttackSpeed} from '../systems/guinsoo';
import {getEquippedCritChanceBonus} from '../systems/ioniaGear';
import {getChampionCounterProfile,observeCounterThreat} from '../systems/championCounterProfiles';
import { karmaHandOrigin, karmaProjectileFlight } from '../systems/karmaProjectileOrigin';
import {botMoveSpeed} from '../systems/devBotGear';
import {crowdControlScale} from '../systems/bootEffects';
import { limitSkillTravelX, safeSkillDestination } from '../systems/skillTerrain';
import { findShenSoloLandingFor, shenSoloRecovery } from '../systems/shenSoloRecall';
import { beginShenQ, beginShenW, shenCenter, shenEDamage, shenQDamage, shenQSpeed, shenRShield, shenRefugeProtects, tickShenKit, refundShenEnergy, refreshShenPassive,
   triggerShenPassive, SHEN_BASIC_ENERGY_REFUND, SHEN_Q_SLOW_SECONDS, SHEN_E_TAUNT_SECONDS, SHEN_R_CHANNEL_SECONDS, SHEN_R_SOLO_CHANNEL_SECONDS, SHEN_R_SHIELD_SECONDS, shenRCooldown } from './shenKit';
import { canSpendResource, championSkillCost, spendResource } from '../systems/combatResource';
import { IRELIA_E_MAGIC_RATIO, ireliaQAttackRatio, IRELIA_R_ATTACK_RATIO } from './ireliaSkillBalance';
import { IRELIA_R_BLADE_LAYOUT, IRELIA_R_FLIGHT_SECONDS, IRELIA_R_FLIGHT_SPEED, newIreliaRVolleyVisual } from '../systems/ireliaRVisual';
import { karmaWireBlocked } from '../systems/karmaWindWall';
import { IRELIA_E_CUT_DELAY_SECONDS, IRELIA_E_HALF_RANGE, IRELIA_E_STUN_SECONDS, endIreliaE, ireliaECutBlocked, ireliaECutHits, placeIreliaE } from '../systems/ireliaE';
import { IRELIA_MARK_SECONDS, ireliaPassiveAttackBonus, ireliaPassiveAttackSpeedMultiplier, newIreliaPassiveCast, recordIreliaPassiveHit, tickIreliaPassive } from './ireliaPassive';
import { IRELIA_BOT_W_CHANNEL_SECONDS, IRELIA_W_COOLDOWN, ireliaWStrikeRatio } from './ireliaWBalance';
import { IRELIA_W_ORBIT_SECONDS } from '../systems/ireliaWOrbit';
import { recordIreliaBasicVisual } from '../systems/ireliaBasicVisual';
import { ireliaQInRange, planIreliaQDash, healIreliaQKill, IRELIA_Q_RANGE_X } from './ireliaQ';
import { beginIreliaQVisual } from '../systems/ireliaQVisual';
import { ionianImpactCue, type IonianImpactCue } from '../ionianGameAudio';
import { soundFX } from '../audio';
import type { ChampionBotState } from '../championBot';
import { REGIONS, ENEMY_TEMPLATES, IRELIA_BOT_BASIC_CAST_REACH, IRELIA_BOT_BASIC_HIT_REACH, getChampionBasicAttackTime } from '../worldData';
import type { EnemyEntity } from '../types';
import type { GameEngineContext } from '../systems/context';
import { CRITICAL_DAMAGE_MULTIPLIER, damageDevBotPlayer, pushDevLog, spawnBurst, spawnFloatingText } from '../systems/combat';
import { getWalkableSpanAt, canStepInDirection } from '../systems/terrainAwareness';
import { getEnemyOffense } from '../systems/encounterBalance';
import { RANGED_BASIC_TURN_RATE,KARMA_BOT_BASIC_BOLT_SPEED,KARMA_BOT_BASIC_BOLT_LIFETIME } from '../systems/rangedBasicTarget';
import { getIonianCombatKit } from './ionianCombatKits';
import { createInitialAllyChampionState, getAllyChampionCooldowns, type AllyChampionState, type PlayableIonianAlly } from './ioniaAlliesCombat';
import { KARMA_BLAST_POWER,KARMA_R_TARGET_RANGE,queueKarmaR } from './karmaMantraBlast';
import { makeKarmaEShieldVisual, healFromKarmaE, KARMA_E, KARMA_MANTRA_E_RADIUS, KARMA_MANTRA_E } from './karmaShield';
import { advanceKarmaW, advanceKarmaMantra, KARMA_MANTRA_W_BURST_RATIO, KARMA_MANTRA_W_STUN_SECONDS, KARMA_MANTRA_W_TICK_RATIO, KARMA_W_BURST_RATIO, KARMA_W_LINK_SECONDS, KARMA_W_STUN_SECONDS, KARMA_W_TICK_RATIO, type KarmaWTimeline } from './karmaPassive';

type Move = 'basic' | 'q' | 'w' | 'e' | 'r';
export interface IonianBotPolicy {
  approach: number;
  retreat: number;
  think: number;
  prioritizeGapClose: boolean;
  ireliaCombo?: boolean;
  holdWForThreat?: boolean;
  pursueTether?: boolean;
  preferShieldPunch?: boolean;
  predictCut?: boolean;
  nearSkill?: number;
  smartWindows?: boolean;
  shenDomeRange?: number;
  shenHoldR?: boolean;
}
export const BASE_IONIAN_BOT_POLICIES: Record<PlayableIonianAlly, Readonly<IonianBotPolicy>> = {
  xinzhao:{approach:82,retreat:0,think:.09,prioritizeGapClose:true},
  zaahen:{approach:82,retreat:0,think:.1,prioritizeGapClose:true},
  yunara:{approach:350,retreat:210,think:.09,prioritizeGapClose:false},
  karma: { approach: 345, retreat: 235, think: .10, prioritizeGapClose: false },
  shen: { approach: 76, retreat: 0, think: .10, prioritizeGapClose: false },
  irelia: { approach: Math.min(76, IRELIA_BOT_BASIC_CAST_REACH - 6), retreat: 0, think: .10, prioritizeGapClose: false },
};
// Selected on Dev sparring seeds and checked against a separate holdout set.
export const DEV_IONIAN_BOT_POLICIES: Readonly<typeof BASE_IONIAN_BOT_POLICIES> = {
  yunara:BASE_IONIAN_BOT_POLICIES.yunara,
  xinzhao:BASE_IONIAN_BOT_POLICIES.xinzhao,
  zaahen:BASE_IONIAN_BOT_POLICIES.zaahen,
  karma: { ...BASE_IONIAN_BOT_POLICIES.karma, retreat: 160, think: .065 },
  shen: { ...BASE_IONIAN_BOT_POLICIES.shen, approach: 48, think: .065, prioritizeGapClose: true },
  irelia: BASE_IONIAN_BOT_POLICIES.irelia,
};
// Held-out Dev-only policies. Shen uses the normal policy until a candidate beats it.
export const CHALLENGE_IONIAN_BOT_POLICIES: Readonly<typeof BASE_IONIAN_BOT_POLICIES> = {
  yunara:DEV_IONIAN_BOT_POLICIES.yunara,
  xinzhao:DEV_IONIAN_BOT_POLICIES.xinzhao,
  zaahen:DEV_IONIAN_BOT_POLICIES.zaahen,
  karma: { ...DEV_IONIAN_BOT_POLICIES.karma, nearSkill: 140 },
  shen: DEV_IONIAN_BOT_POLICIES.shen,
  irelia: { ...DEV_IONIAN_BOT_POLICIES.irelia, approach:64, think: .095, nearSkill: 42, smartWindows: true, holdWForThreat: true, ireliaCombo:true },
};
// Two independent offline holdouts (320 paired Dev duels, v0.2.5) favored
// the new common policy including the Yone matchup. Keep the named Dev
// branch for compatibility; Campaign still uses BASE_IONIAN_BOT_POLICIES.
export const IRELIA_VS_YONE_POLICY: Readonly<IonianBotPolicy> = {
  ...CHALLENGE_IONIAN_BOT_POLICIES.irelia,
};
export function getIonianBotPolicy(champ:PlayableIonianAlly,opponent:string,dev:boolean):Readonly<IonianBotPolicy>{
  if(dev&&champ==='irelia'&&getChampionCounterProfile(opponent).ireliaVsYonePolicy)return IRELIA_VS_YONE_POLICY;
  return (dev?CHALLENGE_IONIAN_BOT_POLICIES:BASE_IONIAN_BOT_POLICIES)[champ];
}
export interface IonianBotState {
  visual: AllyChampionState;
  policy?: Readonly<IonianBotPolicy>;
  cast?: { move: Move; spent: boolean; facing: 1 | -1; mantra: boolean };
  marked: number;
  tether: number;
  wTimeline?: KarmaWTimeline & { magicPower: number; refunded: boolean; mantra: boolean };
}
const center = (p: { x: number; y: number; w: number; h: number }) => ({ x: p.x + p.w / 2, y: p.y + p.h / 2 });
export const IONIAN_BOT_WINDUP: Record<Move, number> = { basic: 0.19, q: 0.25, w: IRELIA_BOT_W_CHANNEL_SECONDS, e: 0.32, r: 0.34 };
const windup=IONIAN_BOT_WINDUP;

export function updateIonianBot(ctx: GameEngineContext, e: EnemyEntity, bot: ChampionBotState, champ: PlayableIonianAlly, dt: number): boolean {
  const customBot = getIonianCombatKit(champ)?.bot;
  if (customBot) return customBot(ctx, e, bot, dt);
  const brain = bot.ionian ??= { visual: createInitialAllyChampionState(), marked: 0, tether: 0 };
  const policy = brain.policy ?? getIonianBotPolicy(champ,ctx.getChampion(),ctx.dev.isDevMode);
  const v = brain.visual, p = ctx.player;
  if (champ === 'irelia') tickIreliaPassive(v,dt);
  const a = center(e), b = center(p), dx = b.x - a.x, dy = b.y - a.y;
  const d = Math.hypot(dx, dy), x = Math.abs(dx), y = Math.abs(dy);
  const cd = bot.cooldowns, facing: 1 | -1 = dx >= 0 ? 1 : -1;
  const taunted=(e.shenTauntedUntil??0)>ctx.time;
  const tauntReach=champ==='karma'?460:champ==='irelia'?IRELIA_BOT_BASIC_CAST_REACH:92;
  const inTauntReach=champ==='karma'?d<=tauntReach:x<=tauntReach&&y<=53;
  if(taunted&&brain.cast?.move!=='basic') {
    if(champ==='irelia'&&v.ireliaWHold!==undefined){v.ireliaWHold=undefined;v.ireliaWReleased=true;cd.w=IRELIA_W_COOLDOWN;}
    if(champ==='irelia'&&v.ireliaEPlacement){v.ireliaEPlacement=undefined;cd.e=getAllyChampionCooldowns('irelia',bot.level).E;}
    brain.cast=undefined;v.actionTimer=0;
  }
  const region = REGIONS[ctx.save.currentRegion];
  const lane = e.onGround && getWalkableSpanAt(region, a.x, e.y + e.h, e.w);
  const landX = b.x + facing * 15;
  const canDash = !!lane && landX >= lane.minCenter && landX <= lane.maxCenter;
  const qPlan=champ==="irelia"&&(cd.q<=.001||brain.cast?.move==="q")&&ireliaQInRange(e,p)?planIreliaQDash(ctx,e,p,facing,20,false):undefined;
  const qCanDash=!!qPlan?.contact;
  for (const key of ['actionTimer', 'shenDomeTimer', 'moveBoostTimer'] as const) v[key] = Math.max(0, v[key] - dt);
  if (v.ringEffect && (v.ringEffect.life -= dt) <= 0) v.ringEffect = null;
  if (brain.tether <= 0 && v.beamEffect && (v.beamEffect.life -= dt) <= 0) v.beamEffect = null;
  brain.marked = Math.max(0, brain.marked - dt);
  const shenAllies = champ === 'shen' ? ctx.enemies.filter(ally => ally !== e && !ally.dead && ally.hp > 0 && ally.bot) : [];
  const shenPassive = () => triggerShenPassive(v,e.maxHp,(amount,seconds) => {
    bot.shield = Math.max(bot.shield,amount*shieldGainScale(e,ctx.time));
    bot.shieldTimer = Math.max(bot.shieldTimer,seconds);
  });
  if (champ === 'shen') {
    tickShenKit(v,e,ctx.time,dt,p.hp > 0 ? [p] : [], () => {
      if(!mercurialImmune(p,ctx.time))ctx.shenQSlowUntil = Math.max(ctx.shenQSlowUntil ?? 0,ctx.time + SHEN_Q_SLOW_SECONDS*crowdControlScale(ctx.save.ioniaGear,ctx.player,ctx.time));
      return true;
    },shenAllies);
    if (v.shenRBot) {
      const cast = v.shenRBot;
      const ally = shenAllies.find(candidate => candidate.uid === cast.uid);
      const solo = cast.soloRoll !== undefined;
      if ((!solo && !ally) || e.airborneTimer > 0 || e.suspendedTimer > 0 || e.stunnedUntilLanding || (e.stunTimer ?? 0) > 0 || (e.shenTauntedUntil ?? 0) > ctx.time) {
        v.shenRBot = undefined;
        v.actionTimer = 0;
      } else if (ctx.time + 1e-8 >= cast.until) {
        v.shenRBot = undefined;
        if (solo) {
          const site = findShenSoloLandingFor(ctx,e,cast.soloRoll,true);
          if (!site) cd.r = 0;
          else {
            e.x = site.x;
            e.y = site.footY - e.h;
            e.vx = e.vy = 0;
            e.onGround = true;
            v.shenBlade = { ...shenCenter(e), hits: new Set() };
            const {heal:rawHeal,shield} = shenSoloRecovery(e);
            const heal=Math.round(rawHeal*healingScale(e,ctx.time));
            e.hp = Math.min(e.maxHp,e.hp+heal);
            bot.shield = Math.max(bot.shield,shield*shieldGainScale(e,ctx.time));
            bot.shieldTimer = Math.max(bot.shieldTimer,2);
            if (heal > 0) spawnFloatingText(ctx,e.x+e.w/2,e.y-22,`+${heal} HP`,'#4ade80',.8);
            ctx.hudVitalDirty = true;
            return false;
          }
        } else if (ally) {
          Object.assign(e,safeSkillDestination(ctx,e,ally.x-e.facing*24,ally.y+ally.h-e.h,false,false));
          e.vy = 0;
          e.onGround = false;
          v.shenBlade = { ...shenCenter(e), hits: new Set() };
          refreshShenPassive(v);
          shenPassive();
        }
      } else {
        e.vx = 0;
        return false;
      }
    }
  }
  if (champ === 'irelia' && v.ireliaECutDelay !== undefined && v.ireliaECut && e.hp > 0 && p.hp > 0) {
    v.ireliaECutDelay -= dt;
    if (v.ireliaECutDelay <= 1e-8) {
      v.ireliaECutDelay = undefined;
      const cut = v.ireliaECut;
      cut.at = ctx.time;
      const wall = ireliaECutBlocked(cut,ctx.windWalls,false);
      if (wall) {
        v.ireliaECut = undefined;
        if (!soundFX.playYasuoSfx('wBlock')) soundFX.playBlockProjectile();
        spawnBurst(ctx,wall.x+wall.w/2,wall.y+wall.h/2,'#5eead4',10,140);
        spawnFloatingText(ctx,wall.x+wall.w/2,wall.y-10,'CHẶN!','#5eead4',.85);
        if (ctx.dev.isDevMode) pushDevLog(ctx,{sourceName:e.name+' · E',targetName:'Tường Gió (W)',direction:'incoming',sourceChampion:'irelia',targetChampion:'yasuo',damageKind:'magic',hpDamage:0,shieldAbsorbed:0,hitType:'skill',rawDamage:Math.round(getEnemyOffense(e,'magic') * IRELIA_E_MAGIC_RATIO),finalDamage:0,note:'Chặn bởi Tường Gió (W)'});
      } else {
        soundFX.playIonianCue('irelia', 'e', () => soundFX.playBlockProjectile(), 'bot');
        if (ireliaECutHits(cut, p)) {
          const dealt = damageDevBotPlayer(ctx,e,getEnemyOffense(e, 'magic') * IRELIA_E_MAGIC_RATIO,'skill',e.name+' · E','normal','magic',false,false,{champion:'irelia',impact:'eHit'});
          if (dealt !== null) {
            if(!mercurialImmune(p,ctx.time)){brain.marked = 3;
            ctx.duelStunTimer = Math.max(ctx.duelStunTimer ?? 0, IRELIA_E_STUN_SECONDS*crowdControlScale(ctx.save.ioniaGear,ctx.player,ctx.time));
            p.vx = 0;
            p.dashingTimer = 0;
            ctx.jumpBufferTimer = 0;
            spawnFloatingText(ctx,b.x,p.y-18,'CHOÁNG!','#bfddff',.75,false,'status');}
            if (dealt > 0) recordIreliaPassiveHit(v,newIreliaPassiveCast(),true);
          }
        }
      }
    }
  }
  const controlled = e.airborneTimer > 0 || e.stunnedUntilLanding || (e.stunTimer ?? 0) > 0 || (champ === 'irelia' && e.suspendedTimer > 0);
  if (controlled || (!ctx.dev.enemyAiActive && !taunted) || ctx.dev.panelOpen || p.hp <= 0) {
    if (champ === 'irelia' && brain.cast?.move === 'w' && !brain.cast.spent) {
      if (controlled) {
        finishW(brain.cast.facing, x <= 205 && y <= 70);
        soundFX.playIonianCue('irelia', 'w', () => soundFX.playSlash(), 'bot');
      }
      else closeWCharge();
    }
    if (champ === 'irelia' && v.ireliaEPlacement) {
      v.ireliaEPlacement = undefined;
      cd.e = getAllyChampionCooldowns('irelia',bot.level).E;
    }
    brain.cast = undefined;
    v.actionTimer = brain.tether = 0;
    brain.wTimeline = undefined;
    v.beamEffect = null;
    if (e.airborneTimer <= 0 && !e.stunnedUntilLanding) e.vx = 0;
    return false;
  }
  if (brain.tether > 0) {
    const timeline = brain.wTimeline;
    const mantra = timeline?.mantra ?? false;
    const blocked = karmaWireBlocked(ctx.windWalls, a, b, false);
    if (d > 360) brain.tether = 0;
    else if (timeline) {
      const due = advanceKarmaW(timeline, dt);
      brain.tether = timeline.remaining;
      for (let i = 0; !blocked && i < due && p.hp > 0; i++) {
        damageDevBotPlayer(ctx,e, timeline.magicPower * (mantra ? KARMA_MANTRA_W_TICK_RATIO : KARMA_W_TICK_RATIO),
          'skill', e.name + (mantra ? ' · W Cường hóa Dây' : ' · W Dây'), 'normal', 'magic', false, false, undefined, true);
      }
    } else brain.tether -= dt;
    if (brain.tether <= 1e-9) {
      brain.tether = 0;
      brain.wTimeline = undefined;
      v.beamEffect = null;
      if (!blocked && d <= 360 && p.hp > 0 && p.invulnTimer <= 0) {
        if (timeline) {
          const dealt = damageDevBotPlayer(ctx,e, timeline.magicPower * (mantra ? KARMA_MANTRA_W_BURST_RATIO : KARMA_W_BURST_RATIO),
            'skill', e.name + (mantra ? ' · W Cường hóa Nổ' : ' · W Nổ'), 'normal', 'magic', false, false, { champion: 'karma', impact: 'wHit' });
          if (dealt !== null && p.hp > 0) stunKarmaWPlayer(ctx, mantra ? KARMA_MANTRA_W_STUN_SECONDS : KARMA_W_STUN_SECONDS);
        }
      }
    } else v.beamEffect = { x1: a.x, y1: a.y, x2: b.x, y2: b.y, color: blocked ? '#708d85' : '#34d399', life: 0.75, maxLife: 0.75 };
  }

  const counter=getChampionCounterProfile(ctx.getChampion());
  const threatened = (p.attackAnimTimer > 0 || p.dashingTimer > 0 || ctx.yone.action !== null || (ctx.dev.isDevMode&&observeCounterThreat(ctx,counter))) && x <= 206 && y <= 90
    || ctx.projectiles.some(s => s.fromPlayer && Math.hypot(s.x - a.x, s.y - a.y) < 195 && (a.x - s.x) * s.vx + (a.y - s.y) * s.vy > 0)
    || ctx.tornadoes.some(s => !s.owner && Math.abs(s.y - a.y) < 80 && Math.abs(s.x - a.x) < 235 && (a.x - s.x) * s.vx > 0);
  const cast = brain.cast;
  if (cast) {
    if(taunted&&cast.move==='basic')cast.facing=facing;
    e.vx = 0;
    if (champ === 'irelia' && cast.move === 'e' && v.ireliaEPlacement) v.ireliaEPlacement.remaining -= dt;
    const chargingW = champ === 'irelia' && cast.move === 'w' && !cast.spent;
    if (chargingW) v.ireliaWHold = Math.max(0, v.actionDuration - v.actionTimer);
    const held = v.ireliaWHold ?? 0;
    const ready = chargingW
      ? held >= IRELIA_BOT_W_CHANNEL_SECONDS && (!threatened || held >= .65 || x > 205)
      : v.actionTimer <= v.actionDuration - windup[cast.move] + 1e-8;
    if (!cast.spent && ready) {
      if (chargingW) { cast.facing = facing; v.actionTimer = .20; }
      if (champ === 'irelia' && (cast.move === 'q' || cast.move === 'r')) cast.facing = facing;
      cast.spent = true;
      resolve(cast.move, cast.facing, cast.mantra && v.karmaMantra);
    }
    if (v.actionTimer <= 0) brain.cast = undefined;
    return false;
  }
  e.facing = facing;
  if (!e.onGround && !(champ==='irelia'&&qCanDash)) return false;
  const low = e.hp < e.maxHp * .44;
  const aligned = y < 78;
  const vulnerable = p.invulnTimer <= .20;
  const nearSkill = policy.nearSkill;

  if (taunted || bot.thinkDelay <= 0) {
    bot.thinkDelay = policy.think + (e.uid % 3) * .025;
    let move: Move | undefined;
    const canCast = (skill: 'Q' | 'W' | 'E' | 'R') => !(mercurialUntargetable(p,ctx.time)&&((champ==='irelia'&&skill==='Q')||(champ==='karma'&&skill==='W')))&& (e.shenTauntedUntil ?? 0) <= ctx.time && canSpendResource(e.resource, championSkillCost(champ, skill));
    if (taunted) {
      if (cd.basic<=0&&inTauntReach) move='basic';
    } else if (champ === 'karma') {
      if (policy.prioritizeGapClose && !v.karmaMantra && vulnerable && cd.q <= 0 && canCast('Q') && d <= 500 && cd.r > 0 && !threatened) move = 'q';
      else if (cd.r<=0&&canCast('R')&&vulnerable&&d<=KARMA_R_TARGET_RANGE&&(threatened||(ctx.duelStunTimer??0)>.35||Math.abs(p.vx)<80)) move='r';
      else if (cd.e <= 0 && canCast('E') && (low || threatened || v.karmaMantra && cd.q > .7 && cd.w > .7)) move = 'e';
      else if (policy.preferShieldPunch && v.karmaMantra && vulnerable && cd.q <= 0 && canCast('Q') && d <= 490) move = 'q';
      else if (vulnerable && cd.w <= 0 && canCast('W') && d <= (nearSkill ?? (v.karmaMantra ? 250 : 275)) &&
        (!policy.smartWindows || !karmaWireBlocked(ctx.windWalls, a, b, false) && (p.vx * facing <= 45 || d <= 170))) move = 'w';
      else if (vulnerable && cd.q <= 0 && canCast('Q') && d <= 500) move = 'q';
      else if (vulnerable && cd.basic <= 0 && d <= 460) move = 'basic';
    } else if (champ === 'shen') {
      if ((e.shenTauntedUntil ?? 0) > ctx.time && vulnerable && cd.basic <= 0 && x <= 92 && y <= 53) move = 'basic';
      else if (policy.prioritizeGapClose && vulnerable && cd.e <= 0 && canCast('E') && aligned && x >= (nearSkill ?? 105) && x <= (policy.smartWindows ? 150 : 175) && canDash) move = 'e';
      else if (cd.r <= 0 && canCast('R') && (shenAllies.some(ally => ally.hp < ally.maxHp * .63) ||
        !shenAllies.length && e.hp < e.maxHp * .35 && d <= 220 && findShenSoloLandingFor(ctx,e,0,true))) move = 'r';
      else if (cd.w <= 0 && canCast('W') && threatened && v.shenDomeTimer <= 0 && (!policy.shenDomeRange || x <= policy.shenDomeRange)) move = 'w';
      else if (vulnerable && cd.e <= 0 && canCast('E') && aligned && x >= (nearSkill ?? 105) && x <= (policy.smartWindows ? 150 : 175) && canDash) move = 'e';
      else if (vulnerable && cd.q <= 0 && canCast('Q') && d <= 116 && v.shenEmpowerStacks === 0) move = 'q';
      else if (vulnerable && cd.basic <= 0 && x <= 92 && y <= 53) move = 'basic';
    } else {
      if (vulnerable && cd.q <= 0 && canCast('Q') && qCanDash && brain.marked > .29) move = 'q';
      else if (policy.ireliaCombo && vulnerable && brain.marked <= .29 && cd.r <= 0 && canCast('R') && aligned && x >= 220 && x <= 355 && !karmaWireBlocked(ctx.windWalls,a,b,false)) move = 'r';
      else if (policy.prioritizeGapClose && vulnerable && cd.q <= 0 && canCast('Q') && d>=130 && qCanDash) move = 'q';
      else if (vulnerable && cd.e <= 0 && canCast('E') && aligned && x >= 20 && x <= IRELIA_E_HALF_RANGE + p.w / 2 && Math.abs(a.y - b.y) <= p.h / 2 + 16 && (!policy.predictCut || cutLikely())) move = 'e';
      else if (vulnerable && (ctx.duelStunTimer??0) > .35 && cd.r <= 0 && canCast('R') && aligned && x >= 45 && x <= 355 && !karmaWireBlocked(ctx.windWalls,a,b,false)) move = 'r';
      else if (cd.w <= 0 && canCast('W') && aligned && x <= (policy.smartWindows ? 150 : 198) && (threatened || !policy.holdWForThreat && cd.q > .3)) move = 'w';
      else if (vulnerable && (brain.marked <= .29 || (ctx.duelStunTimer??0) > .35) && cd.r <= 0 && canCast('R') && aligned && x >= 45 && x <= 355 && !karmaWireBlocked(ctx.windWalls,a,b,false)) move = 'r';
      else if (vulnerable && cd.q <= 0 && canCast('Q') && d>=25 && qCanDash) move = 'q';
      else if (vulnerable && cd.basic <= 0 && x <= IRELIA_BOT_BASIC_CAST_REACH && y <= 53) move = 'basic';
    }
    if(move==='basic'&&mercurialUntargetable(p,ctx.time))move=undefined;
    if (move) {
      if (move !== 'basic') spendResource(e.resource, championSkillCost(champ, move.toUpperCase() as 'Q' | 'W' | 'E' | 'R'));
      if (move === 'basic' || (champ === 'karma' ? move === 'q' || move === 'w'
        : champ === 'shen' ? move === 'q' || move === 'e' : true)) e.botEngaged = true;
      const cooldowns = getAllyChampionCooldowns(champ, bot.level);
      const mantra = champ === 'karma' && v.karmaMantra && (move === 'q' || move === 'w' || move === 'e');
      if (move === 'basic') cd.basic = getChampionBasicAttackTime(champ,bot.level,champ==='irelia'?ireliaPassiveAttackSpeedMultiplier(v.ireliaPassiveStacks):champ==='shen'?shenQSpeed(v):1,bot.devGear?.gear,guinsooAttackSpeed(bot.devGear?.gear,bot.devGear?.guinsoo,ctx.time));
      else if (!(champ === 'irelia' && (move === 'w' || move === 'e'))) cd[move] =
        champ==='shen'&&move==='r'?shenRCooldown(shenAllies.length===0):cooldowns[move.toUpperCase() as 'Q' | 'W' | 'E' | 'R'];
      brain.cast = { move, spent: false, facing, mantra };
      if(champ==='karma'&&move==='r')queueKarmaR(ctx,p,getEnemyOffense(e,'magic'),e);
      v.actionKind = move;
      if (champ === 'shen' && move === 'basic') v.shenBasicEmpowered = v.shenEmpowerStacks > 0;
      if (champ === 'irelia' && move === 'e') {
        v.ireliaEPlacement = placeIreliaE(a.x,a.y,facing);
        soundFX.playIonianCue('irelia', 'eplace', () => soundFX.playDash(), 'bot');
      }
      if (champ === 'irelia' && move === 'w') {
        v.ireliaWHold = 0; v.ireliaWReleased = false; v.ireliaWFinish = undefined;
        soundFX.playIreliaWCharge();
      }
      v.actionTimer = v.actionDuration = (champ === 'irelia' && move === 'w' ? .65 : windup[move]) + .20;
      e.vx = 0;
      if (move !== 'basic') spawnFloatingText(ctx, a.x, e.y - 18, mantra ? 'CƯỜNG HÓA · ' + move.toUpperCase() : move.toUpperCase(), ENEMY_TEMPLATES[e.kind].accentColor, .65);
      return false;
    }
    if (dy < -76 && x < 280 && bot.jumpCooldown <= 0 && lane) {
      bot.jumpCooldown = .65;
      e.vy = -755;
      e.onGround = false;
    }
  }

  if(taunted){
    e.vx=!inTauntReach&&lane&&canStepInDirection(region,a.x,e.y+e.h,e.w,facing,6)?facing*botMoveSpeed(e):0;
    return false;
  }
  const approachRange = policy.approach;
  const holdTether = champ === 'karma' && policy.pursueTether && brain.tether > 0;
  const direction = holdTether && x > 280 ? facing
    : !holdTether && champ === 'karma' && x < policy.retreat && y < 95 ? -facing : x > approachRange || dy < -80 ? facing : 0;
  e.vx = direction && lane && canStepInDirection(region, a.x, e.y + e.h, e.w, direction as 1 | -1, 6)
    ? direction * botMoveSpeed(e) * (v.moveBoostTimer > 0 ? 1.28 : 1) : 0;
  if (e.onGround && champ === 'shen') v.shenRunDistance = (v.shenRunDistance + Math.abs(e.vx * dt)) % 98;
  return false;

  function cutLikely(): boolean {
    const first = placeIreliaE(a.x, a.y, facing);
    const opposite = facing === 1 ? -1 : 1;
    const estimate = { ...p, x: p.x + p.vx * .18, y: p.onGround ? p.y : p.y + p.vy * .08 };
    return ireliaECutHits(endIreliaE(first, a.x, a.y, facing, ctx.time), estimate)
      || ireliaECutHits(endIreliaE(first, a.x, a.y, opposite, ctx.time), estimate);
  }

  function closeWCharge() {
    v.ireliaWHold = undefined;
    v.ireliaWReleased = true;
    cd.w = IRELIA_W_COOLDOWN;
  }

  function finishW(dir: 1 | -1, atPlayer: boolean) {
    const held = v.ireliaWHold ?? 0;
    closeWCharge();
    v.ireliaWFinish = {
      at: ctx.time, facing: dir, origin: {x:a.x,y:e.y + e.h},
      aim: atPlayer ? b : {x:a.x + dir * 108,y:a.y},
      turns: held / IRELIA_W_ORBIT_SECONDS,
    };
  }

  function resolve(move: Move, dir: 1 | -1, mantra: boolean) {
    const extraCrit=getEquippedCritChanceBonus(bot.devGear?.gear);
    const ap = getEnemyOffense(e, 'magic');
    const attack = e.atk + (champ === 'irelia' ? ireliaPassiveAttackBonus(v.ireliaPassiveStacks) : 0);
    const castToken = champ === 'irelia' ? newIreliaPassiveCast() : undefined;
    const thornStrike:ThornStrike|undefined=champ==='shen'&&move==='basic'&&v.shenEmpowerStacks>0?new Set():undefined;
    const hit = (power: number, magic = false, range = 105, height = 65, omnidirectional = false) => {
      const critical=move==='basic'&&extraCrit>0&&Math.random()<extraCrit;
      const dealt = y <= height && x <= range && (omnidirectional || dx * dir >= -p.w / 2)
        ? damageDevBotPlayer(ctx,e, (magic ? ap : attack) * power * (critical?CRITICAL_DAMAGE_MULTIPLIER:1), move === 'basic' ? 'basic' : 'skill', e.name + ' · ' + move.toUpperCase(), 'normal', magic ? 'magic' : critical?'crit':'physical', critical, false,
          { champion: champ as Exclude<PlayableIonianAlly,'yunara'>, impact: move === 'basic'
            ? (champ === 'shen' && v.shenEmpowerStacks > 0 ? 'empoweredBasicHit' : 'basicHit')
            : ionianImpactCue(move.toUpperCase(), false) as IonianImpactCue },false,undefined,thornStrike,champ==="irelia"&&move==="q") : null;
      if (dealt !== null && dealt > 0 && castToken) recordIreliaPassiveHit(v,move === 'basic' ? 'basic' : castToken,true);
      return dealt;
    };
    const shield = (amount: number, seconds: number) => {
      bot.shield = Math.max(bot.shield, Math.round(e.maxHp * amount*shieldGainScale(e,ctx.time)));
      bot.shieldTimer = Math.max(bot.shieldTimer, seconds);
    };
    const ring = (maxRadius: number, color: string) => {
      v.ringEffect = { x: a.x, y: a.y, radius: 16, maxRadius, color, life: .42, maxLife: .42 };
    };
    const beam = (color: string) => {
      v.beamEffect = { x1: a.x, y1: a.y, x2: b.x, y2: b.y, color, life: .42, maxLife: .42 };
    };
    const slash = (color: string) => {
      ctx.slashArcs.push({ x: a.x + dir * 32, y: a.y, facing: dir, angle: 0, radius: 84, life: .24, maxLife: .24, color, kind: 'q_thrust' });
    };
    e.facing = dir;
    const resolves = champ === 'karma'
      ? move === 'r' || move === 'e' || (move === 'w' && d <= 360) || move === 'q' || (move === 'basic' && d <= 480)
      : champ !== 'irelia' || move !== 'q' || qCanDash;
    if(champ==='karma'&&resolves&&(move==='q'||move==='w'||move==='e')) {advanceKarmaMantra(v);ctx.hudVitalDirty=true;}
    if (resolves && !(champ === 'irelia' && move === 'e')) soundFX.playIonianCue(champ as Exclude<PlayableIonianAlly,'yunara'>, champ === 'shen' && move === 'basic' && v.shenEmpowerStacks > 0 ? 'empoweredBasic' : champ === 'karma' && mantra && move === 'q' ? 'mantraQ'
      : champ === 'karma' && mantra && move === 'e' ? 'mantraE' : move, undefined, 'bot');
    if (champ === 'karma') {
      if (move === 'e') {
        const effect = mantra ? KARMA_MANTRA_E : KARMA_E;
        shield(effect.shieldRatio, effect.shieldSeconds);
        bot.karmaEShieldVisual = makeKarmaEShieldVisual(ctx.time, bot.shieldTimer);
        v.moveBoostTimer = effect.boostSeconds;
        ring(mantra ? KARMA_MANTRA_E_RADIUS : 84, '#6ee7b7');
        const healRecipient = (ally: EnemyEntity) => {
          const heal = healFromKarmaE(ally, effect.healRatio,healingScale(ally,ctx.time));
          if (heal > 0) {
            ctx.hudVitalDirty = true;
            spawnFloatingText(ctx, center(ally).x, ally.y - 24, `+${Math.round(heal)} HP`, '#4ade80', 0.85);
          }
        };
        healRecipient(e);
        // Dev champion bots are on the opponent side; do not affect the human player or ordinary enemies.
        if (mantra) for (const ally of ctx.enemies) {
          if (ally === e || ally.dead || ally.hp <= 0 || !ally.bot || Math.hypot(center(ally).x - a.x, center(ally).y - a.y) > KARMA_MANTRA_E_RADIUS) continue;
          ally.bot.shield = Math.max(ally.bot.shield, Math.round(ally.maxHp * effect.shieldRatio*shieldGainScale(ally,ctx.time)));
          ally.bot.shieldTimer = Math.max(ally.bot.shieldTimer, effect.shieldSeconds);
          ally.bot.karmaEShieldVisual = makeKarmaEShieldVisual(ctx.time, ally.bot.shieldTimer);
          healRecipient(ally);
        }
      } else if (move === 'w' && d <= 360) {
        beam(karmaWireBlocked(ctx.windWalls, a, b, false) ? '#708d85' : '#34d399');
        brain.tether = KARMA_W_LINK_SECONDS;
        brain.wTimeline = { remaining: brain.tether, ticks: 0, magicPower: ap, refunded: false, mantra };
      } else if (move === 'q' || (move === 'basic' && d <= 480)) {
        const skill = move === 'q', speed = skill ? 620 : KARMA_BOT_BASIC_BOLT_SPEED;
        const origin=karmaHandOrigin(e,dir);
        const angle = Math.atan2(b.y-origin.y,b.x-origin.x);
        ctx.projectiles.push({
          owner: e, ...origin, karmaFlight: karmaProjectileFlight(e,origin,p), vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          homing: skill ? undefined : { target: { kind: 'player' }, turnRate: RANGED_BASIC_TURN_RATE },
          lockedTargetOnly: !skill, radius: mantra ? 20 : skill ? 13 : 8,
          damage: skill ? ap * (mantra ? 2.1 : 1.3) : e.atk * .8, damageKind: skill ? 'magic' : 'physical',
          color: mantra ? '#d9f99d' : '#86efac', glowColor: 'rgba(52,211,153,.9)', fromPlayer: false, life: skill ? 1 : KARMA_BOT_BASIC_BOLT_LIFETIME,
          style: 'orb', isSkill: skill, sourceName: e.name + ' · ' + move.toUpperCase() + (mantra ? ' (Mantra)' : ''),
          karmaQVisual: skill ? (mantra ? 'mantra' : 'normal') : 'basic',
          karmaMantraBlastDamage: mantra ? ap * KARMA_BLAST_POWER : undefined,
        });
      }
      return;
    }

    if (champ === 'shen') {
      if (move === 'q') { beginShenQ(v,e,ctx.time); shenPassive(); }
      if (move === 'w') { beginShenW(v,e,shenAllies); shenPassive(); }
      if (move === 'r') {
        const ally = shenAllies.sort((left,right) => left.hp / left.maxHp - right.hp / right.maxHp)[0];
        if (ally?.bot) {
          ally.bot.shield = Math.max(ally.bot.shield,shenRShield(ally,ap)*shieldGainScale(ally,ctx.time));
          ally.bot.shieldTimer = Math.max(ally.bot.shieldTimer,SHEN_R_SHIELD_SECONDS);
          v.shenRBot = {uid:ally.uid,until:ctx.time + SHEN_R_CHANNEL_SECONDS};
          ctx.hudVitalDirty = true;
        } else {
          const soloRoll = 0; // Solo R always chooses the farthest safe landing.
          if (findShenSoloLandingFor(ctx,e,soloRoll,true)) v.shenRBot = {until:ctx.time+SHEN_R_SOLO_CHANNEL_SECONDS,soloRoll};
          else cd.r = 0;
        }
        if (v.shenRBot) {
          const solo=v.shenRBot.soloRoll!==undefined;
          // The existing R cooldown began at windup selection. Change only
          // the 4-second difference if the target type changed before cast.
          if(solo&&cd.r<=shenRCooldown(false))cd.r+=shenRCooldown(true)-shenRCooldown(false);
          if(!solo&&cd.r>shenRCooldown(false))cd.r-=shenRCooldown(true)-shenRCooldown(false);
          v.actionTimer = v.actionDuration = v.shenRBot.soloRoll !== undefined ? SHEN_R_SOLO_CHANNEL_SECONDS : SHEN_R_CHANNEL_SECONDS;
          v.actionKind = 'r';
        }
      }
      if (move === 'e') {
        slash('#818cf8');
        shenPassive();
        const before = e.x;
        if (lane) e.x = limitSkillTravelX(ctx,e,Math.min(lane.maxCenter,Math.max(lane.minCenter,a.x+dir*154))-e.w/2,20,false);
        const crossed = Math.min(before,e.x) <= p.x + p.w && Math.max(before,e.x) + e.w >= p.x && y <= 88;
        if (crossed) {
          const dealt = damageDevBotPlayer(ctx,e,shenEDamage(e.maxHp,ap),'skill',e.name+' · E','normal','magic');
          if (dealt !== null) {
            if (dealt > 0) refundShenEnergy(e.resource);
            refreshShenPassive(v);
            const maxDuration=SHEN_E_TAUNT_SECONDS*crowdControlScale(ctx.save.ioniaGear,ctx.player,ctx.time);
            if(!mercurialImmune(p,ctx.time))ctx.shenTaunt = {uid:e.uid,until:ctx.time + maxDuration,maxDuration};
            ctx.hudVitalDirty=true;
          }
        }
      }
      if (move === 'basic') {
        slash('#a5b4fc');
        const empowered = v.shenEmpowerStacks > 0;
        v.shenBasicEmpowered = empowered;
        if (empowered) v.shenEmpowerStacks--;
        const dealt = hit(.85, false, 100, 62);
        if (!empowered && (dealt ?? 0) > 0) refundShenEnergy(e.resource, SHEN_BASIC_ENERGY_REFUND);
        if (empowered && dealt !== null && !shenRefugeProtects(ctx.allyChampion,p)) {
          const bonus = shenQDamage(p.maxHp,ap,v.shenBlade?.hits.has(p) ?? false,v.shenEmpowerStacks);
          const extra = damageDevBotPlayer(ctx,e,bonus,'skill',e.name+' · Q Kiếm Hồn','normal','magic',false,true,undefined,false,undefined,thornStrike);
          if ((extra ?? 0) > 0) refundShenEnergy(e.resource);
        }
      }
      return;
    }
    if (move === 'e') {
      const first = v.ireliaEPlacement ?? placeIreliaE(a.x,a.y,dir);
      v.ireliaEPlacement = undefined;
      let cut = endIreliaE(first, a.x, a.y, e.facing, ctx.time);
      if (!ireliaECutHits(cut, p)) {
        const otherFacing = e.facing === 1 ? -1 : 1;
        const alternate = endIreliaE(first, a.x, a.y, otherFacing, ctx.time);
        if (ireliaECutHits(alternate, p)) { e.facing = otherFacing; cut = alternate; }
      }
      v.ireliaECut = { ...cut, at: ctx.time + IRELIA_E_CUT_DELAY_SECONDS };
      v.ireliaECutDelay = IRELIA_E_CUT_DELAY_SECONDS;
      cd.e = getAllyChampionCooldowns('irelia',bot.level).E;
    }
    if (move === 'q' && resolves) {
      const fromFloor=e.y+e.h,plan=qPlan!;
      e.x=plan.x;e.y=plan.y;e.vx=e.vy=0;e.onGround=plan.grounded;
      const hpBeforeHit = p.hp;
      const dealt = hit(ireliaQAttackRatio(brain.marked>0), false, IRELIA_Q_RANGE_X, IRELIA_Q_RANGE_X, true);
      const landed = dealt !== null;
      const landingFacing = plan.landingFacing;
      v.ireliaQVisual = beginIreliaQVisual(ctx.time, a.x, e.x + e.w / 2, e.y + e.h, dir, landed ? b : undefined, landingFacing,false,fromFloor);
      e.facing = landingFacing;
      if (landed) {
        const heal = hpBeforeHit > 0 && p.hp <= 0 ? healIreliaQKill(e, dealt,healingScale(e,ctx.time)) : 0;
        if (heal > 0) {
          ctx.hudVitalDirty = true;
          spawnFloatingText(ctx, e.x + e.w / 2, e.y - 16, `+${heal} HP`, '#4ade80', 0.8);
        }
        if (brain.marked > 0 || p.hp <= 0) { brain.marked = 0; cd.q = 0; }
      }
    }
    if (move === 'w') {
      const damageRatio = ireliaWStrikeRatio(v.ireliaWHold ?? 0);
      finishW(dir, x <= 205 && y <= 70 && dx * dir >= -p.w / 2);
      if (hit(damageRatio, false, 205, 70) !== null) brain.marked = IRELIA_MARK_SECONDS;
    }
    if (move === 'basic') {
      const struck = hit(.82, false, IRELIA_BOT_BASIC_HIT_REACH, 55) !== null;
      recordIreliaBasicVisual(v, ctx.time, dir, struck ? b : { x: a.x + dir * 76, y: a.y }, struck);
    }
    if (move === 'r') {
      const ireliaRVolleyVisual = newIreliaRVolleyVisual(dir);
      for (const blade of IRELIA_R_BLADE_LAYOUT) {
        ctx.projectiles.push({ owner: e, x: a.x + dir * (24 + blade.x), y: a.y + blade.y,
          vx: IRELIA_R_FLIGHT_SPEED * dir, vy: 0, ireliaRBladeId: blade.id,
          radius: 11, damage: attack * IRELIA_R_ATTACK_RATIO, ireliaPassiveCast: castToken, ireliaRVolleyVisual, color: '#e0f2fe', glowColor: 'rgba(56,189,248,.9)', fromPlayer: false, life: IRELIA_R_FLIGHT_SECONDS,
          style: 'arrow', damageKind: 'magic', isSkill: true, sourceName: e.name + ' · R', markOnHit: true });
      }
      spawnBurst(ctx, a.x + dir * 26, a.y, '#7dd3fc', 14, 175);
    }
  }
}

function stunKarmaWPlayer(ctx: GameEngineContext, duration: number) {
  if(mercurialImmune(ctx.player,ctx.time))return;
  ctx.duelStunTimer = Math.max(ctx.duelStunTimer ?? 0, duration*crowdControlScale(ctx.save.ioniaGear,ctx.player,ctx.time));
  ctx.player.vx = 0;
  ctx.player.dashingTimer = 0;
  ctx.jumpBufferTimer = 0;
  spawnFloatingText(ctx, ctx.player.x + ctx.player.w / 2, ctx.player.y - 18, 'CHOÁNG!', '#86efac', .75, false, 'status');
}
