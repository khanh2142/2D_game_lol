import type {ChampionKind,PlayerSaveData} from '../types';
import {isChampionKind} from '../worldData';
import {createDevBotGear} from './devBotGear';
import {canEquipIoniaGear,equippedGearInSlot,gearCount,IONIA_GEAR,IONIA_GEAR_IDS,isStackableGear,type IoniaGear} from './ioniaGear';

export type PracticeGear=NonNullable<PlayerSaveData['ioniaGear']>;
export type PracticePreset='none'|'high'|'custom';
export interface PracticeSide {champion:ChampionKind;preset:PracticePreset;gear:PracticeGear}
export interface PracticeConfig {level:number;player:PracticeSide;opponent:PracticeSide}
export const PRACTICE_DEFAULT_CONFIG:PracticeConfig={
 level:30,player:{champion:'yasuo',preset:'high',gear:{}},opponent:{champion:'irelia',preset:'high',gear:{}},
};
export const PRACTICE_MAX_LEVEL=100;
export const PRACTICE_RESULT_DELAY=1.2;
export function practiceLevel(value:number):number{return Number.isFinite(value)?Math.max(1,Math.min(PRACTICE_MAX_LEVEL,Math.floor(value))):30;}
export function legalPracticeGear(gear:PracticeGear,level:number):PracticeGear{
 const result:PracticeGear={};
 for(const id of IONIA_GEAR_IDS){
  if(IONIA_GEAR[id].minLevel>level)continue;
  const count=Math.floor(Math.min(5,Math.max(0,gearCount(gear,id))));
  for(let i=0;i<count;i++){
   if(!canEquipIoniaGear(result,id)||!isStackableGear(id)&&equippedGearInSlot(result,IONIA_GEAR[id].slot))break;
   result[id]=isStackableGear(id)?gearCount(result,id)+1:true;
  }
 }
 return result;
}
export function resolvePracticeConfig(config:PracticeConfig):PracticeConfig{
 const level=practiceLevel(config.level);
 const side=(value:PracticeSide,fallback:ChampionKind):PracticeSide=>{
  const champion=isChampionKind(value.champion)?value.champion:fallback;
  const preset=value.preset==='none'||value.preset==='custom'?value.preset:'high';
  const gear=preset==='none'?{}:preset==='high'?createDevBotGear(champion,level,'high').gear:legalPracticeGear(value.gear,level);
  return {champion,preset,gear};
 };
 return {level,player:side(config.player,'yasuo'),opponent:side(config.opponent,'irelia')};
}
/** Append another copy or replace the conflicting unique-slot/boot item; preserve
 * the five general slots, separate footwear slot and required item levels. */
export function changePracticeGear(gear:PracticeGear,id:IoniaGear,level:number,remove=false):PracticeGear{
 const next={...legalPracticeGear(gear,level)};
 if(remove){if(gearCount(next,id)>1)next[id]=gearCount(next,id)-1;else delete next[id];return next;}
 if(IONIA_GEAR[id].minLevel>level)return next;
 const slot=IONIA_GEAR[id].slot;
 if(!isStackableGear(id)){
  const old=equippedGearInSlot(next,slot);
  if(old===id)return next;
  if(old)delete next[old];
 }
 if(!canEquipIoniaGear(next,id))return legalPracticeGear(gear,level);
 next[id]=isStackableGear(id)?gearCount(next,id)+1:true;
 return legalPracticeGear(next,level);
}
