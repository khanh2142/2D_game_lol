import {mercurialImmune} from './mercurialState';
import type {PlayerSaveData} from '../types';
import {isIoniaGearEquipped} from './ioniaGear';
export const GRIEVOUS_REDUCTION=.4,GRIEVOUS_CHAMPION_SECONDS=3,GRIEVOUS_MONSTER_SECONDS=1.5;
type Vital={grievousUntil?:number;grievousThornmailUntil?:number};
export type ThornItem='brambleVest'|'thornmail';
// All components of one weapon strike share the same proc claim per wearer.
export type ThornStrike=Set<object>;
export function activeThornItem(gear:PlayerSaveData['ioniaGear']):ThornItem|undefined{
 return isIoniaGearEquipped(gear,'thornmail')?'thornmail':isIoniaGearEquipped(gear,'brambleVest')?'brambleVest':undefined;
}
export function claimThornProc(gear:PlayerSaveData['ioniaGear'],wearer:object,strike?:ThornStrike):ThornItem|undefined{
 const item=activeThornItem(gear);
 if(!item||strike?.has(wearer))return undefined;
 strike?.add(wearer);return item;
}
export function grievousRemaining(target:Vital,time:number):number{return Math.max(0,(target.grievousUntil??0)-time);}
// Keep the highest still-active source even when a weaker source refreshes the debuff.
export function grievousSource(target:Vital,time:number):ThornItem|undefined{
 if(grievousRemaining(target,time)<=0)return undefined;
 return (target.grievousThornmailUntil??0)>time?'thornmail':'brambleVest';
}
export function healingScale(target:Vital,time:number):number{return grievousRemaining(target,time)>0?1-GRIEVOUS_REDUCTION:1;}
export function applyGrievousWounds(gear:PlayerSaveData['ioniaGear'],attacker:Vital,time:number,longDuration:boolean):boolean{
 const item=activeThornItem(gear);
 if(!item||mercurialImmune(attacker,time))return false;
 const until=time+(longDuration?GRIEVOUS_CHAMPION_SECONDS:GRIEVOUS_MONSTER_SECONDS);
 attacker.grievousUntil=Math.max(attacker.grievousUntil??0,until);
 if(item==='thornmail')attacker.grievousThornmailUntil=Math.max(attacker.grievousThornmailUntil??0,until);
 return true;
}

export function thornReflection(gear:PlayerSaveData['ioniaGear'],bonusArmor:number):number{return activeThornItem(gear)==='thornmail'?20+.1*Math.max(0,bonusArmor):0;}
