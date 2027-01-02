import {soundFX} from '../audio';
import {capFinalAtakhanRaw,damageFinalAtakhanAlly,finalAtakhanTargets,isFinalAtakhanBoss,FINAL_ATAKHAN_BOUNDS,type FinalAllyId} from './finalAtakhan';
import {applyAtakhanRend,ATAKHAN_REND_AURA_RANGE,ATAKHAN_REND_AURA_SECONDS,type AtakhanRendCarrier} from './atakhanRend';
import {getEnemyMoveSpeed} from './encounterBalance';
import { atakhanPhaseAt, bridgeArenaBounds } from './bridgeBossPhases';
import { karmaWireBlocked } from './karmaWindWall';
import { getEnemyOffense } from './encounterBalance';
import type { AtakhanAction, EnemyEntity } from '../types';
import { ENEMY_TEMPLATES, REGIONS } from '../worldData';
import { areAllBridgeAlliesDefeated, damageBridgeAlly, startBridgeCollapse, type BridgeAllyId } from './bridgeEncounter';
import { addShake, damagePlayer, knockupDuelPlayer, spawnBurst, spawnFloatingText } from './combat';
import type { GameEngineContext } from './context';
import type { HomingTarget } from './homingProjectile';
import { canStepInDirection } from './terrainAwareness';

export const ATAKHAN_SKILLS = {
  cleave: { name: 'VUỐT HỦY DIỆT', windup: .7, power: 1.3 },
  volley: { name: 'HẮC CẦU', windup: .85, power: .9 },
  rupture: { name: 'GAI HUYẾT SẮC', windup: 1.05, power: 1.5 },
  dive: { name: 'BỔ NHÀO HUYẾT ẢNH', windup: 1.17, power: 1.28 },
  energy:{name:'BẮN NĂNG LƯỢNG',windup:.5,power:1},
  rings:{name:'VÒNG HỦY DIỆT',windup:.5,power:1},
} as const;
const RANGED_ROTATION = ['volley', 'rupture'] as const;
const RECOVERY = .65;
// Voice lines are throttled per encounter; never queue dialogue during cinematics.
const voiceAt=new WeakMap<EnemyEntity,number>();
export function playAtakhanCombatVoice(ctx:GameEngineContext,e:EnemyEntity,kind:AtakhanAction['kind']){
 if(isFinalAtakhanBoss(ctx,e)&&ctx.finalAtakhan?.phase!=='fight')return;
 const next=voiceAt.get(e);
 if(next===undefined){voiceAt.set(e,ctx.time+5);soundFX.playAtakhanVoice(isFinalAtakhanBoss(ctx,e)?'intro':'aggro');soundFX.playAtakhanSfx('aggro');}
 else if(ctx.time>=next){voiceAt.set(e,ctx.time+5);soundFX.playAtakhanVoice(kind==='cleave'?'basic':'cast');}
}
export const ATAKHAN_ENERGY={windup:.5,channelDuration:1.75,count:4,range:460,speed:840} as const;
export const ATAKHAN_RINGS={windup:.5,channelDuration:2.75,count:8,startRadius:420,endRadius:105,width:70,height:90,cooldown:7.5} as const;
export function atakhanEnergyOrigin(originX:number,originY:number,facing:1|-1,bodyH:number){return{x:originX+facing*bodyH*.92,y:originY-bodyH*.82};}
export function atakhanRingRadius(index:number):number{
 const i=Math.max(0,Math.min(ATAKHAN_RINGS.count-1,index));
 return ATAKHAN_RINGS.startRadius-(ATAKHAN_RINGS.startRadius-ATAKHAN_RINGS.endRadius)*i/(ATAKHAN_RINGS.count-1);
}
/** A side-scrolling ring is two locked edge bands, not a filled rectangle.
 * The interior/exterior are safe; a sufficiently high jump clears the band. */
