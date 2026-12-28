import {HEXTECH_CORE_ICON,showHextechWallet} from '../campaign/piltoverHextech';
import {ADAPTIVE_SHELL_SRC} from './adaptiveShellVisual';
import {VOW_RAIN_SRC} from './knightsVowVisual';
import {DESPAIR_PULSE_SRC} from './despairVisual';
import {THORN_REACTION_SRC} from './thornReactionVisual';
import {DEAD_MANS_DUST_SRC,DEAD_MANS_BACK_SMOKE_SRC} from './deadMansDust';
import {IMMOLATE_FIRE_SRC} from './immolateVisual';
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
import { CHAMPION_PORTRAITS, HAYUN_NPC_SRC, REGIONS } from '../worldData';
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
  if(IXTAL_BRUSHES.some(b=>b.region===region))images.add(IXTAL_BRUSH_IMAGE);
  images.add(CHANNELING_ICON);
  images.add(JUMP_DUST_SRC);
  images.add(THORN_REACTION_SRC);
  images.add(DESPAIR_PULSE_SRC);
  images.add(VOW_RAIN_SRC);
  images.add(ADAPTIVE_SHELL_SRC);
  if(showHextechWallet(region))images.add(HEXTECH_CORE_ICON);
  images.add(DEAD_MANS_DUST_SRC);
  images.add(DEAD_MANS_BACK_SMOKE_SRC);
  images.add(YASUO_FLOW_SHIELD_SRC);
  images.add(IMMOLATE_FIRE_SRC);
  images.add(IRELIA_MARK_ICON);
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
  if (region === 'ionia_bridge') {
    for (const asset of REFERENCE_BRIDGE_ASSETS) images.add(asset);
  }
  for(const platform of REGIONS[region].platforms){const material=getCampaignTerrainMaterial(region,platform.style);if(material)images.add(material);}
  if(isRestHub(region)){if(region!=='rest_zaun')images.add(REST_CAMP_IMAGE);images.add(restNpcAtlasSrc(region));}
  if (dev || REGIONS[region].spawns.some(s=>s.kind==='dummy')) {
    images.add('/assets/dummy/dummy_chibi_transparent.webp');
    images.add('/assets/dummy/dummy_hit_spritesheet.webp');
  }
  if(dev || region==='ionia_village')images.add(HAYUN_NPC_SRC);
  return [
    ...[...images].map((src): EntryAsset => signal => prepareImage(src, signal)),
    ...(['idle', 'run', 'basic_attack_1', 'q_skill'] as const)
      .map((anim): EntryAsset => () => yasuoSprites.waitFor(anim)),
  ];
}
