import {DEFAULT_CHAMPION_BODY} from '../champions/championBody';
import type {ArcaneCarrier} from './arcaneItemRules';
import type {HextechCarrier} from './hextechItemRules';
import type { FallsClimb } from './spiritFalls';
import type { CombatResource } from './combatResource';
import type { KarmaBlast } from '../champions/karmaMantraBlast';
import type { YasuoAnimName } from '../sprites';
import type {
  AttackAnimKind,
  ChampionKind,
  DevDamageLogEntry,
  DevUnitKind,
  DropItem,
  EnemyEntity,
  EnemyKind,
  FloatingText,
  GameScreenState,
  Particle,
  PlayerSaveData,
  NpcId,
  Projectile,
  RegionId,
  SlashArcEffect,
  TornadoProjectile,
  WindWallEntity,
} from '../types';
import { DUELIST_R_COOLDOWN, SWEEPING_BLADE } from '../worldData';
import type { BridgeAssist } from './bridgeEncounter';
import type { YoneAction, YoneSpirit } from '../yone';
import type { AllyChampionState } from '../champions/ioniaAlliesCombat';
import type { ZedState } from '../champions/zedCombat';

export interface PlayerCombatState extends HextechCarrier, ArcaneCarrier {
  atakhanRend?:import('./atakhanRend').AtakhanRend;
  knockbackMotion?:import('./knockbackMotion').KnockbackMotion;
  grievousUntil?:number;
  grievousThornmailUntil?:number;
  thornReaction?:import('./thornReactionVisual').ThornReaction;
  hpRegenTickTimer?:number;
  adaptiveShell?:import('./adaptiveShell').AdaptiveShellState;
  despair?:import('./unendingDespair').DespairState;
  despairPulseAt?:number;
  immolate?:import('./immolate').ImmolateState;
  bloodthirster?:import('./bloodthirster').BloodthirsterState;
  shieldReaver?:import('./shieldReaver').ShieldReaverState;
  energizedCharge?:number;
  deathDanceMarks?:Map<number,number>;
  mercurial?:import('./mercurialState').MercurialState;
  ruinedKingHits?:number;
  ruinedKingSlowUntil?:number;
  shojin?:import('./shojin').ShojinState;
  shieldbow?:import('./shieldbow').ShieldbowState;
  phageRageRemaining?:number;
  cleaverHasteRemaining?:number;
  cleaverShred?:import('./blackCleaver').CleaverShred;
  deadMansCharge?:number;
  deadMansConsumedAt?:number;
  vowDebt?:import('./knightsVow').VowDamageDebt[];
  resource?: CombatResource;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  jumpsLeft: number;
  dropThroughTimer: number;
  scaleX: number;
  scaleY: number;
  hp: number;
  maxHp: number;
  passiveCd: number;
  passiveMaxCd: number;
  hitFlashTimer: number;
  /** Visual-only gate for repeated hurt poses in champion duels. */
  hurtAnimReadyAt?: number;
  invulnTimer: number;
  dashingTimer: number;
  wAnimTimer: number;
  dashVx: number;
  ultTimer: number;
  ultSlashStep: number;
  ultTargets: EnemyEntity[];
  ultStartX: number;
  ultStartY: number;
  ultAirX: number;
  ultAirY: number;
  ultGroundY: number;
  armorPenTimer: number;
  hpPotionCooldown: number;
  manaPotionRegen?: number;
  manaPotionCooldown?: number;
  manaPotionRegenTickTimer?: number;
  manaPotionRegenMaxDuration?: number;
  hpPotionRegenTimer: number;
  hpPotionRegenMaxDuration: number;
  hpPotionRegenTickTimer: number;
  maxPotionCooldown: number;
  basicAttackCooldown: number;
  attackAnimTimer: number;
  attackAnimKind: AttackAnimKind;
  basicAttackVariant: 1 | 2;
  qStacks: number;
  qStackTimer: number;
  q3ReadyFadeTimer: number;
  cdQ: number;
  maxCdQ: number;
  yasuoQAttackSpeedCooldown?:boolean;
  yasuoQCooldownMax?:number;
  cdW: number;
  maxCdW: number;
  cdE: number;
  maxCdE: number;
  cdR: number;
  maxCdR: number;
  defeatTimer: number;
  scarfPoints: Array<{ x: number; y: number }>;
  afterimages: Array<{ x: number; y: number; facing: 1 | -1; alpha: number; anim: YasuoAnimName; frameIndex: number }>;
}

export interface DevSandboxState {
  isDevMode: boolean;
  /** Internal sandbox-backed practice; never persisted to Campaign. */
  practice?: import('./practiceMode').PracticeConfig;
  practiceEnding?: { result: 'VICTORY'|'GAME_OVER'; elapsed: number };
  /** Active authored encounter, kept only in the Dev sandbox. */
  bossScenarioId?: import('./devBossScenarios').DevBossScenarioId;
  bossScenarioCompleted?: boolean;
  bossScenarioCutsceneOnly?: boolean;
  selectedUnit: DevUnitKind;
  champion: ChampionKind;
  timeScale: number;
  godMode: boolean;
  noCooldown: boolean;
  enemyAiActive: boolean;
  botGearPreset: import('./devBotGear').DevBotGearPreset;
  panelOpen: boolean;
  animationOverride: string;
  damageLogs: DevDamageLogEntry[];
  lastDamageDealt: number;
  totalDamageDealt: number;
  lastDamageTaken: number;
  totalDamageTaken: number;
  logUid: number;
}