export function atakhanRingZones(x:number,y:number,index:number):AtakhanAction['zones']{
 const radius=atakhanRingRadius(index),w=ATAKHAN_RINGS.width;
 return [-1,1].map(side=>({x:x+side*radius-w/2,y:y-ATAKHAN_RINGS.height,w,h:ATAKHAN_RINGS.height}));
}
export function atakhanBeastBase(level:number,skill:'energy'|'rings'):number{
 const t=(Math.max(1,Math.min(18,level))-1)/17;
 return skill==='energy'?25.5+(68-25.5)*t:60+(160-60)*t;
}
export function usesAtakhanBeastKit(ctx:GameEngineContext,e:EnemyEntity):boolean{
 return e.kind==='boss_azakana'&&(isFinalAtakhanBoss(ctx,e)||(!e.bridgeSkirmish&&ctx.dev.isDevMode&&!ctx.dev.practice&&ctx.dev.bossScenarioId!=='boss_azakana'));
}


export interface AtakhanTarget {
  kind: 'player' | 'ally';
  allyId?: BridgeAllyId|FinalAllyId;
  x: number;
  y: number;
  bottomY: number;
  dist: number;
}

export function selectAtakhanTarget(ctx: GameEngineContext, e: EnemyEntity): AtakhanTarget | null {
  const ex = e.x + e.w / 2;
  const ey = e.y + e.h / 2;
  let best: AtakhanTarget | null = null;

  const p = ctx.player;
  if (p.hp > 0) {
    const px = p.x + p.w / 2;
    const py = p.y + p.h / 2;
    best = { kind: 'player', x: px, y: py, bottomY: p.y + p.h, dist: Math.hypot(px - ex, py - ey) };
  }

  if (e.bridgeSkirmish && ctx.bridgeAssist?.opened && ctx.bridgeAssist.allies) {
    for (const id of ['irelia', 'shen', 'karma'] as const) {
      const ally = ctx.bridgeAssist.allies[id];
      if (!ally || ally.defeated || ally.hp <= 0) continue;
      const ax = ally.x;
      const ay = ally.y + ally.h / 2;
      const dist = Math.hypot(ax - ex, ay - ey);
      if (!best || dist < best.dist) {
        best = { kind: 'ally', allyId: id, x: ax, y: ay, bottomY: ally.y + ally.h, dist };
      }
    }
  }

  if(isFinalAtakhanBoss(ctx,e))for(const ally of finalAtakhanTargets(ctx)){
    const ax=ally.x+ally.w/2,ay=ally.y+ally.h/2,dist=Math.hypot(ax-ex,ay-ey);
    if(!best||dist<best.dist)best={kind:'ally',allyId:ally.id,x:ax,y:ay,bottomY:ally.y+ally.h,dist};
  }
  return best;
}

export function cancelAtakhanAttack(e: EnemyEntity): void {
  if (!e.atakhanAction) return;
  e.atakhanAction = undefined;
  e.atakhanFlightPose = undefined;
  e.aiState = 'recover';
  e.aiTimer = RECOVERY;
  e.attackCooldown = Math.max(e.attackCooldown, RECOVERY);
  e.vx = 0;
}

