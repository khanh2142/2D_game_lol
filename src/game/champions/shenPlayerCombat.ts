import {isSkillHittable} from '../systems/meleeTargeting';
import {mercurialImmune} from '../systems/mercurialState';
import {shieldGainScale} from '../systems/shieldReaver';
import { healingScale, type ThornStrike } from '../systems/grievousWounds';
import { botCrowdControlScale } from '../systems/devBotGear';
import { safeSkillDestination } from '../systems/skillTerrain';
import { findShenSoloLandingFor, shenSoloRecovery } from '../systems/shenSoloRecall';
import { beginShenQ, beginShenW, refreshShenPassive, refundShenEnergy, shenCenter, shenEDamage, shenQDamage, shenRefugeProtects, shenRShield, tickShenKit, triggerShenPassive, SHEN_BASIC_ENERGY_REFUND, SHEN_E_TAUNT_SECONDS, SHEN_Q_SLOW_SECONDS, SHEN_R_CHANNEL_SECONDS, SHEN_R_SOLO_CHANNEL_SECONDS, SHEN_R_SHIELD_SECONDS, shenRCooldown } from './shenKit';
import { isBasicTargetable } from '../systems/meleeTargeting';
import { grantBridgeAllyShield } from '../systems/bridgeEncounter';
import { soundFX } from '../audio';
import type { CombatSkill } from '../types';
import { computeChampionStats, combatTargetMaxHp, damageEnemy, spawnBurst, spawnFloatingText } from '../systems/combat';
import type { GameEngineContext } from '../systems/context';
import { handleEnemyDeath } from '../systems/quests';
import { beginLegacyBasic, beginLegacyCast, getEffectiveCd, hitEnemiesInBox } from './ionianPlayerActions';

export function fireShenPlayerBasic(ctx: GameEngineContext, directional = false): void {
  const champ = 'shen' as const;
  const action = beginLegacyBasic(ctx, champ, directional);
  if (!action) return;
  const { p, state, onlyUid, stats, px, py } = action;
  const empowered = state.shenEmpowerStacks > 0;
  state.shenBasicEmpowered = empowered;
  soundFX.playIonianCue(champ, empowered ? 'empoweredBasic' : 'basic', () => soundFX.playSlash());
  if (empowered) state.shenEmpowerStacks -= 1;
  const minX = p.facing === 1 ? px - 14 : px - 92;
  const maxX = p.facing === 1 ? px + 92 : px + 14;
  const thornStrike:ThornStrike|undefined=empowered?new Set():undefined;
  let basicDealt = false;
  const hits = hitEnemiesInBox(
    ctx, minX, maxX, p.y - 16, p.y + p.h + 10,
    stats.attack * 0.85,
    'Đánh thường',
    'physical',
    'basic',
    { heavy: empowered, onlyUid, thornStrike, onDamage: dealt => { basicDealt ||= dealt > 0; } }
  );
  ctx.slashArcs.push({
    x: px + p.facing * 24,
    y: py,
    facing: p.facing,
    angle: 0,
    radius: empowered ? 64 : 46,
    life: 0.2,
    maxLife: 0.2,
    color: empowered ? '#818cf8' : '#cbd5e1',
    kind: 'q_thrust',
  });
  if (!empowered && basicDealt) refundShenEnergy(p.resource, SHEN_BASIC_ENERGY_REFUND);
  if (empowered && hits.length > 0) {
    let dealt = false;
    for (const enemy of hits) {
      if (enemy.dead || ctx.enemies.some(guard => !guard.dead && guard.bot?.champion === 'shen' && guard.bot.ionian && shenRefugeProtects(guard.bot.ionian.visual, enemy))) continue;
      const bonus = shenQDamage(combatTargetMaxHp(enemy), stats.magicPower, state.shenBlade?.hits.has(enemy) ?? false, state.shenEmpowerStacks);
      dealt = damageEnemy(ctx, enemy, bonus, false, false, 'Q Kiếm Hồn', 'skill', 'magic',
        dead => handleEnemyDeath(ctx, dead), false, { allowRandomCrit: false, thornStrike }) > 0 || dealt;
    }
    if (dealt) refundShenEnergy(p.resource);
    spawnBurst(ctx, px + p.facing * 56, py, '#93c5fd', 10, 140);
  }
  return;
}

