import {mercurialImmune} from '../systems/mercurialState';
import {healingScale} from '../systems/grievousWounds';
import {getEnemyMoveSpeed} from '../systems/encounterBalance';
/** Reusable boss kit; does not register Darius as a playable champion. */
import type {EnemyEntity,RegionDef} from '../types';
import type {GameEngineContext} from '../systems/context';
import {damagePlayer,spawnBurst,spawnFloatingText} from '../systems/combat';
import {crowdControlScale} from '../systems/bootEffects';
import {intersectsSolidTerrain,limitSkillTravelX} from '../systems/skillTerrain';
import {canStepInDirection,getWalkableSpanAt} from '../systems/terrainAwareness';
import {REGIONS,ENEMY_TEMPLATES} from '../worldData';
import {isYonePlayerUntargetable} from '../yone';
export const DARIUS={bleedMax:5,bleedDuration:5,bleedTick:1,bleedRatio:.12,fullAdBonus:.25,
 q:{windup:.65,recovery:.35,cd:6,innerX:80,innerY:48,outerX:160,outerY:90,innerRatio:.70,outerRatio:1.40,healMissing:.08},
 w:{windup:.30,recovery:.30,cd:5,range:112,ratio:1.15,slowScale:.55,slowSeconds:1},
 e:{windup:.50,recovery:.25,cd:9,range:250,angle:35*Math.PI/180,pull:.35,stun:.40},
 r:{windup:.65,recovery:.45,cd:18,range:200,baseRatio:.75,stackRatio:.15},
 basic:{windup:.28,recovery:.25,cd:1.45,range:100,ratio:1}
} as const;
type Body={x:number;y:number;w:number;h:number};
export type DariusMove='basic'|'q'|'w'|'e'|'r';
export interface DariusAction {move:DariusMove;elapsed:number;resolved:boolean;facing:1|-1;angle:number;origin:{x:number;y:number};target:{x:number;y:number};leap?:{from:{x:number;y:number};to:{x:number;y:number}};pull?:{from:{x:number;y:number};to:{x:number;y:number};elapsed:number};}
export interface DariusKitState {cooldowns:Record<DariusMove,number>;action?:DariusAction;bleedStacks:number;bleedRemaining:number;bleedTickRemaining:number;}
export const createDariusKitState=():DariusKitState=>({cooldowns:{basic:0,q:0,w:0,e:0,r:0},bleedStacks:0,bleedRemaining:0,bleedTickRemaining:1});
export const center=(b:Body)=>({x:b.x+b.w/2,y:b.y+b.h/2});
export const dariusAttack=(base:number,s:DariusKitState)=>base*(s.bleedStacks>=DARIUS.bleedMax?1+DARIUS.fullAdBonus:1);
export function addDariusBleed(s:DariusKitState){if(!s.bleedStacks)s.bleedTickRemaining=DARIUS.bleedTick;s.bleedStacks=Math.min(DARIUS.bleedMax,s.bleedStacks+1);s.bleedRemaining=DARIUS.bleedDuration;}
export function dariusQZone(origin:{x:number;y:number},target:{x:number;y:number}):'inner'|'outer'|undefined{
 const dx=target.x-origin.x,dy=target.y-origin.y;
 if((dx/DARIUS.q.innerX)**2+(dy/DARIUS.q.innerY)**2<=1)return 'inner';
 if((dx/DARIUS.q.outerX)**2+(dy/DARIUS.q.outerY)**2<=1)return 'outer';
}
export function dariusConeHits(origin:{x:number;y:number},angle:number,target:{x:number;y:number}){
 const dx=target.x-origin.x,dy=target.y-origin.y,d=Math.hypot(dx,dy);
 if(d>DARIUS.e.range)return false;
 return d<=1e-6||(dx*Math.cos(angle)+dy*Math.sin(angle))/d>=Math.cos(DARIUS.e.angle)-1e-9;
}
/** Sweep full hitbox so solid terrain blocks a pull. One-way ledges are ignored. */
export function dariusPullPathClear(region:RegionDef,body:Body,to:{x:number;y:number}){
 const n=Math.max(1,Math.ceil(Math.hypot(to.x-body.x,to.y-body.y)/4));
 for(let i=1;i<=n;i++){const t=i/n,x=body.x+(to.x-body.x)*t,y=body.y+(to.y-body.y)*t;
  if(x<12||x+body.w>region.width-12||y<0||y+body.h>region.height||intersectsSolidTerrain(region,{...body,x,y}))return false;}
 return true;
}
export function cancelDariusAction(e:EnemyEntity){if(e.darius){e.darius.action=undefined;}e.aiState='patrol';e.aiTimer=0;}
function canControlPlayer(ctx:GameEngineContext){
 return ctx.player.hp>0&&!mercurialImmune(ctx.player,ctx.time)&&!isYonePlayerUntargetable(ctx.getChampion(),ctx.yone.action)&&
 !(ctx.getChampion()==='yone'&&(ctx.yone.action?.kind==='r'||ctx.yone.action?.kind==='eBack'))&&ctx.player.ultTimer<=0;
}
/** Pull only if the locked cone can reach the target and the destination/path is safe.
 * An outer-ring Q already in reach is a better use of Darius's current position. */
