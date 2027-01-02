import type {ArcaneCarrier} from './systems/arcaneItemRules';
import type {HextechCarrier} from './systems/hextechItemRules';
import type { IoniaGear } from './systems/ioniaGear';
import type { TrialChampion } from './systems/championTrial';
import type { BagGroundDrop } from './systems/bagItems';
import type { CombatResource, ResourceMeter } from './systems/combatResource';
import type { IreliaRVolleyVisual } from './systems/ireliaRVisual';
import type { IreliaPassiveCast } from './champions/ireliaPassive';
import type { ProjectileHoming } from './systems/homingProjectile';
import type { ChampionBotState } from './championBot';

export type GameScreenState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER' | 'VICTORY';
export type ChampionKind = 'yasuo' | 'yone' | 'karma' | 'shen' | 'irelia' | 'zed' | 'yunara' | 'xinzhao' | 'zaahen';
export type CombatSkill = 'Q' | 'W' | 'E' | 'R';
export type AttackAnimKind = 'basic' | 'q1' | 'q2' | 'q3' | 'eq' | 'w' | 'e' | 'r';
export type DevUnitKind = ChampionKind | EnemyKind;

export type RestHubId = 'rest_noxus'|'rest_piltover'|'rest_zaun'|'rest_bilgewater'|'rest_isles'|'rest_ixtal'|'rest_void'|'rest_shurima'|'rest_demacia'|'rest_freljord'|'rest_targon';
export type RegionId = RestHubId | 'wasteland_prologue' | 'ionia_bridge' | 'ionia_village' | 'ionia_forest' | 'ionia_wind_temple' | 'ionia_spirit_falls' | 'ionia_border_gate' | 'ionia_atakhan_camp' | 'noxus_bastion' | 'shurima_ruins' | 'targon_rakkor' | 'targon_solari' | 'targon_lunari' | 'targon_summit' | 'ixtal_mistwood' | 'ixtal_elemental_valley' | 'ixtal_axiom_ruins' | 'ixtal_ixaocan' | 'piltover_harbor' | 'piltover_academy' | 'piltover_hextech' | 'piltover_council' | 'zaun_sump' | 'zaun_industrial' | 'zaun_market' | 'zaun_chemtech' | 'bilgewater_harbor' | 'bilgewater_alley' | 'bilgewater_wreck' | 'bilgewater_strait' | 'isles_shore' | 'isles_forest' | 'isles_helia' | 'isles_sanctum' | 'void_icathia' | 'void_chitin' | 'void_abyss' | 'void_rift' | 'demacia_fields' | 'demacia_petricite' | 'demacia_silver' | 'demacia_capital' | 'freljord_tundra' | 'freljord_pass' | 'freljord_ice' | 'freljord_fortress' | 'shadow_order_ruins' | 'ionia_kennen_race';

export type EnemyKind =
  | 'yasuo_bot'
  | 'yone_bot'
  | 'zed_bot'
  | 'karma_bot'
  | 'shen_bot'
  | 'irelia_bot'
  | 'yunara_bot'
  | 'xinzhao_bot'
  | 'zaahen_bot'
  | 'wasteland_stalker'
  | 'wasteland_scout'
  | 'dummy'
  | 'spirit_wisp'
  | 'temple_sentinel'
  | 'temple_echo'
  | 'falls_skimmer'
  | 'falls_channeler'
  | 'shadow_archer'
  | 'boss_azakana'
  | 'boss_yone'
  | 'noxus_trooper'
  | 'noxus_cannoneer'
  | 'boss_darius'
  | 'sand_sentinel'
  | 'sun_mage'
  | 'boss_azir'
  | 'targon_bolor'
  | 'targon_solar_guard'
  | 'targon_moon_wisp'
  | 'targon_star_construct'
  | 'boss_targon_guardian'
  | 'ixtal_mist_stalker' | 'ixtal_earth_guard' | 'ixtal_water_weaver' | 'ixtal_axiom_sentinel' | 'boss_ixtal_axiarch' | 'piltover_patrol_warden' | 'piltover_assembly_bot' | 'piltover_evolution_turret' | 'piltover_plaza_guardian' | 'boss_hextech_drake' | 'zaun_sumpworker' | 'zaun_sump_dredger' | 'zaun_chempunk' | 'zaun_experimenter' | 'boss_chemtech_drake' | 'bilgewater_jagged_butcher' | 'bilgewater_powder_monkey' | 'bilgewater_fortune_croaker' | 'bilgewater_jaull_hunter' | 'boss_bilgewater_nautilus' | 'isles_mistwraith' | 'isles_wraithcaller' | 'isles_phantom_prankster' | 'isles_undying' | 'boss_isles_hecarim' | 'void_voidling' | 'void_xersai_hatchling' | 'void_blaster' | 'void_dunebreaker' | 'boss_void_belveth' | 'demacia_vanguard' | 'demacia_mageseeker' | 'demacia_silverwing' | 'demacia_laurent' | 'boss_demacia_galio' | 'freljord_rimefang_wolf' | 'freljord_icevale_archer' | 'freljord_frostguard_thrall' | 'freljord_draklorn_inquisitor' | 'boss_freljord_lissandra';

