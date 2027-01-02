import {advanceYunaraW2Windup,yunaraW2Touches} from '../champions/yunaraW2';
import {moveYunaraWOrb,resolveYunaraWOrb} from '../champions/yunaraWOrb';
import {findXinRingIntercept} from './xinRingIntercept';
import {yunaraBasicResolved} from '../champions/yunaraCombat';
import {isIoniaGearEquipped} from './ioniaGear';
import {tickHextechVolleys} from './hextechActive';
import {applyHextechSlow} from './hextechItemRules';
import {crowdControlScale} from './bootEffects';
import {grantHextechCores} from '../campaign/piltoverHextech';
import {grantStardust} from '../campaign/targonStardust';
import {getEquippedCritChanceBonus} from './ioniaGear';
import { onBridgeAllyProjectileHit } from './bridgeAllyCombat';
import { bridgeCinematicLocked } from './bridgeBossPhases';
import {mercurialUntargetable,mercurialImmune} from './mercurialState';
import {isYoneBotUntargetable,isYonePlayerUntargetable} from '../yone';
import { placeIreliaRVisual } from './ireliaRVisual';
import { IRELIA_MARK_SECONDS, recordIreliaPassiveHit } from '../champions/ireliaPassive';
import { blockableByBotWindWall } from '../champions/yasuoBotWindWall';
import { ionianImpactCue, isIonianAudioChampion } from '../ionianGameAudio';
import { queueKarmaBlast, updateKarmaBlasts } from '../champions/karmaMantraBlast';
import { resolveHomingTarget, steerHomingProjectile } from './homingProjectile';
import { soundFX } from '../audio';
import { tornadoTouchesBody } from './attackGeometry';
import { REGIONS } from '../worldData';
import { CRITICAL_DAMAGE_MULTIPLIER, getChampionCritChance, damageEnemy, damagePlayer, knockupDuelPlayer, knockupEnemy, pushDevLog, spawnBurst, spawnFloatingText } from './combat';
import type { GameEngineContext } from './context';
import { GRAVITY } from './physics';
import { handleEnemyDeath } from './quests';
import {capFinalAtakhanRaw,damageFinalAtakhanAlly,finalAtakhanTargets,finalAtakhanAllyHit} from './finalAtakhan';
import {applyAtakhanRend} from './atakhanRend';
import { damageBridgeAlly } from './bridgeEncounter';

function flashXinRingBlock(ctx:GameEngineContext,hit:{x:number;y:number}){
  if(!soundFX.playIonianImpact('xinzhao','xinRParry'))soundFX.playBlockProjectile();
  spawnBurst(ctx,hit.x,hit.y,'#fde68a',10,140);
  spawnFloatingText(ctx,hit.x,hit.y-10,'CHẶN!','#fde68a',.85);
}
export function updateTornadoes(ctx: GameEngineContext, dt: number): void {
  for (let i = ctx.tornadoes.length - 1; i >= 0; i--) {
    const tor = ctx.tornadoes[i];
    const previousX = tor.x;
    const travelTime = Math.min(dt, tor.life);
    tor.life -= travelTime;
    tor.x += tor.vx * travelTime;
    tor.rotation += dt * 14;

    const blocked = ctx.windWalls.some((wall) => Boolean(wall.owner) !== Boolean(tor.owner) &&
      Math.min(previousX, tor.x) - tor.radius <= wall.x + wall.w &&
      Math.max(previousX, tor.x) + tor.radius >= wall.x &&
      tor.y >= wall.y - 12 && tor.y <= wall.y + wall.h + 12);
    if (blocked) {
      ctx.tornadoes.splice(i, 1);
      if (!soundFX.playYasuoSfx('wBlock')) soundFX.playBlockProjectile();
      spawnBurst(ctx, tor.x, tor.y, '#5eead4', 9, 135);
      continue;
    }

    const ringHit=findXinRingIntercept(ctx,!tor.owner,{x:previousX,y:tor.y},{x:tor.x,y:tor.y},tor.radius);
    if(ringHit){flashXinRingBlock(ctx,ringHit);ctx.tornadoes.splice(i,1);continue;}

    if (tor.owner) {
      const p = ctx.player;
      if (tornadoTouchesBody(p, previousX, tor.x, tor.y, tor.radius)) {
        const critical = Math.random() < getChampionCritChance(tor.owner.bot?.level ?? ctx.save.level,tor.owner.bot?.devGear?.gear);
        const dealt = damagePlayer(
          ctx, tor.damage * (critical ? CRITICAL_DAMAGE_MULTIPLIER : 1),
          'skill', `${tor.owner.name} (Q3 Lốc)`, 'normal', critical ? 'crit' : 'physical',undefined,false,undefined,false,tor.owner
        );
        if (dealt !== null) { soundFX.playYasuoSfx('q3Hit'); knockupDuelPlayer(ctx); }
        ctx.tornadoes.splice(i, 1);
      } else if (tor.life <= 0) {
        ctx.tornadoes.splice(i, 1);
      }
      continue;
    }

    for (const e of ctx.enemies) {
      if (e.dead || isYoneBotUntargetable(e) || tor.hitIds.has(e.uid)) continue;
      if (tornadoTouchesBody(e, previousX, tor.x, tor.y, tor.radius)) {
        tor.hitIds.add(e.uid);
        damageEnemy(
          ctx,
          e,
          tor.damage,
          true,
          true,
          'Q3 Lốc',
          'skill',
          'physical',
          (deadEnemy) => handleEnemyDeath(ctx, deadEnemy)
        );
        knockupEnemy(ctx, e);
      }
    }

    if (tor.life <= 0) {
      ctx.tornadoes.splice(i, 1);
    }
  }
}

