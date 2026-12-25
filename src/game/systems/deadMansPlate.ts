import {isIoniaGearEquipped} from './ioniaGear';
import type {PlayerSaveData} from '../types';
type Gear=PlayerSaveData['ioniaGear'];
type Carrier={deadMansCharge?:number;deadMansConsumedAt?:number};
const FULL_CHARGE=100,CHARGE_EPSILON=1e-9;
export function deadMansChargeValue(body:Carrier|undefined):number{
 const raw=body?.deadMansCharge??0;
 if(!Number.isFinite(raw)||raw<=0)return 0;
 return raw>=FULL_CHARGE-CHARGE_EPSILON?FULL_CHARGE:Math.min(FULL_CHARGE,raw);
}
export const deadMansDisplayCharge=(body:Carrier|undefined)=>Math.floor(deadMansChargeValue(body));
export const hasDeadMansPlate=(gear:Gear)=>isIoniaGearEquipped(gear,'deadMansPlate');
export function chargeDeadMansPlate(body:Carrier,gear:Gear,distance:number,time?:number):boolean{
 const old=deadMansDisplayCharge(body);
 if(!hasDeadMansPlate(gear)){body.deadMansCharge=0;body.deadMansConsumedAt=undefined;return old!==0;}
 // A landed basic must visibly consume the full charge before new walking starts.
 // The movement phase can still run later in the same simulation frame.
 if(time!==undefined&&body.deadMansConsumedAt===time)return false;
 body.deadMansCharge=Math.min(FULL_CHARGE,deadMansChargeValue(body)+Math.max(0,Number.isFinite(distance)?distance:0)/6);
 body.deadMansCharge=deadMansChargeValue(body);
 return old!==deadMansDisplayCharge(body);
}
export function deadMansHit(body:Carrier|undefined,gear:Gear,bonusArmor:number):number{
 return body&&hasDeadMansPlate(gear)&&deadMansChargeValue(body)===FULL_CHARGE?40+.1*Math.max(0,bonusArmor):0;
}
export function consumeDeadMansPlate(body:Carrier,time:number):void{body.deadMansCharge=0;body.deadMansConsumedAt=time;}
export function reduceSlow(scale:number,gear:Gear):number{return hasDeadMansPlate(gear)&&scale>=0&&scale<1?1-(1-scale)*.85:scale;}
