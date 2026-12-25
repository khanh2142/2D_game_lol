import type { ChampionKind, EnemyKind, RegionId } from '../types';
import type { IoniaGear } from './ioniaGear';

export type AugmentTier = 'silver' | 'gold' | 'prismatic';

export type HextechAugmentId =
  // 6 Universal Augments
  | 'chain_lightning'
  | 'flame_trail'
  | 'swift_reflex'
  | 'third_strike_nova'
  | 'executioner_feast'
  | 'iron_resolve'
  // 12 Champion-Signature Augments (2 per champion)
  | 'yasuo_twin_gale'
  | 'yasuo_wind_surge'
  | 'yone_soul_echo'
  | 'yone_crimson_cleave'
  | 'karma_double_mantra'
  | 'karma_resonant_ring'
  | 'shen_spirit_bastion'
  | 'shen_taunt_shock'
  | 'irelia_blade_storm'
  | 'irelia_flawless_hold'
  | 'zed_twin_shadow'
  | 'zed_death_harvest';

export interface HextechAugmentDef {
  id: HextechAugmentId;
  tier: AugmentTier;
  title: string;
  description: string;
  champion?: ChampionKind;
  color: string;
}

export interface HextechTowerShopOffer {
  gearId: IoniaGear;
  price: number;
  originalPrice: number;
  purchased: boolean;
}

export interface HextechTowerRecord {
  bestFloor: number;
  bestClearSec: number | null;
  lastChampion: ChampionKind;
  clears: number;
  updatedAt: number;
}

export type HextechTowerPhase = 'fighting' | 'augment' | 'shop' | 'victory' | 'defeat';

export interface HextechTowerState {
  active: true;
  champion: ChampionKind;
  regionId: RegionId;
  floor: number;
  maxFloors: number;
  wave: number;
  totalWaves: number;
  phase: HextechTowerPhase;
  augments: HextechAugmentId[];
  choices: HextechAugmentId[];
  rerollsLeft: number;
  shopOffers: HextechTowerShopOffer[];
  gold: number;
  elapsedSec: number;
  kills: number;
  basicCounter: number;
  hasteBuffTimer: number;
  burnDebt: number;
  bossKind: EnemyKind;
  waveDelayTimer: number;
  flameTickTimer: number;
}

export interface HextechTowerHudState {
  champion: ChampionKind;
  floor: number;
  maxFloors: number;
  wave: number;
  totalWaves: number;
  phase: HextechTowerPhase;
  augments: HextechAugmentId[];
  choices: HextechAugmentId[];
  rerollsLeft: number;
  shopOffers: HextechTowerShopOffer[];
  gold: number;
  elapsedSec: number;
  kills: number;
  enemiesRemaining: number;
  bossName?: string;
}
