import type {PlayerSaveData} from '../types';
import {isIoniaGearEquipped} from './ioniaGear';
export const TWILIGHT_DARK_DAMAGE=30,TWILIGHT_LIGHT_DEFENSE=15,TWILIGHT_LIGHT_SECONDS=3.5;
type Gear=PlayerSaveData['ioniaGear'];
export interface TwilightBowState {next:'dark'|'light';lightUntil?:number}
export function twilightPhase(gear:Gear,s?:TwilightBowState):'dark'|'light'|undefined{
 return isIoniaGearEquipped(gear,'twilightBow')?(s?.next??'dark'):undefined;
}
export function twilightRemaining(gear:Gear,s:TwilightBowState|undefined,now:number):number{
 return isIoniaGearEquipped(gear,'twilightBow')?Math.max(0,(s?.lightUntil??0)-now):0;
}
export function twilightDefense(gear:Gear,s:TwilightBowState|undefined,now:number):number{
 return twilightRemaining(gear,s,now)>0?TWILIGHT_LIGHT_DEFENSE:0;
}
export function twilightHit(gear:Gear,s:TwilightBowState|undefined,now:number):TwilightBowState|undefined{
 const phase=twilightPhase(gear,s);if(!phase)return;
 return phase==='dark'?{next:'light',lightUntil:s?.lightUntil}:{next:'dark',lightUntil:now+TWILIGHT_LIGHT_SECONDS};
}
