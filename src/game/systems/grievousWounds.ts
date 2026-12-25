import type {PlayerSaveData} from '../types';
import {isIoniaGearEquipped} from './ioniaGear';
export const GRIEVOUS_REDUCTION=.4,GRIEVOUS_CHAMPION_SECONDS=3,GRIEVOUS_MONSTER_SECONDS=1.5;
type Vital={grievousUntil?:number};
export function grievousRemaining(target:Vital,time:number):number{return Math.max(0,(target.grievousUntil??0)-time);}
export function healingScale(target:Vital,time:number):number{return grievousRemaining(target,time)>0?1-GRIEVOUS_REDUCTION:1;}
export function applyGrievousWounds(gear:PlayerSaveData['ioniaGear'],attacker:Vital,time:number,longDuration:boolean):boolean{
 if(!isIoniaGearEquipped(gear,'brambleVest')&&!isIoniaGearEquipped(gear,'thornmail'))return false;
 attacker.grievousUntil=Math.max(attacker.grievousUntil??0,time+(longDuration?GRIEVOUS_CHAMPION_SECONDS:GRIEVOUS_MONSTER_SECONDS));return true;
}

export function thornReflection(gear:PlayerSaveData['ioniaGear'],bonusArmor:number):number{return isIoniaGearEquipped(gear,'thornmail')?20+.1*Math.max(0,bonusArmor):0;}
