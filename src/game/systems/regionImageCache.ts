import {HEXTECH_CORE_ICON,showHextechWallet} from '../campaign/piltoverHextech';
import {ADAPTIVE_SHELL_SRC} from './adaptiveShellVisual';
import {VOW_RAIN_SRC} from './knightsVowVisual';
import {DESPAIR_PULSE_SRC} from './despairVisual';
import {THORN_REACTION_SRC} from './thornReactionVisual';
import {DEAD_MANS_DUST_SRC,DEAD_MANS_BACK_SMOKE_SRC} from './deadMansDust';
import {IMMOLATE_FIRE_SRC} from './immolateVisual';
import {YASUO_FLOW_SHIELD_SRC} from './yasuoFlowShieldVisual';
import {JUMP_DUST_SRC} from './jumpDust';
import {STARDUST_ICON} from '../campaign/targonStardust';
import {isTargonRegion} from '../campaign/targon';
import {IONIA_SAKURA_TREE,IONIA_SAKURA_VINE,isIoniaSakuraPlatform} from './ioniaSakuraBranches';
import {NOXUS_ARCHITECTURE_ATLAS} from './noxusArchitecture';
import {NOXUS_SCENERY_ATLAS} from './noxusScenery';
import {isRestHub,REST_CAMP_IMAGE,restNpcAtlasSrc} from '../campaign/restHubs';
import {IXTAL_BRUSHES,IXTAL_BRUSH_IMAGE} from '../campaign/ixtalBrush';
import type {RegionId} from '../types';
import {REGIONS,HAYUN_NPC_SRC} from '../worldData';
import {ANCIENT_PEACH} from './ioniaVillageLife';
import {CAMPAIGN_SCENES} from './campaignScenery';
import {getCampaignTerrainMaterial} from './campaignTerrainDepth';
import {monsterAnimationSrc} from './monsterAnimation';
import {monsterModelSrc} from './monsterModels';
import {releaseCachedImages,trimCachedImages} from './imageCache';
import {REFERENCE_BRIDGE_ASSETS} from './referenceBridge';
import {REFERENCE_RAVINE_ASSETS} from './referenceRavine';
export function regionImageSources(id:RegionId):Set<string>{
 const r=REGIONS[id],sources=new Set<string>([r.bgImage,JUMP_DUST_SRC,YASUO_FLOW_SHIELD_SRC,IMMOLATE_FIRE_SRC,DEAD_MANS_DUST_SRC,DEAD_MANS_BACK_SMOKE_SRC,THORN_REACTION_SRC,DESPAIR_PULSE_SRC,VOW_RAIN_SRC,ADAPTIVE_SHELL_SRC]);
 if(isTargonRegion(id))sources.add(STARDUST_ICON);
 if(showHextechWallet(id))sources.add(HEXTECH_CORE_ICON);
 if(isRestHub(id)){if(id!=='rest_zaun')sources.add(REST_CAMP_IMAGE);sources.add(restNpcAtlasSrc(id));}
 if(id==='noxus_bastion'||id==='rest_noxus')sources.add(NOXUS_SCENERY_ATLAS);
 if(id==='noxus_bastion')sources.add(NOXUS_ARCHITECTURE_ATLAS);
 if(r.platforms.some(p=>isIoniaSakuraPlatform(id,p))){sources.add(IONIA_SAKURA_TREE);sources.add(IONIA_SAKURA_VINE);}
 if(id==='ionia_village'){sources.add(HAYUN_NPC_SRC);sources.add(ANCIENT_PEACH);}
 if(IXTAL_BRUSHES.some(b=>b.region===id))sources.add(IXTAL_BRUSH_IMAGE);
 const alternate=CAMPAIGN_SCENES[id]?.fallback;
 if(alternate)sources.add(alternate);for(const platform of r.platforms){const material=getCampaignTerrainMaterial(id,platform.style);if(material)sources.add(material);}
 if(r.spawns.some(s=>s.kind==='dummy')){sources.add('/assets/dummy/dummy_chibi_transparent.webp');sources.add('/assets/dummy/dummy_hit_spritesheet.webp');}
 for(const spawn of r.spawns){const animation=monsterAnimationSrc(spawn.kind),model=monsterModelSrc(spawn.kind);if(animation)sources.add(animation);if(model)sources.add(model);}
 if(id==='ionia_bridge')for(const asset of REFERENCE_BRIDGE_ASSETS)sources.add(asset);
 if(id==='wasteland_prologue')for(const asset of REFERENCE_RAVINE_ASSETS)sources.add(asset);
 return sources;
}
export function trimRegionImages(previous:RegionId,next:RegionId,viewportWidth:number):void {
 const retain=regionImageSources(next);
 if(previous!==next)releaseCachedImages([...regionImageSources(previous)].filter(src=>!retain.has(src)));
 // iPhone and other narrow viewports need a smaller decoded-image working set.
 trimCachedImages((viewportWidth<=850?64:128)*1024*1024,retain);
}