export interface TutorialFlags {
  moved: boolean;
  qTornado: boolean;
  windWall: boolean;
  dash: boolean;
  ult: boolean;
}

export interface YoneCombatState {
  action: YoneAction | null;
  spirit: YoneSpirit | null;
  shield: number;
  shieldTimer: number;
  nextSlashRight: boolean;
  q3Recovery: number;
}

export interface GameEngineCallbacks {
  onFatalError?: (error:unknown)=>void;
  onHudUpdate: (hud: import('../types').HudSnapshot) => void;
  onGameStateChange: (state: GameScreenState) => void;
  onOpenNpc: (npcId: NpcId, needsIntro: boolean) => void;
  onToggleMap: () => void;
  onToggleBag: () => void;
  onOpenNearbyShop?: () => void;
}

export interface GameEngineContext {
  brushRevealUntil?:number;
  time: number;
  bootProc?: {id:'bootsGlutton'|'bootsImmortal';bonus:number;until:number};
  eclipse?: import('./eclipse').EclipseState;
  slingshotReadyAt?:number;
  krakenHits?:number;
  guinsoo?:import('./guinsoo').GuinsooState;
  twilightBow?:import('./twilightBow').TwilightBowState;
  slingshotSlowUntil?:number;
  doranHelmet?: import('./doranHelmet').DoranHelmetState;
  scytheProc?: {gold:number;until:number};
  doranRingRecovery?: {remaining:number;kind:'mana'};
  kennenRace?: import("./kennenRace").KennenRace;
  shadowEncounter?: import("./shadowQuest").ShadowEncounter;
  bridgeAssist?: BridgeAssist;
  finalAtakhan?: import('./finalAtakhan').FinalAtakhanEncounter;
  finalAtakhanBriefings?: import('./finalAtakhan').FinalAllyId[];
  gameState: GameScreenState;
  save: PlayerSaveData;
  dev: DevSandboxState;
  yone: YoneCombatState;
  allyChampion: AllyChampionState;
  zed: ZedState;
  player: PlayerCombatState;
  duelKnockup: number;
  duelRoot?: number;
  shenQSlowUntil?: number;
  dariusSlowUntil?:number;
  shenTaunt?: { uid: number; until: number; maxDuration?: number };
  duelStunTimer?: number;
  duelStunnedUntilLanding: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  cameraX: number;
  cameraY: number;
  shakeTimer: number;
  shakeIntensity: number;
  hitstopTimer: number;
  bannerMessage: string | null;
  bannerTimer: number;
  hudVitalDirty: boolean;
  victoryShownOnce: boolean;
  nextEnemyUid: number;
  rangedBasicTargetUid?: number;
  meleeTargetingEnabled?: boolean;
  autoAttackOnFocus?: boolean;
  enemies: EnemyEntity[];
  trialRemaining?: number;
  templeBellStep?: number;
  fallsClimb?: FallsClimb;
  templeBellRings?: Partial<Record<'leaf'|'wave'|'moon',number>>;
  respawnTimers: Array<{ spawnIndex: number; timer: number }>;
  projectiles: Projectile[];
  karmaBlasts?: KarmaBlast[];
  tornadoes: TornadoProjectile[];
  windWalls: WindWallEntity[];
  slashArcs: SlashArcEffect[];
  drops: DropItem[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  tutorialFlags: TutorialFlags;
  callbacks: GameEngineCallbacks;

  getChampion(): ChampionKind;
  getViewportSize(): { viewW: number; viewH: number };
  effectOffsetAt?(x:number,y:number):number;
  persistSave(): void;
  emitHud(): void;
  showBanner(msg: string): void;
  setGameState(state: GameScreenState): void;
  recalcPlayerStats(restoreFull?: boolean): void;
  loadRegion(regionId: RegionId, spawnOverride?: { x: number; y: number }): void;
}

export function createInitialPlayerState(): PlayerCombatState {
  return {
    x: 260,
    y: 620,
    ...DEFAULT_CHAMPION_BODY,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    jumpsLeft: 2,
    dropThroughTimer: 0,
    scaleX: 1,
    scaleY: 1,
    hp: 200,
    maxHp: 200,
    passiveCd: 0,
    passiveMaxCd: 0,
    hitFlashTimer: 0,
    invulnTimer: 0,
    dashingTimer: 0,
    wAnimTimer: 0,
    dashVx: 0,
    ultTimer: 0,
    ultSlashStep: 0,
    ultTargets: [],
    ultStartX: 0,
    ultStartY: 0,
    ultAirX: 0,
    ultAirY: 0,
    ultGroundY: 0,
    armorPenTimer: 0,
    hpPotionCooldown: 0,
    hpPotionRegenTimer: 0,
    hpPotionRegenMaxDuration: 0,
    hpPotionRegenTickTimer: 0,
    maxPotionCooldown: 1,
    basicAttackCooldown: 0,
    attackAnimTimer: 0,
    attackAnimKind: 'q1',
    basicAttackVariant: 1,
    qStacks: 0,
    qStackTimer: 0,
    q3ReadyFadeTimer: 0,
    cdQ: 0,
    maxCdQ: 0.65,
    cdW: 0,
    maxCdW: 8.5,
    cdE: 0,
    maxCdE: SWEEPING_BLADE.missCooldown,
    cdR: 0,
    maxCdR: DUELIST_R_COOLDOWN,
    defeatTimer: 0,
    scarfPoints: [],
    afterimages: [],
  };
}