export interface Platform {
  x: number;
  y: number;
  w: number;
  h: number;
  oneWay?: boolean;
  style?: 'wood' | 'stone' | 'iron' | 'sandstone' | 'moss' | 'bridge';
}

export interface Portal {
  id: string;
  x: number;
  y: number;
  targetRegion: RegionId;
  targetX: number;
  targetY: number;
  label: string;
  requiredQuestIndex?: number;
}

export type NpcId = 'atakhan_zaahen' | 'atakhan_yunara' | 'atakhan_xinzhao' | 'rest_guide' | 'temple_shen' | 'border_irelia' | 'merchant_hayun' | 'merchant_arelia' | 'merchant_irelia' | 'merchant_shen';

export interface NpcDef {
  id: NpcId;
  name: string;
  title: string;
  x: number;
  y: number;
  dialog: string;
}

export interface EnemySpawn {
  kind: EnemyKind;
  x: number;
  y: number;
  patrolMinX: number;
  patrolMaxX: number;
  respawnSec: number;
}

export interface RegionDef {
  id: RegionId;
  name: string;
  subtitle: string;
  bgImage: string;
  width: number;
  height: number;
  groundY: number;
  ambientColor: string;
  skyTop: string;
  skyBottom: string;
  particleType: 'sakura' | 'spirit' | 'ember' | 'sand';
  isSafeZone?: boolean;
  resetOnFall?: boolean;
  spawnX: number;
  spawnY: number;
  platforms: Platform[];
  portals: Portal[];
  npcs: NpcDef[];
  spawns: EnemySpawn[];
}

export interface QuestDef {
  id: string;
  title: string;
  description: string;
  regionHint: string;
  targetEnemyKind?: EnemyKind;
  targetRegion?: RegionId;
  giver?: string;
  targetCount: number;
  rewardGold: number;
  rewardExp: number;
  unlocksRegion?: RegionId;
}

export interface DeathGoldPouch {
  regionId: RegionId;
  x: number;
  y: number;
  amount: number;
}

export interface PlayerSaveData {
  level: number;
  exp: number;
  expToNext: number;
  expCurveVersion?: 1 | 2;
  campaignChampion?: TrialChampion;
  championTransformGranted?: boolean;
  gold: number;
  /** Lifetime gold actually awarded by the Scythe passive in this Campaign save. */
  scytheGoldEarned?: number;
  stardust?: number;
  hextechCores?: number;
  hextechAnomalies?: number;
  targonStarGateOpened?: boolean;
  hpPotions: number;
  manaPotions?: number;
  manaPotionHealPercent?: number;
  manaPotionBalanceVersion?: 1;
  trialCards?: number;
  shopPurchased?: import("./systems/shopResale").PurchasedStock;
  shopPurchasedPrices?: import("./systems/shopResale").PurchasedPotionPrices;
  templeBellsSolved?: boolean;
  spiritFallsCleared?: boolean;
  templeQuestAccepted?: boolean;
  borderQuestAccepted?: boolean;
  borderSkirmishCleared?: boolean;
  finalAtakhanCleared?: boolean;
  darkinQuestStarted?: boolean;
  borderWaveKills?: number[];
  campaignRouteVersion?: 2 | 3;
  worldRouteVersion?: 1;
  restBriefings?:RestHubId[];
  legacyRouteAccess?: boolean;
  legacyMainQuestDone?: string[];
  legacyQuestProgress?: Record<string,number>;
  targonSigils?: string[];
  ixtalAxiomStep?: number;
  piltoverPowerNodes?: string[];
  zaunValves?: string[];
  metChampions?: TrialChampion[];
  bagDrops?: BagGroundDrop[];
  ioniaGearStored?: Partial<Record<IoniaGear, boolean | number>>;
  quickSlots?: import("./systems/ioniaGear").QuickItemSlots;
  /** Dark Seal stack count in half-AP units (0–60). */
  darkSealStacks?: number;
  mejaiStacks?: number;
  firstPotionGranted: boolean;
  hpPotionHealPercent: number;
  currentRegion: RegionId;
  unlockedRegions: RegionId[];
  visitedRegions?: RegionId[];
  questIndex: number;
  /** IDs in chronological completion order (oldest first). */
  questCompletionOrder?: string[];
  questAcceptedIds?: string[];
  starterQuestCompletedIds?: string[];
  shadowClues?: string[];
  shadowQuestAccepted?: boolean;
  shadowQuestGuided?: boolean;
  shadowQuestCompleted?: boolean;
  kennenRaceAccepted?:boolean;
  kennenRaceCompleted?:boolean;
  kennenRaceWon?:boolean;
  kennenRaceBestMs?:number;
  questKills: number;
  totalKills: number;
  bossesDefeated: EnemyKind[];
  deathGoldPouch?: DeathGoldPouch;
  ravineQuestRewardClaimed?: boolean;
  bridgeAtakhanCleared?: boolean;
  bridgeAtakhanPendingRewardLevel?: number;
  bridgeWaveKills?: number[];
  ioniaGear?: Partial<Record<IoniaGear, boolean | number>>;
}

