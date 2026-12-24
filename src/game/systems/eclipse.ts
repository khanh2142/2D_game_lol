import type {PlayerSaveData} from '../types';
import {isIoniaGearEquipped} from './ioniaGear';
export const ECLIPSE_DURATION=2,ECLIPSE_COOLDOWN=7,ECLIPSE_RATIO=.06;
export type EclipseState={shield:number;expiresAt:number;readyAt:number};
type Gear=PlayerSaveData['ioniaGear'];
export function eclipseShield(gear:Gear,state:EclipseState|undefined,time:number):number {
 return isIoniaGearEquipped(gear,'eclipse')&&state&&time<state.expiresAt?Math.max(0,state.shield):0;
}
export function eclipseCooldown(gear:Gear,state:EclipseState|undefined,time:number):number{
 return isIoniaGearEquipped(gear,'eclipse')&&state?Math.max(0,state.readyAt-time):0;
}
export function procEclipse(gear:Gear,state:EclipseState|undefined,time:number,maxHp:number,physicalDamage:number):EclipseState|undefined{
 if(!isIoniaGearEquipped(gear,'eclipse'))return undefined;
 if(physicalDamage<=0||eclipseCooldown(gear,state,time)>0)return state;
 return {shield:Math.max(1,Math.round(maxHp*ECLIPSE_RATIO)),expiresAt:time+ECLIPSE_DURATION,readyAt:time+ECLIPSE_COOLDOWN};
}
export function absorbEclipse(state:EclipseState|undefined,active:number,absorbed:number):number{
 const itemAbsorbed=Math.min(active,absorbed);if(state&&itemAbsorbed>0)state.shield=Math.max(0,state.shield-itemAbsorbed);return absorbed-itemAbsorbed;
}