export function beginAtakhanAttack(
  ctx: GameEngineContext,
  e: EnemyEntity,
  kind: AtakhanAction['kind'],
  targetOverride?: AtakhanTarget,
): void {
  if((kind==='energy'||kind==='rings')&&!usesAtakhanBeastKit(ctx,e))return;
  const target = targetOverride ?? selectAtakhanTarget(ctx, e);
  if (!target) return;
  const originX = e.x + e.w / 2;
  const originY = e.y + e.h;
  const readsMovement = usesBridgeTactics(ctx,e) && kind === 'rupture' && target.kind === 'player' && ctx.player.onGround;
  const lead = readsMovement ? Math.max(-66,Math.min(66,ctx.player.vx * .22)) : 0;
  const targetX = target.x + lead;
  const facing = targetX >= originX ? 1 : -1;
  const phase = isFinalAtakhanBoss(ctx,e)?finalPhase(ctx,e):usesBridgeTactics(ctx,e) ? (ctx.bridgeAssist?.phase ?? atakhanPhaseAt(e.hp,e.maxHp)) : undefined;
  const enraged = phase === undefined ? e.hp <= e.maxHp * .5 : phase === 3;
  const beast=usesAtakhanBeastKit(ctx,e)&&(kind==='cleave'||kind==='energy'||kind==='rings');
  let zones: AtakhanAction['zones'] = [];
  let diveToX:number|undefined;
  if (kind === 'cleave') {
    zones.push({ x: originX + (facing > 0 ? 0 : -170), y: originY - 102, w: 170, h: 102 });
  } else if (kind === 'dive') {
    const bounds = isFinalAtakhanBoss(ctx,e)?FINAL_ATAKHAN_BOUNDS:bridgeArenaBounds(ctx.bridgeAssist);
    const range = 92;
    diveToX = bounds ? Math.max(bounds.left+range,Math.min(bounds.right-range,targetX)) : targetX;
    zones.push({x:diveToX-range,y:originY-106,w:range*2,h:106});
    e.atakhanDiveReadyAt = ctx.time + (phase===3 ? 5.0 : 7.1);
    e.atakhanFlightPose = 'lift';
  } else if(kind==='rings'){
    zones=atakhanRingZones(originX,originY,0);
    e.atakhanRingsReadyAt=ctx.time+ATAKHAN_RINGS.cooldown;
  } else if (kind === 'rupture') {
    // Lock to the platform below the target, so jumping never lifts the ground hazard.
    const region = REGIONS[ctx.save.currentRegion];
    const surfaces = region.platforms.filter(plat => targetX >= plat.x && targetX <= plat.x + plat.w &&
      plat.y >= target.bottomY - 10);
    const ground = surfaces.length ? Math.min(...surfaces.map(plat => plat.y)) : region.groundY;
    const offsets = enraged ? [-144, 0, 144] : phase===2 ? [0, facing*120] : [0];
    for (const offset of offsets) {
      const x = Math.max(0, Math.min(region.width - 84, targetX + offset - 42));
      zones.push({ x, y: ground - 80, w: 84, h: 80 });
    }
  }
  const targetRef: AtakhanAction['targetRef'] = target.kind === 'ally' && target.allyId
    ? { kind: 'ally', id: target.allyId }
    : { kind: 'player' };
  e.facing = facing;
  e.vx = 0;
  e.aiState = 'windup';
  e.atakhanLastMove = kind;
  e.aiTimer = ATAKHAN_SKILLS[kind].windup;
  const mouth=atakhanEnergyOrigin(originX,originY,facing,e.h);
  e.atakhanAction = {
    kind, elapsed: 0, windup: e.aiTimer, facing, originX, originY,
    angle: kind==='energy'?Math.atan2(target.y-mouth.y,facing*Math.max(24,(targetX-mouth.x)*facing)):
      Math.atan2(target.y - (originY - e.h / 2), targetX - originX),
    zones, enraged, resolved: false, targetRef,diveToX,beast,
    ...(kind==='energy'||kind==='rings'?{channelDuration:kind==='energy'?ATAKHAN_ENERGY.channelDuration:ATAKHAN_RINGS.channelDuration,pulseIndex:0,nextPulseAt:.5}:{}),
    ...(kind==='rings'?{ringRadius:ATAKHAN_RINGS.startRadius,ringWidth:ATAKHAN_RINGS.width}:{}),
  };
  playAtakhanCombatVoice(ctx,e,kind);
  soundFX.playAtakhanSfx(kind==='cleave'?'claw':kind==='energy'||kind==='volley'?'energy_cast':'ring_cast');
}

// Structural damage is measured in bridge-integrity percentage points, not champion HP.
// Keep the existing time pressure, and add an impact only for a resolved strike on the deck.
const BRIDGE_STRIKE_INTEGRITY = { cleave: 1.65, rupture: 1.35, dive: 3.1 } as const;
const BRIDGE_MAX_STRIKE_INTEGRITY = 3.5;

