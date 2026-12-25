import type {PlayerSaveData} from '../types';
import {isIoniaGearEquipped} from './ioniaGear';
type Gear=PlayerSaveData['ioniaGear'];
export const krakenEquipped=(gear:Gear)=>isIoniaGearEquipped(gear,'krakenSlayer');
export const krakenNextCount=(count:number|undefined)=>((count??0)+1)%3;
export function krakenHitDamage(gear:Gear,count:number|undefined,hp:number,maxHp:number,champion:boolean):number{
 if(!krakenEquipped(gear)||(count??0)!==2)return 0;
 const missing=Number.isFinite(hp)&&Number.isFinite(maxHp)?Math.max(0,maxHp-hp):0;
 const raw=25+missing*(champion?.05:.02);
 return champion?raw:Math.min(100,raw);
}
