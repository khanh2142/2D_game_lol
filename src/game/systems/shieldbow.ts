import type {ChampionKind,PlayerSaveData} from '../types';
import {isIoniaGearEquipped} from './ioniaGear';
import {shieldGainScale,type ShieldReaverCarrier} from './shieldReaver';
export const SHIELDBOW_THRESHOLD=.30,SHIELDBOW_DURATION=3,SHIELDBOW_COOLDOWN=45;
export type LifelineItem='shieldbow'|'sterak';
export type ShieldbowState={shield:number;expiresAt:number;readyAt:number;item?:LifelineItem};
type Gear=PlayerSaveData['ioniaGear'];
type Actor=ShieldReaverCarrier&{hp:number;maxHp:number;shieldbow?:ShieldbowState};
type Carrier={shieldbow?:ShieldbowState};
const source=(actor:Carrier):LifelineItem=>actor.shieldbow?.item??'shieldbow';
export function shieldbowAmount(maxHp:number,champion?:ChampionKind):number{
 const ranged=champion==='karma'||champion==='yunara';
 return Math.round(Math.min(450,Math.max(0,maxHp)*.18)*(ranged?.8:1));
}
export function sterakShieldAmount(maxHp:number,champion?:ChampionKind):number{
 const ranged=champion==='karma'||champion==='yunara';
 return Math.round(Math.min(650,Math.max(0,maxHp)*.20)*(ranged?.8:1));
}
export function sterakBonusAttack(gear:Gear,baseAttack:number):number{
 return isIoniaGearEquipped(gear,'sterak')?Math.round(Math.min(100,Math.max(0,baseAttack)*.5)):0;
}
export function sterakRemaining(actor:Carrier|undefined,gear:Gear,time:number):number{
 return actor&&isIoniaGearEquipped(gear,'sterak')&&source(actor)==='sterak'?Math.max(0,(actor.shieldbow?.expiresAt??0)-time):0;
}
export function sterakTenacity(actor:Carrier|undefined,gear:Gear,time?:number):number{
 return isIoniaGearEquipped(gear,'sterak')?.20+(time!==undefined&&sterakRemaining(actor,gear,time)>0?.30:0):0;
}
export function lifelineItem(actor:Carrier):LifelineItem{return source(actor);}
export function shieldbowRemaining(actor:Actor,gear:Gear,time:number,item?:LifelineItem):number{
 const active=source(actor);
 return (!item||item===active)&&isIoniaGearEquipped(gear,active)&&(actor.shieldbow?.shield??0)>0?Math.max(0,(actor.shieldbow?.expiresAt??0)-time):0;
}
export function shieldbowShield(actor:Actor,gear:Gear,time:number):number{
 return shieldbowRemaining(actor,gear,time)>0?Math.max(0,actor.shieldbow?.shield??0):0;
}
export function shieldbowCooldown(actor:Carrier,gear:Gear,time:number,item?:LifelineItem):number{
 return (item?isIoniaGearEquipped(gear,item):isIoniaGearEquipped(gear,'shieldbow')||isIoniaGearEquipped(gear,'sterak'))?Math.max(0,(actor.shieldbow?.readyAt??0)-time):0;
}
/** Keep the common cooldown after unequip, but remove the unequipped active shield/buff. */
export function clearUnequippedLifeline(actor:Carrier,gear:Gear):void{
 if(actor.shieldbow&&!isIoniaGearEquipped(gear,source(actor))){actor.shieldbow.shield=0;actor.shieldbow.expiresAt=0;}
}
/** One shared lifeline pool. Equipment slots prevent simultaneous use.
 * Applies to the same hit that would reduce HP below threshold, after ordinary shields. */
export function resolveShieldbowHit(actor:Actor,gear:Gear,time:number,damage:number,champion?:ChampionKind):{absorbed:number;granted:number}{
 const hasSterak=isIoniaGearEquipped(gear,'sterak');
 if((!isIoniaGearEquipped(gear,'shieldbow')&&!hasSterak)||actor.hp<=0||!Number.isFinite(damage)||damage<=0)return {absorbed:0,granted:0};
 let active=shieldbowShield(actor,gear,time),granted=0;
 if(active<=0&&shieldbowCooldown(actor,gear,time)<=0&&(actor.hp-damage)<actor.maxHp*SHIELDBOW_THRESHOLD){
  granted=Math.round((hasSterak?sterakShieldAmount(actor.maxHp,champion):shieldbowAmount(actor.maxHp,champion))*shieldGainScale(actor,time));
  actor.shieldbow={shield:granted,expiresAt:time+SHIELDBOW_DURATION,readyAt:time+SHIELDBOW_COOLDOWN,...(hasSterak?{item:'sterak' as const}:{})};
  active=granted;
 }
 const absorbed=Math.min(damage,active);
 if(absorbed>0&&actor.shieldbow)actor.shieldbow.shield=Math.max(0,active-absorbed);
 return {absorbed,granted};
}
