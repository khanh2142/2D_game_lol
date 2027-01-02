import type {PlayerSaveData} from '../types';
import {isIoniaGearEquipped} from './ioniaGear';
import {healingScale} from './grievousWounds';
type Gear=PlayerSaveData['ioniaGear'];
export const DEATH_DANCE_MARK_SECONDS=3;
export type DeathDanceCarrier={deathDanceMarks?:Map<number,number>};
type Holder=DeathDanceCarrier&{hp:number;maxHp:number;grievousUntil?:number;grievousThornmailUntil?:number};
/** A real accepted damage exchange tags the opposing actor for a later takedown. */
export function recordDeathDanceExchange(holder:DeathDanceCarrier,gear:Gear,targetUid:number,now:number):boolean{
 if(!isIoniaGearEquipped(gear,'deathDance'))return false;
 const marks=holder.deathDanceMarks??=new Map();
 for(const [uid,until] of marks)if(until<now-1e-8)marks.delete(uid);
 marks.set(targetUid,now+DEATH_DANCE_MARK_SECONDS);return true;
}
export function claimDeathDanceHeal(holder:Holder,gear:Gear,targetUid:number,now:number,major:boolean):number{
 const until=holder.deathDanceMarks?.get(targetUid);
 if(until===undefined)return 0;
 holder.deathDanceMarks?.delete(targetUid);
 if(until<now-1e-8||!isIoniaGearEquipped(gear,'deathDance')||holder.hp<=0)return 0;
 const healed=Math.max(0,Math.min(holder.maxHp-holder.hp,holder.maxHp*(major?.10:.03)*healingScale(holder,now)));
 holder.hp+=healed;return healed;
}
