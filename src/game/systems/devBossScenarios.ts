import type { EnemyKind, RegionId } from '../types';
import { ENEMY_TEMPLATES, REGIONS, REGION_MIN_LEVEL, REGION_ORDER } from '../worldData';
import { ATAKHAN_LEGACY_KIND } from './atakhanStory';

export const DEV_FINAL_ATAKHAN_SCENARIO='atakhan_zaahen' as const;
export type DevBossScenarioId=EnemyKind|typeof DEV_FINAL_ATAKHAN_SCENARIO;
export interface DevBossScenario {
  id: DevBossScenarioId;
  regionId: RegionId;
  label: string;
  recommendedLevel: number;
  /** -1: opening bridge; -2: finale battle (optional cutscene preview); >=0: authored static spawn. */
  spawnIndex: number;
}

/** The bridge is a scripted spawn; all other choices use actual campaign boss placements.
 * The only safe-hub entry is the dedicated scripted finale rehearsal. */
export const DEV_BOSS_SCENARIOS: readonly DevBossScenario[] = [
  {id:ATAKHAN_LEGACY_KIND,regionId:'ionia_bridge',label:'Atakhan · Cầu Gió Ionia',recommendedLevel:3,spawnIndex:-1},
  {id:DEV_FINAL_ATAKHAN_SCENARIO,regionId:'ionia_atakhan_camp',label:'Atakhan – Zaahen · Trận cuối',recommendedLevel:16,spawnIndex:-2},
  ...REGION_ORDER.flatMap(regionId => {
    const region=REGIONS[regionId];
    if(region.isSafeZone)return [];
    return region.spawns.flatMap((spawn,spawnIndex)=>ENEMY_TEMPLATES[spawn.kind].isBoss&&spawn.kind!==ATAKHAN_LEGACY_KIND
      ? [{id:spawn.kind,regionId,label:ENEMY_TEMPLATES[spawn.kind].name+' · '+region.name,recommendedLevel:REGION_MIN_LEVEL[regionId],spawnIndex}]
      : []);
  }),
];

export function getDevBossScenario(id:DevBossScenarioId):DevBossScenario|undefined{
  return DEV_BOSS_SCENARIOS.find(s=>s.id===id);
}
