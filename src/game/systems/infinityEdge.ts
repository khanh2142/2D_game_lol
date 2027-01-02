import type {PlayerSaveData} from '../types';
import {IONIA_GEAR,isIoniaGearEquipped} from './ioniaGear';
/** Extra physical damage on an accepted critical hit, based on total attack. */
export function infinityEdgeCritBonus(gear:PlayerSaveData['ioniaGear'],attack:number):number{
 return isIoniaGearEquipped(gear,'infinityEdge')&&Number.isFinite(attack)?Math.max(0,attack)*IONIA_GEAR.infinityEdge.critBonusAD:0;
}