export function castShenPlayerSkill(ctx: GameEngineContext, skill: CombatSkill, holdIreliaW = false): void {
  const champ = 'shen' as const;
  const action = beginLegacyCast(ctx, champ, skill);
  if (!action) return;
  const { p, state, stats, px, py, cds, spend } = action;
  const passive = () => triggerShenPassive(state, p.maxHp, (amount, seconds) => {
    ctx.yone.shield = Math.max(ctx.yone.shield, amount*shieldGainScale(p,ctx.time));
    ctx.yone.shieldTimer = Math.max(ctx.yone.shieldTimer, seconds);
  });
  if (skill === 'Q') {
    spend();
    passive();
    p.cdQ = getEffectiveCd(ctx, cds.Q);
    beginShenQ(state, p, ctx.time);
    p.basicAttackCooldown = Math.min(p.basicAttackCooldown, 0.08);
    state.actionTimer = state.actionDuration = 0.36;
    state.actionKind = 'q';
    soundFX.playIonianCue(champ, 'q', () => soundFX.playSlash());
    spawnFloatingText(ctx, px, p.y - 22, 'KIẾM HỒN x3', '#a5b4fc', 0.9, false, 'status');
    ctx.emitHud();
    return;
  }

  if (skill === 'W') {
    spend();
    passive();
    p.cdW = getEffectiveCd(ctx, cds.W);
    const allies = shenPlayerAllies(ctx);
    beginShenW(state, p, allies.map(bridgeAllyBox));
    state.actionTimer = state.actionDuration = 0.38;
    state.actionKind = 'w';
    soundFX.playIonianCue(champ, 'w', () => soundFX.playBlockProjectile());
    ctx.emitHud();
    return;
  }

  if (skill === 'E') {
    p.cdE = getEffectiveCd(ctx, cds.E);
    state.actionTimer = state.actionDuration = 0.38;
    state.actionKind = 'e';
    spend();
    passive();
    state.shenERefunded = false;
    state.dashHitIds.clear();
    p.dashingTimer = 0.24;
    p.dashVx = p.facing * 640;
    p.vx = p.dashVx;
    p.vy = 0;
    soundFX.playIonianCue(champ, 'e', () => soundFX.playDash());
    ctx.slashArcs.push({
      x: px,
      y: py,
      facing: p.facing,
      angle: 0,
      radius: 62,
      life: 0.28,
      maxLife: 0.28,
      color: '#818cf8',
      kind: 'e_dash',
    });
    spawnBurst(ctx, px, py, '#818cf8', 12, 130);
    ctx.emitHud();
    return;
  }

  if (skill === 'R') {
    const target = shenPlayerAllies(ctx).sort((a,b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    const channelDuration = target ? SHEN_R_CHANNEL_SECONDS : SHEN_R_SOLO_CHANNEL_SECONDS;
    const until = ctx.time + channelDuration;
    if (target) {
      grantBridgeAllyShield(target, shenRShield(target,stats.magicPower), SHEN_R_SHIELD_SECONDS, ctx.time);
      state.shenR = {target:target.id,until};
    } else {
      const soloRoll = 0; // Solo R always chooses the farthest safe landing.
      if (!findShenSoloLandingFor(ctx,p,soloRoll)) {
        spawnFloatingText(ctx, px, p.y - 22, 'KHÔNG CÓ CHỖ ĐÁP AN TOÀN', '#bfdbfe', .8, false, 'status');
        return;
      }
      state.shenR = {until,soloRoll};
    }
    spend();
    p.maxCdR = shenRCooldown(!target);
    p.cdR = getEffectiveCd(ctx, p.maxCdR);
    state.actionTimer = state.actionDuration = channelDuration;
    state.actionKind = 'r';
    p.vx = 0;
    p.dashingTimer = 0;
    soundFX.playIonianCue(champ, 'r', () => soundFX.playLevelUp());
    ctx.emitHud();
    return;
  }
}

export function tickShenPlayer(ctx: GameEngineContext, dt: number): void {
  const state = ctx.allyChampion;
  const p = ctx.player;
  const allies = shenPlayerAllies(ctx);
  if(p.cdR<=0&&!state.shenR)p.maxCdR=shenRCooldown(allies.length===0);
  tickShenKit(state, p, ctx.time, dt, ctx.enemies.filter(e => isSkillHittable(ctx,e)), enemy => {
    if(!mercurialImmune(enemy,ctx.time))enemy.shenQSlowUntil = Math.max(enemy.shenQSlowUntil ?? 0, ctx.time + SHEN_Q_SLOW_SECONDS*botCrowdControlScale(enemy,ctx.time));
    return !!enemy.bot;
  }, allies.map(bridgeAllyBox));
  if (state.shenR) {
    const cast = state.shenR;
    const target = allies.find(a => a.id === cast.target);
    const solo = cast.soloRoll !== undefined;
    if ((!solo && !target) || p.hp <= 0 || ctx.duelKnockup > 0 || ctx.duelStunnedUntilLanding ||
        (ctx.duelStunTimer ?? 0) > 0 || (ctx.duelRoot ?? 0) > 0 ||
        (ctx.shenTaunt?.until ?? 0) > ctx.time) {
      state.shenR = undefined;
      state.actionTimer = 0;
      state.actionKind = 'none';
    } else if (ctx.time + 1e-8 >= cast.until) {
      state.shenR = undefined;
      if (solo) {
        const site = findShenSoloLandingFor(ctx,p,cast.soloRoll);
        if (!site) {
          p.cdR = 0;
          spawnFloatingText(ctx,p.x+p.w/2,p.y-22,'KHÔNG CÓ CHỖ ĐÁP AN TOÀN','#bfdbfe',.8,false,'status');
          ctx.emitHud();
        } else {
          p.x = site.x;
          p.y = site.footY - p.h;
          p.vx = p.vy = p.dashVx = p.dashingTimer = 0;
          p.dropThroughTimer = 0;
          p.onGround = true;
          state.shenBlade = { ...shenCenter(p), hits: new Set() };
          const {heal:rawHeal,shield} = shenSoloRecovery(p);
          const heal=Math.round(rawHeal*healingScale(p,ctx.time));
          p.hp = Math.min(p.maxHp,p.hp + heal);
          ctx.yone.shield = Math.max(ctx.yone.shield,shield*shieldGainScale(p,ctx.time));
          ctx.yone.shieldTimer = Math.max(ctx.yone.shieldTimer,2);
          if (heal > 0) spawnFloatingText(ctx,p.x+p.w/2,p.y-22,`+${heal} HP`,'#4ade80',.8);
          ctx.emitHud();
        }
      } else if (target) {
        Object.assign(p,safeSkillDestination(ctx,p,target.x-p.w/2-p.facing*24,target.y+target.h-p.h));
        p.vy = 0;
        p.onGround = false;
        state.shenBlade = { ...shenCenter(p), hits: new Set() };
        refreshShenPassive(state);
        triggerShenPassive(state, p.maxHp, (amount, seconds) => {
          ctx.yone.shield = Math.max(ctx.yone.shield, amount*shieldGainScale(p,ctx.time));
          ctx.yone.shieldTimer = Math.max(ctx.yone.shieldTimer, seconds);
        });
        ctx.emitHud();
      }
    }
  }

  // Shen E shadow dash collision while dashing
  if (state.actionKind === 'e' && ctx.player.dashingTimer > 0) {
    const p = ctx.player;
    const ap = computeChampionStats(ctx.save.level, 'shen', ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks).magicPower;
    for (const e of ctx.enemies) {
      if (!isSkillHittable(ctx,e) || state.dashHitIds.has(e.uid)) continue;
      if (e.x + e.w >= p.x - 10 && e.x <= p.x + p.w + 10 && e.y + e.h >= p.y - 10 && e.y <= p.y + p.h + 10) {
        state.dashHitIds.add(e.uid);
        const dealt = damageEnemy(ctx, e, shenEDamage(p.maxHp, ap), false, true, 'E Vô Ảnh Bộ', 'skill', 'magic', (dead) => handleEnemyDeath(ctx, dead));
        if (dealt > 0 && !state.shenERefunded) { state.shenERefunded = true; refundShenEnergy(p.resource); }
        if (e.bot) refreshShenPassive(state);
        if (!e.dead && !e.isDummy&&!mercurialImmune(e,ctx.time)) {
          e.shenTauntMaxDuration = SHEN_E_TAUNT_SECONDS*botCrowdControlScale(e,ctx.time);
          e.shenTauntedUntil = ctx.time + e.shenTauntMaxDuration;
          ctx.hudVitalDirty=true;
          e.facing = e.x + e.w / 2 < p.x + p.w / 2 ? 1 : -1;
          // The active taunt label is drawn once above the enemy.
        }
      }
    }
  }
}

function shenPlayerAllies(ctx: GameEngineContext) {
  if (!ctx.bridgeAssist?.opened) return [];
  return Object.values(ctx.bridgeAssist.allies ?? {}).filter(a => a.id !== 'shen' && !a.defeated && a.hp > 0);
}
function bridgeAllyBox(a: {x:number;y:number;w:number;h:number}) {
  return {...a,x:a.x-a.w/2};
}
