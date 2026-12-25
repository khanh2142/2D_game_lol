import type {PlayerSaveData} from '../types';
import {isIoniaGearEquipped} from './ioniaGear';
export const SLINGSHOT_COOLDOWN=6,SLINGSHOT_SLOW_SECONDS=.5,SLINGSHOT_SLOW_SCALE=.1;
export const slingshotCooldown=(gear:PlayerSaveData['ioniaGear'],readyAt:number|undefined,now:number)=>isIoniaGearEquipped(gear,'scoutSlingshot')?Math.max(0,(readyAt??0)-now):0;
export const slingshotHitDamage=(gear:PlayerSaveData['ioniaGear'],readyAt:number|undefined,now:number,ap:number)=>isIoniaGearEquipped(gear,'scoutSlingshot')&&slingshotCooldown(gear,readyAt,now)===0?15+.1*Math.max(0,ap):0;
