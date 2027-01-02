import type {PlayerSaveData} from '../types';
import {isIoniaGearEquipped} from './ioniaGear';
export const COLLECTOR_EXECUTE_THRESHOLD=.05;
export function collectorExecute(gear:PlayerSaveData['ioniaGear'],remainingHp:number,maxHp:number,dealtHpDamage:number):boolean{
 return isIoniaGearEquipped(gear,'collector')&&Number.isFinite(remainingHp)&&Number.isFinite(maxHp)&&maxHp>0&&dealtHpDamage>0&&remainingHp>0&&remainingHp/maxHp<COLLECTOR_EXECUTE_THRESHOLD;
}
