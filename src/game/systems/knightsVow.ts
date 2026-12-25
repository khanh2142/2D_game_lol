import type { PlayerSaveData } from '../types';
import { isIoniaGearEquipped } from './ioniaGear';

export const KNIGHTS_VOW_SECONDS=5;
export const KNIGHTS_VOW_ATTACK_SECONDS=3;
export const KNIGHTS_VOW_NORMAL_REGEN=3;
export const KNIGHTS_VOW_LOW_REGEN=8;
type Gear=PlayerSaveData['ioniaGear'];
type Vital={hp:number;maxHp:number};
/** Only an actual HP loss (after shields) refreshes the five-second window. */
export function armKnightsVow(gear:Gear,damage:number,hp:number,remaining?:number):number|undefined {
  if(!isIoniaGearEquipped(gear,'knightsVow')||hp<=0)return undefined;
  return damage>0?KNIGHTS_VOW_SECONDS:remaining;
}
export function tickKnightsVow(vital:Vital,gear:Gear,remaining:number|undefined,dt:number,attackRemaining?:number,healScale=1):{remaining:number|undefined;attackRemaining:number|undefined;healed:number}{
  if(!isIoniaGearEquipped(gear,'knightsVow')||vital.hp<=0)return {remaining:undefined,attackRemaining:undefined,healed:0};
  const attackLeft=Math.max(0,(attackRemaining??0)-dt)||undefined;
  if(!remaining||remaining<=0)return {remaining:undefined,attackRemaining:attackLeft,healed:0};
  const slice=Math.max(0,Math.min(dt,remaining,attackRemaining??0)),before=vital.hp;
  // Split at 30% to keep the result independent of frame size.
  const lowTime=vital.hp<=vital.maxHp*.3?Math.min(slice,Math.max(0,(vital.maxHp*.3-vital.hp)/(KNIGHTS_VOW_LOW_REGEN*healScale))):0;
  vital.hp=Math.min(vital.maxHp,vital.hp+(lowTime*KNIGHTS_VOW_LOW_REGEN+(slice-lowTime)*KNIGHTS_VOW_NORMAL_REGEN)*healScale);
  if(before===vital.maxHp*.3&&slice>0)vital.hp=Math.min(vital.maxHp,before+KNIGHTS_VOW_NORMAL_REGEN*slice*healScale);
  return {remaining:remaining-dt>1e-8?remaining-dt:undefined,attackRemaining:attackLeft,healed:vital.hp-before};
}