export interface AtakhanAction {
  kind: 'cleave' | 'volley' | 'rupture' | 'dive' | 'energy' | 'rings';
  beast?:boolean;
  channelDuration?:number;
  pulseIndex?:number;
  nextPulseAt?:number;
  ringRadius?:number;
  ringWidth?:number;
  elapsed: number;
  windup: number;
  facing: 1 | -1;
  originX: number;
  originY: number;
  angle: number;
  zones: Array<{ x: number; y: number; w: number; h: number }>;
  enraged: boolean;
  resolved: boolean;
  diveToX?: number;
  targetRef?: { kind: 'player' } | { kind: 'ally'; id: 'irelia' | 'shen' | 'karma' | 'yunara' | 'xinzhao' };
}

export interface EnemyEntity extends HextechCarrier, ArcaneCarrier {
  knockbackMotion?:import('./systems/knockbackMotion').KnockbackMotion;
  grievousUntil?:number;
  grievousThornmailUntil?:number;
  thornReaction?:import('./systems/thornReactionVisual').ThornReaction;
  hpRegenTickTimer?:number;
  adaptiveShell?:import('./systems/adaptiveShell').AdaptiveShellState;
  despair?:import('./systems/unendingDespair').DespairState;
  despairPulseAt?:number;
  immolate?:import('./systems/immolate').ImmolateState;
  bloodthirster?:import('./systems/bloodthirster').BloodthirsterState;
  shieldReaver?:import('./systems/shieldReaver').ShieldReaverState;
  energizedCharge?:number;
  deathDanceMarks?:Map<number,number>;
  mercurial?:import('./systems/mercurialState').MercurialState;
  ruinedKingHits?:number;
  ruinedKingSlowUntil?:number;
  shojin?:import('./systems/shojin').ShojinState;
  shieldbow?:import('./systems/shieldbow').ShieldbowState;
  phageRageRemaining?:number;
  cleaverHasteRemaining?:number;
  cleaverShred?:import('./systems/blackCleaver').CleaverShred;
  deadMansCharge?:number;
  deadMansConsumedAt?:number;
  vowDebt?:import('./systems/knightsVow').VowDamageDebt[];
  /** Transient practice-only death pose timestamp. */
  practiceDefeatedAt?:number;
  darius?:import('./champions/dariusKit').DariusKitState;
  zedMark?: { remaining: number; recordedDamage: number };
  zedHitSources?: Set<string>;
  atakhanAction?: AtakhanAction;
  atakhanMoveIndex?: number;
  atakhanLastMove?: AtakhanAction['kind'];
  atakhanFlightPose?: 'lift'|'glide'|'dive';
  atakhanDiveReadyAt?: number;
  atakhanDodgeCd?: number;
  atakhanRingsReadyAt?:number;
  atakhanAuraTicks?:Partial<Record<'player'|'yunara'|'xinzhao',number>>;
  atakhanEnragedNotified?: boolean;
  uid: number;
  spawnIndex: number;
  kind: EnemyKind;
  name: string;
  /** Transient per-spawn boss encounter flag. */
  bossEngaged?: boolean;
  aggroAlert?: boolean;
  /** Set by an attack against/by a champion bot, never for a dummy. */
  botEngaged?: boolean;
  /** Campaign level, snapshotted when this enemy spawns. */
  level?: number;
  isBoss: boolean;
  isDummy: boolean;
  devPracticeMinion?: boolean;
  bot?: ChampionBotState;
  resource?: CombatResource;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  dummyHealth?: { hp: number; maxHp: number; recoveryTimer: number };
  atk: number;
  magicPower?: number;
  /** Optional campaign boss-only spawn snapshots. */
  armor?: number;
  magicResist?: number;
  moveSpeed?: number;
  expReward: number;
  goldReward: number;
  patrolMinX: number;
  patrolMaxX: number;
  onGround: boolean;
  airborneTimer: number;
  knockedUpAt: number;
  suspendedTimer: number;
  suspendedMaxDuration?: number;
  stunnedUntilLanding: boolean;
  stunTimer?: number;
  stunMaxDuration?: number;
  shenQSlowUntil?: number;
  slingshotSlowUntil?:number;
  shenTauntedUntil?: number;
  shenTauntMaxDuration?: number;
  hitFlashTimer: number;
  /** Visual-only gate for repeated hurt poses in champion duels. */
  hurtAnimReadyAt?: number;
  aiState: 'patrol' | 'chase' | 'windup' | 'attack' | 'recover';
  aiTimer: number;
  elementalAttackIndex?:number;
  attackCooldown: number;
  telegraphDuration: number;
  attackType: 'melee' | 'ranged' | 'leap' | 'summon';
  markedByETimer: number;
  ireliaMarkTimer?: number;
  dead: boolean;
  retreatTime?: number;
  bridgeSkirmish?: boolean;
  devDrop?: { fromY: number; direction: 1 | -1 };
}

