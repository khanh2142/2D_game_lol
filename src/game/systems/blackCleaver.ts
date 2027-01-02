import {mercurialImmune} from './mercurialState';
import type {PlayerSaveData} from '../types';
import {isIoniaGearEquipped} from './ioniaGear';

export const CLEAVER_SHRED_PER_STACK=.06;
export const CLEAVER_SHRED_MAX=5;
export const CLEAVER_SHRED_DURATION=6;
export const CLEAVER_HASTE_SPEED=15;
export const CLEAVER_HASTE_DURATION=2;
export interface CleaverShred {stacks:number;expiresAt:number}
type Carrier={cleaverShred?:CleaverShred};
type Gear=PlayerSaveData['ioniaGear'];
type Attacker={cleaverHasteRemaining?:number};

export function cleaverShredRemaining(target:Carrier,now:number):number{
 return Math.max(0,(target.cleaverShred?.expiresAt??0)-now);
}
export function cleaverStacks(target:Carrier,now:number):number{
 return cleaverShredRemaining(target,now)>0?target.cleaverShred?.stacks??0:0;
}
export function cleaverArmorFactor(target:Carrier,now:number):number{
 return 1-cleaverStacks(target,now)*CLEAVER_SHRED_PER_STACK;
}
export function cleaverReducedArmor(armor:number,target:Carrier,now:number):number{
 return armor*cleaverArmorFactor(target,now);
}
export function triggerBlackCleaver(attacker:Attacker,gear:Gear,target:Carrier,now:number):boolean{
 if(!isIoniaGearEquipped(gear,'blackCleaver'))return false;
 if(!mercurialImmune(target,now))target.cleaverShred={stacks:Math.min(CLEAVER_SHRED_MAX,cleaverStacks(target,now)+1),expiresAt:now+CLEAVER_SHRED_DURATION};
 attacker.cleaverHasteRemaining=CLEAVER_HASTE_DURATION;
 return true;
}
export function cleaverHasteRemaining(attacker:Attacker,gear:Gear):number{
 return isIoniaGearEquipped(gear,'blackCleaver')?Math.max(0,attacker.cleaverHasteRemaining??0):0;
}
