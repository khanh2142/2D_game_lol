import type {PlayerSaveData} from '../types';
import {isIoniaGearEquipped} from './ioniaGear';
type Gear=PlayerSaveData['ioniaGear'];
export const SHOJIN_SECONDS=3,SHOJIN_HASTE=15,SHOJIN_MAX_STACKS=4;
export type ShojinState={hasteRemaining:number;damageRemaining:number;stacks:number;lastStackAt:number};
type Actor={shojin?:ShojinState};
const equipped=(gear:Gear)=>isIoniaGearEquipped(gear,'shojin');
export function shojinHaste(actor:Actor|undefined,gear:Gear):number{return equipped(gear)&&(actor?.shojin?.hasteRemaining??0)>0?SHOJIN_HASTE:0;}
export function shojinStacks(actor:Actor|undefined,gear:Gear):number{return equipped(gear)&&(actor?.shojin?.damageRemaining??0)>0?actor!.shojin!.stacks:0;}
export function shojinSkillScale(actor:Actor|undefined,gear:Gear):number{return 1+.03*shojinStacks(actor,gear);}
export function shojinRemaining(actor:Actor|undefined,gear:Gear):number{return equipped(gear)?actor?.shojin?.hasteRemaining??0:0;}
export function shojinDamageRemaining(actor:Actor|undefined,gear:Gear):number{return equipped(gear)?actor?.shojin?.damageRemaining??0:0;}
/** Landed attacks maintain haste; damaging skills build damage for subsequent hits.
 * One stack per 0.25s prevents same-frame AoE/multi-component double counting. */
export function recordShojinHit(actor:Actor,gear:Gear,now:number,skill:boolean):boolean{
 if(!equipped(gear))return false;
 const s=actor.shojin??={hasteRemaining:0,damageRemaining:0,stacks:0,lastStackAt:-Infinity};
 s.hasteRemaining=SHOJIN_SECONDS;
 if(skill){
  if(s.damageRemaining<=0){s.stacks=0;s.lastStackAt=-Infinity;}
  if(now-s.lastStackAt>=.25-1e-8){s.stacks=Math.min(SHOJIN_MAX_STACKS,s.stacks+1);s.lastStackAt=now;}
  s.damageRemaining=SHOJIN_SECONDS;
 }
 return true;
}
export function tickShojin(actor:Actor,gear:Gear,dt:number):boolean{
 const s=actor.shojin;if(!s)return false;
 if(!equipped(gear)){actor.shojin=undefined;return true;}
 const oldHaste=s.hasteRemaining,oldDamage=s.damageRemaining;
 s.hasteRemaining=Math.max(0,oldHaste-dt);s.damageRemaining=Math.max(0,oldDamage-dt);
 if(s.damageRemaining<=0){s.stacks=0;s.lastStackAt=-Infinity;}
 if(!s.hasteRemaining&&!s.damageRemaining)actor.shojin=undefined;
 return oldHaste>0&&s.hasteRemaining===0||oldDamage>0&&s.damageRemaining===0;
}
