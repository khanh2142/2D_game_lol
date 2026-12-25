import type {PlayerSaveData} from '../types';
import {isIoniaGearEquipped} from './ioniaGear';
type Gear=PlayerSaveData['ioniaGear'];
export const GUINSOO_STACK_SECONDS=3,GUINSOO_STACK_MAX=4,GUINSOO_STACK_AS=.08,GUINSOO_ON_HIT=30;
export interface GuinsooState {stacks:number;expiresAt:number;fullHits:number}
export const guinsooEquipped=(gear:Gear)=>isIoniaGearEquipped(gear,'guinsoo');
export function guinsooActive(gear:Gear,state:GuinsooState|undefined,now:number):GuinsooState|undefined{
 return guinsooEquipped(gear)&&state&&state.expiresAt>now?state:undefined;
}
export function guinsooAttackSpeed(gear:Gear,state:GuinsooState|undefined,now:number):number{
 return (guinsooActive(gear,state,now)?.stacks??0)*GUINSOO_STACK_AS;
}
export function guinsooHitDamage(gear:Gear,state:GuinsooState|undefined,now:number):number{
 if(!guinsooEquipped(gear))return 0;
 const s=guinsooActive(gear,state,now);
 return GUINSOO_ON_HIT*(s?.stacks===GUINSOO_STACK_MAX&&s.fullHits===2?2:1);
}
export function guinsooLanded(gear:Gear,state:GuinsooState|undefined,now:number):GuinsooState|undefined{
 if(!guinsooEquipped(gear))return;
 const s=guinsooActive(gear,state,now);
 return {stacks:Math.min(GUINSOO_STACK_MAX,(s?.stacks??0)+1),expiresAt:now+GUINSOO_STACK_SECONDS,fullHits:s?.stacks===GUINSOO_STACK_MAX?(s.fullHits+1)%3:0};
}
