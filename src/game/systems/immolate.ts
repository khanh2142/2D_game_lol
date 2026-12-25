import {ioniaGearBonus,isIoniaGearEquipped} from './ioniaGear';
import type {PlayerSaveData} from '../types';
type Gear=PlayerSaveData['ioniaGear'];
export type ImmolateState={item:'bamisCinder'|'sunfireAegis';remaining:number;next:number;armedAt:number};
type Carrier={immolate?:ImmolateState;hp:number};
export const IMMOLATE_RADIUS=160;
export const IMMOLATE_DURATION=3;
export const immolateItem=(gear:Gear)=>isIoniaGearEquipped(gear,'sunfireAegis')?'sunfireAegis':isIoniaGearEquipped(gear,'bamisCinder')?'bamisCinder':undefined;
export function armImmolate(body:Carrier,gear:Gear,time:number):boolean{
 const item=immolateItem(gear);
 if(!item||body.hp<=0)return false;
 const state=body.immolate;
 if(!state||state.remaining<=0||state.item!==item)body.immolate={item,remaining:IMMOLATE_DURATION,next:1,armedAt:time};
 else state.remaining=IMMOLATE_DURATION;
 return true;
}
export function tickImmolate(body:Carrier,gear:Gear,dt:number,time:number):number{
 const state=body.immolate,item=immolateItem(gear);
 if(!state)return 0;
 if(!item||item!==state.item||body.hp<=0){body.immolate=undefined;return 0;}
 if(!Number.isFinite(dt)||dt<=0||state.armedAt===time)return 0;
 const activeDt=Math.min(dt,state.remaining);
 state.remaining=Math.max(0,state.remaining-activeDt);
 state.next-=activeDt;
 let ticks=0;
 while(state.next<=1e-8){ticks++;state.next+=1;}
 if(state.remaining<=1e-8)body.immolate=undefined;
 return ticks;
}
export function immolateDamage(gear:Gear):number{
 const bonusHp=ioniaGearBonus(gear).maxHp;
 return immolateItem(gear)==='sunfireAegis'?20+.02*bonusHp:10+.01*bonusHp;
}
export function inImmolateRange(a:{x:number;y:number;w:number;h:number},b:{x:number;y:number;w:number;h:number}):boolean{
 return Math.hypot(a.x+a.w/2-b.x-b.w/2,a.y+a.h/2-b.y-b.h/2)<=IMMOLATE_RADIUS;
}