function damageBridgeFromStrike(ctx: GameEngineContext, e: EnemyEntity, a: AtakhanAction): void {
  const fight = ctx.bridgeAssist;
  if (a.kind === 'volley'||a.kind==='energy'||a.kind==='rings' || !usesBridgeTactics(ctx,e) || !fight || fight.enemy !== e ||
      !fight.phase || fight.phaseScene || fight.collapse || e.dead ||
      fight.bridgeIntegrity === undefined) return;
  const deck = REGIONS.ionia_bridge.platforms.find(platform => platform.style === 'bridge');
  if (!deck) return;
  const impacts = a.zones.filter(z =>
    z.x < deck.x + deck.w && z.x + z.w > deck.x &&
    z.y < deck.y + deck.h && z.y + z.h >= deck.y - 2
  ).length;
  if (!impacts) return;
  // Multizone ruptures in later phases hit more of the bridge, with a cap per cast.
  const loss = Math.min(BRIDGE_MAX_STRIKE_INTEGRITY, BRIDGE_STRIKE_INTEGRITY[a.kind] * impacts);
  fight.bridgeIntegrity = Math.max(0, fight.bridgeIntegrity - loss);
  ctx.hudVitalDirty = true;
  if (fight.bridgeIntegrity <= 1e-6) startBridgeCollapse(ctx);
}

const intersects=(body:{x:number;y:number;w:number;h:number},zones:AtakhanAction['zones'])=>zones.some(z=>body.x+body.w>z.x&&body.x<z.x+z.w&&body.y+body.h>z.y&&body.y<z.y+z.h);
function beastDamageZone(ctx:GameEngineContext,e:EnemyEntity,a:AtakhanAction,kind:'cleave'|'rings'){
 const ring=kind==='rings',p=ctx.player,stacks=ring?5:1,damageKind=ring?'magic':'physical';
 let contacted=false;
 const raw=(hp:number)=>ring?atakhanBeastBase(e.level??ctx.save.level,'rings')+.08*hp:getEnemyOffense(e,'physical')+.03*hp;
 if(p.hp>0&&intersects(p,a.zones)){
   contacted=true;
   // Distinct rings are separate damage events, not an accidental multi-hit
   // from one ring's two edge bands. Ring-specific cap avoids burst lockouts.
   const hit=damagePlayer(ctx,capFinalAtakhanRaw(ctx,e,raw(p.hp),p.maxHp,false,ring),'skill',e.name,'normal',damageKind,false,ring,undefined,ring,e);
   if(hit!==null&&hit>0&&p.hp>0){applyAtakhanRend(p,ctx.time,stacks);ctx.hudVitalDirty=true;}
 }
 if(isFinalAtakhanBoss(ctx,e))for(const ally of finalAtakhanTargets(ctx))if(intersects(ally,a.zones)){
  contacted=true;
  if(damageFinalAtakhanAlly(ctx,ally.id,raw(ally.hp),damageKind,e,false,ring)>0&&ally.hp>0){applyAtakhanRend(ally,ctx.time,stacks);ctx.hudVitalDirty=true;}
 }
 if((ring&&((a.pulseIndex??0)===0||(a.pulseIndex??0)===4))||(!ring&&contacted))soundFX.playAtakhanSfx(ring?'ring_hit':'hit');
 for(const z of a.zones)spawnBurst(ctx,z.x+z.w/2,z.y+z.h-8,'#fb7185',ring?5:12,ring?80:145);
}
/** Emit once per pulse index even if a simulation frame crosses multiple
 * thresholds (fast-forward or Dev test). Shots are ballistic, never homing. */
