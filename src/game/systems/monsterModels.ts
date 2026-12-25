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
/** Maps all 48 regular campaign monsters to dedicated regional 2D variants derived from the 6 LoL base sprites. */
export const LOL_2D_MONSTER_SKIN_MAP: Partial<Record<EnemyKind, string>> = {
  // Melee infantry (base: lol_minion_melee)
  wasteland_stalker: '/assets/lol-2d/monsters/wasteland_stalker.webp',
  spirit_wisp: '/assets/lol-2d/monsters/spirit_wisp.webp',
  noxus_trooper: '/assets/lol-2d/monsters/noxus_trooper.webp',
  targon_bolor: '/assets/lol-2d/monsters/targon_bolor.webp',
  ixtal_mist_stalker: '/assets/lol-2d/monsters/ixtal_mist_stalker.webp',
  piltover_patrol_warden: '/assets/lol-2d/monsters/piltover_patrol_warden.webp',
  zaun_sumpworker: '/assets/lol-2d/monsters/zaun_sumpworker.webp',
  bilgewater_jagged_butcher: '/assets/lol-2d/monsters/bilgewater_jagged_butcher.webp',
  isles_mistwraith: '/assets/lol-2d/monsters/isles_mistwraith.webp',
  void_voidling: '/assets/lol-2d/monsters/void_voidling.webp',
  demacia_vanguard: '/assets/lol-2d/monsters/demacia_vanguard.webp',
  freljord_rimefang_wolf: '/assets/lol-2d/monsters/freljord_rimefang_wolf.webp',
  // Ranged / mage (base: lol_minion_caster)
  wasteland_scout: '/assets/lol-2d/monsters/wasteland_scout.webp',
  shadow_archer: '/assets/lol-2d/monsters/shadow_archer.webp',
  falls_channeler: '/assets/lol-2d/monsters/falls_channeler.webp',
  sun_mage: '/assets/lol-2d/monsters/sun_mage.webp',
  targon_moon_wisp: '/assets/lol-2d/monsters/targon_moon_wisp.webp',
  ixtal_water_weaver: '/assets/lol-2d/monsters/ixtal_water_weaver.webp',
  piltover_assembly_bot: '/assets/lol-2d/monsters/piltover_assembly_bot.webp',
  zaun_chempunk: '/assets/lol-2d/monsters/zaun_chempunk.webp',
  bilgewater_powder_monkey: '/assets/lol-2d/monsters/bilgewater_powder_monkey.webp',
  isles_wraithcaller: '/assets/lol-2d/monsters/isles_wraithcaller.webp',
  void_blaster: '/assets/lol-2d/monsters/void_blaster.webp',
  demacia_mageseeker: '/assets/lol-2d/monsters/demacia_mageseeker.webp',
  freljord_icevale_archer: '/assets/lol-2d/monsters/freljord_icevale_archer.webp',
  // Artillery / heavy ranged (base: lol_minion_cannon)
  noxus_cannoneer: '/assets/lol-2d/monsters/noxus_cannoneer.webp',
  piltover_evolution_turret: '/assets/lol-2d/monsters/piltover_evolution_turret.webp',
  zaun_experimenter: '/assets/lol-2d/monsters/zaun_experimenter.webp',
  bilgewater_fortune_croaker: '/assets/lol-2d/monsters/bilgewater_fortune_croaker.webp',
  targon_star_construct: '/assets/lol-2d/monsters/targon_star_construct.webp',
  ixtal_axiom_sentinel: '/assets/lol-2d/monsters/ixtal_axiom_sentinel.webp',
  // Heavy guardian / elite melee (base: lol_minion_super)
  temple_sentinel: '/assets/lol-2d/monsters/temple_sentinel.webp',
  sand_sentinel: '/assets/lol-2d/monsters/sand_sentinel.webp',
  targon_solar_guard: '/assets/lol-2d/monsters/targon_solar_guard.webp',
  ixtal_earth_guard: '/assets/lol-2d/monsters/ixtal_earth_guard.webp',
  piltover_plaza_guardian: '/assets/lol-2d/monsters/piltover_plaza_guardian.webp',
  demacia_laurent: '/assets/lol-2d/monsters/demacia_laurent.webp',
  freljord_draklorn_inquisitor: '/assets/lol-2d/monsters/freljord_draklorn_inquisitor.webp',
  // Bruiser / fierce jungle-like (base: lol_red_brambleback)
  falls_skimmer: '/assets/lol-2d/monsters/falls_skimmer.webp',
  zaun_sump_dredger: '/assets/lol-2d/monsters/zaun_sump_dredger.webp',
  bilgewater_jaull_hunter: '/assets/lol-2d/monsters/bilgewater_jaull_hunter.webp',
  void_dunebreaker: '/assets/lol-2d/monsters/void_dunebreaker.webp',
  void_xersai_hatchling: '/assets/lol-2d/monsters/void_xersai_hatchling.webp',
  freljord_frostguard_thrall: '/assets/lol-2d/monsters/freljord_frostguard_thrall.webp',
  // Arcane / spectral (base: lol_blue_sentinel)
  temple_echo: '/assets/lol-2d/monsters/temple_echo.webp',
  isles_phantom_prankster: '/assets/lol-2d/monsters/isles_phantom_prankster.webp',
  isles_undying: '/assets/lol-2d/monsters/isles_undying.webp',
  demacia_silverwing: '/assets/lol-2d/monsters/demacia_silverwing.webp',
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
