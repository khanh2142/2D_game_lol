import {ATAKHAN_DISSOLVE_SRC} from './atakhanDeathVisual';
import {ATAKHAN_BEAST_SPRITE_URLS} from './atakhanBeastVisual';
import {FINAL_ZAAHEN_CINEMATIC_ASSETS} from './finalAtakhanCinematicTiming';
import { ATAKHAN_SPRITE_URLS } from './atakhanRenderer';
import {ZAAHEN_VFX} from '../champions/zaahenVfx';
import {ZAAHEN_SPRITES} from '../champions/zaahenVisual';
import {XIN_SPRITES,XIN_Q_GLOW,XIN_R_ORBIT_ICON,XIN_R_RING} from '../champions/xinzhaoVisual';
import {XIN_W_SPIRIT_ATLAS} from '../champions/xinzhaoWVisual';
import {XIN_CHALLENGE_ICON} from './xinChallengeVisual';
import {YUNARA_VFX} from './yunaraVfx';
import {YUNARA_SPRITES} from '../champions/yunaraVisual';
import {KENNEN_SPRITE_SRC} from './kennenModel';
import {enabledItemVfxAssets} from './itemVfxAssets';
import {HEXTECH_CORE_ICON,showHextechWallet} from '../campaign/piltoverHextech';
import {YASUO_FLOW_SHIELD_SRC} from './yasuoFlowShieldVisual';
import {JUMP_DUST_SRC} from './jumpDust';
import {isRestHub,REST_CAMP_IMAGE,restNpcAtlasSrc} from '../campaign/restHubs';
import {IXTAL_BRUSHES,IXTAL_BRUSH_IMAGE} from '../campaign/ixtalBrush';
import { ZED_ICONS,ZED_SPRITE_SHEET_PACKED } from '../champions/zedAssets';
import {monsterAnimationSrc} from './monsterAnimation';
import {monsterModelSrc} from './monsterModels';
import { YASUO_E_MARK_ICON } from './yasuoEMarkVisual';
import { TAUNT_ICON } from './shenTauntVisual';
import { IRELIA_MARK_ICON } from './ireliaMarkVisual';
import { CHANNELING_ICON } from './skillChannel';
import { getCampaignTerrainMaterial } from './campaignTerrainDepth';
import { REFERENCE_RAVINE_ASSETS } from './referenceRavine';
import type { RegionId } from '../types';
import { yasuoSprites } from '../sprites';
import { CHAMPION_PORTRAITS, REGIONS } from '../worldData';
import { prepareImage } from './imageCache';
import { REFERENCE_BRIDGE_ASSETS } from './referenceBridge';
import type { EntryAsset } from './entryPreparation';

export function getEntryVisuals(region: RegionId, dev: boolean): EntryAsset[] {
  const images = new Set([
    REGIONS[region].bgImage,
    CHAMPION_PORTRAITS.yasuo,
    CHAMPION_PORTRAITS.zed,
    ZED_ICONS.passive,
    ZED_SPRITE_SHEET_PACKED,
  ]);
  if(dev){images.add(CHAMPION_PORTRAITS.zaahen);for(const sprite of [...Object.values(ZAAHEN_SPRITES),...Object.values(ZAAHEN_VFX)])images.add(sprite.src);images.add(CHAMPION_PORTRAITS.xinzhao);images.add(XIN_R_ORBIT_ICON);images.add(XIN_R_RING.src);for(const sprite of [...Object.values(XIN_SPRITES),XIN_Q_GLOW,XIN_W_SPIRIT_ATLAS])images.add(sprite.src);images.add(CHAMPION_PORTRAITS.yunara);for(const sprite of [...Object.values(YUNARA_SPRITES),...Object.values(YUNARA_VFX)])images.add(sprite.src);}
  if(dev||region==='ionia_atakhan_camp'||(region!=='ionia_bridge'&&REGIONS[region].spawns.some(s=>s.kind==='boss_azakana'))){for(const src of ATAKHAN_BEAST_SPRITE_URLS)images.add(src);images.add(ATAKHAN_DISSOLVE_SRC);}
  if(region==='ionia_atakhan_camp'){for(const pose of ['idle','run','basic','hurt','defeat'] as const){images.add(YUNARA_SPRITES[pose].src);images.add(XIN_SPRITES[pose].src);}for(const pose of ['qAttack','w','e','r'] as const)images.add(XIN_SPRITES[pose].src);for(const vfx of Object.values(YUNARA_VFX))images.add(vfx.src);images.add(XIN_W_SPIRIT_ATLAS.src);images.add(XIN_Q_GLOW.src);images.add(XIN_R_RING.src);images.add(XIN_R_ORBIT_ICON);for(const src of FINAL_ZAAHEN_CINEMATIC_ASSETS)images.add(src);for(const src of ATAKHAN_SPRITE_URLS)images.add(src);}
  if(IXTAL_BRUSHES.some(b=>b.region===region))images.add(IXTAL_BRUSH_IMAGE);
  images.add(CHANNELING_ICON);
  images.add(JUMP_DUST_SRC);
  if(region==='ionia_village'||region==='ionia_kennen_race')images.add(KENNEN_SPRITE_SRC);
  for(const src of enabledItemVfxAssets())images.add(src);
  if(showHextechWallet(region))images.add(HEXTECH_CORE_ICON);
  images.add(YASUO_FLOW_SHIELD_SRC);
  images.add(IRELIA_MARK_ICON);
  images.add(XIN_CHALLENGE_ICON);
  images.add(YASUO_E_MARK_ICON);
  images.add(TAUNT_ICON);
  for (const spawn of REGIONS[region].spawns) { const src=monsterAnimationSrc(spawn.kind)??monsterModelSrc(spawn.kind); if(src) images.add(src); }
  if (region === 'wasteland_prologue' || region === 'ionia_bridge') {
    images.add('/assets/terrain/ionia-ravine/rock-face.svg');
    images.add('/assets/terrain/ionia-ravine/moss-cap.svg');
  }
  if (region === 'wasteland_prologue') {
    for (const asset of REFERENCE_RAVINE_ASSETS) images.add(asset);
  }
  if (region === 'ionia_bridge' || REGIONS[region].spawns.some(s => s.kind==='boss_azakana')) {
    for (const src of ATAKHAN_SPRITE_URLS) images.add(src);
  }
  if (region === 'ionia_bridge') {
    for (const asset of REFERENCE_BRIDGE_ASSETS) images.add(asset);
  }
  for(const platform of REGIONS[region].platforms){const material=getCampaignTerrainMaterial(region,platform.style);if(material)images.add(material);}
  if(isRestHub(region)){if(region!=='rest_zaun')images.add(REST_CAMP_IMAGE);images.add(restNpcAtlasSrc(region));}
  if (dev || REGIONS[region].spawns.some(s=>s.kind==='dummy')) {
    images.add('/assets/dummy/dummy_chibi_transparent.webp');
    images.add('/assets/dummy/dummy_hit_spritesheet.webp');
  }
  return [
    ...[...images].map((src): EntryAsset => signal => prepareImage(src, signal)),
    ...(['idle', 'run', 'basic_attack_1', 'q_skill'] as const)
      .map((anim): EntryAsset => () => yasuoSprites.waitFor(anim)),
  ];
}