export interface Projectile {
  preScaledCrit?:boolean;
  atakhanEnergyShot?:boolean;
  atakhanEnergyIndex?:number;
  yunaraWOrb?:import('./champions/yunaraWOrb').YunaraWOrbState;
  yunaraW2?:import('./champions/yunaraW2').YunaraW2State;
  yunaraLaunchDelay?:number;
  yunaraBasic?: { critical:boolean; magic:number; empowered:boolean; };
  yunaraSlow?: number;
  hextechFrost?:boolean;
  hextechRocketHits?:Set<number>;
  /** Friendly campaign carrier; never attributed to the player’s combat stats. */
  bridgeAlly?: 'irelia'|'shen'|'karma';
  finalAtakhanAlly?: 'yunara'|'xinzhao';
  bridgeAllyMove?: 'basic'|'q'|'r';
  owner?: EnemyEntity;
  homing?: ProjectileHoming;
  lockedTargetOnly?: boolean;
  karmaMantraBlastDamage?: number;
  karmaQVisual?: 'normal' | 'mantra' | 'basic';
  karmaFlight?: import('./systems/karmaProjectileOrigin').KarmaProjectileFlight;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  color: string;
  glowColor: string;
  fromPlayer: boolean;
  life: number;
  style: 'arrow' | 'orb' | 'cannon' | 'sunbolt';
  isSkill?: boolean;
  sourceName?: string;
  damageKind?: DamageKind;
  splashRadius?: number;
  piercing?: boolean;
  hitIds?: Set<number>;
  markOnHit?: boolean;
  ireliaPassiveCast?: IreliaPassiveCast;
  ireliaRVolleyVisual?: IreliaRVolleyVisual;
  ireliaRBladeId?: 0 | 1 | 2 | 3;
}

export interface TornadoProjectile {
  x: number;
  y: number;
  vx: number;
  radius: number;
  life: number;
  damage: number;
  hitIds: Set<number>;
  rotation: number;
  owner?: EnemyEntity;
}

export interface WindWallEntity {
  x: number;
  y: number;
  w: number;
  h: number;
  facing: 1 | -1;
  life: number;
  maxLife: number;
  owner?: EnemyEntity;
}

