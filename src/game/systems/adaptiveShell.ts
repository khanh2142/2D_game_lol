import type {PlayerSaveData} from '../types';
import {isIoniaGearEquipped,ioniaGearResistance} from './ioniaGear';
import {helmetDefense,type DoranHelmetState} from './doranHelmet';
import {twilightDefense,type TwilightBowState} from './twilightBow';
type Gear=PlayerSaveData['ioniaGear'];
export type AdaptiveShellState={remaining:number;elapsed:number;armedAt:number};
type Carrier={adaptiveShell?:AdaptiveShellState;hp:number};
export const ADAPTIVE_COMBAT_WINDOW=5, ADAPTIVE_CHARGE_SECONDS=4;
export function armAdaptiveShell(body:Carrier,gear:Gear,time:number):boolean{
 if(!isIoniaGearEquipped(gear,'jaksho')||body.hp<=0)return false;
 if(!body.adaptiveShell||body.adaptiveShell.remaining<=0)body.adaptiveShell={remaining:ADAPTIVE_COMBAT_WINDOW,elapsed:0,armedAt:time};
 else body.adaptiveShell.remaining=ADAPTIVE_COMBAT_WINDOW;
 return true;
}
export function tickAdaptiveShell(body:Carrier,gear:Gear,dt:number,time:number):boolean{
 const state=body.adaptiveShell;if(!state)return false;
 if(!isIoniaGearEquipped(gear,'jaksho')||body.hp<=0){body.adaptiveShell=undefined;return true;}
 if(!Number.isFinite(dt)||dt<=0||state.armedAt===time)return false;
 const activeDt=Math.min(dt,state.remaining);
 state.elapsed=Math.min(ADAPTIVE_CHARGE_SECONDS,state.elapsed+activeDt);
 state.remaining=Math.max(0,state.remaining-activeDt);
 if(state.remaining<=1e-8)body.adaptiveShell=undefined;
 return true;
}
export function adaptiveShellActive(gear:Gear,s?:AdaptiveShellState):boolean{return isIoniaGearEquipped(gear,'jaksho')&&!!s&&s.remaining>0&&s.elapsed>=ADAPTIVE_CHARGE_SECONDS-1e-8;}
export function adaptiveShellCharge(gear:Gear,s?:AdaptiveShellState):number{return isIoniaGearEquipped(gear,'jaksho')&&s&&s.remaining>0?Math.max(0,ADAPTIVE_CHARGE_SECONDS-s.elapsed):0;}
export function adaptiveBonusDefense(gear:Gear,s:AdaptiveShellState|undefined,bonus:number):number{return adaptiveShellActive(gear,s)?bonus*1.3:bonus;}
export function playerBonusDefense(ctx:{save:{ioniaGear?:Gear};time:number;player:Carrier;doranHelmet?:DoranHelmetState;twilightBow?:TwilightBowState},kind:'physical'|'magic'|'true'):number{
 if(kind==='true')return 0;
 const gear=ctx.save.ioniaGear,bonus=ioniaGearResistance(gear,kind)+helmetDefense(ctx)+twilightDefense(gear,ctx.twilightBow,ctx.time);
 return adaptiveBonusDefense(gear,ctx.player.adaptiveShell,bonus);
}
