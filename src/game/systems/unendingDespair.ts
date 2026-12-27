import {ioniaGearBonus,isIoniaGearEquipped} from './ioniaGear';
import type {PlayerSaveData,EnemyEntity} from '../types';
type Gear=PlayerSaveData['ioniaGear'];
export type DespairState={remaining:number;next:number;armedAt:number};
type Carrier={despair?:DespairState;despairPulseAt?:number;hp:number};
export const DESPAIR_INTERVAL=4;
export const DESPAIR_RADIUS=85;
export const DESPAIR_COMBAT_WINDOW=5;
// Real hostile entities in Campaign and Dev use the same rule; training dummies are excluded.
export const isDespairTarget=(e:EnemyEntity|undefined):e is EnemyEntity=>!!e&&!e.isDummy&&!e.dead&&e.hp>0;
export function armDespair(body:Carrier,gear:Gear,time:number):boolean{
 if(!isIoniaGearEquipped(gear,'unendingDespair')||body.hp<=0)return false;
 if(!body.despair||body.despair.remaining<=0)body.despair={remaining:DESPAIR_COMBAT_WINDOW,next:DESPAIR_INTERVAL,armedAt:time};
 else body.despair.remaining=DESPAIR_COMBAT_WINDOW;
 return true;
}
export function tickDespair(body:Carrier,gear:Gear,dt:number,time:number):number{
 if(!isIoniaGearEquipped(gear,'unendingDespair')||body.hp<=0){body.despair=undefined;body.despairPulseAt=undefined;return 0;}
 const state=body.despair;if(!state)return 0;
 if(!Number.isFinite(dt)||dt<=0||state.armedAt===time)return 0;
 const activeDt=Math.min(dt,state.remaining);state.remaining=Math.max(0,state.remaining-activeDt);state.next-=activeDt;
 let pulses=0;while(state.next<=1e-8){pulses++;state.next+=DESPAIR_INTERVAL;}
 if(pulses>0)body.despairPulseAt=time;
 if(state.remaining<=1e-8)body.despair=undefined;
 return pulses;
}
export const despairDamage=(gear:Gear)=>30+.02*ioniaGearBonus(gear).maxHp;
export const despairHeal=(before:number,after:number)=>2.5*Math.max(0,before-Math.max(0,after));