export interface SlashArcEffect {
  x: number;
  y: number;
  facing: 1 | -1;
  angle: number;
  radius: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'q_thrust' | 'q_spin' | 'e_dash' | 'r_slash' | 'yone_w_hit' | 'irelia_r_wall' | 'hextech_shock';
  hextechEnd?:{x:number;y:number};
  /** Contact height of Vanguard’s Edge before the wall fans out. */
  ireliaRImpactY?: number;
  ireliaRSlow?: { hostile: boolean; hitTarget: object };
  /** Optional moving target of an impact sprite (not part of combat geometry). */
  target?: { x: number; y: number; w: number; h: number };
}

export interface DropItem {
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: 'gold' | 'stardust' | 'hextechCore';
  amount: number;
  life: number;
  floorY?: number;
  minX?: number;
  maxX?: number;
}

export interface Particle {
  kind?: 'jumpDust'|'deadMansDust'|'statikkArc';
  endX?:number;
  endY?:number;
  facing?:1|-1;
  visualOffsetY?:number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
}

export type DamageKind = 'physical' | 'magic' | 'crit' | 'true';

export interface FloatingText {
  visualOffsetY?:number;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  scale: number;
  critical: boolean;
  category?: 'damage' | 'status' | 'info';
  life: number;
  maxLife: number;
}

export type PhysicalMagicDamageSplit = { physical: number; magic: number };

export interface DevDamageLogEntry {
  id: number;
  sourceName: string;
  targetName: string;
  hitType: 'basic' | 'skill';
  sourceChampion?: ChampionKind;
  targetChampion?: ChampionKind;
  direction?: 'outgoing' | 'incoming';
  action?: 'A' | 'Q' | 'W' | 'E' | 'R' | 'EQ' | '?';
  damageKind?: DamageKind;
  hpDamage?: number;
  shieldAbsorbed?: number;
  rawDamage: number;
  finalDamage: number;
  damageSplit?: PhysicalMagicDamageSplit;
  note: string;
  timeSec: number;
}

