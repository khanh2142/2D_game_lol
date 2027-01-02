import {mercurialImmune} from './mercurialState';
import {isIoniaGearEquipped,type IoniaGear} from './ioniaGear';
import type {PlayerSaveData} from '../types';
export type HextechItem='hextechGunblade'|'hextechGlp'|'hextechRevolver'|'hextechProtobelt'|'hextechAlternator';
export type HextechSlow={start:number;end:number;strength:number;decay:boolean};
export type HextechVolley={kind:'frost'|'rocket';started:number;fired:number;angle:number;damage:number;hitIds:Set<number>;rocketDash?:{fromX:number;toX:number}};
export type HextechCarrier={hextechReadyAt?:number;hextechCooldownMax?:number;hextechSlow?:HextechSlow;hextechVolley?:HextechVolley};
export const HEXTECH_GUNBLADE_RANGE=350,HEXTECH_GLP_RANGE=400;
export const HEXTECH_GUNBLADE_CD=10,HEXTECH_SHARED_CD=20;
export const HEXTECH_ROCKET_DASH_TIME=.18;
export const isRocketDashing=(body:HextechCarrier)=>Boolean(body.hextechVolley?.rocketDash);
export const HEXTECH_GLP_DELAY=.25,HEXTECH_GLP_INTERVAL=.05;
export function isHextechItem(id:IoniaGear):id is HextechItem{return id==='hextechGunblade'||id==='hextechGlp'||id==='hextechRevolver'||id==='hextechProtobelt'||id==='hextechAlternator';}
export function isManualHextech(id:IoniaGear|undefined):id is Extract<HextechItem,'hextechGunblade'|'hextechGlp'|'hextechProtobelt'>{return id==='hextechGunblade'||id==='hextechGlp'||id==='hextechProtobelt';}
export function activeHextech(gear:PlayerSaveData['ioniaGear']):HextechItem|undefined{return (['hextechGunblade','hextechGlp','hextechRevolver','hextechProtobelt','hextechAlternator'] as const).find(id=>isIoniaGearEquipped(gear,id));}
export function hextechRemaining(body:HextechCarrier,time:number){return Math.max(0,(body.hextechReadyAt??0)-time);}
export function armHextech(body:HextechCarrier,time:number,cd:number){body.hextechReadyAt=time+cd;body.hextechCooldownMax=cd;}
export function levelDamage(level:number,min:number,max:number){return min+(max-min)*Math.max(0,Math.min(29,level-1))/29;}
export function hextechProcDamage(gear:PlayerSaveData['ioniaGear'],body:HextechCarrier|undefined,level:number,time:number,hitType:'basic'|'skill'|'echo'){if(!body||hextechRemaining(body,time)>0||hitType==='echo')return 0;if(isIoniaGearEquipped(gear,'hextechAlternator'))return 65;return hitType==='basic'&&isIoniaGearEquipped(gear,'hextechRevolver')?levelDamage(level,50,125):0;}
export function applyHextechSlow(body:HextechCarrier,time:number,strength:number,duration:number,decay:boolean){if(mercurialImmune(body,time))return;body.hextechSlow={start:time,end:time+duration,strength,decay};}
export function hextechSlowScale(body:HextechCarrier,time:number){const slow=body.hextechSlow;if(!slow||slow.end<=time)return 1;return 1-slow.strength*(slow.decay?(slow.end-time)/Math.max(.0001,slow.end-slow.start):1);}
