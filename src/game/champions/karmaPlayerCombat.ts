import {mercurialImmune} from '../systems/mercurialState';
import {shieldGainScale} from '../systems/shieldReaver';
import { healingScale } from '../systems/grievousWounds';
import { karmaHandOrigin, karmaProjectileFlight } from '../systems/karmaProjectileOrigin';
import { karmaWireBlocked } from '../systems/karmaWindWall';
import { isBasicTargetable } from '../systems/meleeTargeting';
import { grantBridgeAllyShield } from '../systems/bridgeEncounter';
import { KARMA_BLAST_POWER, KARMA_R_TARGET_RANGE, queueKarmaR } from './karmaMantraBlast';
import { makeKarmaEShieldVisual, healFromKarmaE, KARMA_E, KARMA_MANTRA_E_RADIUS, KARMA_MANTRA_E } from './karmaShield';
import { advanceKarmaW, advanceKarmaMantra, KARMA_MANTRA_W_BURST_RATIO, KARMA_MANTRA_W_STUN_SECONDS, KARMA_MANTRA_W_TICK_RATIO, KARMA_W_BURST_RATIO, KARMA_W_LINK_SECONDS, KARMA_W_STUN_SECONDS, KARMA_W_TICK_RATIO } from './karmaPassive';
import { KARMA_BASIC_BOLT_SPEED, KARMA_BASIC_BOLT_LIFETIME, KARMA_TARGET_RANGE, RANGED_BASIC_TURN_RATE, selectRangedBasicTarget } from '../systems/rangedBasicTarget';
import { soundFX } from '../audio';
import type { CombatSkill, EnemyEntity } from '../types';
import { addShake, damageEnemy, getChampionCritChance, spawnBurst, spawnFloatingText } from '../systems/combat';
import type { GameEngineContext } from '../systems/context';
import { handleEnemyDeath } from '../systems/quests';
import { beginLegacyBasic, beginLegacyCast, getEffectiveCd, stunEnemy } from './ionianPlayerActions';

export const KARMA_MANTRA_W_RADIUS = 360;

export function fireKarmaPlayerBasic(ctx: GameEngineContext, directional = false): void {
  const champ = 'karma' as const;
  const action = beginLegacyBasic(ctx, champ, directional);
  if (!action) return;
  const { p, target, stats, px } = action;
  if (!target) return;
  p.facing = target.x + target.w / 2 < px ? -1 : 1;
  soundFX.playIonianCue(champ, 'basic', () => soundFX.playSlash());
  const {x,y} = karmaHandOrigin(p,p.facing);
  const angle = Math.atan2(target.y + target.h / 2 - y, target.x + target.w / 2 - x);
  ctx.projectiles.push({
    x, y,
    vx: Math.cos(angle) * KARMA_BASIC_BOLT_SPEED,
    vy: Math.sin(angle) * KARMA_BASIC_BOLT_SPEED,
    homing: { target: { kind: 'enemy', uid: target.uid }, turnRate: RANGED_BASIC_TURN_RATE },
    lockedTargetOnly: true,
    radius: 9,
    damage: stats.attack * 0.78,
    color: '#bbf7d0',
    glowColor: 'rgba(74, 222, 128, 0.75)',
    fromPlayer: true,
    life: KARMA_BASIC_BOLT_LIFETIME,
    karmaQVisual: 'basic',
    karmaFlight: karmaProjectileFlight(p,{x,y},target),
    style: 'orb',
    isSkill: false,
    sourceName: 'Đánh thường',
    damageKind: 'physical',
    hitIds: new Set<number>(),
  });
  spawnBurst(ctx, x, y, '#86efac', 5, 90);
  return;
}

