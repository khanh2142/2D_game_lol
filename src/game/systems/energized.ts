import type {PlayerSaveData,EnemyEntity} from '../types';
import type {GameEngineContext} from './context';
import {isIoniaGearEquipped} from './ioniaGear';
import {isChampionTarget} from './targetKind';
type Gear=PlayerSaveData['ioniaGear'];
type Carrier={energizedCharge?:number};
type Body={x:number;y:number;w:number;h:number};
export const ENERGIZED_MAX=100,ENERGIZED_DISTANCE_PER_STACK=24,STATIKK_HIT_CHARGE=15,STATIKK_CHAIN_RANGE=240;
export const hasEnergized=(gear:Gear)=>isIoniaGearEquipped(gear,'statikkShiv');
export function energizedCharge(actor:Carrier,gear:Gear):number{
 return hasEnergized(gear)?Math.min(ENERGIZED_MAX,Math.max(0,actor.energizedCharge??0)):0;
}
export function chargeEnergized(actor:Carrier,gear:Gear,distance:number):boolean{
 if(!hasEnergized(gear)||!Number.isFinite(distance)||distance<=0)return false;
 const before=energizedCharge(actor,gear);actor.energizedCharge=Math.min(ENERGIZED_MAX,before+distance/ENERGIZED_DISTANCE_PER_STACK);
 return Math.floor(actor.energizedCharge)!==Math.floor(before);
}
export function energizedReady(actor:Carrier,gear:Gear):boolean{return energizedCharge(actor,gear)>=ENERGIZED_MAX-1e-8;}
export function acceptEnergizedBasic(actor:Carrier,gear:Gear):boolean{
 if(!hasEnergized(gear))return false;
 const before=energizedCharge(actor,gear);
 actor.energizedCharge=energizedReady(actor,gear)?0:Math.min(ENERGIZED_MAX,before+STATIKK_HIT_CHARGE);
 return true;
}
export const statikkMagic=(target:Pick<EnemyEntity,'isDummy'|'bot'>)=>isChampionTarget(target)?60:90;
export function statikkTargetLimit(level:number):number{return 4+Math.floor(Math.max(0,Math.min(29,level-1))*3/29);}
const center=(e:Body)=>({x:e.x+e.w/2,y:e.y+e.h*.45});
/** Deterministic nearest-neighbour chain, each victim at most once. */
export function statikkChain(first:EnemyEntity,enemies:EnemyEntity[],level:number):EnemyEntity[]{
 const next:EnemyEntity[]=[first];const seen=new Set([first.uid]);
 while(next.length<statikkTargetLimit(level)){
  const from=center(next[next.length-1]);
  const candidates=enemies.filter(e=>!seen.has(e.uid)&&!e.dead&&e.hp>0).map(e=>({e,d:Math.hypot(center(e).x-from.x,center(e).y-from.y)})).filter(x=>x.d<=STATIKK_CHAIN_RANGE).sort((a,b)=>a.d-b.d||a.e.uid-b.e.uid);
  if(!candidates.length)break;
  const target=candidates[0].e;next.push(target);seen.add(target.uid);
 }
 return next;
}
export function spawnStatikkArc(ctx:GameEngineContext,from:Body,to:Body):void{
 const a=center(from),b=center(to);
 ctx.particles.push({kind:'statikkArc',x:a.x,y:a.y,endX:b.x,endY:b.y,vx:0,vy:0,gravity:0,size:3,color:'#67e8f9',alpha:1,life:.22,maxLife:.22});
}