export function updateWindWalls(ctx: GameEngineContext, dt: number): void {
  for (let i = ctx.windWalls.length - 1; i >= 0; i--) {
    ctx.windWalls[i].life -= dt;
    if (ctx.windWalls[i].life <= 0) {
      ctx.windWalls.splice(i, 1);
    }
  }
}

export function updateProjectiles(ctx: GameEngineContext, dt: number): void {
  updateKarmaBlasts(ctx, dt);
  tickHextechVolleys(ctx);
  const p = ctx.player;
  // A hit can synchronously reset combat on defeat/rescue or clear encounter
  // projectiles. Iterate a frame snapshot and remove by identity, not an index
  // into the possibly replaced array. New projectiles start next frame.
  const frameProjectiles = [...ctx.projectiles];
  const removeProjectile = (projectile: typeof frameProjectiles[number]) => {
    const index = ctx.projectiles.indexOf(projectile);
    if (index >= 0) ctx.projectiles.splice(index, 1);
  };
  for (let i = frameProjectiles.length - 1; i >= 0; i--) {
    const proj = frameProjectiles[i];
    if (!ctx.projectiles.includes(proj)) continue;
    const rVolley = proj.ireliaRVolleyVisual;
    if (rVolley?.wallPlaced) {
      removeProjectile(proj);
      continue;
    }
    if((proj.yunaraLaunchDelay??0)>0){
      if(proj.owner?.dead||(!proj.owner&&p.hp<=0)){removeProjectile(proj);continue;}
      proj.yunaraLaunchDelay=Math.max(0,proj.yunaraLaunchDelay!-dt);
      if(proj.yunaraLaunchDelay>1e-8)continue;
      proj.yunaraLaunchDelay=0;
      const body=proj.owner??p;
      proj.x=body.x+body.w/2+body.facing*20;proj.y=body.y+body.h*.41;
      soundFX.playIonianCue('yunara',proj.yunaraBasic?.empowered?'empoweredBasic':'basic',()=>soundFX.playSlash(),proj.owner?'bot':'player');
    }
    const w2=proj.yunaraW2;
    let flightDt=dt;
    if(w2){
      if(w2.windupLeft>0&&(proj.owner?.dead||(!proj.owner&&p.hp<=0))){removeProjectile(proj);continue;}
      flightDt=advanceYunaraW2Windup(w2,dt);
      if(flightDt<=1e-8)continue;
      flightDt=Math.min(flightDt,proj.life);
    }
    proj.life -= flightDt;
    const lock = proj.lockedTargetOnly ? proj.homing?.target : undefined;
    if (lock?.kind === 'enemy' && !ctx.enemies.some(e => e.uid === lock.uid && !e.dead && e.hp > 0)) {
      removeProjectile(proj);
      continue;
    }
    if (proj.homing) {
      const bridgeAllies = ctx.bridgeAssist?.allies;
      const finalAllies=finalAtakhanTargets(ctx);
      const alliesMap = finalAllies.length?Object.fromEntries(finalAllies.map(a=>[a.id,a])):bridgeAllies
        ? Object.fromEntries(
            Object.entries(bridgeAllies).map(([id, ally]) => [
              id,
              { x: ally.x - ally.w / 2, y: ally.y, w: ally.w, h: ally.h, defeated: ally.defeated, hp: ally.hp },
            ])
          )
        : undefined;
      const target = resolveHomingTarget(proj.homing.target, p, ctx.enemies, alliesMap)
        ?? (proj.homing.target.kind === 'ally' && p.hp > 0
          ? resolveHomingTarget({ kind: 'player' }, p, ctx.enemies)
          : undefined);
      if (target) steerHomingProjectile(proj, target, proj.homing.turnRate, dt);
    }
    const previousX = proj.x, previousY = proj.y;
    if(proj.yunaraWOrb)moveYunaraWOrb(ctx,proj,dt);
    else {proj.x += proj.vx * flightDt;proj.y += proj.vy * flightDt;}

    let removed = !w2&&proj.life <= 0;

    // Keep player wall behavior; bot walls also catch blockable projectile skills.
    if (!removed && (!proj.fromPlayer || blockableByBotWindWall(proj))) {
      for (const wall of ctx.windWalls) {
        if (Boolean(wall.owner) !== proj.fromPlayer) continue;
        if (w2 ? yunaraW2Touches(previousX,previousY,proj.x,proj.y,proj.radius,wall) : (
          (proj.fromPlayer||proj.atakhanEnergyShot ? Math.max(previousX, proj.x) : proj.x) + proj.radius >= wall.x &&
          (proj.fromPlayer||proj.atakhanEnergyShot ? Math.min(previousX, proj.x) : proj.x) - proj.radius <= wall.x + wall.w &&
          (proj.fromPlayer||proj.atakhanEnergyShot ? Math.max(previousY, proj.y) : proj.y) + proj.radius >= wall.y &&
          (proj.fromPlayer||proj.atakhanEnergyShot ? Math.min(previousY, proj.y) : proj.y) - proj.radius <= wall.y + wall.h
        )) {
          removed = true;
          if (!soundFX.playYasuoSfx('wBlock')) soundFX.playBlockProjectile();
          spawnBurst(ctx, proj.x, proj.y, '#5eead4', 10, 140);
          spawnFloatingText(ctx, proj.x, proj.y - 10, 'CHẶN!', '#5eead4', 0.85);
          if (ctx.dev.isDevMode) {
            pushDevLog(ctx, {
              sourceName: proj.sourceName || 'Đạn kẻ địch',
              targetName: 'Tường Gió (W)',
              direction:proj.fromPlayer?'outgoing':'incoming',sourceChampion:proj.fromPlayer?ctx.getChampion():proj.owner?.bot?.champion,targetChampion:'yasuo',damageKind:proj.damageKind,hpDamage:0,shieldAbsorbed:0,
              hitType: proj.isSkill ? 'skill' : 'basic',
              rawDamage: Math.round(proj.damage),
              finalDamage: 0,
              note: 'Chặn bởi Tường Gió (W)',
            });
          }
          break;
        }
      }
    }

    // Xin Zhao's R is a swept circular projectile barrier; no allied fire or inside-origin shot is swallowed.
    if(!removed&&!proj.bridgeAlly){
      const ringHit=findXinRingIntercept(ctx,proj.fromPlayer,{x:previousX,y:previousY},proj,proj.radius);
      if(ringHit){flashXinRingBlock(ctx,ringHit);removeProjectile(proj);continue;}
    }

    // Shen Spirit's Refuge dome blocks enemy projectiles
    if (!removed && !proj.fromPlayer && ctx.getChampion() === 'shen' && ctx.allyChampion.shenDomeTimer > 0) {
      const sx = p.x + p.w / 2;
      const sy = p.y + p.h * 0.45;
      if (Math.hypot(proj.x - sx, proj.y - sy) <= 78 + proj.radius) {
        removed = true;
        if (!soundFX.playIonianImpact('shen', 'wHit')) soundFX.playBlockProjectile();
        spawnBurst(ctx, proj.x, proj.y, '#93c5fd', 8, 130);
        spawnFloatingText(ctx, proj.x, proj.y - 10, 'CHẶN!', '#93c5fd', 0.85);
      }
    }

    if (!removed && proj.fromPlayer) {
      const dome = ctx.enemies.find(e => !e.dead && (e.bot?.ionian?.visual.shenDomeTimer ?? 0) > 0 &&
        Math.hypot(proj.x - (e.x + e.w / 2), proj.y - (e.y + e.h * .45)) <= 78 + proj.radius);
      if (dome) {
        removed = true;
        if (!soundFX.playIonianImpact('shen', 'wHit')) soundFX.playBlockProjectile();
        spawnBurst(ctx, proj.x, proj.y, '#93c5fd', 8, 130);
        spawnFloatingText(ctx, proj.x, proj.y - 10, 'CHẶN!', '#93c5fd', 0.85);
      }
    }

    // Friendly bridge casts share the real projectile renderer and collision, but
    // stay separate from player contribution, passive stacks and kill credit.
    if(proj.finalAtakhanAlly){
      const fight=ctx.finalAtakhan,boss=fight?.enemy;
      if(!fight||fight.phase!=='fight'||!boss||boss.dead)removed=true;
      if(!removed&&boss&&Math.max(previousX,proj.x)+proj.radius>=boss.x&&Math.min(previousX,proj.x)-proj.radius<=boss.x+boss.w&&
        Math.max(previousY,proj.y)+proj.radius>=boss.y&&Math.min(previousY,proj.y)-proj.radius<=boss.y+boss.h){
        finalAtakhanAllyHit(ctx,proj.finalAtakhanAlly,proj.damage,proj.sourceName,proj.damageKind);removed=true;
      }
      if(removed)removeProjectile(proj);
      continue;
    }
    if (proj.bridgeAlly) {
      const fight=ctx.bridgeAssist,boss=fight?.enemy,ally=fight?.allies?.[proj.bridgeAlly];
      if(!fight||!boss||boss.dead||!ally||ally.defeated||bridgeCinematicLocked(fight))removed=true;
      if(!removed&&boss&&Math.max(previousX,proj.x)+proj.radius>=boss.x&&Math.min(previousX,proj.x)-proj.radius<=boss.x+boss.w&&
        Math.max(previousY,proj.y)+proj.radius>=boss.y&&Math.min(previousY,proj.y)-proj.radius<=boss.y+boss.h){
        let count=1;
        if(rVolley){
          count=Math.max(1,ctx.projectiles.filter(q=>q.ireliaRVolleyVisual===rVolley&&q.life>0&&q.y+q.radius>=boss.y&&q.y-q.radius<=boss.y+boss.h).length);
          placeIreliaRVisual(ctx.slashArcs,rVolley,boss,{x:proj.x,y:proj.y});
        }
        onBridgeAllyProjectileHit(ctx,proj,count);
        if(proj.karmaMantraBlastDamage)queueKarmaBlast(ctx,{x:proj.x,y:proj.y,radius:100,damage:proj.karmaMantraBlastDamage,bridgeAlly:'karma'});
        removed=true;
      }
      if(removed)removeProjectile(proj);
      continue;
    }

    if(proj.yunaraWOrb){
      if(removed||resolveYunaraWOrb(ctx,proj,{x:previousX,y:previousY},dt))removeProjectile(proj);
      continue;
    }

    // Player-owned projectiles hit enemies (Karma basic/Q/Mantra, Irelia R blades)
    if (!removed && proj.fromPlayer) {
      const kind = proj.damageKind ?? (proj.style === 'orb' || proj.style === 'sunbolt' ? 'magic' : 'physical');
      const ordered = rVolley ? [...ctx.enemies].sort((a,b) => rVolley.facing > 0 ? a.x - b.x : b.x + b.w - a.x - a.w) : ctx.enemies;
      for (const e of ordered) {
        if (e.dead || (!proj.isSkill&&mercurialUntargetable(e,ctx.time)) || isYoneBotUntargetable(e) || ((proj.hextechFrost||proj.hextechRocketHits)&&((e.bot?.zed?.invulnerableUntil??0)>ctx.time||e.bridgeSkirmish&&!ctx.bridgeAssist?.opened)) || proj.hitIds?.has(e.uid) || (lock?.kind === 'enemy' && e.uid !== lock.uid)) continue;
        if (rVolley && e.bridgeSkirmish && !ctx.bridgeAssist?.opened) continue;
        if (w2 ? yunaraW2Touches(previousX,previousY,proj.x,proj.y,proj.radius,e) : (
          (rVolley ? Math.max(previousX,proj.x) : proj.x) + proj.radius >= e.x &&
          (rVolley ? Math.min(previousX,proj.x) : proj.x) - proj.radius <= e.x + e.w &&
          proj.y + proj.radius >= e.y &&
          proj.y - proj.radius <= e.y + e.h
        )) {
          proj.hitIds?.add(e.uid);
          if (proj.splashRadius && proj.splashRadius > 0) {
            if (proj.karmaMantraBlastDamage && (!e.bridgeSkirmish || ctx.bridgeAssist?.opened)) {
              queueKarmaBlast(ctx, { x: proj.x, y: proj.y, radius: proj.splashRadius, damage: proj.karmaMantraBlastDamage });
            }
            spawnBurst(ctx, proj.x, proj.y, proj.color, 18, 190);
            for (const target of ctx.enemies) {
              if (target.dead || isYoneBotUntargetable(target)) continue;
              const tx = target.x + target.w / 2;
              const ty = target.y + target.h / 2;
              if (Math.hypot(tx - proj.x, ty - proj.y) <= proj.splashRadius + Math.max(target.w, target.h) * 0.35) {
                if (proj.markOnHit && (!target.bridgeSkirmish || ctx.bridgeAssist?.opened)) target.ireliaMarkTimer = IRELIA_MARK_SECONDS;
                damageEnemy(
                  ctx, target, proj.damage, false, Boolean(proj.isSkill),
                  proj.sourceName || 'Kỹ năng', proj.isSkill ? 'skill' : 'basic', kind,
                  (deadEnemy) => handleEnemyDeath(ctx, deadEnemy), false, {ireliaPassive:proj.ireliaPassiveCast}
                );
              }
            }
            removed = true;
            break;
          }
          if (proj.markOnHit && !mercurialImmune(e,ctx.time) && (!e.bridgeSkirmish || ctx.bridgeAssist?.opened)) e.ireliaMarkTimer = IRELIA_MARK_SECONDS;
          if (rVolley) placeIreliaRVisual(ctx.slashArcs, rVolley, e, { x:rVolley.facing > 0 ? Math.max(previousX,e.x) : Math.min(previousX,e.x+e.w), y:proj.y });
          const rBladeHits = rVolley ? ctx.projectiles.filter(candidate => candidate.ireliaRVolleyVisual === rVolley &&
            candidate.life > 0 && candidate.y + candidate.radius >= e.y && candidate.y - candidate.radius <= e.y + e.h).length : 1;
          const rocketFactor=proj.hextechRocketHits?.has(e.uid)?.1:1;proj.hextechRocketHits?.add(e.uid);
          const yunara=proj.yunaraBasic;let yunaraLanded=false;
          const dealt=damageEnemy(
            ctx, e, proj.damage * rocketFactor * Math.max(1,rBladeHits), yunara?.critical??false, Boolean(proj.isSkill),
            proj.sourceName || 'Kỹ năng', proj.isSkill ? 'skill' : 'basic', kind,
            (deadEnemy) => handleEnemyDeath(ctx, deadEnemy), false, {ireliaPassive:proj.ireliaPassiveCast,itemActive:proj.hextechFrost||!!proj.hextechRocketHits,mixedBasicMagic:yunara?{damage:yunara.magic,onResolved:()=>{yunaraLanded=true;yunaraBasicResolved(ctx.allyChampion);ctx.hudVitalDirty=true;}}:undefined,allowRandomCrit:!yunara&&!proj.hextechFrost&&!proj.hextechRocketHits&&!proj.yunaraSlow,applyArmorPenBonus:!proj.hextechFrost&&!proj.hextechRocketHits}
          );
          if(yunaraLanded&&yunara?.empowered)for(const other of ctx.enemies.slice()){
            if(other!==e&&!other.dead&&Math.hypot(other.x+other.w/2-e.x-e.w/2,other.y+other.h/2-e.y-e.h/2)<85)damageEnemy(ctx,other,proj.damage*.38,false,false,'Q Kết Linh Thành Châu (lan)','skill','physical',dead=>handleEnemyDeath(ctx,dead),false,{allowRandomCrit:false,itemActive:true});
          }
          if(proj.yunaraSlow&&dealt>0&&!e.dead)applyHextechSlow(e,ctx.time,proj.yunaraSlow,1.5*crowdControlScale(e.bot?.devGear?.gear,e,ctx.time),false);
          if(proj.hextechFrost&&!e.dead)applyHextechSlow(e,ctx.time,.65,2*crowdControlScale(e.bot?.devGear?.gear,e,ctx.time),true);
          if (ctx.getChampion() === 'zed' && proj.sourceName === 'Zed') {
            (e.zedHitSources ??= new Set<string>()).add('Zed');
          }
          if (rVolley || !proj.piercing) {
            removed = true;
            break;
          }
        }
      }
    }

    // Hit Player
    if (!removed && !proj.fromPlayer && p.hp > 0 && !(w2&&proj.hitIds?.has(-1)) && (proj.isSkill||!mercurialUntargetable(p,ctx.time)) && !isYonePlayerUntargetable(ctx.getChampion(),ctx.yone.action)) {
      if (w2 ? yunaraW2Touches(previousX,previousY,proj.x,proj.y,proj.radius,p) : (
        (rVolley||proj.atakhanEnergyShot ? Math.max(previousX,proj.x) : proj.x) + proj.radius >= p.x &&
        (rVolley||proj.atakhanEnergyShot ? Math.min(previousX,proj.x) : proj.x) - proj.radius <= p.x + p.w &&
        proj.y + proj.radius >= p.y &&
        proj.y - proj.radius <= p.y + p.h
      )) {
        removed = !w2;
        if(w2)proj.hitIds?.add(-1);
        const kind = proj.damageKind ?? (proj.style === 'orb' || proj.style === 'sunbolt' ? 'magic' : 'physical');
        const ownerChampion = proj.owner?.bot?.champion;
        const impact = ownerChampion && isIonianAudioChampion(ownerChampion)
          ? ionianImpactCue(proj.sourceName ?? '', !proj.isSkill) : undefined;
        const rBladeHits = rVolley ? ctx.projectiles.filter(candidate => candidate.ireliaRVolleyVisual === rVolley &&
          candidate.life > 0 && candidate.y + candidate.radius >= p.y && candidate.y - candidate.radius <= p.y + p.h).length : 1;
        // Multiple shuriken from Zed's single cast share a hit set. Once the first
        // is accepted, the remaining shadows may land as part of that same strike.
        const zedSameStrike=ownerChampion==='zed'&&Boolean(proj.isSkill&&proj.hitIds?.has(-1));
        const extraCrit=ownerChampion==='karma'&&!proj.isSkill?getEquippedCritChanceBonus(proj.owner?.bot?.devGear?.gear):0;
        const critical=proj.preScaledCrit??proj.yunaraBasic?.critical??(extraCrit>0&&Math.random()<extraCrit);
        if(proj.hextechFrost&&proj.hitIds?.has(-1)){removeProjectile(proj);continue;}
        const rocketRepeat=!!proj.hextechRocketHits?.has(-1);
        const baseProjectileDamage=proj.damage+(proj.atakhanEnergyShot?p.hp*.02:0);
        const rawProjectileDamage=proj.owner?capFinalAtakhanRaw(ctx,proj.owner,baseProjectileDamage,p.maxHp,true):baseProjectileDamage;
        const hit = damagePlayer(ctx, rawProjectileDamage * (rocketRepeat?.1:1) * (critical&&!proj.preScaledCrit?CRITICAL_DAMAGE_MULTIPLIER:1) * Math.max(1,rBladeHits) * (ctx.dev.isDevMode&&zedSameStrike ? .6 : 1), proj.isSkill ? 'skill' : 'basic', proj.sourceName || 'Đạn kẻ địch', 'normal', critical&&!proj.preScaledCrit&&kind==='physical'?'crit':kind,
          critical||undefined, zedSameStrike||rocketRepeat||proj.atakhanEnergyShot, impact && ownerChampion && isIonianAudioChampion(ownerChampion) ? { champion: ownerChampion, impact } : undefined,false,proj.owner,proj.yunaraBasic?{damage:proj.yunaraBasic.magic,onResolved:()=>{if(proj.owner?.bot?.ionian)yunaraBasicResolved(proj.owner.bot.ionian.visual);}}:undefined,false,false,undefined,proj.hextechFrost||!!proj.hextechRocketHits);
        if(proj.atakhanEnergyShot&&hit!==null&&hit>0&&p.hp>0){applyAtakhanRend(p,ctx.time,5);ctx.hudVitalDirty=true;}
        if(proj.yunaraSlow&&hit!==null)applyHextechSlow(p,ctx.time,proj.yunaraSlow,1.5*crowdControlScale(ctx.save.ioniaGear,ctx.player,ctx.time),false);
        if(proj.hextechRocketHits&&hit!==null)proj.hextechRocketHits.add(-1);
        if(proj.hextechFrost&&hit!==null){proj.hitIds?.add(-1);applyHextechSlow(p,ctx.time,.65,2*crowdControlScale(ctx.save.ioniaGear,ctx.player,ctx.time),true);}
        if(hit!==null&&ownerChampion==='zed'&&proj.isSkill)proj.hitIds?.add(-1);
        const bot = proj.owner?.bot;
        if (hit !== null && hit > 0 && proj.ireliaPassiveCast && bot?.champion === 'irelia' && bot.ionian) {
          recordIreliaPassiveHit(bot.ionian.visual,proj.ireliaPassiveCast,true);
        }
        if (hit !== null && rVolley) placeIreliaRVisual(ctx.slashArcs, rVolley, p, { x:rVolley.facing > 0 ? Math.max(previousX,p.x) : Math.min(previousX,p.x+p.w), y:proj.y }, true);
        if (hit !== null && bot) {
          if (proj.markOnHit && bot.ionian && !mercurialImmune(p,ctx.time)) bot.ionian.marked = IRELIA_MARK_SECONDS;
        }
        if (proj.karmaMantraBlastDamage) {
          queueKarmaBlast(ctx, { x: proj.x, y: proj.y, radius: 125, damage: proj.karmaMantraBlastDamage, hostile: true,owner:proj.owner });
        }
      }
    }

    // Hit supporting bridge allies during active Atakhan skirmish
    if (!removed && !proj.fromPlayer && ctx.bridgeAssist?.opened && ctx.bridgeAssist.allies) {
      for (const id of ['irelia', 'shen', 'karma'] as const) {
        const ally = ctx.bridgeAssist.allies[id];
        if (!ally || ally.defeated || ally.hp <= 0) continue;
        const left = ally.x - ally.w / 2;
        if (
          proj.x + proj.radius >= left &&
          proj.x - proj.radius <= left + ally.w &&
          proj.y + proj.radius >= ally.y &&
          proj.y - proj.radius <= ally.y + ally.h
        ) {
          removed = true;
          const kind = proj.style === 'orb' || proj.style === 'sunbolt' ? 'magic' : 'physical';
          damageBridgeAlly(ctx, id, proj.damage, kind, proj.isSkill ? 'skill' : 'basic');
          if (rVolley) placeIreliaRVisual(ctx.slashArcs, rVolley, { x:left, y:ally.y, w:ally.w, h:ally.h }, proj, true, ally);
          break;
        }
      }
    }

    if(!removed&&!proj.fromPlayer)for(const ally of finalAtakhanTargets(ctx)){
      if((proj.atakhanEnergyShot?Math.max(previousX,proj.x):proj.x)+proj.radius>=ally.x&&(proj.atakhanEnergyShot?Math.min(previousX,proj.x):proj.x)-proj.radius<=ally.x+ally.w&&
        (proj.atakhanEnergyShot?Math.max(previousY,proj.y):proj.y)+proj.radius>=ally.y&&(proj.atakhanEnergyShot?Math.min(previousY,proj.y):proj.y)-proj.radius<=ally.y+ally.h){
        const amount=damageFinalAtakhanAlly(ctx,ally.id,proj.damage+(proj.atakhanEnergyShot?ally.hp*.02:0),proj.style==='orb'||proj.style==='sunbolt'?'magic':'physical',proj.owner,true);
        if(proj.atakhanEnergyShot&&amount>0&&ally.hp>0){applyAtakhanRend(ally,ctx.time,5);ctx.hudVitalDirty=true;}
        removed=true;break;
      }
    }
    if (removed || (w2&&proj.life<=1e-8)) {
      removeProjectile(proj);
    }
  }
  // Some siblings may already have advanced earlier in this frame. Remove
  // those too, so no flying blade can be drawn beyond the explosion.
  for (let i=ctx.projectiles.length-1;i>=0;i--) {
    if (ctx.projectiles[i].ireliaRVolleyVisual?.wallPlaced) ctx.projectiles.splice(i,1);
  }
}

