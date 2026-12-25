import {drawMonsterAnimation} from './monsterAnimation';
import type { EnemyEntity, EnemyKind } from '../types';
import { getCachedImage } from './imageCache';
import { loadLolMonsterModels } from '../settings';

/** Original painted monster art. Existing champion, Atakhan and dummy atlases stay independent. */
export const MONSTER_MODEL_SPECS = {
  wasteland_stalker: { anchor: .56, scale: 1.16 },
  wasteland_scout: { anchor: .55, scale: 1.18 },
  spirit_wisp: { anchor: .55, scale: 1.17 },
  shadow_archer: { anchor: .54, scale: 1.18 },
  temple_sentinel: { anchor: .50, scale: 1.14 },
  temple_echo: { anchor: .50, scale: 1.20 },
  falls_skimmer: { anchor: .50, scale: 1.14 },
  falls_channeler: { anchor: .50, scale: 1.18 },
  noxus_trooper: { anchor: .51, scale: 1.17 },
  noxus_cannoneer: { anchor: .47, scale: 1.17 },
  boss_darius: { anchor: .48, scale: 1.16 },
  sand_sentinel: { anchor: .47, scale: 1.16 },
  sun_mage: { anchor: .47, scale: 1.17 },
  boss_azir: { anchor: .49, scale: 1.16 },
} as const satisfies Partial<Record<EnemyKind,{anchor:number;scale:number}>>;
/** Painted 2D LoL minions and jungle camps (standalone single-pose transparent .webp models). */
export const LOL_2D_MODEL_SPECS = {
  lol_minion_melee: { anchor: .50, scale: 1.16 },
  lol_minion_caster: { anchor: .50, scale: 1.16 },
  lol_minion_cannon: { anchor: .50, scale: 1.24 },
  lol_minion_super: { anchor: .50, scale: 1.22 },
  lol_red_brambleback: { anchor: .50, scale: 1.24 },
  lol_blue_sentinel: { anchor: .50, scale: 1.24 },
} as const satisfies Partial<Record<EnemyKind,{anchor:number;scale:number}>>;
const TARGON_MODEL_SPECS={
  targon_bolor:{anchor:.5,scale:1.30},targon_solar_guard:{anchor:.50,scale:1.18},targon_moon_wisp:{anchor:.50,scale:1.20},
  targon_star_construct:{anchor:.50,scale:1.18},boss_targon_guardian:{anchor:.50,scale:1.22},
  ixtal_mist_stalker:{anchor:.50,scale:1.25},ixtal_earth_guard:{anchor:.50,scale:1.22},ixtal_water_weaver:{anchor:.5,scale:1.20},ixtal_axiom_sentinel:{anchor:.50,scale:1.18},boss_ixtal_axiarch:{anchor:.50,scale:1.25},
  piltover_patrol_warden:{anchor:.50,scale:1.16},piltover_assembly_bot:{anchor:.50,scale:1.2},piltover_evolution_turret:{anchor:.50,scale:1.15},piltover_plaza_guardian:{anchor:.50,scale:1.2},boss_hextech_drake:{anchor:.50,scale:1.45},
  zaun_sumpworker:{anchor:.50,scale:1.18},zaun_sump_dredger:{anchor:.50,scale:1.2},zaun_chempunk:{anchor:.50,scale:1.16},zaun_experimenter:{anchor:.50,scale:1.25},boss_chemtech_drake:{anchor:.50,scale:1.45},
  bilgewater_jagged_butcher:{anchor:.50,scale:1.18},
  bilgewater_powder_monkey:{anchor:.50,scale:1.18},
  bilgewater_fortune_croaker:{anchor:.50,scale:1.18},
  bilgewater_jaull_hunter:{anchor:.50,scale:1.18},
  boss_bilgewater_nautilus:{anchor:.50,scale:1.4},
  isles_mistwraith:{anchor:.50,scale:1.18},
  isles_wraithcaller:{anchor:.50,scale:1.18},
  isles_phantom_prankster:{anchor:.50,scale:1.18},
  isles_undying:{anchor:.50,scale:1.18},
  boss_isles_hecarim:{anchor:.50,scale:1.4},
  void_voidling:{anchor:.50,scale:1.18},
  void_xersai_hatchling:{anchor:.50,scale:1.18},
  void_blaster:{anchor:.50,scale:1.18},
  void_dunebreaker:{anchor:.50,scale:1.18},
  boss_void_belveth:{anchor:.50,scale:1.4},
  demacia_vanguard:{anchor:.50,scale:1.18},
  demacia_mageseeker:{anchor:.50,scale:1.18},
  demacia_silverwing:{anchor:.50,scale:1.18},
  demacia_laurent:{anchor:.50,scale:1.18},
  boss_demacia_galio:{anchor:.50,scale:1.4},
  freljord_rimefang_wolf:{anchor:.50,scale:1.18},
  freljord_icevale_archer:{anchor:.50,scale:1.18},
  freljord_frostguard_thrall:{anchor:.50,scale:1.18},
  freljord_draklorn_inquisitor:{anchor:.50,scale:1.18},
  boss_freljord_lissandra:{anchor:.50,scale:1.4},
} as const;
export type MonsterModelKind=keyof typeof MONSTER_MODEL_SPECS;
export function monsterModelSrc(kind:EnemyKind):string|undefined {
  return Object.hasOwn(TARGON_MODEL_SPECS,kind)?'/assets/monsters/'+kind+'.svg':(Object.hasOwn(MONSTER_MODEL_SPECS,kind)||Object.hasOwn(LOL_2D_MODEL_SPECS,kind))?'/assets/monsters/'+kind+'.webp':undefined;
}
export function sampleMonsterPose(e:Pick<EnemyEntity,'uid'|'vx'|'onGround'|'aiState'|'aiTimer'|'telegraphDuration'>,time:number){
  const running=e.onGround&&Math.abs(e.vx)>12;
  const phase=time*(running?17:3.2)+e.uid*.43;
  const anticipation=e.aiState==='windup'?Math.max(0, Math.min(1,1-e.aiTimer/Math.max(.1,e.telegraphDuration))):0;
  const strike=e.aiState==='recover'&&e.aiTimer>.16;
  return {sx:1+.015*Math.sin(phase)+anticipation*.04,sy:1+.02*Math.sin(phase)-anticipation*.07,
    angle:anticipation*-.08+(strike?.10:0)+(running?Math.sin(phase)*.028:0),bob:running?-Math.abs(Math.sin(phase))*1.8:0};
}
/** Called in the existing body transform: origin at feet, +X facing forward. */
/** Painted 2D LoL boss model upgrades rendered in-game while keeping monsterModelSrc() .svg compatible. */
export const LOL_2D_BOSS_UPGRADES: Partial<Record<EnemyKind, string>> = {
  boss_ixtal_axiarch: '/assets/lol-2d/bosses/boss_ixtal_axiarch.webp',
  boss_targon_guardian: '/assets/lol-2d/bosses/boss_targon_guardian.webp',
  boss_demacia_galio: '/assets/lol-2d/bosses/boss_demacia_galio.webp',
  boss_freljord_lissandra: '/assets/lol-2d/bosses/boss_freljord_lissandra.webp',
};
let lolMonsterModelsEnabled = loadLolMonsterModels();
export function isLolMonsterModelsEnabled(): boolean {
  return lolMonsterModelsEnabled;
}
export function setLolMonsterModelsEnabled(enabled: boolean): void {
  lolMonsterModelsEnabled = enabled;
}
/** Maps all regular campaign monsters to the 6 painted 2D LoL unit sprites when enabled. */
export const LOL_2D_MONSTER_SKIN_MAP: Partial<Record<EnemyKind, string>> = {
  // Melee infantry -> Red Melee Minion
  wasteland_stalker: '/assets/monsters/lol_minion_melee.webp',
  spirit_wisp: '/assets/monsters/lol_minion_melee.webp',
  noxus_trooper: '/assets/monsters/lol_minion_melee.webp',
  targon_bolor: '/assets/monsters/lol_minion_melee.webp',
  ixtal_mist_stalker: '/assets/monsters/lol_minion_melee.webp',
  piltover_patrol_warden: '/assets/monsters/lol_minion_melee.webp',
  zaun_sumpworker: '/assets/monsters/lol_minion_melee.webp',
  bilgewater_jagged_butcher: '/assets/monsters/lol_minion_melee.webp',
  isles_mistwraith: '/assets/monsters/lol_minion_melee.webp',
  void_voidling: '/assets/monsters/lol_minion_melee.webp',
  demacia_vanguard: '/assets/monsters/lol_minion_melee.webp',
  freljord_rimefang_wolf: '/assets/monsters/lol_minion_melee.webp',
  // Ranged / mage -> Red Caster Minion
  wasteland_scout: '/assets/monsters/lol_minion_caster.webp',
  shadow_archer: '/assets/monsters/lol_minion_caster.webp',
  falls_channeler: '/assets/monsters/lol_minion_caster.webp',
  sun_mage: '/assets/monsters/lol_minion_caster.webp',
  targon_moon_wisp: '/assets/monsters/lol_minion_caster.webp',
  ixtal_water_weaver: '/assets/monsters/lol_minion_caster.webp',
  piltover_assembly_bot: '/assets/monsters/lol_minion_caster.webp',
  zaun_chempunk: '/assets/monsters/lol_minion_caster.webp',
  bilgewater_powder_monkey: '/assets/monsters/lol_minion_caster.webp',
  isles_wraithcaller: '/assets/monsters/lol_minion_caster.webp',
  void_blaster: '/assets/monsters/lol_minion_caster.webp',
  demacia_mageseeker: '/assets/monsters/lol_minion_caster.webp',
  freljord_icevale_archer: '/assets/monsters/lol_minion_caster.webp',
  // Artillery / heavy ranged -> Red Cannon Minion
  noxus_cannoneer: '/assets/monsters/lol_minion_cannon.webp',
  piltover_evolution_turret: '/assets/monsters/lol_minion_cannon.webp',
  zaun_experimenter: '/assets/monsters/lol_minion_cannon.webp',
  bilgewater_fortune_croaker: '/assets/monsters/lol_minion_cannon.webp',
  targon_star_construct: '/assets/monsters/lol_minion_cannon.webp',
  ixtal_axiom_sentinel: '/assets/monsters/lol_minion_cannon.webp',
  // Heavy guardian / elite melee -> Red Super Minion
  temple_sentinel: '/assets/monsters/lol_minion_super.webp',
  sand_sentinel: '/assets/monsters/lol_minion_super.webp',
  targon_solar_guard: '/assets/monsters/lol_minion_super.webp',
  ixtal_earth_guard: '/assets/monsters/lol_minion_super.webp',
  piltover_plaza_guardian: '/assets/monsters/lol_minion_super.webp',
  demacia_laurent: '/assets/monsters/lol_minion_super.webp',
  freljord_draklorn_inquisitor: '/assets/monsters/lol_minion_super.webp',
  // Bruiser / fierce jungle-like -> Red Brambleback
  falls_skimmer: '/assets/monsters/lol_red_brambleback.webp',
  zaun_sump_dredger: '/assets/monsters/lol_red_brambleback.webp',
  bilgewater_jaull_hunter: '/assets/monsters/lol_red_brambleback.webp',
  void_dunebreaker: '/assets/monsters/lol_red_brambleback.webp',
  void_xersai_hatchling: '/assets/monsters/lol_red_brambleback.webp',
  freljord_frostguard_thrall: '/assets/monsters/lol_red_brambleback.webp',
  // Arcane / spectral -> Blue Sentinel
  temple_echo: '/assets/monsters/lol_blue_sentinel.webp',
  isles_phantom_prankster: '/assets/monsters/lol_blue_sentinel.webp',
  isles_undying: '/assets/monsters/lol_blue_sentinel.webp',
  demacia_silverwing: '/assets/monsters/lol_blue_sentinel.webp',
};
export function drawMonsterModel(ctx:CanvasRenderingContext2D,e:EnemyEntity,time:number,image?:CanvasImageSource|null):boolean {
  const src=monsterModelSrc(e.kind);
  if(!src)return false;
  const spec=MONSTER_MODEL_SPECS[e.kind as MonsterModelKind]??LOL_2D_MODEL_SPECS[e.kind as keyof typeof LOL_2D_MODEL_SPECS]??TARGON_MODEL_SPECS[e.kind as keyof typeof TARGON_MODEL_SPECS];
  const lolMonsterSrc=image===undefined&&lolMonsterModelsEnabled?LOL_2D_MONSTER_SKIN_MAP[e.kind]:undefined;
  const upgradeSrc=image===undefined?(LOL_2D_BOSS_UPGRADES[e.kind]??lolMonsterSrc):undefined;
  if(image===undefined&&!upgradeSrc&&drawMonsterAnimation(ctx,e,time,spec.scale))return true;
  const model=image===undefined?(upgradeSrc?getCachedImage(upgradeSrc)??getCachedImage(src):getCachedImage(src)):image;
  if(!model)return false;
  const img=model as HTMLImageElement;
  const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
  if(!iw||!ih)return false;
  const height=e.h*spec.scale,width=height*iw/ih;
  const pose=sampleMonsterPose(e,time);
  ctx.save();ctx.translate(0,pose.bob);ctx.rotate(pose.angle);ctx.scale(pose.sx,pose.sy);
  if(e.hitFlashTimer>0)ctx.filter='brightness(1.55)';
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(model,-width*spec.anchor,-height,width,height);
  ctx.restore();return true;
}
