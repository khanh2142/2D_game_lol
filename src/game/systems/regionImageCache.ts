import {ATAKHAN_DISSOLVE_SRC} from './atakhanDeathVisual';
import {ATAKHAN_BEAST_SPRITE_URLS} from './atakhanBeastVisual';
import {FINAL_ZAAHEN_CINEMATIC_ASSETS} from './finalAtakhanCinematicTiming';
import { ATAKHAN_SPRITE_URLS } from './atakhanRenderer';
import {ZAAHEN_IDLE} from '../champions/zaahenVisual';
import {YUNARA_SPRITES} from '../champions/yunaraVisual';
import {YUNARA_VFX} from './yunaraVfx';
import {XIN_W_SPIRIT_ATLAS} from '../champions/xinzhaoWVisual';
import {XIN_SPRITES,XIN_Q_GLOW,XIN_R_RING,XIN_R_ORBIT_ICON} from '../champions/xinzhaoVisual';
import {KENNEN_SPRITE_SRC} from './kennenModel';
import {enabledItemVfxAssets} from './itemVfxAssets';
import {HEXTECH_CORE_ICON,showHextechWallet} from '../campaign/piltoverHextech';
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
import {REGIONS} from '../worldData';
import {ANCIENT_PEACH} from './ioniaVillageLife';
import {CAMPAIGN_SCENES} from './campaignScenery';
import {getCampaignTerrainMaterial} from './campaignTerrainDepth';
import {monsterAnimationSrc} from './monsterAnimation';
import {monsterModelSrc} from './monsterModels';
import {releaseCachedImages,trimCachedImages} from './imageCache';
import {REFERENCE_BRIDGE_ASSETS} from './referenceBridge';
import {REFERENCE_RAVINE_ASSETS} from './referenceRavine';
export function regionImageSources(id:RegionId):Set<string>{
 const r=REGIONS[id],sources=new Set<string>([r.bgImage,JUMP_DUST_SRC,YASUO_FLOW_SHIELD_SRC,...enabledItemVfxAssets()]);
 if(isTargonRegion(id))sources.add(STARDUST_ICON);
 if(showHextechWallet(id))sources.add(HEXTECH_CORE_ICON);
 if(isRestHub(id)){if(id!=='rest_zaun')sources.add(REST_CAMP_IMAGE);sources.add(restNpcAtlasSrc(id));}
 if(id==='ionia_atakhan_camp'||(id!=='ionia_bridge'&&r.spawns.some(s=>s.kind==='boss_azakana'))){for(const src of ATAKHAN_BEAST_SPRITE_URLS)sources.add(src);sources.add(ATAKHAN_DISSOLVE_SRC);}
 if(id==='ionia_atakhan_camp'){for(const pose of ['idle','run','basic','hurt','defeat'] as const){sources.add(YUNARA_SPRITES[pose].src);sources.add(XIN_SPRITES[pose].src);}for(const pose of ['qAttack','w','e','r'] as const)sources.add(XIN_SPRITES[pose].src);for(const vfx of Object.values(YUNARA_VFX))sources.add(vfx.src);for(const src of [XIN_W_SPIRIT_ATLAS.src,XIN_Q_GLOW.src,XIN_R_RING.src,XIN_R_ORBIT_ICON])sources.add(src);for(const src of FINAL_ZAAHEN_CINEMATIC_ASSETS)sources.add(src);for(const src of ATAKHAN_SPRITE_URLS)sources.add(src);}
 if(id==='noxus_bastion'||id==='rest_noxus')sources.add(NOXUS_SCENERY_ATLAS);
 if(id==='noxus_bastion')sources.add(NOXUS_ARCHITECTURE_ATLAS);
 if(r.platforms.some(p=>isIoniaSakuraPlatform(id,p))){sources.add(IONIA_SAKURA_TREE);sources.add(IONIA_SAKURA_VINE);}
 if(id==='ionia_village')sources.add(ANCIENT_PEACH);
 if(id==='ionia_village'||id==='ionia_kennen_race')sources.add(KENNEN_SPRITE_SRC);
 if(IXTAL_BRUSHES.some(b=>b.region===id))sources.add(IXTAL_BRUSH_IMAGE);
 const alternate=CAMPAIGN_SCENES[id]?.fallback;
 if(alternate)sources.add(alternate);for(const platform of r.platforms){const material=getCampaignTerrainMaterial(id,platform.style);if(material)sources.add(material);}
 if(r.spawns.some(s=>s.kind==='dummy')){sources.add('/assets/dummy/dummy_chibi_transparent.webp');sources.add('/assets/dummy/dummy_hit_spritesheet.webp');}
 for(const spawn of r.spawns){const animation=monsterAnimationSrc(spawn.kind),model=monsterModelSrc(spawn.kind);if(animation)sources.add(animation);if(model)sources.add(model);}
 if(id==='ionia_bridge'||r.spawns.some(s=>s.kind==='boss_azakana'))for(const asset of ATAKHAN_SPRITE_URLS)sources.add(asset);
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