export interface HudSnapshot {
  atakhanRendStacks?:number;
  atakhanRendRemaining?:number;
  grievousRemaining?:number;
  grievousSource?:import('./systems/grievousWounds').ThornItem;
  tauntRemaining?: number;
  tauntMaxDuration?: number;
  resource?: ResourceMeter;
  hp: number;
  maxHp: number;
  passiveCd: number;
  passiveMaxCd: number;
  yasuoShieldWindow?: number;
  level: number;
  attackDamage: number;
  healthRegen?:number;
  omnivamp?: number;
  lifesteal?: number;
  lethality?: number;
  skillHaste?: number;
  yoneEchoPreview?:number;
  zedMarkPreview?:number;
  magicPower: number;
  armor: number;
  magicResist: number;
  attackSpeed: number;
  moveSpeed: number;
  exp: number;
  expToNext: number;
  gold: number;
  /** Lifetime gold actually awarded by the Scythe passive in this Campaign save. */
  scytheGoldEarned?: number;
  stardust?: number;
  hextechCores?: number;
  hextechAnomalies?: number;
  targonStarGateOpened?: boolean;
  hpPotions: number;
  manaPotions?: number;
  manaPotionHealPercent?: number;
  trialCards?: number;
  shopPurchased?: import("./systems/shopResale").PurchasedStock;
  shopPurchasedPrices?: import("./systems/shopResale").PurchasedPotionPrices;
  templeBellProgress?: number;
  metChampions?: TrialChampion[];
  trialRemaining?: number;
  manaPotionRegen?: number;
  manaPotionCooldown?: number;
  manaPotionRegenMaxDuration?: number;
  ioniaGearStored?: PlayerSaveData['ioniaGearStored'];
  quickSlots?: PlayerSaveData['quickSlots'];
  darkSealStacks?: number;
  mejaiStacks?: number;
  doranHelmetStacks?: number;
  bootBuff?: {id:'bootsGlutton'|'bootsImmortal';bonus:number;remaining:number};
  scytheProcGold?: number;
  scytheProcRemaining?: number;
  doranHelmetRemaining?: number;
  deathDanceDebtRemaining?:number;
  vowDebtRemaining?:number;
  eclipseShield?:number;
  bloodthirsterShield?:number;
  bloodthirsterBuff?:number;
  bloodthirsterCooldown?:number;
  mercurialCooldown?:number;
  mercurialRemaining?:number;
  ruinedKingHits?:number;
  shojinRemaining?:number;
  shojinDamageRemaining?:number;
  shojinStacks?:number;
  shieldbowShield?:number;
  sterakRemaining?:number;
  sterakCooldown?:number;
  shieldbowRemaining?:number;
  shieldbowCooldown?:number;
  shieldReaverRemaining?:number;
  shieldReaverReduction?:number;
  energizedCharge?:number;
  eclipseCooldown?:number;
  eclipseMarkRemaining?:number;
  hextechCooldown?:number;
  hextechCooldownMax?:number;
  oriCooldown?:number;
  oriShieldCooldown?:number;
  oriShield?:number;
  arcaneHandCooldown?:number;
  slingshotCooldown?:number;
  adaptiveShellRemaining?:number;
  adaptiveShellActive?:boolean;
  despairNext?:number;
  phageRageRemaining?:number;
  cleaverHasteRemaining?:number;
  cleaverShredStacks?:number;
  cleaverShredRemaining?:number;
  deadMansCharge?:number;
  krakenHits?:number;
  guinsoo?:import('./systems/guinsoo').GuinsooState;
  twilightRemaining?:number;
  twilightNext?:'dark'|'light';
  firstPotionGranted: boolean;
  hpPotionHealPercent: number;
  hpPotionCooldown: number;
  hpPotionRegenTimer: number;
  hpPotionRegenMaxDuration: number;
  maxPotionCooldown: number;
  qStacks: number;
  qStackTimer: number;
  cdQ: number;
  maxCdQ: number;
  qCooldownMax?:number;
  yasuoArmorPenRemaining?:number;
  cdW: number;
  maxCdW: number;
  cdE: number;
  maxCdE: number;
  cdR: number;
  maxCdR: number;
  rReadyAirborne: boolean;
  regionId: RegionId;
  regionName: string;
  regionSubtitle: string;
  questIndex: number;
  /** IDs in chronological completion order (oldest first). */
  questCompletionOrder?: string[];
  legacyRouteAccess?: boolean;
  legacyMainQuestDone?: string[];
  questAcceptedIds?: string[];
  starterQuestCompletedIds?: string[];
  shadowClues?: string[];
  shadowQuestAccepted?: boolean;
  shadowQuestGuided?: boolean;
  shadowQuestCompleted?: boolean;
  kennenRaceAccepted?:boolean;
  kennenRaceCompleted?:boolean;
  kennenRaceWon?:boolean;
  kennenRaceBestMs?:number;
  templeQuestAccepted?: boolean;
  borderQuestAccepted?: boolean;
  questKills: number;
  unlockedRegions: RegionId[];
  visitedRegions?: RegionId[];
  totalKills: number;
  bossesDefeated: EnemyKind[];
  nearbyPrompt: string | null;
  kennenRace?: {phase:"ready"|"countdown"|"racing"|"finished";elapsed:number;countdown:number;result?:"win"|"loss"|"timeout";bestMs?:number;opponentTime?:number;firstFinish?:boolean;firstWin?:boolean};
  deathGoldAmount?: number;
  bossTravelLockReason?: string;
  openingHint?: string;
  atakhanTracePending?: boolean;
  bridgeEncounter?: { integrity:number; maxIntegrity:number; phase:1|2|3; collapsing:boolean };
  bridgeCollapsed?: boolean;
  bridgeRetryAvailable?: boolean;
  nearbyNpcId: NpcId | null;
  ioniaGear?: PlayerSaveData['ioniaGear'];
  dariusBleedStacks?:number;
  dariusBleedRemaining?:number;
  activeBoss: {
    deathDanceDebtRemaining?:number;
  vowDebtRemaining?:number;
    grievousRemaining?:number;
    grievousSource?:import('./systems/grievousWounds').ThornItem;
    inspection?:import('./systems/opponentInspection').OpponentInspection;
    resource?: ResourceMeter;
    uid: number;
    name: string;
    isDummy: boolean;
    hp: number;
    maxHp: number;
    shield: number;
    eclipseShield?:number;
  bloodthirsterShield?:number;
  bloodthirsterBuff?:number;
  bloodthirsterCooldown?:number;
  mercurialCooldown?:number;
  mercurialRemaining?:number;
  ruinedKingHits?:number;
  shojinRemaining?:number;
  shojinDamageRemaining?:number;
  shojinStacks?:number;
  shieldbowShield?:number;
  sterakRemaining?:number;
  sterakCooldown?:number;
  shieldbowRemaining?:number;
  shieldbowCooldown?:number;
  shieldReaverRemaining?:number;
  shieldReaverReduction?:number;
  energizedCharge?:number;
    eclipseCooldown?:number;
  eclipseMarkRemaining?:number;
  hextechCooldown?:number;
  hextechCooldownMax?:number;
  oriCooldown?:number;
  oriShieldCooldown?:number;
  oriShield?:number;
  arcaneHandCooldown?:number;
  slingshotCooldown?:number;
  adaptiveShellRemaining?:number;
  adaptiveShellActive?:boolean;
  despairNext?:number;
  phageRageRemaining?:number;
  cleaverHasteRemaining?:number;
  cleaverShredStacks?:number;
  cleaverShredRemaining?:number;
  deadMansCharge?:number;
  krakenHits?:number;
  guinsoo?:import('./systems/guinsoo').GuinsooState;
  twilightRemaining?:number;
  twilightNext?:'dark'|'light';
    yoneExecuteReady: boolean;
    champion?: ChampionKind;
    level?: number;
    passiveCd: number;
    karmaMantraStacks?:number; zaahenStacks?:number; zaahenStackRemaining?:number; zaahenReviveCd?:number; zaahenQPhase?:number; zaahenQRemaining?:number; yunaraStacks?:number; yunaraESpeedRemaining?:number; xinPassive?:number; xinQStacks?:number; xinRRemaining?:number;
    dariusBloodrage?:boolean;
    hpPotionRegenTimer: number;
    hpPotionRegenMaxDuration: number;
    devGear?:IoniaGear[];
    hpPotions?:number;
    mpPotions?:number;
    mpPotionRegen?:number;
    yoneShieldTimer: number;
    yasuoArmorPenRemaining?:number;
    yoneSpiritTimer: number | null;
    yoneSpiritMaxDuration: number;
    markedByETimer: number;
    tauntRemaining?: number;
    tauntMaxDuration?: number;
    shenRRemaining?: number;
    shenRMaxDuration?: number;
    crowdControl: 'airborne' | 'stunned' | 'suspended' | null;
    stunRemaining?: number;
    airborneRemaining?: number;
    stunMaxDuration?: number;
    suspendedRemaining?: number;
    suspendedMaxDuration?: number;
  } | null;
  bannerMessage: string | null;
  finalCutscene?: boolean;
  tutorialFlags: {
    moved: boolean;
    qTornado: boolean;
    windWall: boolean;
    dash: boolean;
    ult: boolean;
  };
  isDevMode: boolean;
  isPracticeMode?: boolean;
  practiceOpponent?: ChampionKind;
  devDuel: boolean;
  devBossScenarioId?: import('./systems/devBossScenarios').DevBossScenarioId;
  devBossScenarioCompleted?: boolean;
  duelPlayerExecuteReady: boolean;
  champion: ChampionKind;
  yoneShield: number;
  yoneWShieldTimer: number;
  yoneSpiritTimer: number | null;
  yoneRecallTimer: number | null;
  allyChampion?: {
    karmaMantra: boolean;
    karmaMantraStacks: number;
    zaahenStacks?:number; zaahenStackRemaining?:number; zaahenReviveCd?:number; zaahenQPhase?:number; zaahenQRemaining?:number; yunaraStacks?: number; yunaraQRemaining?: number; yunaraRRemaining?: number; xinPassive?:number; xinQStacks?:number; xinQRemaining?:number; xinESpeedRemaining?:number; xinRRemaining?:number;
    ireliaWHoldRemaining?: number;
    ireliaERecastRemaining?: number;
    ireliaPassiveStacks?: number;
    ireliaPassiveRemaining?: number;
    shenEmpowerStacks: number;
    shenRRemaining?: number;
    shenRMaxDuration?: number;
    shenDomeTimer: number;
    moveBoostTimer: number;
    actionTimer: number;
  };
  devSelectedUnit: DevUnitKind;
  devTimeScale: number;
  devGodMode: boolean;
  devNoCooldown: boolean;
  devEnemyAiActive: boolean;
  devBotGearPreset?: import('./systems/devBotGear').DevBotGearPreset;
  devAnimationOverride: string;
  devActiveEnemiesCount: number;
  devLastDamageDealt: number;
  devTotalDamageDealt: number;
  devLastDamageTaken: number;
  devTotalDamageTaken: number;
  devDamageLogs: DevDamageLogEntry[];
}
