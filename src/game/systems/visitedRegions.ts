import {isRestHub} from '../campaign/restHubs';
import type {PlayerSaveData,RegionId} from '../types';
import {QUESTS,REGION_ORDER} from '../worldData';
import {autoQuestRegion} from './questJournal';
const mainline=(id:unknown):id is (typeof REGION_ORDER)[number]=>typeof id==='string'&&(REGION_ORDER as readonly string[]).includes(id);
/** Migrate old saves from evidence of actual visits, not the next quest's unlocked gate.
 * Current location and previously completed objectives prove traversal; a newly unlocked region alone doesn't. */
export function migrateVisitedRegions(save:PlayerSaveData,previous:unknown):RegionId[]{
 if(Array.isArray(previous)){
  const visited=new Set<RegionId>(previous.filter(mainline));
  if(mainline(save.currentRegion))visited.add(save.currentRegion);
  return REGION_ORDER.filter(id=>visited.has(id));
 }
 const proven:RegionId[]=['wasteland_prologue'];
 if(mainline(save.currentRegion))proven.push(save.currentRegion);
 for(const q of QUESTS.slice(0,Math.max(0,save.questIndex))){const region=q.targetRegion??autoQuestRegion[q.id];if(mainline(region))proven.push(region);}
 const active=QUESTS[save.questIndex],activeRegion=active&&(active.targetRegion??autoQuestRegion[active.id]);
 if(active&&mainline(activeRegion)&&(save.questKills>0||save.questAcceptedIds?.includes(active.id)))proven.push(activeRegion);
 if(save.firstPotionGranted)proven.push('ionia_village');
 if(save.templeBellsSolved)proven.push('ionia_wind_temple');
 if(save.spiritFallsCleared)proven.push('ionia_spirit_falls');
 if(save.borderQuestAccepted||save.borderSkirmishCleared)proven.push('ionia_border_gate');
 const furthest=Math.max(...proven.map(id=>REGION_ORDER.indexOf(id as (typeof REGION_ORDER)[number])));
 return REGION_ORDER.slice(0,furthest+1).filter(id=>(!isRestHub(id)&&id!=='ionia_atakhan_camp')||id===save.currentRegion);
}
export function recordVisitedRegion(save:PlayerSaveData,id:RegionId):void{
 if(!mainline(id))return;
 const visited=save.visitedRegions??=[id];
 if(!visited.includes(id))visited.push(id);
}
export function hasVisitedRegion(save:PlayerSaveData,id:RegionId):boolean{return save.currentRegion===id||(save.visitedRegions??[]).includes(id);}
