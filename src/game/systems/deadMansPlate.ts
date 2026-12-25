import {isIoniaGearEquipped} from './ioniaGear';
import type {PlayerSaveData} from '../types';
type Gear=PlayerSaveData['ioniaGear'];
type Carrier={deadMansCharge?:number};
export const hasDeadMansPlate=(gear:Gear)=>isIoniaGearEquipped(gear,'deadMansPlate');
export function chargeDeadMansPlate(body:Carrier,gear:Gear,distance:number):boolean{
 const old=body.deadMansCharge??0;
 body.deadMansCharge=hasDeadMansPlate(gear)?Math.min(100,old+Math.max(0,Number.isFinite(distance)?distance:0)/6):0;
 if(body.deadMansCharge>100-1e-9)body.deadMansCharge=100;
 return Math.floor(old)!==Math.floor(body.deadMansCharge);
}
export function deadMansHit(body:Carrier|undefined,gear:Gear,bonusArmor:number):number{
 return body&&hasDeadMansPlate(gear)&&(body.deadMansCharge??0)>=100?40+.1*Math.max(0,bonusArmor):0;
}
export function reduceSlow(scale:number,gear:Gear):number{return hasDeadMansPlate(gear)&&scale>=0&&scale<1?1-(1-scale)*.85:scale;}
