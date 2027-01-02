import {shieldGainScale,type ShieldReaverCarrier} from './shieldReaver';
import {isIoniaGearEquipped} from './ioniaGear';
import type {PlayerSaveData} from '../types';
export const ORI_SHIELD_RATIO=.08,ORI_SHIELD_TIME=2,ORI_SHIELD_CD=8,ORI_TRIGGER_RATIO=.30,ORI_WINDOW=6,ORI_CD=16,ORI_RANGE=450,ORI_RADIUS=150,ORI_STUN=1.25,ORI_FLIGHT=.28;
export const HAND_CD=5,HAND_RANGE=350,HAND_THRESHOLD=.10,HAND_FLIGHT=.28;
type Gear=PlayerSaveData['ioniaGear'];
export type ArcaneFlight={start:number;fromX:number;fromY:number;toX:number;toY:number;targetUid:number;resolved?:boolean};
export type ArcaneCarrier=ShieldReaverCarrier&{arcaneOri?:{shield:number;shieldUntil:number;shieldReadyAt:number;shieldFlashUntil?:number;readyAt:number;hits:{at:number;amount:number}[];flight?:ArcaneFlight};arcaneHandReadyAt?:number;arcaneHandFlight?:ArcaneFlight;arcaneBagPauseUntil?:number};
export const oriEquipped=(gear:Gear)=>isIoniaGearEquipped(gear,'arcaneOri');
export const handEquipped=(gear:Gear)=>isIoniaGearEquipped(gear,'arcaneHand');
export function oriRemaining(body:ArcaneCarrier,time:number){return Math.max(0,(body.arcaneOri?.readyAt??0)-time);}
export function oriShieldRemaining(body:ArcaneCarrier,time:number){const v=body.arcaneOri;return v&&v.shieldUntil>time&&v.readyAt<=time?v.shield:0;}
export function oriShieldCooldown(body:ArcaneCarrier,time:number){return Math.max(0,(body.arcaneOri?.shieldReadyAt??0)-time);}
export function handRemaining(body:ArcaneCarrier,time:number){return Math.max(0,(body.arcaneHandReadyAt??0)-time);}
const oriInFlight=(body:ArcaneCarrier,time:number)=>Boolean(body.arcaneOri?.flight&&time-body.arcaneOri.flight.start<=ORI_FLIGHT+.45);
export function oriState(body:ArcaneCarrier){return body.arcaneOri??={shield:0,shieldUntil:0,shieldReadyAt:0,readyAt:0,hits:[]};}
/** Separate item shield, after ordinary shields and before HP/deferred damage. */
export function absorbOriShield(body:ArcaneCarrier,gear:Gear,time:number,maxHp:number,incoming:number,canShield=true,noCooldown=false,triggerDamage=incoming):number{
 if(!canShield||triggerDamage<=0||!oriEquipped(gear)||oriRemaining(body,time)>0||oriInFlight(body,time))return 0;
 const s=oriState(body);
 if(s.shieldUntil<=time)s.shield=0;
 if(s.shieldReadyAt<=time&&(!noCooldown||s.shield<=0)){s.shield=Math.max(1,Math.round(maxHp*ORI_SHIELD_RATIO*shieldGainScale(body,time)));s.shieldUntil=time+ORI_SHIELD_TIME;s.shieldReadyAt=time+(noCooldown?0:ORI_SHIELD_CD);s.shieldFlashUntil=time+.38;}
 const consumed=Math.min(Math.max(0,incoming),s.shield);s.shield-=consumed;if(consumed>0)s.shieldFlashUntil=time+.38;return consumed;
}
export function recordOriHit(body:ArcaneCarrier,gear:Gear,time:number,actualHpDamage:number){
 if(!oriEquipped(gear)||oriRemaining(body,time)>0||oriInFlight(body,time)||actualHpDamage<=0)return;
 const s=oriState(body);s.hits=s.hits.filter(h=>time-h.at<=ORI_WINDOW);const previous=s.hits.at(-1);
 if(previous?.at===time)previous.amount+=actualHpDamage;else s.hits.push({at:time,amount:actualHpDamage});
}
export function oriCharged(body:ArcaneCarrier,gear:Gear,time:number,maxHp:number){
 if(!oriEquipped(gear)||oriRemaining(body,time)>0||!body.arcaneOri||oriInFlight(body,time))return false;
 const s=body.arcaneOri;s.hits=s.hits.filter(h=>time-h.at<=ORI_WINDOW);
 return s.hits.reduce((a,h)=>a+h.amount,0)>=maxHp*ORI_TRIGGER_RATIO;
}
export function clearOriTransient(body:ArcaneCarrier){if(body.arcaneOri){body.arcaneOri.shield=0;body.arcaneOri.shieldUntil=0;body.arcaneOri.shieldFlashUntil=0;body.arcaneOri.hits=[];body.arcaneOri.flight=undefined;}}

/** Project a horizontal orbit into the side-on 2.5D camera. The far half is
 * drawn behind the champion; the near half overlays their sprite. */
export function oriOrbitPose(body:{x:number;y:number;w:number;h:number},time:number){
 const phase=time*2.2,depth=Math.sin(phase);
 return {x:body.x+body.w/2+Math.cos(phase)*(body.w*.75+12),y:body.y+body.h*.45+depth*body.h*.20,front:depth>=0,scale:1+depth*.16};
}