export function castKarmaPlayerSkill(ctx: GameEngineContext, skill: CombatSkill, holdIreliaW = false): void {
  const champ = 'karma' as const;
  const action = beginLegacyCast(ctx, champ, skill);
  if (!action) return;
  const { p, state, stats, px, py, cds, spend } = action;
  if (skill === 'R') {
    const target=selectRangedBasicTarget(champ,p,ctx.enemies.filter(e=>isBasicTargetable(ctx,e)&&!(e.bot?.champion==='zed'&&(e.bot.zed?.invulnerableUntil??0)>ctx.time)),ctx.rangedBasicTargetUid,KARMA_R_TARGET_RANGE,true);
    if(!target)return;
    spend();p.cdR=getEffectiveCd(ctx,cds.R);
    state.actionTimer=state.actionDuration=.56;state.actionKind='r';
    queueKarmaR(ctx,target,stats.magicPower);
    soundFX.playIonianCue(champ,'r',()=>soundFX.playLevelUp());
    ctx.emitHud();return;
  }
  const mantra = state.karmaMantra;
  const consumeMantra = () => {advanceKarmaMantra(state);ctx.hudVitalDirty=true;};
  if (skill === 'Q') {
    const target = selectRangedBasicTarget(champ, p, ctx.enemies, ctx.rangedBasicTargetUid, KARMA_TARGET_RANGE.q, true);
    spend();
    if (target) p.facing = target.x + target.w / 2 < px ? -1 : 1;
    const {x,y} = karmaHandOrigin(p,p.facing);
    const muzzleOffset = Math.abs(x-px);
    const angle = target ? Math.atan2(target.y + target.h / 2 - y, target.x + target.w / 2 - x) : 0;
    const speed = mantra ? 580 : 620;
    const freeAimLife = (KARMA_TARGET_RANGE.q - muzzleOffset) / speed;
    consumeMantra();
    p.cdQ = getEffectiveCd(ctx, cds.Q);
    state.actionTimer = 0.6;
    state.actionDuration = 0.6;
    state.actionKind = 'q';
    soundFX.playIonianCue(champ, mantra ? 'mantraQ' : 'q', () => soundFX.playSlash());
    ctx.projectiles.push({
      x, y,
      vx: target ? Math.cos(angle) * speed : p.facing * speed,
      vy: target ? Math.sin(angle) * speed : 0,
      lockedTargetOnly: false,
      radius: mantra ? 20 : 13,
      damage: stats.magicPower * (mantra ? 2.1 : 1.3),
      color: mantra ? '#d9f99d' : '#86efac',
      glowColor: mantra ? 'rgba(74, 222, 128, 0.95)' : 'rgba(52, 211, 153, 0.8)',
      fromPlayer: true,
      life: target ? 0.9 : freeAimLife,
      style: 'orb',
      isSkill: true,
      sourceName: mantra ? 'Q Nội Hỏa (Mantra)' : 'Q Nội Hỏa',
      karmaQVisual: mantra ? 'mantra' : 'normal',
      karmaFlight: karmaProjectileFlight(p,{x,y},target),
      damageKind: 'magic',
      splashRadius: mantra ? 125 : 74,
      karmaMantraBlastDamage: mantra ? stats.magicPower * KARMA_BLAST_POWER : undefined,
      hitIds: new Set<number>(),
    });
    if (mantra) {
      addShake(ctx, 5, 0.14);
      spawnFloatingText(ctx, px, p.y - 22, 'LINH HỎA!', '#bef264', 0.95, false, 'status');
    }
    ctx.emitHud();
    return;
  }

  if (skill === 'W') {
    if (mantra) {
      const uids = getKarmaTetherTargets(ctx).map(enemy => enemy.uid);
      if (uids.length === 0) return;
      spend();
      consumeMantra();
      state.karmaMantraTether = {
        uids, remaining: KARMA_W_LINK_SECONDS, ticks: 0, magicPower: stats.magicPower,
        critical: Math.random() < getChampionCritChance(ctx.save.level,ctx.save.ioniaGear),
      };
      state.beamEffect = null;
      state.actionTimer = state.actionDuration = 0.6;
      state.actionKind = 'w';
      p.cdW = getEffectiveCd(ctx, cds.W);
      soundFX.playIonianCue(champ, 'w', () => soundFX.playBlockProjectile());
      ctx.emitHud();
      return;
    }
    const target = selectRangedBasicTarget(champ, p, ctx.enemies.filter(e=>isBasicTargetable(ctx,e)), ctx.rangedBasicTargetUid, KARMA_TARGET_RANGE.w, true);
    if (!target) return;
    spend();
    p.facing = target.x + target.w / 2 < px ? -1 : 1;
    consumeMantra();
    p.cdW = getEffectiveCd(ctx, cds.W);
    state.actionTimer = 0.6;
    state.actionDuration = 0.6;
    state.actionKind = 'w';
    soundFX.playIonianCue(champ, 'w', () => soundFX.playBlockProjectile());
    const endX = target.x + target.w / 2;
    const endY = target.y + target.h * 0.45;
    state.beamEffect = {
      x1: px,
      y1: py - 6,
      x2: endX,
      y2: endY,
      color: '#34d399',
      life: 0.45,
      maxLife: 0.45,
    };
    state.karmaWTether = !target.dead && (!target.bridgeSkirmish || ctx.bridgeAssist?.opened)
      ? {
          uid: target.uid, remaining: KARMA_W_LINK_SECONDS, ticks: 0, magicPower: stats.magicPower,
          critical: Math.random() < getChampionCritChance(ctx.save.level,ctx.save.ioniaGear),
        } : null;
    if (!state.karmaWTether) state.beamEffect = null;
    spawnBurst(ctx, endX, endY, '#4ade80', 9, 140);
    ctx.emitHud();
    return;
  }

  if (skill === 'E') {
    spend();
    consumeMantra();
    p.cdE = getEffectiveCd(ctx, cds.E);
    state.actionTimer = 0.52;
    state.actionDuration = 0.52;
    state.actionKind = 'e';
    const effect = mantra ? KARMA_MANTRA_E : KARMA_E;
    const shieldAmt = Math.round(p.maxHp * effect.shieldRatio*shieldGainScale(p,ctx.time));
    ctx.yone.shield = Math.max(ctx.yone.shield, shieldAmt);
    ctx.yone.shieldTimer = Math.max(ctx.yone.shieldTimer, effect.shieldSeconds);
    state.karmaEShieldVisual = makeKarmaEShieldVisual(ctx.time, ctx.yone.shieldTimer);
    state.moveBoostTimer = effect.boostSeconds;
    soundFX.playIonianCue(champ, mantra ? 'mantraE' : 'e', () => soundFX.playBlockProjectile());
    state.ringEffect = {
      x: px,
      y: py,
      radius: 20,
      maxRadius: mantra ? KARMA_MANTRA_E_RADIUS : 84,
      color: mantra ? '#bef264' : '#6ee7b7',
      life: 0.42,
      maxLife: 0.42,
    };
    spawnBurst(ctx, px, py, '#6ee7b7', mantra ? 20 : 12, 150);
    spawnFloatingText(ctx, px, p.y - 20, `KHIÊN +${shieldAmt}`, '#6ee7b7', 0.92);
    const selfHeal = healFromKarmaE(p, effect.healRatio,healingScale(p,ctx.time));
    if (selfHeal > 0) spawnFloatingText(ctx, px, p.y - 38, `+${Math.round(selfHeal)} HP`, '#4ade80', 0.85);
    // Only living bridge companions are allied to the player. Dev enemies are opponents.
    if (mantra && ctx.bridgeAssist?.opened) {
      for (const ally of Object.values(ctx.bridgeAssist.allies ?? {})) {
        if (ally.defeated || ally.hp <= 0 || Math.hypot(ally.x - px, ally.y + ally.h / 2 - (p.y + p.h / 2)) > KARMA_MANTRA_E_RADIUS) continue;
        const amount = Math.round(ally.maxHp * effect.shieldRatio);
        grantBridgeAllyShield(ally, amount, effect.shieldSeconds, ctx.time, true);
        spawnFloatingText(ctx, ally.x, ally.y - 20, `KHIÊN +${amount}`, '#a7f3d0', 0.8, false, 'status');
        const heal = healFromKarmaE(ally, effect.healRatio);
        if (heal > 0) spawnFloatingText(ctx, ally.x, ally.y - 38, `+${Math.round(heal)} HP`, '#4ade80', 0.85);
      }
    }
    ctx.emitHud();
    return;
  }
}

