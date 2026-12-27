import {ioniaGearBonus,isIoniaGearEquipped} from './ioniaGear';
import type {PlayerSaveData} from '../types';
type Gear=PlayerSaveData['ioniaGear'];
export type ImmolateState={item:'bamisCinder'|'sunfireAegis';next:number;armedAt:number};
type Carrier={immolate?:ImmolateState;hp:number};
export const IMMOLATE_RADIUS={bamisCinder:58,sunfireAegis:76} as const;
export const immolateItem=(gear:Gear)=>isIoniaGearEquipped(gear,'sunfireAegis')?'sunfireAegis':isIoniaGearEquipped(gear,'bamisCinder')?'bamisCinder':undefined;
// Equipped aura is continuous: simulation time alone advances its 1s cadence.
export function tickImmolate(body:Carrier,gear:Gear,dt:number,time:number):number{
 const item=immolateItem(gear);
 if(!item||body.hp<=0){body.immolate=undefined;return 0;}
 if(!Number.isFinite(dt)||dt<=0)return 0;
 if(!body.immolate||body.immolate.item!==item)body.immolate={item,next:1,armedAt:time-dt};
 const state=body.immolate;
 state.next-=dt;
 let ticks=0;
 while(state.next<=1e-8){ticks++;state.next+=1;}
 return ticks;
}
export function immolateDamage(gear:Gear):number{
 const bonusHp=ioniaGearBonus(gear).maxHp;
 return immolateItem(gear)==='sunfireAegis'?20+.02*bonusHp:10+.01*bonusHp;
}
type AuraBody={x:number;y:number;w:number;h:number};
export function inAuraRange(a:AuraBody,b:AuraBody,radius:number):boolean{
 return Math.hypot(a.x+a.w/2-b.x-b.w/2,a.y+a.h/2-b.y-b.h/2)<=radius;
}
export function inImmolateRange(a:AuraBody,b:AuraBody,item:ImmolateState['item']|undefined):boolean{
 return item!==undefined&&inAuraRange(a,b,IMMOLATE_RADIUS[item]);
}