function updateBeastChannel(ctx:GameEngineContext,e:EnemyEntity,a:AtakhanAction,dt:number){
 const energy=a.kind==='energy',spec=energy?ATAKHAN_ENERGY:ATAKHAN_RINGS;
 a.elapsed+=dt;e.vx=0;e.facing=a.facing;
 let index=a.pulseIndex??0;
 while(index<spec.count&&a.elapsed+1e-8>=a.windup+spec.channelDuration*index/spec.count){
  if(energy){
   soundFX.playAtakhanSfx('energy_shot');
   const {x,y}=atakhanEnergyOrigin(a.originX,a.originY,a.facing,e.h);
   ctx.projectiles.push({owner:e,x,y,vx:Math.cos(a.angle)*ATAKHAN_ENERGY.speed,vy:Math.sin(a.angle)*ATAKHAN_ENERGY.speed,
    radius:13,damage:atakhanBeastBase(e.level??ctx.save.level,'energy'),damageKind:'magic',color:'#fb7185',glowColor:'#e11d48',
    fromPlayer:false,life:ATAKHAN_ENERGY.range/ATAKHAN_ENERGY.speed,style:'orb',isSkill:true,sourceName:e.name,
    atakhanEnergyShot:true,atakhanEnergyIndex:index});
  }else{
   a.pulseIndex=index;
   a.ringRadius=atakhanRingRadius(index);a.zones=atakhanRingZones(a.originX,a.originY,index);
   beastDamageZone(ctx,e,a,'rings');
  }
  index++;a.pulseIndex=index;
 }
 if(index<spec.count){a.nextPulseAt=a.windup+spec.channelDuration*index/spec.count;
  if(!energy){a.ringRadius=atakhanRingRadius(index);a.zones=atakhanRingZones(a.originX,a.originY,index);}
 }else{a.resolved=true;a.nextPulseAt=undefined;a.zones=[];}
 e.aiState=a.elapsed<a.windup?'windup':a.resolved?'recover':'attack';
 e.aiTimer=Math.max(0,(a.resolved?a.windup+spec.channelDuration+RECOVERY:a.nextPulseAt??a.windup)-a.elapsed);
 if(a.elapsed>=a.windup+spec.channelDuration+RECOVERY){
  e.atakhanAction=undefined;e.aiState='patrol';e.attackCooldown=energy?.8:1.0;
 }
}
function tickBeastAura(ctx:GameEngineContext,e:EnemyEntity){
 if(!usesAtakhanBeastKit(ctx,e)||!e.bossEngaged)return;
 const timers=e.atakhanAuraTicks??={};
 const nearby=(a:{x:number;y:number;w:number;h:number;hp:number})=>a.hp>0&&Math.hypot(a.x+a.w/2-e.x-e.w/2,a.y+a.h/2-e.y-e.h/2)<=ATAKHAN_REND_AURA_RANGE;
 const apply=(id:'player'|FinalAllyId,a:AtakhanRendCarrier&{x:number;y:number;w:number;h:number;hp:number})=>{
  if(!nearby(a)){delete timers[id];return;}
  const next=timers[id]??(timers[id]=ctx.time+ATAKHAN_REND_AURA_SECONDS);
  if(ctx.time+1e-8>=next){const count=1+Math.floor((ctx.time-next)/ATAKHAN_REND_AURA_SECONDS);
   timers[id]=next+count*ATAKHAN_REND_AURA_SECONDS;applyAtakhanRend(a,ctx.time,count);ctx.hudVitalDirty=true;
  }
 };
 apply('player',ctx.player);
 if(isFinalAtakhanBoss(ctx,e))for(const a of finalAtakhanTargets(ctx))apply(a.id,a);
}
function resolveAttack(ctx: GameEngineContext, e: EnemyEntity, a: AtakhanAction): void {
  const spec = ATAKHAN_SKILLS[a.kind];
  if(a.beast&&a.kind==='cleave'){beastDamageZone(ctx,e,a,'cleave');return;}
  if (a.kind === 'volley') {
    soundFX.playAtakhanSfx('energy_shot');
    const count = a.enraged ? 5 : 3;
    const speed = a.enraged ? 410 : 370;
    const homingTarget: HomingTarget = a.targetRef ?? { kind: 'player' };
    for (let i = 0; i < count; i++) {
      const angle = a.angle + (i - (count - 1) / 2) * .25;
      ctx.projectiles.push({
        owner:e,
        x: a.originX, y: a.originY - e.h / 2,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        radius: 9, damage: getEnemyOffense(e, 'magic') * spec.power, color: '#fb7185', glowColor: '#be123c',
        fromPlayer: false, life: 2.2, style: 'orb', isSkill: true,
        homing: { target: homingTarget, turnRate: 1.6 },
        sourceName: e.name,
      });
    }
  } else {
    soundFX.playAtakhanSfx(a.kind==='cleave'?'hit':'ring_hit');
    const damageKind = a.kind === 'rupture' || a.kind === 'dive' ? 'magic' : 'physical';
    const damage = getEnemyOffense(e, damageKind) * spec.power;
    const p = ctx.player;
    if (p.hp > 0 && a.zones.some(z => p.x + p.w > z.x && p.x < z.x + z.w &&
      p.y + p.h > z.y && p.y < z.y + z.h)) {
      const dealt = damagePlayer(ctx, capFinalAtakhanRaw(ctx,e,damage,p.maxHp), 'skill', e.name, 'normal', damageKind,false,false,undefined,false,e);
      if ((a.kind === 'rupture' || a.kind === 'dive') && dealt !== null && dealt > 0 && p.hp > 0) {
        knockupDuelPlayer(ctx);
      }
    }
    if (e.bridgeSkirmish && ctx.bridgeAssist?.opened && ctx.bridgeAssist.allies) {
      for (const id of ['irelia', 'shen', 'karma'] as const) {
        const ally = ctx.bridgeAssist.allies[id];
        if (!ally || ally.defeated || ally.hp <= 0) continue;
        const left = ally.x - ally.w / 2;
        if (a.zones.some(z => left + ally.w > z.x && left < z.x + z.w &&
          ally.y + ally.h > z.y && ally.y < z.y + z.h)) {
          damageBridgeAlly(ctx, id, damage, damageKind);
        }
      }
    }
    if(isFinalAtakhanBoss(ctx,e))for(const ally of finalAtakhanTargets(ctx))
      if(a.zones.some(z=>ally.x+ally.w>z.x&&ally.x<z.x+z.w&&ally.y+ally.h>z.y&&ally.y<z.y+z.h))
        damageFinalAtakhanAlly(ctx,ally.id,damage,damageKind,e);
    for (const z of a.zones) spawnBurst(ctx, z.x + z.w / 2, z.y + z.h - 10, '#fb7185', 12, 145);
    damageBridgeFromStrike(ctx,e,a);
  }
}

