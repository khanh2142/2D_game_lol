import type {PlayerSaveData} from '../types';
import {gearCount,QUICK_ITEM_CAPACITY,IONIA_GEAR,isIoniaGearEquipped} from './ioniaGear';
import {healingScale} from './grievousWounds';
export const BASE_HP_REGEN_PER_SEC=1;
type Gear=PlayerSaveData['ioniaGear'];
type Vital={hp:number;maxHp:number;grievousUntil?:number;hpRegenTickTimer?:number};
export function baseHealthRegen(gear?:Gear):number{
 return BASE_HP_REGEN_PER_SEC*(1+(isIoniaGearEquipped(gear,'knightsVow')?IONIA_GEAR.knightsVow.baseHealthRegenBonus:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(gear,'rejuvenationBead'))*IONIA_GEAR.rejuvenationBead.baseHealthRegenBonus);
}
export function tickBaseHealthRegen(target:Vital,gear:Gear,dt:number,time:number):number{
 if(!Number.isFinite(dt)||dt<=0)return 0;
 if(target.hp<=0){target.hpRegenTickTimer=0;return 0;}
 const before=target.hp;
 const elapsed=(target.hpRegenTickTimer??0)+dt;
 const ticks=Math.floor(elapsed+1e-9);target.hpRegenTickTimer=Math.max(0,elapsed-ticks);
 if(ticks>0)target.hp=Math.min(target.maxHp,target.hp+ticks*baseHealthRegen(gear)*healingScale(target,time));
 return target.hp-before;
}
