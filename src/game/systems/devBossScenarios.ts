import type { EnemyKind, RegionId } from '../types';
import { ENEMY_TEMPLATES, REGIONS, REGION_MIN_LEVEL, REGION_ORDER } from '../worldData';
import { ATAKHAN_LEGACY_KIND } from './atakhanStory';

export interface DevBossScenario {
  id: EnemyKind;
  regionId: RegionId;
  label: string;
  recommendedLevel: number;
  /** -1 means a scripted encounter instead of an authored static spawn. */
  spawnIndex: number;
}

/** The bridge is a scripted spawn; all other choices use actual campaign boss placements.
 * Safe hubs and optional PvP/practice maps cannot appear in this catalog. */
export const DEV_BOSS_SCENARIOS: readonly DevBossScenario[] = [
  {id:ATAKHAN_LEGACY_KIND,regionId:'ionia_bridge',label:'Atakhan · Cầu Gió Ionia',recommendedLevel:3,spawnIndex:-1},
  ...REGION_ORDER.flatMap(regionId => {
    const region=REGIONS[regionId];
    if(region.isSafeZone)return [];
    return region.spawns.flatMap((spawn,spawnIndex)=>ENEMY_TEMPLATES[spawn.kind].isBoss&&spawn.kind!==ATAKHAN_LEGACY_KIND
      ? [{id:spawn.kind,regionId,label:ENEMY_TEMPLATES[spawn.kind].name+' · '+region.name,recommendedLevel:REGION_MIN_LEVEL[regionId],spawnIndex}]
      : []);
  }),
];

export function getDevBossScenario(id:EnemyKind):DevBossScenario|undefined{
  return DEV_BOSS_SCENARIOS.find(s=>s.id===id);
}