function finalPhase(ctx:GameEngineContext,e:EnemyEntity):2|3 {return (ctx.finalAtakhan?.elapsed??0)>=25||e.hp<e.maxHp*.6?3:2;}

function usesBridgeTactics(ctx:GameEngineContext,e:EnemyEntity):boolean {
  return (!ctx.dev.isDevMode||ctx.dev.bossScenarioId==='boss_azakana') && ctx.save.currentRegion === 'ionia_bridge' &&
    Boolean(e.bridgeSkirmish && ctx.bridgeAssist?.opened);
}

export function chooseAtakhanMove(ctx:GameEngineContext,e:EnemyEntity,target:AtakhanTarget): AtakhanAction['kind'] {
  const origin={x:e.x+e.w/2,y:e.y+e.h/2};
  const close=Math.abs(target.x-origin.x)<=155 && Math.abs(target.y-origin.y)<=100;
  if(usesAtakhanBeastKit(ctx,e)){
    const ringsReady=(e.atakhanRingsReadyAt??0)<=ctx.time;
    // Alternate melee and directional streams; ring cooldown is independent
    // and never allows rapid repeated casts.
    if(ringsReady&&e.atakhanLastMove==='energy')return 'rings';
    if(close&&e.atakhanLastMove!=='cleave')return 'cleave';
    if(!close&&ringsReady&&e.atakhanLastMove==='rings')return 'energy';
    return 'energy';
  }
  const next=RANGED_ROTATION[(e.atakhanMoveIndex ?? 0)%RANGED_ROTATION.length];
  if (!usesBridgeTactics(ctx,e)&&!isFinalAtakhanBoss(ctx,e)) return close ? 'cleave' : next;
  const phase=isFinalAtakhanBoss(ctx,e)?finalPhase(ctx,e):ctx.bridgeAssist?.phase ?? atakhanPhaseAt(e.hp,e.maxHp);
  const region=REGIONS[ctx.save.currentRegion];
  const groundTarget=region.platforms.some(floor=>target.x>=floor.x && target.x<=floor.x+floor.w &&
    Math.abs(floor.y-target.bottomY)<=70);
  const fromPlayerWall=ctx.windWalls.filter(wall=>wall.life>.22);
  const protectedLane=karmaWireBlocked(fromPlayerWall,origin,target,false);
  const dx=Math.abs(target.x-origin.x);
  if (phase>=2 && groundTarget && dx>=132 && dx<=430 && e.atakhanLastMove !== 'dive' &&
      (e.atakhanDiveReadyAt ?? 0) <= ctx.time && (!protectedLane || phase===3)) return 'dive';
  if (close) return phase>=2 && groundTarget && e.atakhanLastMove === 'cleave' ? 'rupture' : 'cleave';
  if (groundTarget && protectedLane) return 'rupture';
  if (!groundTarget && next === 'rupture') return 'volley';
  if (next === e.atakhanLastMove) return next === 'volley' && groundTarget ? 'rupture' : 'volley';
  return next;
}

