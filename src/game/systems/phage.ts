import type {PlayerSaveData} from '../types';
import {isIoniaGearEquipped} from './ioniaGear';
export const PHAGE_RAGE_DURATION=2;
export const PHAGE_RAGE_SPEED=15;
type Gear=PlayerSaveData['ioniaGear'];
type Actor={phageRageRemaining?:number};

export function triggerPhageRage(actor:Actor,gear:Gear):boolean{
 if(!isIoniaGearEquipped(gear,'phage'))return false;
 actor.phageRageRemaining=PHAGE_RAGE_DURATION;
 return true;
}
export function phageRemaining(actor:Actor,gear:Gear):number{
 return isIoniaGearEquipped(gear,'phage')?Math.max(0,actor.phageRageRemaining??0):0;
}
export function phageBonusSpeed(actor:Actor,gear:Gear):number{
 return phageRemaining(actor,gear)>0?PHAGE_RAGE_SPEED:0;
}
export function tickPhageRage(actor:Actor,gear:Gear,dt:number):boolean{
 if(!actor.phageRageRemaining)return false;
 actor.phageRageRemaining=Math.max(0,phageRemaining(actor,gear)-dt);
 return actor.phageRageRemaining===0;
}
