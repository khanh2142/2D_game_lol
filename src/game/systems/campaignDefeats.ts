import type {EnemyKind, PlayerSaveData, RegionId} from '../types';
import {ENEMY_TEMPLATES,REGIONS,QUESTS} from '../worldData';

/** Only authored campaign encounters are permanent. The bridge's scripted
 * retreat and the separate Zed story have their own completion flags. */
export function isPermanentCampaignEnemy(region:RegionId,spawnIndex:number,kind:EnemyKind):boolean {
  const template=ENEMY_TEMPLATES[kind];
  return REGIONS[region].spawns[spawnIndex]?.kind===kind
    && !template.isDummy && (template.isBoss || !!template.botChampion);
}

export function isRecordedCampaignDefeat(save:PlayerSaveData,region:RegionId,spawnIndex:number,kind:EnemyKind):boolean {
  if(!isPermanentCampaignEnemy(region,spawnIndex,kind))return false;
  if(save.bossesDefeated.includes(kind))return true;
  // Legacy forest Atakhan occupied Yone's main quest slot. Do not force
  // that completed chapter to fight a replacement boss on revisit.
  return kind==='boss_yone'&&save.bossesDefeated.includes('boss_azakana')
    && (save.legacyRouteAccess?save.legacyMainQuestDone?.includes('q_ionia_boss')===true:save.questIndex>QUESTS.findIndex(q=>q.targetEnemyKind==='boss_yone'));
}

/** Older saves may record quest completion without a corresponding kill flag.
 * A completed boss objective is authoritative; legacy Atakhan's forest quest
 * occupied Yone's place but still keeps its own trace and encounter semantics. */
export function restoreCompletedCampaignDefeats(save:PlayerSaveData):void {
  const defeated=new Set(save.bossesDefeated);
  const completed=save.legacyRouteAccess?QUESTS.filter(q=>save.legacyMainQuestDone?.includes(q.id)):QUESTS.slice(0,Math.max(0,save.questIndex));
  for(const q of completed){
    const kind=q.targetEnemyKind;
    if(kind && ENEMY_TEMPLATES[kind] && (ENEMY_TEMPLATES[kind].isBoss||ENEMY_TEMPLATES[kind].botChampion)) {
      if(kind==='boss_yone'&&defeated.has('boss_azakana'))continue;
      defeated.add(kind);
    }
  }
  save.bossesDefeated=[...defeated];
}