function getKarmaTetherTargets(ctx: GameEngineContext): EnemyEntity[] {
  const p = ctx.player;
  return ctx.enemies.filter(e => !e.dead && (!e.bridgeSkirmish || ctx.bridgeAssist?.opened) &&
    Math.hypot(e.x + e.w / 2 - (p.x + p.w / 2), e.y + e.h / 2 - (p.y + p.h / 2)) <= KARMA_MANTRA_W_RADIUS);
}

export function tickKarmaPlayer(ctx: GameEngineContext, dt: number): void {
  const state = ctx.allyChampion;
  const normalTether = state.karmaWTether;
  if (normalTether) {
    const p = ctx.player;
    const target = ctx.enemies.find(e => e.uid === normalTether.uid && !e.dead &&
      (!e.bridgeSkirmish || ctx.bridgeAssist?.opened));
    const x = p.x + p.w / 2, y = p.y + p.h / 2;
    const ex = target ? target.x + target.w / 2 : x;
    const ey = target ? target.y + target.h * .45 : y;
    if (p.hp <= 0 || !target || Math.hypot(ex - x, target.y + target.h / 2 - y) > KARMA_TARGET_RANGE.w) {
      state.karmaWTether = null;
      state.beamEffect = null;
    } else {
      const blocked = karmaWireBlocked(ctx.windWalls, {x, y:y - 6}, {x:ex, y:ey}, true);
      const due = advanceKarmaW(normalTether, dt);
      const deal = (ratio: number, phase: string) => damageEnemy(
        ctx, target, normalTether.magicPower * ratio, normalTether.critical, false,
        `W Chuyên Tâm · ${phase}`, 'skill', 'magic',
        (dead) => handleEnemyDeath(ctx, dead), false, { allowRandomCrit: false, hitAudio: false },
      );
      for (let i = 0; !blocked && i < due && !target.dead; i++) {
        deal(KARMA_W_TICK_RATIO, 'Dây');
      }
      if (target.dead) {
        state.karmaWTether = null;
        state.beamEffect = null;
      } else if (normalTether.remaining <= 1e-9) {
        state.karmaWTether = null;
        state.beamEffect = null;
        if (!blocked) {
          deal(KARMA_W_BURST_RATIO, 'Nổ');
          if (target.dead) return;
          if(!mercurialImmune(target,ctx.time))stunEnemy(target, KARMA_W_STUN_SECONDS,ctx.time);
          if (!soundFX.playIonianImpact('karma', 'wHit')) soundFX.playBlockProjectile();
          ctx.hudVitalDirty = true;
        }
      } else {
        state.beamEffect = { x1: x, y1: y - 6, x2: ex, y2: ey, color: blocked ? '#708d85' : '#34d399', life: .45, maxLife: .45 };
      }
    }
  }

  const tether = state.karmaMantraTether;
  if (tether) {
    const linked = getKarmaTetherTargets(ctx).filter(enemy => tether.uids.includes(enemy.uid));
    const p = ctx.player;
    if (!linked.length || p.hp <= 0) state.karmaMantraTether = null;
    else {
      const due = advanceKarmaW(tether, dt);
      const finished = tether.remaining <= 1e-9;
      if (finished) state.karmaMantraTether = null;
      const from = {x:p.x+p.w/2,y:p.y+p.h*.44};
      let burstHit = false;
      for (const enemy of linked) {
        if (enemy.dead) continue;
        const to = {x:enemy.x+enemy.w/2,y:enemy.y+enemy.h*.45};
        if (karmaWireBlocked(ctx.windWalls, from, to, true)) continue;
        const deal = (ratio: number, phase: string) => damageEnemy(
          ctx, enemy, tether.magicPower * ratio, tether.critical, false,
          `W Chuyên Tâm (Mantra) · ${phase}`, 'skill', 'magic',
          dead => handleEnemyDeath(ctx, dead), false, { allowRandomCrit: false, hitAudio: false },
        );
        for (let i = 0; i < due && !enemy.dead; i++) deal(KARMA_MANTRA_W_TICK_RATIO, 'Dây');
        if (finished && !enemy.dead) {
          deal(KARMA_MANTRA_W_BURST_RATIO, 'Nổ');
          if (!enemy.dead&&!mercurialImmune(enemy,ctx.time)) stunEnemy(enemy, KARMA_MANTRA_W_STUN_SECONDS,ctx.time);
          burstHit = true;
        }
      }
      tether.uids = linked.filter(enemy => !enemy.dead).map(enemy => enemy.uid);
      if (!tether.uids.length) state.karmaMantraTether = null;
      if (burstHit && !soundFX.playIonianImpact('karma', 'wHit')) soundFX.playBlockProjectile();
    }
  }
}
