import {shieldGainScale,type ShieldReaverCarrier} from './shieldReaver';
import type {PlayerSaveData} from '../types';
import {getEquippedLifesteal,isIoniaGearEquipped} from './ioniaGear';

type Gear=PlayerSaveData['ioniaGear'];
export const BLOODTHIRSTER_SHIELD_CAP=.10;
export const BLOODTHIRSTER_SHIELD_DURATION=5;
export const BLOODTHIRSTER_LOW_HP=.30;
export const BLOODTHIRSTER_BONUS_LS=.15;
export const BLOODTHIRSTER_BUFF_DURATION=2;
export const BLOODTHIRSTER_COOLDOWN=20;
export type BloodthirsterState={shield:number;shieldExpiresAt:number;buffExpiresAt:number;readyAt:number};
type Actor=ShieldReaverCarrier&{hp:number;maxHp:number;bloodthirster?:BloodthirsterState};

function state(actor:Actor):BloodthirsterState{
 return actor.bloodthirster??=( {shield:0,shieldExpiresAt:0,buffExpiresAt:0,readyAt:0} );
}
export function bloodthirsterShield(actor:Actor,gear:Gear,now:number):number{
 const s=actor.bloodthirster;
 return isIoniaGearEquipped(gear,'bloodthirster')&&s&&s.shieldExpiresAt>now?Math.max(0,Math.min(actor.maxHp*BLOODTHIRSTER_SHIELD_CAP,s.shield)):0;
}
export function bloodthirsterBuff(actor:Actor,gear:Gear,now:number):number{
 return isIoniaGearEquipped(gear,'bloodthirster')?Math.max(0,(actor.bloodthirster?.buffExpiresAt??0)-now):0;
}
export function bloodthirsterCooldown(actor:Actor,gear:Gear,now:number):number{
 return isIoniaGearEquipped(gear,'bloodthirster')?Math.max(0,(actor.bloodthirster?.readyAt??0)-now):0;
}
export function effectiveLifesteal(actor:Actor,gear:Gear,now:number):number{
 return getEquippedLifesteal(gear)+(bloodthirsterBuff(actor,gear,now)>0?BLOODTHIRSTER_BONUS_LS:0);
}
export function armBloodthirster(actor:Actor,gear:Gear,now:number):boolean{
 if(!isIoniaGearEquipped(gear,'bloodthirster')||actor.hp<=0||actor.hp>=actor.maxHp*BLOODTHIRSTER_LOW_HP||bloodthirsterCooldown(actor,gear,now)>0)return false;
 const s=state(actor);s.buffExpiresAt=now+BLOODTHIRSTER_BUFF_DURATION;s.readyAt=now+BLOODTHIRSTER_COOLDOWN;return true;
}
/** Heal only from basic hits; excess lifesteal (not potion, regeneration or omnivamp) creates a capped shield. */
export function applyLifesteal(actor:Actor,gear:Gear,now:number,damage:number,healingMultiplier:number):boolean{
 if(actor.hp<=0||!Number.isFinite(damage)||damage<=0||getEquippedLifesteal(gear)<=0)return false;
 const armed=armBloodthirster(actor,gear,now);
 const amount=Math.max(0,damage*effectiveLifesteal(actor,gear,now)*healingMultiplier);
 if(!Number.isFinite(amount)||amount<=0)return armed;
 const heal=Math.min(Math.max(0,actor.maxHp-actor.hp),amount);
 actor.hp=Math.min(actor.maxHp,actor.hp+heal);
 const overflow=amount-heal;
 if(overflow>0&&isIoniaGearEquipped(gear,'bloodthirster')){
  const s=state(actor);s.shield=Math.min(actor.maxHp*BLOODTHIRSTER_SHIELD_CAP,bloodthirsterShield(actor,gear,now)+overflow*shieldGainScale(actor,now));s.shieldExpiresAt=now+BLOODTHIRSTER_SHIELD_DURATION;return true;
 }
 return armed||heal>0;
}
/** Return damage absorbed by other shields after consuming the Bloodthirster shield first. */
export function absorbBloodthirster(actor:Actor,gear:Gear,now:number,absorbed:number):number{
 const active=bloodthirsterShield(actor,gear,now),used=Math.min(active,absorbed);
 if(actor.bloodthirster&&used>0)actor.bloodthirster.shield=Math.max(0,active-used);
 return absorbed-used;
}