/** Runs only after the bridge introduction has returned control to the player. */
export function updateAtakhanCombat(ctx: GameEngineContext, e: EnemyEntity, dt: number): void {
  if (ctx.bridgeAssist?.enemy===e && (ctx.bridgeAssist.phaseScene || ctx.bridgeAssist.collapse)) return;
  if (e.dead || ctx.player.hp <= 0 || (ctx.dev.isDevMode && (ctx.dev.panelOpen || !ctx.dev.enemyAiActive))) {
    cancelAtakhanAttack(e);
    e.aggroAlert = false;
    e.vx = 0;
    return;
  }
  tickBeastAura(ctx,e);
  if ((e.atakhanDodgeCd ?? 0) > 0) {
    e.atakhanDodgeCd = Math.max(0, (e.atakhanDodgeCd ?? 0) - dt);
  }
  const phase = isFinalAtakhanBoss(ctx,e)?finalPhase(ctx,e):usesBridgeTactics(ctx,e) ? (ctx.bridgeAssist?.phase ?? atakhanPhaseAt(e.hp,e.maxHp)) : undefined;
  const enraged = phase === undefined ? e.hp <= e.maxHp * .5 : phase === 3;
  if (enraged && !e.atakhanEnragedNotified && e.bossEngaged) {
    e.atakhanEnragedNotified = true;
    spawnFloatingText(ctx, e.x + e.w / 2, e.y - 24, 'CUỒNG NỘ!', '#fb7185', 1.15, true, 'status');
    spawnBurst(ctx, e.x + e.w / 2, e.y + e.h / 2, '#be123c', 18, 190);
  }

  const a = e.atakhanAction;
  if (a) {
    e.aggroAlert = a.targetRef?.kind === 'player';
    if(a.beast&&(a.kind==='energy'||a.kind==='rings')){updateBeastChannel(ctx,e,a,dt);return;}
    e.vx = 0;
    e.facing = a.facing;
    a.elapsed += dt;
    if (a.kind === 'dive' && !a.resolved && a.diveToX !== undefined) {
      const shape=sampleAtakhanDive(a.elapsed/a.windup,a.originX,a.originY,a.diveToX);
      e.x=shape.x-e.w/2;
      e.y=shape.footY-e.h;
      e.vy=0;
      e.onGround=shape.stage===undefined;
      e.atakhanFlightPose=shape.stage;
    }
    if (!a.resolved && a.elapsed >= a.windup) {
      a.resolved = true;
      resolveAttack(ctx, e, a);
      if (ctx.bridgeAssist?.enemy === e && ctx.bridgeAssist.collapse) return;
      if(a.kind==='dive') {
        e.atakhanFlightPose=undefined;
        addShake(ctx,12,.28);
        if(ctx.bridgeAssist?.enemy===e) ctx.bridgeAssist.introImpactThisTick=true;
        spawnBurst(ctx,e.x+e.w/2,e.y+e.h-3,'#fb7185',26,230);
      }
      e.attackCooldown = a.enraged ? .95 : 1.35;
    }
    e.aiState = a.resolved ? 'recover' : 'windup';
    e.aiTimer = Math.max(0, (a.resolved ? a.windup + RECOVERY : a.windup) - a.elapsed);
    if (a.elapsed >= a.windup + RECOVERY) {
      e.atakhanAction = undefined;
      e.aiState = 'patrol';
    }
    return;
  }
  if (e.aiState === 'recover' && e.aiTimer > 0) {
    e.aiTimer = Math.max(0, e.aiTimer - dt);
    e.vx = 0;
    return;
  }
  // Yone-bot-inspired dodge jump against incoming Yasuo Q3 tornadoes.
  if (e.onGround && (e.atakhanDodgeCd ?? 0) <= 0) {
    const ex = e.x + e.w / 2;
    const inbound = ctx.tornadoes.some((tor) => {
      if (tor.owner || tor.vx === 0) return false;
      const distX = ex - tor.x;
      const approaching = (tor.vx > 0 && distX > 0 && distX < 210) || (tor.vx < 0 && distX < 0 && distX > -210);
      return approaching && Math.abs(tor.y - (e.y + e.h - 24)) < 90;
    });
    if (inbound) {
      e.atakhanDodgeCd = enraged ? 2.2 : 3.2;
      e.vy = -580;
      e.onGround = false;
      spawnFloatingText(ctx, ex, e.y - 18, 'NÉ ĐÒN!', '#fda4af', .82, false, 'status');
      return;
    }
  }
  const target = selectAtakhanTarget(ctx, e);
  if (!target) { e.aggroAlert = false; e.vx = 0; return; }
  const dx = target.x - (e.x + e.w / 2);
  const dy = target.y - (e.y + e.h / 2);
  e.facing = dx >= 0 ? 1 : -1;
  e.aiState = 'chase';
  const ignoreLeash = isFinalAtakhanBoss(ctx,e)||Boolean(e.bridgeSkirmish && areAllBridgeAlliesDefeated(ctx.bridgeAssist));
  e.aggroAlert = target.kind === 'player' && (ignoreLeash || target.dist <= 560);
  if ((!ignoreLeash && Math.hypot(dx, dy) > 560) || !e.onGround) { e.vx = 0; return; }
  e.bossEngaged = true;
  const kind = chooseAtakhanMove(ctx,e,target);
  const inRange = Math.abs(dx) < (kind === 'cleave' ? 155 : 460) && Math.abs(dy) < 240;
  if (inRange && e.attackCooldown <= 0) {
    beginAtakhanAttack(ctx, e, kind, target);
    if (kind !== 'cleave') e.atakhanMoveIndex = (e.atakhanMoveIndex ?? 0) + 1;
  } else {
    const region = REGIONS[ctx.save.currentRegion];
    const wantsMove = Math.abs(dx) > (kind === 'cleave' ? 120 : 320);
    const canAdvance = wantsMove && canStepInDirection(region, e.x + e.w / 2, e.y + e.h, e.w, e.facing, 6);
    const speedScale = enraged ? 1.4 : 1.15;
    e.vx = canAdvance ? e.facing * getEnemyMoveSpeed(e) * speedScale : 0;
  }
}


export function sampleAtakhanDive(progress:number,fromX:number,floor:number,toX:number) {
  const t=Math.max(0,Math.min(1,progress));
  const advance=Math.max(0,Math.min(1,(t-.10)/.90));
  const ease=advance*advance*(3-2*advance);
  const height=t<.38 ? 245*Math.sin(t/.38*Math.PI/2) : t<.61 ? 245 : 245*(1-((t-.61)/.39)**2.15);
  const stage = t>=1 ? undefined : t<.36 ? 'lift' : t<.62 ? 'glide' : 'dive';
  return {x:fromX+(toX-fromX)*ease,footY:floor-height,stage} as const;
}