export function updateDrops(ctx: GameEngineContext, dt: number): void {
  const region = REGIONS[ctx.save.currentRegion];
  const px = ctx.player.x + ctx.player.w / 2;
  const py = ctx.player.y + ctx.player.h;
  let collectedAny = false;
  const magnet=ctx.player.hp>0&&!ctx.dev.isDevMode&&!ctx.dev.practice&&isIoniaGearEquipped(ctx.save.ioniaGear,'arcaneHand');

  for (let i = ctx.drops.length - 1; i >= 0; i--) {
    const d = ctx.drops[i];
    d.life -= dt;
    if(magnet){
      const dx=px-d.x,dy=py-d.y,dist=Math.hypot(dx,dy);
      const step=Math.min(dist,Math.max(600,dist*3)*dt);
      if(dist>0){d.x+=dx/dist*step;d.y+=dy/dist*step;}
      d.life=Math.max(d.life,.5);
    }else{
    const prevY = d.y;
    d.vy = Math.min(720, d.vy + GRAVITY * 0.7 * dt);
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    d.vx *= 0.96;

    const minX = d.minX ?? 16;
    const maxX = d.maxX ?? (region.width - 16);
    if (d.x < minX) {
      d.x = minX;
      d.vx = 0;
    } else if (d.x > maxX) {
      d.x = maxX;
      d.vx = 0;
    }

    if (d.vy >= 0) {
      let landedY: number | undefined;
      for (const plat of region.platforms) {
        if (d.x >= plat.x + 6 && d.x <= plat.x + plat.w - 6 && prevY <= plat.y + 4 && d.y >= plat.y - 10) {
          if (landedY === undefined || plat.y < landedY) landedY = plat.y;
        }
      }
      if (landedY === undefined && d.floorY !== undefined && prevY <= d.floorY + 4 && d.y >= d.floorY - 10) {
        landedY = d.floorY;
      }
      if (landedY === undefined && d.floorY === undefined && prevY <= region.groundY + 4 && d.y >= region.groundY - 10) {
        landedY = region.groundY;
      }
      if (landedY !== undefined) {
        d.y = landedY - 10;
        d.vy = 0;
        d.vx = 0;
      }
    }

    }
    if (Math.hypot(px - d.x, py - d.y) <= 42) {
      if(d.kind==='stardust'){
        if(!ctx.dev.isDevMode&&!ctx.dev.practice){grantStardust(ctx.save,d.amount);
          spawnFloatingText(ctx,d.x,d.y-10,`+${d.amount} Bụi Sao`,'#c4b5fd',.85);}
      }else if(d.kind==='hextechCore'){
        if(!ctx.dev.isDevMode&&!ctx.dev.practice){grantHextechCores(ctx.save,d.amount);
          spawnFloatingText(ctx,d.x,d.y-10,`+${d.amount} Lõi Hextech`,'#67e8f9',.85);}
      }else{
        ctx.save.gold+=d.amount;
        spawnFloatingText(ctx,d.x,d.y-10,`+${d.amount} Vàng`,'#fbbf24',.85);
      }
      soundFX.playCoin();
      ctx.drops.splice(i, 1);
      collectedAny = true;
      continue;
    }

    if (d.life <= 0) {
      ctx.drops.splice(i, 1);
    }
  }

  if (collectedAny) {
    ctx.persistSave();
    ctx.emitHud();
  }
}

export function updateEffects(ctx: GameEngineContext, dt: number): void {
  for (let i = ctx.slashArcs.length - 1; i >= 0; i--) {
    ctx.slashArcs[i].life -= dt;
    if (ctx.slashArcs[i].life <= 0) ctx.slashArcs.splice(i, 1);
  }

  for (let i = ctx.particles.length - 1; i >= 0; i--) {
    const pt = ctx.particles[i];
    pt.life -= dt;
    pt.vy += pt.gravity * dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    if (pt.life <= 0) ctx.particles.splice(i, 1);
  }

  for (let i = ctx.floatingTexts.length - 1; i >= 0; i--) {
    const ft = ctx.floatingTexts[i];
    ft.life -= dt;
    ft.y += ft.vy * dt;
    if (ft.life <= 0) ctx.floatingTexts.splice(i, 1);
  }
}