import type {PlayerSaveData,RegionId} from '../types';

// Pure save and authored-data helpers: keep combat runtime out of title loading.
export const SHADOW_QUEST_ID='q_shen_shadow_clues';
export const SHADOW_REGION='shadow_order_ruins' as const;
export const SHADOW_GATE={x:315,y:700};
export const SHADOW_EXIT={x:120,y:700};
export const SHADOW_ALTAR={x:620,y:700};
export type Clue={id:string;region:RegionId;x:number;y:number};
// Coordinates use final authored maps (including their route expansions).
export const SHADOW_CLUES:readonly Clue[]=[
 {id:'village_rooftop',region:'ionia_village',x:365,y:560},
 {id:'forest_path',region:'ionia_forest',x:305,y:700},
 {id:'forest_canopy',region:'ionia_forest',x:825,y:430},
 {id:'forest_east',region:'ionia_forest',x:2840,y:700},
 {id:'temple_west',region:'ionia_wind_temple',x:430,y:700},
 {id:'temple_east',region:'ionia_wind_temple',x:1880,y:750},
 {id:'falls_summit',region:'ionia_spirit_falls',x:1090,y:465},
 {id:'falls_grotto',region:'ionia_spirit_falls',x:1580,y:765},
 {id:'border_lookout',region:'ionia_border_gate',x:2050,y:573},
 {id:'noxus_outskirts',region:'noxus_bastion',x:485,y:560},
];
const known=new Set(SHADOW_CLUES.map(c=>c.id));
export function cleanShadowClues(value:unknown):string[]{
 return Array.isArray(value)?[...new Set(value.filter(v=>typeof v==='string'&&known.has(v)))]:[];
}
export function sanitizeShadowQuest(s:PlayerSaveData):void{
 s.shadowClues=cleanShadowClues(s.shadowClues);
 s.shadowQuestAccepted=s.shadowQuestAccepted===true&&s.shadowClues.length>0;
 s.shadowQuestGuided=s.shadowQuestGuided===true&&s.shadowQuestAccepted&&s.shadowClues.length===10;
 s.shadowQuestCompleted=s.shadowQuestCompleted===true&&s.shadowQuestGuided;
 // Mid-fight transient state is never serialized; resume from Noxus safely.
 if(s.currentRegion===SHADOW_REGION)s.currentRegion='noxus_bastion';
 s.unlockedRegions=s.unlockedRegions.filter(r=>r!==SHADOW_REGION);
}