export function dariusPullOpportunity(ctx:GameEngineContext,e:EnemyEntity):boolean {
 const s=e.darius,p=ctx.player,at=center(e),target=center(p);
 if(!s||s.action||s.cooldowns.e>0||!canControlPlayer(ctx))return false;
 const dx=target.x-at.x,dy=target.y-at.y,d=Math.hypot(dx,dy);
 if(d>DARIUS.e.range||(Math.abs(dy)<=55&&d<=120))return false;
 if(dariusQZone(at,target)==='outer'&&s.cooldowns.q<=0)return false;
 const to={x:at.x+(dx>=0?1:-1)*60-p.w/2,y:e.y+e.h-p.h};
 return dariusPullPathClear(REGIONS[ctx.save.currentRegion],p,to);
}

/** R spends a visible stack advantage or a realistically lethal strike, not an
 * arbitrary 25% HP threshold. A high target cannot be reached by the horizontal leap. */
function shouldDariusUlt(ctx:GameEngineContext,e:EnemyEntity,s:DariusKitState,dy:number,d:number):boolean {
 if(s.cooldowns.r>0||d>DARIUS.r.range||Math.abs(dy)>95||!canControlPlayer(ctx))return false;
 const stacks=s.bleedRemaining>DARIUS.r.windup?s.bleedStacks:0;
 const raw=(stacks>=DARIUS.bleedMax?e.atk*(1+DARIUS.fullAdBonus):e.atk)*(DARIUS.r.baseRatio+DARIUS.r.stackRatio*stacks);
 const effectiveHp=ctx.player.hp+Math.max(0,ctx.yone.shield);
 if(raw>=effectiveHp)return true;
 return stacks===DARIUS.bleedMax ||
   (stacks===DARIUS.bleedMax-1&&s.bleedRemaining<=DARIUS.r.windup+1.05&&s.cooldowns.basic>.45&&s.cooldowns.w>.45);
}
export function tickDariusKit(ctx:GameEngineContext,e:EnemyEntity,dt:number){
 const s=e.darius??=createDariusKitState();
 for(const key of Object.keys(s.cooldowns) as DariusMove[])s.cooldowns[key]=Math.max(0,s.cooldowns[key]-dt);
 if(ctx.player.hp<=0||e.dead){s.bleedStacks=0;s.bleedRemaining=0;return;}
 if(s.bleedStacks>0){
  const active=Math.min(dt,s.bleedRemaining);s.bleedRemaining=Math.max(0,s.bleedRemaining-dt);s.bleedTickRemaining-=active;
  while(s.bleedTickRemaining<=1e-8&&ctx.player.hp>0){s.bleedTickRemaining+=DARIUS.bleedTick;
   damagePlayer(ctx,dariusAttack(e.atk,s)*s.bleedStacks*DARIUS.bleedRatio,'skill',e.name+' · Xuất Huyết','normal','physical',false,true,undefined,true,e);}
  if(s.bleedRemaining<=1e-8){s.bleedStacks=0;s.bleedRemaining=0;ctx.hudVitalDirty=true;}
 }
}
export function beginDariusMove(ctx:GameEngineContext,e:EnemyEntity,move:DariusMove){
 const s=e.darius??=createDariusKitState();if(s.action||s.cooldowns[move]>0||ctx.player.hp<=0)return false;
 const origin=center(e),target=center(ctx.player),angle=Math.atan2(target.y-origin.y,target.x-origin.x);
 const facing=target.x>=origin.x?1:-1;
 s.action={move,elapsed:0,resolved:false,origin,target,angle,facing};s.cooldowns[move]=DARIUS[move].cd;
 if(move==='r'){
  const to={x:limitSkillTravelX(ctx,e,target.x-facing*50-e.w/2,20,false),y:e.y};
  if(dariusPullPathClear(REGIONS[ctx.save.currentRegion],e,to))s.action.leap={from:{x:e.x,y:e.y},to};
 }
 if(move==='w')s.cooldowns.basic=0;
 e.facing=facing;e.vx=0;e.telegraphDuration=DARIUS[move].windup;e.aiState='windup';e.aiTimer=e.telegraphDuration;
 return true;
}
function hit(ctx:GameEngineContext,e:EnemyEntity,raw:number,move:DariusMove,kind:'physical'|'true'='physical'){
 return damagePlayer(ctx,raw,move==='basic'||move==='w'?'basic':'skill',e.name+' · '+(move==='basic'?'Đánh thường':move.toUpperCase()),'normal',kind,false,false,undefined,false,e);
}
function impact(ctx:GameEngineContext,e:EnemyEntity,s:DariusKitState,a:DariusAction){
 const p=ctx.player,at=center(e),target=center(p),dist=Math.hypot(target.x-at.x,target.y-at.y),ad=dariusAttack(e.atk,s);
 if(a.move==='q'){
  const zone=dariusQZone(at,target);if(!zone)return;
  const dealt=hit(ctx,e,ad*(zone==='outer'?DARIUS.q.outerRatio:DARIUS.q.innerRatio),'q');
  if(dealt!==null&&dealt>0&&zone==='outer'){if(!mercurialImmune(p,ctx.time))addDariusBleed(s);const heal=Math.round((e.maxHp-e.hp)*DARIUS.q.healMissing*healingScale(e,ctx.time));e.hp=Math.min(e.maxHp,e.hp+heal);if(heal>0)spawnFloatingText(ctx,at.x,e.y-15,'+'+heal+' HP','#4ade80',.8);}
 }else if(a.move==='basic'||a.move==='w'){
  const spec=DARIUS[a.move];if(dist>spec.range||((target.x-at.x)*a.facing)<-p.w/2)return;
  const dealt=hit(ctx,e,ad*spec.ratio,a.move);
  if(dealt!==null&&dealt>0){if(!mercurialImmune(p,ctx.time))addDariusBleed(s);if(a.move==='w'&&!mercurialImmune(p,ctx.time))ctx.dariusSlowUntil=Math.max(ctx.dariusSlowUntil??0,ctx.time+DARIUS.w.slowSeconds*crowdControlScale(ctx.save.ioniaGear,ctx.player,ctx.time));}
 }else if(a.move==='e'){
  if(!canControlPlayer(ctx)||!dariusConeHits(a.origin,a.angle,target))return;
  const region=REGIONS[ctx.save.currentRegion],side=Math.cos(a.angle)>=0?1:-1;
  const to={x:e.x+e.w/2+side*60-p.w/2,y:e.y+e.h-p.h};
  if(!dariusPullPathClear(region,p,to))return;
  a.pull={from:{x:p.x,y:p.y},to,elapsed:0};p.dashingTimer=p.attackAnimTimer=p.wAnimTimer=0;p.vx=p.vy=0;
  ctx.yone.action=null;
  p.dropThroughTimer=Math.max(p.dropThroughTimer,DARIUS.e.pull+.05);ctx.jumpBufferTimer=0;
  ctx.duelStunTimer=Math.max(ctx.duelStunTimer??0,DARIUS.e.pull);
 }else{
  if(Math.hypot(target.x-a.origin.x,target.y-a.origin.y)>DARIUS.r.range||p.hp<=0||isYonePlayerUntargetable(ctx.getChampion(),ctx.yone.action)||Math.hypot(target.x-at.x,target.y-at.y)>120)return;
  e.vx=0;
  const dealt=hit(ctx,e,ad*(DARIUS.r.baseRatio+DARIUS.r.stackRatio*s.bleedStacks),'r','true');
  if(dealt!==null&&p.hp<=0)s.cooldowns.r=0;
  spawnBurst(ctx,target.x,target.y,'#ef4444',18,160);
 }
 ctx.hudVitalDirty=true;
}
/** Own the full action timeline, but leave movement/terrain integration to enemy physics. */
export function updateDariusBoss(ctx:GameEngineContext,e:EnemyEntity,dt:number){
 const s=e.darius??=createDariusKitState(),p=ctx.player,at=center(e),target=center(p);
 const d=Math.hypot(target.x-at.x,target.y-at.y),active=p.hp>0&&(!ctx.dev.isDevMode||ctx.dev.enemyAiActive&&!ctx.dev.panelOpen);
 if(!active){cancelDariusAction(e);e.vx=0;return;}
 const a=s.action;
 if(a){
  e.vx=0;
  if(a.pull){
   if(!canControlPlayer(ctx)){cancelDariusAction(e);return;}
   const pull=a.pull;pull.elapsed=Math.min(DARIUS.e.pull,pull.elapsed+dt);const t=pull.elapsed/DARIUS.e.pull;
   const next={x:pull.from.x+(pull.to.x-pull.from.x)*t,y:pull.from.y+(pull.to.y-pull.from.y)*t};
   if(!dariusPullPathClear(REGIONS[ctx.save.currentRegion],p,next)){a.pull=undefined;a.elapsed=DARIUS.e.windup;return;}
   Object.assign(p,next,{vx:0,vy:0,onGround:false,dashingTimer:0});
   p.dropThroughTimer=Math.max(p.dropThroughTimer,DARIUS.e.pull-pull.elapsed+.05);
   ctx.duelStunTimer=Math.max(ctx.duelStunTimer??0,DARIUS.e.pull-pull.elapsed);
   if(t>=1){a.pull=undefined;ctx.duelStunTimer=Math.max(ctx.duelStunTimer??0,DARIUS.e.stun*crowdControlScale(ctx.save.ioniaGear,ctx.player,ctx.time));}
   return;
  }
  a.elapsed+=dt;
  if(a.move==='r'&&!a.resolved&&a.elapsed>=DARIUS.r.windup-.24){
   if(a.leap){
    const t=Math.max(0,Math.min(1,(a.elapsed-DARIUS.r.windup+.24)/.24));
    const next={x:a.leap.from.x+(a.leap.to.x-a.leap.from.x)*t,y:a.leap.from.y-Math.sin(Math.PI*t)*48};
    if(dariusPullPathClear(REGIONS[ctx.save.currentRegion],e,next)){Object.assign(e,next,{vx:0,vy:0,onGround:false});}
   }
  }
  const spec=DARIUS[a.move];e.aiTimer=Math.max(0,a.resolved?spec.windup+spec.recovery-a.elapsed:spec.windup-a.elapsed);
  if(!a.resolved&&a.elapsed+1e-9>=spec.windup){a.resolved=true;a.elapsed=spec.windup;impact(ctx,e,s,a);e.aiState='recover';}
  if(a.resolved&&!a.pull&&a.elapsed>=spec.windup+spec.recovery-1e-9){s.action=undefined;e.aiState='patrol';}
  return;
 }
 const region=REGIONS[ctx.save.currentRegion],span=e.onGround?getWalkableSpanAt(region,at.x,e.y+e.h,e.w):null;
 if(d<=480||e.bossEngaged){
  e.bossEngaged=true;e.aggroAlert=true;e.facing=target.x>=at.x?1:-1;
  const dx=target.x-at.x,dy=target.y-at.y,zone=dariusQZone(at,target);
  if(shouldDariusUlt(ctx,e,s,dy,d)){beginDariusMove(ctx,e,'r');return;}
  // Land the blade, rather than waste Q on the weak handle or pull someone
  // already standing in the strongest ring. The warning never tracks midcast.
  if(s.cooldowns.q<=0&&zone==='outer'){beginDariusMove(ctx,e,'q');return;}
  if(dariusPullOpportunity(ctx,e)){beginDariusMove(ctx,e,'e');return;}
  // Auto first, then W resets the basic cooldown to chain strikes/stacks.
  if(s.cooldowns.basic<=0&&d<=DARIUS.basic.range){beginDariusMove(ctx,e,'basic');return;}
  if(s.cooldowns.w<=0&&d<=DARIUS.w.range){beginDariusMove(ctx,e,'w');return;}
  // Basic and W are unavailable: safely walk back into Q's outer band on
  // the current footing. Never step backward into a pit or cast an auto-aiming Q.
  if(s.cooldowns.q<=0&&zone==='inner'&&Math.abs(dy)<=DARIUS.q.innerY){
   const away=-e.facing as 1|-1;
   if(span&&canStepInDirection(region,at.x,e.y+e.h,e.w,away,24)){
    e.aiState='chase';e.vx=away*getEnemyMoveSpeed(e);return;
   }
   beginDariusMove(ctx,e,'q');return;
  }
  e.aiState='chase';
  const advance=Math.abs(dx)>75&&(!span||canStepInDirection(region,at.x,e.y+e.h,e.w,e.facing,4));
  e.vx=advance?e.facing*getEnemyMoveSpeed(e):0;
 }else{e.aiState='patrol';e.vx=0;}
}
