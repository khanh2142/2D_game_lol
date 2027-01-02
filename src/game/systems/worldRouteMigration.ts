import {isRestHub} from '../campaign/restHubs';
import type {PlayerSaveData,RegionId} from '../types';
import {QUESTS,REGION_ORDER,REGION_MIN_LEVEL,ENEMY_TEMPLATES} from '../worldData';
import {autoQuestRegion} from './questJournal';

/** V0.4.6 published quest IDs. Snapshot before reordering; numeric indexes are
 * never interpreted as the new route for an old save. */
export const PRE_REORDER_QUESTS=[
 'q_tutorial_wasteland','q_ionia_spirits','q_ionia_boss','q_ionia_wind_temple','q_ionia_spirit_falls','q_ionia_border_gate','q_noxus_troopers','q_noxus_boss','q_shurima_final',
 'q_targon_rakkor_path','q_targon_solari_trial','q_targon_moon_seals','q_targon_astral_guardian',
 'q_ixtal_mistwood','q_ixtal_valley','q_ixtal_axiom','q_ixtal_axiarch',
 'q_piltover_harbor','q_piltover_academy','q_piltover_power','q_piltover_drake',
] as const;
const OLD_REGIONS:RegionId[]=['wasteland_prologue','ionia_bridge','ionia_village','ionia_forest','ionia_wind_temple','ionia_spirit_falls','ionia_border_gate','noxus_bastion','shurima_ruins','targon_rakkor','targon_solari','targon_lunari','targon_summit','ixtal_mistwood','ixtal_elemental_valley','ixtal_axiom_ruins','ixtal_ixaocan','piltover_harbor','piltover_academy','piltover_hextech','piltover_council'];
export const mainQuestRegion=(q:typeof QUESTS[number])=>q.targetRegion??autoQuestRegion[q.id];
export function refreshLegacyUnlocks(save:PlayerSaveData){
 if(!save.legacyRouteAccess)return;
 save.unlockedRegions=REGION_ORDER.filter(id=>REGION_MIN_LEVEL[id]<=save.level&&(id!=='ionia_atakhan_camp'||save.borderSkirmishCleared));
}
export function isMainQuestDone(save:Pick<PlayerSaveData,'legacyRouteAccess'|'legacyMainQuestDone'|'questIndex'>,index:number):boolean {
 return save.legacyRouteAccess?!!QUESTS[index]&&(save.legacyMainQuestDone??[]).includes(QUESTS[index].id):index<save.questIndex;
}
export function normalizeLegacyProgress(save:PlayerSaveData){
 if(!save.legacyRouteAccess)return;
 const known=new Set(QUESTS.map(q=>q.id));
 save.legacyMainQuestDone=[...new Set((Array.isArray(save.legacyMainQuestDone)?save.legacyMainQuestDone:[]).filter(id=>known.has(id)))];
 const raw=save.legacyQuestProgress??{};
 save.legacyQuestProgress=Object.fromEntries(QUESTS.filter(q=>!save.legacyMainQuestDone!.includes(q.id)&&Number.isFinite(raw[q.id])).map(q=>[q.id,Math.min(q.targetCount-1,Math.max(0,Math.floor(raw[q.id])))]));
}
function saveActiveProgress(save:PlayerSaveData){
 const q=QUESTS[save.questIndex];
 if(q&&!isMainQuestDone(save,save.questIndex))(save.legacyQuestProgress??={})[q.id]=Math.max(0,Math.min(q.targetCount-1,save.questKills));
}
/** Legacy players may enter an eligible region and do its pending objective
 * directly, without accidentally crediting skipped objectives/rewards. */
export function selectLegacyQuestForRegion(save:PlayerSaveData,region:RegionId,remember=true){
 if(!save.legacyRouteAccess)return;
 if(remember)saveActiveProgress(save);
 const local=QUESTS.findIndex((q,i)=>mainQuestRegion(q)===region&&!isMainQuestDone(save,i));
 const pending=QUESTS.findIndex((_,i)=>!isMainQuestDone(save,i));
 const index=local>=0?local:pending;
 save.questIndex=index<0?QUESTS.length:index;
 save.questKills=index<0?0:save.legacyQuestProgress?.[QUESTS[index].id]??0;
}
export function migrateWorldRoute(save:PlayerSaveData,parsed:Partial<PlayerSaveData>){
 if(parsed.worldRouteVersion===1){
  if(save.legacyRouteAccess){normalizeLegacyProgress(save);refreshLegacyUnlocks(save);}
  return;
 }
 const oldIndex=Math.max(0,Math.min(PRE_REORDER_QUESTS.length,Number.isFinite(save.questIndex)?Math.floor(save.questIndex):0));
 const completed=new Set<string>(PRE_REORDER_QUESTS.slice(0,oldIndex));
 // Only legacy journal IDs known to the published route are accepted.
 for(const id of Array.isArray(parsed.questCompletionOrder)?parsed.questCompletionOrder:[])if((PRE_REORDER_QUESTS as readonly string[]).includes(id))completed.add(id);
 save.legacyRouteAccess=true;save.worldRouteVersion=1;
 save.legacyMainQuestDone=[...completed];save.legacyQuestProgress={};
 const oldActive=PRE_REORDER_QUESTS[oldIndex];
 if(oldActive&&!completed.has(oldActive))save.legacyQuestProgress[oldActive]=Math.max(0,save.questKills??0);
 // Missing historical boss flags are inferred only from actual old completed objectives.
 for(const q of QUESTS)if(completed.has(q.id)&&q.targetEnemyKind&&ENEMY_TEMPLATES[q.targetEnemyKind].isBoss){
  if(q.targetEnemyKind==='boss_yone'&&save.bossesDefeated.includes('boss_azakana'))continue;
  if(!save.bossesDefeated.includes(q.targetEnemyKind))save.bossesDefeated.push(q.targetEnemyKind);
 }
 const proven=new Set<RegionId>(Array.isArray(parsed.visitedRegions)?parsed.visitedRegions:[]);
 if(!Array.isArray(parsed.visitedRegions)){
  const evidence=QUESTS.filter(q=>completed.has(q.id)).map(mainQuestRegion);
  const far=Math.max(0,OLD_REGIONS.indexOf(save.currentRegion),...evidence.map(id=>id?OLD_REGIONS.indexOf(id):-1));
  for(const id of OLD_REGIONS.slice(0,far+1))proven.add(id);
 }
 if(OLD_REGIONS.includes(save.currentRegion))proven.add(save.currentRegion);
 save.visitedRegions=REGION_ORDER.filter(id=>proven.has(id)&&(!isRestHub(id)||id===save.currentRegion));
 normalizeLegacyProgress(save);refreshLegacyUnlocks(save);
 // If old geography moves the current map beyond the player's level, keep
 // their exploration records but resume in an actually accessible safe hub.
 if(!save.unlockedRegions.includes(save.currentRegion))save.currentRegion=save.unlockedRegions.includes('ionia_village')?'ionia_village':'wasteland_prologue';
 selectLegacyQuestForRegion(save,save.currentRegion,false);
}
