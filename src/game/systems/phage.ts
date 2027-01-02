import type {ChampionKind,PlayerSaveData} from '../types';
import {isIoniaGearEquipped} from './ioniaGear';
import {cleaverHasteRemaining,CLEAVER_HASTE_SPEED} from './blackCleaver';
export const PHAGE_RAGE_DURATION=2;
export const PHAGE_RAGE_SPEED=10;
type Gear=PlayerSaveData['ioniaGear'];
type Actor={phageRageRemaining?:number;cleaverHasteRemaining?:number};

export function triggerPhageRage(actor:Actor,gear:Gear):boolean{
 if(!isIoniaGearEquipped(gear,'phage'))return false;
 actor.phageRageRemaining=PHAGE_RAGE_DURATION;
 return true;
}
export function phageRemaining(actor:Actor,gear:Gear):number{
 return isIoniaGearEquipped(gear,'phage')?Math.max(0,actor.phageRageRemaining??0):0;
}
/** Ranged champions receive half the flat movement bonus; only the stronger effect applies. */
export function phageBonusSpeed(actor:Actor,gear:Gear,champion?:ChampionKind):number{
 const bonus=Math.max(phageRemaining(actor,gear)>0?PHAGE_RAGE_SPEED:0,cleaverHasteRemaining(actor,gear)>0?CLEAVER_HASTE_SPEED:0);
 return bonus*(champion==='karma'||champion==='yunara'?.5:1);
}
export function tickPhageRage(actor:Actor,gear:Gear,dt:number):boolean{
 const oldPhage=actor.phageRageRemaining??0,oldCleaver=actor.cleaverHasteRemaining??0;
 if(oldPhage>0)actor.phageRageRemaining=Math.max(0,phageRemaining(actor,gear)-dt);
 if(oldCleaver>0)actor.cleaverHasteRemaining=Math.max(0,cleaverHasteRemaining(actor,gear)-dt);
 return (oldPhage>0&&actor.phageRageRemaining===0)||(oldCleaver>0&&actor.cleaverHasteRemaining===0);
}
