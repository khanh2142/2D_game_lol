import {mercurialImmune} from './mercurialState';
import type {ChampionKind,PlayerSaveData} from '../types';
import {isIoniaGearEquipped} from './ioniaGear';
export const SHIELD_REAVER_SECONDS=3;
export const SHIELD_REAVER_MELEE=.50;
export const SHIELD_REAVER_RANGED=.35;
export type ShieldReaverState={reduction:number;expiresAt:number};
export type ShieldReaverCarrier={shieldReaver?:ShieldReaverState};
export function shieldReaverRemaining(actor:ShieldReaverCarrier,now:number):number{
 return Math.max(0,(actor.shieldReaver?.expiresAt??0)-now);
}
export function shieldReaverReduction(actor:ShieldReaverCarrier,now:number):number{
 return shieldReaverRemaining(actor,now)>0?actor.shieldReaver?.reduction??0:0;
}
export function shieldGainScale(actor:ShieldReaverCarrier,now:number):number{return 1-shieldReaverReduction(actor,now);}
export function reducedShield(amount:number,actor:ShieldReaverCarrier,now:number):number{return amount*shieldGainScale(actor,now);}
export function applyShieldReaver(target:ShieldReaverCarrier,gear:PlayerSaveData['ioniaGear'],attacker:ChampionKind|undefined,now:number,reduceExisting?:(multiplier:number)=>void):boolean{
 if(!isIoniaGearEquipped(gear,'serpentsFang')||mercurialImmune(target,now))return false;
 const previous=shieldReaverReduction(target,now);
 const next=attacker==='karma'||attacker==='yunara'?SHIELD_REAVER_RANGED:SHIELD_REAVER_MELEE;
 if(previous<=0)reduceExisting?.(1-next);
 target.shieldReaver={reduction:Math.max(previous,next),expiresAt:now+SHIELD_REAVER_SECONDS};
 return true;
}
