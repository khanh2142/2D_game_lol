import {PracticeReplayBuffer, type PracticeReplayFrame} from './systems/practiceReplay';
import {activeCampaignChampion,isSelectableDevUnit} from './championAvailability';
import {soloPlayerVitals} from './systems/soloOverheadVitals';
import { backgroundMusicScene } from './systems/battleMusicScene';
import {npcVoiceUrl,npcVoiceUrlsForRegion} from './npcVoiceAssets';
import {resizeChampionBody} from './champions/championBody';
import {itemVfxEnabled} from './systems/itemVfx';
import {tickArcaneItems} from './systems/arcaneItems';
import {oriEquipped,handEquipped,clearOriTransient} from './systems/arcaneItemRules';
import {activatePlayerHextech} from './systems/hextechActive';
import {hextechSlowScale,isRocketDashing,isManualHextech} from './systems/hextechItemRules';
import {isIoniaGearEquipped,getQuickItemSlots} from './systems/ioniaGear';
import {spawnDeadMansDust} from './systems/deadMansDust';
import {spawnJumpDust} from './systems/jumpDust';
import {isRestHub,restHubForRegion} from './campaign/restHubs';
import {tickBaseHealthRegen} from './systems/healthRegen';
import {healingScale} from './systems/grievousWounds';
import {tickBilgewaterSurges} from './campaign/bilgewaterHazards';
import {applyIslesMist,tickIslesRifts} from './campaign/shadowIslesHazards';
import {tickVoidHazards} from './campaign/voidHazards';
import {applyFreljordWind,tickFreljordFissures} from './campaign/freljordHazards';
import {selectLegacyQuestForRegion,isMainQuestDone} from './systems/worldRouteMigration';
import {applyZaunConveyor,tickZaunVents} from './campaign/zaunHazards';
import {trimRegionImages} from './systems/regionImageCache';
import {getRenderPixelRatio,isMobileRenderViewport,MobileFrameGate} from './systems/renderQuality';
import {recordVisitedRegion} from './systems/visitedRegions';
import {canDropThroughPlayerFloor} from './systems/physics';
import {ixtalBrushHidden} from './campaign/ixtalBrush';
import {inRace,raceDialogue,raceGateVisible,RACE_REGION,leaveRace,tickKennenRace} from './systems/kennenRace';
import {shadowQuestDialogue,shadowSceneLocked,tickShadowEncounter,SHADOW_REGION} from './systems/shadowQuest';
import {PRACTICE_RESULT_DELAY,type PracticeConfig} from './systems/practiceMode';
import {chargeEnergized} from './systems/energized';
import {reducedShield} from './systems/shieldReaver';
import {eclipseShield} from './systems/eclipse';
import { starterQuestDialogue } from './systems/starterQuests';
import {recordQuestAcceptance} from './systems/questJournal';
import {skillCooldownScale,jumpSpeedScale} from './systems/bootEffects';
import { loseDarkSealStacks, halveMejaiStacks, type IoniaGear } from './systems/ioniaGear';
import { getExpToNext } from './systems/experienceCurve';
import { YONE_COOLDOWNS } from './yone';
import { BORDER_REGION, BORDER_FINISHED, BORDER_BRIEFING, cleanBorderWaveKills } from './systems/borderSkirmish';
import { findSkillFooting, intersectsSolidTerrain } from './systems/skillTerrain';
import { advanceFallsClimb } from './systems/spiritFalls';
import { chargeYasuoFlow } from './systems/yasuoFlow';
import { canSelectTrialChampion, isChampionTransformLocation, type TrialChampion } from './systems/championTrial';
import { getEngagedForestYone } from './systems/yoneForestEncounter';
import type { BagAction,BagItemId } from './systems/bagItems';
import { bridgeCinematicLocked, clampBridgeCombatant } from './systems/bridgeBossPhases';
import { DARIUS } from './champions/dariusKit';
import {tickAdaptiveShell,adaptiveShellActive} from './systems/adaptiveShell';
import {activatePlayerMercurial,maintainMercurial} from './systems/mercurial';
import {mercurialImmune} from './systems/mercurialState';
import {ruinedKingSlowScale} from './systems/ruinedKing';
import {tickShojin} from './systems/shojin';
import {phageBonusSpeed,tickPhageRage} from './systems/phage';
import {chargeDeadMansPlate,reduceSlow,hasDeadMansPlate} from './systems/deadMansPlate';
import { SHEN_Q_SLOW_MOVE_SCALE } from './champions/shenKit';
import { CHAMPION_RESOURCE, newCombatResource, updateResource, refillDevPlayerResource } from './systems/combatResource';
import { playerSkillChannel } from './systems/skillChannel';
import { recordDeathGold, resolveDeathGoldFooting, type DeathGoldFooting } from './systems/deathGold';
import { advanceIonianMoveAudio, createIonianMoveAudio, type IonianAudioChampion } from './ionianGameAudio';
import { advanceYasuoMoveAudio, createYasuoMoveAudio } from './yasuoGameAudio';
import { findMeleeJumpPlan, getLockedBasicTarget, getMeleeApproachVelocity, canAttackFromApproach, isBasicTargetable, isMeleeBasicInRange, type MeleeJumpPlan } from './systems/meleeTargeting';
import { advanceShenRunDistance, SHEN_LANDING_DURATION } from './systems/shenSprites';
import { advanceYoneMoveAudio, createYoneMoveAudioState } from './yoneGameAudio';
import { loadAutoAttackOnFocus, loadMeleeTargeting } from './settings';
import { cycleRangedBasicTarget, hasBasicTargeting, isTargetInView, selectRangedBasicTarget } from './systems/rangedBasicTarget';
import { bridgeCleared } from './systems/bridgeWave';
import { soundFX } from './audio';
import {
  canCastR,
  getLastBreathTargets,
  tryBasicAttackYasuo,
  tryCastE,
  tryCastQ,
  tryCastR,
  tryCastW,
  updateUltSequence,
} from './champions/yasuo';
import {
  clearYoneCombat,
  tryBasicAttackYone,
  tryCastYoneSkill,
  updateYoneCombat,
} from './champions/yoneCombat';
import {
  cancelIreliaW,
  createInitialAllyChampionState,
  isPlayableIonianAlly,
  getAllyChampionCooldowns,
  resetAllyChampionState,
  tryBasicAttackAllyChampion,
  tryCastAllyChampionSkill,
  updateAllyChampionCombat,
} from './champions/ioniaAlliesCombat';
import { renderGameWorld, RenderWorldState } from './renderer';
import { castZedSkill, createZedState, tryBasicAttackZed, updateZed } from './champions/zedCombat';
import { createInitialSave, loadSaveData, writeSaveData } from './save';
import { yasuoSprites } from './sprites';
import { computeChampionStats, resetPlayerCombatState, spawnFloatingText, tickChampionShield, tickDoranRing, tickPlayerVowDebt, tickPlayerImmolate, tickPlayerDespair } from './systems/combat';
import { createInitialPlayerState, GameEngineCallbacks, GameEngineContext } from './systems/context';
import {
  clearDevEnemies,
  clearDevLogs,
  resetDevPlayerState,
  selectDevUnit,
  setDevConfig,
  setDevPanelOpen,
  setDevAnimation,
  spawnDevPracticeLine,
  spawnDevSelectedEnemy,
  startDevDuel,
  startDevBossScenario,
  leaveDevBossScenario,
  updateDevBossScenario,
  startDevMode,
  startPracticeMode,
  switchDevChampion,
  triggerDevUnitAirborne,
  triggerDevUnitAttack,
} from './systems/devSandbox';
import { spawnEnemyFromTemplate, updateEnemies, updateRespawns } from './systems/enemies';
import { buildHudSnapshot } from './systems/hudSnapshot';
import {
  canUseSecondJump,
  DOUBLE_JUMP_SPEED,
  JUMP_SPEED,
  updateCamera,
  updatePlayerPhysics,
} from './systems/physics';
import {
  updateDrops,
  updateEffects,
  updateProjectiles,
  updateTornadoes,
  updateWindWalls,
} from './systems/projectiles';
import {
  actOnBagItem,
  sellShopItem,
  buyPotion,
  tickManaPotion,
  useManaPotion,
  canOpenAreliaShop,
  tradeHextechAnomaly,
  canOpenShenShop,
  canOpenHayunShop,
  buyTrialCard,
  canOpenIreliaShop,
  buyIoniaGear,
  finishAreliaIntro,
  getPortalLockReason,
  completeRecordedCampaignQuest,
  getBossTravelLockReason,
  hideDevCombatNpcs,
  respawnInVillage,
  travelToRegion,
  tryInteract,
  upgradeHpPotion,
  upgradeManaPotion,
  useHpPotion,
} from './systems/quests';
import { getAtakhanTracePosition, isAtakhanOutroPlaying, updateAtakhanOutro } from './systems/atakhanStory';
import { startBridgeCollapse, updateBridgeEncounter } from './systems/bridgeEncounter';
import {tickFinalAtakhanScene,skipFinalAtakhanReveal,updateFinalAtakhanAllies,clampFinalAtakhan,finalAtakhanNpcs} from './systems/finalAtakhan';
import { createWindBridge, updateWindBridgeLoads, windBridgeBodyOffset, windBridgeEffectOffset, type BridgeLoad, type WindBridge } from './systems/windBridge';
import {
  CombatSkill,
  NpcId,
  DevUnitKind,
  GameScreenState,
  PlayerSaveData,
  RegionId,
} from './types';
import { QUESTS, REGIONS, getChampionMoveSpeed, DUELIST_R_COOLDOWN, SWEEPING_BLADE, getChampionQCooldown } from './worldData';

export type EngineCallbacks = GameEngineCallbacks;

export class YasuoGameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private state: GameEngineContext;

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private mobileVisualLimit=false;
  private readonly practiceReplay=new PracticeReplayBuffer();
  private readonly mobileFrameGate=new MobileFrameGate();
  private hudSyncTimer = 0;
  /** Reusable card cannot refill mana by switching through resource-free forms. */
  private trialResourceFractions:Partial<Record<'mana'|'energy'|'rage',number>>={};
  private readonly yasuoMoveAudio = createYasuoMoveAudio();
  private readonly yoneMoveAudio = createYoneMoveAudioState();
  private ionianMoveAudio = createIonianMoveAudio();
  private ionianMoveChampion?: IonianAudioChampion;
  private readonly offscreenRespawns = new Map<RegionId, GameEngineContext['respawnTimers']>();

  private heldKeys = new Set<string>();
  private justPressedKeys = new Set<string>();
  private inputPaused = false;
  private windBridge?: WindBridge;
  private lastDeathGoldFooting?: DeathGoldFooting;
  private ambientMotes: Array<{ x: number; y: number; size: number; speedX: number; speedY: number; phase: number }> = [];

  private meleeAttackOrder: { uid: number; repeat?: boolean; jump?: MeleeJumpPlan } | undefined;

  constructor(canvas: HTMLCanvasElement, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D context');
    }
    this.ctx = context;

    const initialSave = loadSaveData() || createInitialSave();
    this.state = {
      time: 0,
      gameState: 'TITLE_MENU',
      save: initialSave,
      dev: {
        isDevMode: false,
        selectedUnit: 'wasteland_stalker',
        champion: 'yasuo',
        timeScale: 1,
        godMode: true,
        noCooldown: true,
        enemyAiActive: false,
        botGearPreset: 'medium',
        panelOpen: true,
        animationOverride: 'auto',
        damageLogs: [],
        lastDamageDealt: 0,
        totalDamageDealt: 0,
        lastDamageTaken: 0,
        totalDamageTaken: 0,
        logUid: 1,
      },
      yone: {
        action: null,
        spirit: null,
        shield: 0,
        shieldTimer: 0,
        nextSlashRight: false,
        q3Recovery: 0,
      },
      allyChampion: createInitialAllyChampionState(),
      zed: createZedState(),
      player: createInitialPlayerState(),
      duelKnockup: 0,
      duelStunnedUntilLanding: false,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      meleeTargetingEnabled: loadMeleeTargeting(),
      autoAttackOnFocus: loadAutoAttackOnFocus(),
      cameraX: 0,
      cameraY: 0,
      shakeTimer: 0,
      shakeIntensity: 0,
      hitstopTimer: 0,
      bannerMessage: null,
      bannerTimer: 0,
      hudVitalDirty: false,
      victoryShownOnce: initialSave.questIndex >= QUESTS.length,
      nextEnemyUid: 1,
      enemies: [],
      respawnTimers: [],
      projectiles: [],
      tornadoes: [],
      windWalls: [],
      slashArcs: [],
      drops: [],
      particles: [],
      floatingTexts: [],
      tutorialFlags: {
        moved: false,
        qTornado: false,
        windWall: false,
        dash: false,
        ult: false,
      },
      callbacks,
      getChampion: () => (this.state.dev.isDevMode ? this.state.dev.champion : activeCampaignChampion(this.state.save.campaignChampion)),
      getViewportSize: () => ({
        viewW: this.canvas.clientWidth || window.innerWidth,
        viewH: this.canvas.clientHeight || window.innerHeight,
      }),
      effectOffsetAt:(x,y)=>{
        const bridge=this.windBridge;
        if(!bridge||this.state.bridgeAssist?.collapse)return 0;
        const bodies=[this.state.player,...this.state.enemies,...Object.values(this.state.bridgeAssist?.allies??{}).map(a=>({x:a.x-a.w/2,y:a.y,w:a.w,h:a.h,onGround:Math.abs(a.y+a.h-bridge.deck.y)<2}))];
        const body=bodies.find(b=>Math.abs(b.x+b.w/2-x)<2&&y>=b.y-50&&y<=b.y+b.h+5);
        return body?windBridgeBodyOffset(bridge,body):windBridgeEffectOffset(bridge,x,y);
      },
      persistSave: () => {
        this.state.save.quickSlots=getQuickItemSlots(this.state.save);
        if (!this.state.dev.isDevMode) {
          writeSaveData(this.state.save);
        }
      },
      emitHud: () => {
        this.emitHud();
      },
      showBanner: (msg: string) => {
        this.state.bannerMessage = msg;
        this.state.bannerTimer = 3.0;
      },
      setGameState: (nextState: GameScreenState) => {
        this.setGameState(nextState);
      },
      recalcPlayerStats: (restoreFull = false) => {
        this.recalcPlayerStats(restoreFull);
      },
      loadRegion: (regionId: RegionId, spawnOverride?: { x: number; y: number }) => {
        this.loadRegion(regionId, spawnOverride);
      },
    };

    yasuoSprites.ensureLoaded();
    this.recalcPlayerStats(true);
    this.initAmbientMotes();
    this.loadRegion(this.state.save.currentRegion);

    this.bindEvents();
    this.resizeCanvas();
  }

  private initAmbientMotes(): void {
    this.ambientMotes = [];
    for (let i = 0; i < 42; i++) {
      this.ambientMotes.push({
        x: Math.random() * 1600,
        y: Math.random() * 800,
        size: 2.2 + Math.random() * 3.2,
        speedX: -24 - Math.random() * 36,
        speedY: 10 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private bindEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleWindowBlur);
    window.addEventListener('resize', this.resizeCanvas);
    this.canvas.addEventListener?.('pointerdown', this.handleAttackPointer);
    this.canvas.addEventListener?.('pointermove', this.handleZedPointerMove);
  }

  public destroy(): void {
    this.practiceReplay.reset();
    soundFX.stopBattleMusic();
    soundFX.setYasuoWindWallActive(false);
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleWindowBlur);
    window.removeEventListener('resize', this.resizeCanvas);
    this.canvas.removeEventListener?.('pointerdown', this.handleAttackPointer);
    this.canvas.removeEventListener?.('pointermove', this.handleZedPointerMove);
  }

  private resizeCanvas = (): void => {
    const parent = this.canvas.parentElement;
    const w = parent ? parent.clientWidth : window.innerWidth;
    const h = parent ? parent.clientHeight : window.innerHeight;
    const coarse=window.matchMedia?.('(pointer: coarse)')?.matches??false;
    this.mobileVisualLimit=isMobileRenderViewport(w,coarse);
    this.mobileFrameGate.reset();
    const dpr = getRenderPixelRatio(window.devicePixelRatio || 1,w,coarse);
    this.canvas.width = Math.max(1, Math.floor(w * dpr));
    this.canvas.height = Math.max(1, Math.floor(h * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  private handleWindowBlur = (): void => {
    cancelIreliaW(this.state);
    this.cancelMeleeOrder();
    this.heldKeys.clear();
    this.justPressedKeys.clear();
  };

  private handleZedPointerMove = (e: PointerEvent): void => {
    if (this.state.getChampion() !== 'zed') return;
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const { viewW, viewH } = this.state.getViewportSize();
    this.state.zed.cursorX = (e.clientX - rect.left) * viewW / rect.width + this.state.cameraX;
    this.state.zed.cursorY = (e.clientY - rect.top) * viewH / rect.height + this.state.cameraY;
  };

  public canOpenAreliaShop(): boolean {
    return !this.inputPaused && this.state.player.hp > 0 && canOpenAreliaShop(this.state);
  }

  public finishAreliaIntro(): boolean {
    return finishAreliaIntro(this.state);
  }

  public canOpenIreliaShop() { return !this.inputPaused && this.state.player.hp > 0 && canOpenIreliaShop(this.state); }

  public canOpenHayunShop(): boolean { return !this.inputPaused && this.state.player.hp > 0 && canOpenHayunShop(this.state); }

  public buyTrialCard() { return buyTrialCard(this.state); }

  public startChampionTrial(champion: TrialChampion): { ok: boolean; message: string } {
    const s = this.state;
    if(!s.dev.isDevMode&&!isChampionTransformLocation(s.save.currentRegion))return {ok:false,message:'Chỉ có thể dùng Thẻ Biến Đổi Champion tại Làng Ionia hoặc trạm nghỉ an toàn.'};
    if (s.dev.isDevMode || s.gameState !== 'PLAYING' || s.player.hp<=0 ||
        bridgeCinematicLocked(s.bridgeAssist) || getBossTravelLockReason(s) || s.yone.spirit ||
        s.player.dashingTimer>0||s.player.ultTimer>0||s.yone.action||s.allyChampion.ireliaWHold!==undefined||
        s.enemies.some(e=>!e.dead&&!e.isDummy&&e.hp>0&&e.aiState!=='patrol'&&Math.hypot(e.x-s.player.x,e.y-s.player.y)<240)||
        (s.save.trialCards??0)<=0 || !canSelectTrialChampion(s.save, champion)) {
      return {ok:false,message:'Không thể dùng thẻ cho tướng này lúc này.'};
    }
    s.save.trialCards = 1;
    s.save.championTransformGranted = true;
    s.save.expToNext = getExpToNext(s.save.level,true);
    s.trialRemaining = undefined;
    this.switchTrialForm(champion);
    s.persistSave();
    s.showBanner('Đã đổi champion · Thẻ vẫn còn · EXP theo ngưỡng gốc.');
    s.emitHud();
    return {ok:true,message:'Đã đổi tướng vĩnh viễn; thẻ dùng lại được.'};
  }

  private switchTrialForm(champion: TrialChampion): void {
    const s=this.state, p=s.player;
    // A change of form must not heal the player, clear crowd control, or reset active cooldowns.
    const hpRatio = p.hp / p.maxHp;
    const oldResource=p.resource;
    if(oldResource)this.trialResourceFractions[oldResource.kind]=Math.max(0,Math.min(1,oldResource.current/oldResource.max));
    const manaMotion={manaPotionRegen:p.manaPotionRegen,manaPotionRegenMaxDuration:p.manaPotionRegenMaxDuration,
      manaPotionRegenTickTimer:p.manaPotionRegenTickTimer};
    const motion = {vx:p.vx, cdQ:p.cdQ, cdW:p.cdW, cdE:p.cdE, cdR:p.cdR,
      basicAttackCooldown:p.basicAttackCooldown, passiveCd:p.passiveCd, manaPotionCooldown:p.manaPotionCooldown, hpPotionCooldown:p.hpPotionCooldown,
      hpPotionRegenTimer:p.hpPotionRegenTimer,hpPotionRegenMaxDuration:p.hpPotionRegenMaxDuration,
      hpPotionRegenTickTimer:p.hpPotionRegenTickTimer,invulnTimer:p.invulnTimer,dropThroughTimer:p.dropThroughTimer,vowDebt:p.vowDebt,mercurial:p.mercurial};
    const cc = {duelKnockup:s.duelKnockup,duelStunTimer:s.duelStunTimer,duelStunnedUntilLanding:s.duelStunnedUntilLanding};
    const guard = s.bridgeAssist && {guardHp:s.bridgeAssist.guardHp,guardUntil:s.bridgeAssist.guardUntil};
    resetPlayerCombatState(s,{keepVy:true,keepDefeatTimer:true});
    if (guard && s.bridgeAssist) Object.assign(s.bridgeAssist,guard);
    Object.assign(s,cc);
    Object.assign(p,motion);
    s.save.campaignChampion=champion;
    soundFX.preloadChampionGameAudio(champion);
    this.recalcPlayerStats(false);
    if(p.resource){
      const fraction=this.trialResourceFractions[p.resource.kind];
      if(fraction!==undefined)p.resource.current=Math.min(p.resource.max,p.resource.max*fraction);
      if(oldResource?.kind==='mana'&&p.resource.kind==='mana')Object.assign(p,manaMotion);
    }
    p.hp=hpRatio>0?Math.max(1,Math.round(hpRatio*p.maxHp)):0;
    s.rangedBasicTargetUid=undefined;
    this.cancelMeleeOrder();
  }

  public canOpenShenShop() { return !this.inputPaused && this.state.player.hp > 0 && canOpenShenShop(this.state); }

  public tradeHextechAnomaly() { return tradeHextechAnomaly(this.state); }

  public buyIoniaGear(key: IoniaGear) { return buyIoniaGear(this.state, key); }

  public getNpcDialogue(npcId: NpcId, requireNearby = false) {
    if (hideDevCombatNpcs(this.state)) return null;
    const npc = finalAtakhanNpcs(this.state,REGIONS[this.state.save.currentRegion]).find((npc) => npc.id === npcId);
    const p = this.state.player;
    if (!npc || (requireNearby && Math.hypot(npc.x - p.x - p.w/2, npc.y - p.y - p.h) > 112)) return null;
    return {
      name: npc.name,
      voiceUrl:npcVoiceUrl(this.state.save.currentRegion,npcId),
      line: npcId==='rest_guide' ? this.restGuideLine() : npcId==='border_irelia'
        ? this.state.save.borderSkirmishCleared ? BORDER_FINISHED
          : this.state.save.borderQuestAccepted && (this.state.save.borderWaveKills?.length??0)>0
            ? `Còn ${7-cleanBorderWaveKills(this.state.save.borderWaveKills).length} tên Noxus ở các chốt. Hãy giữ vững tuyến phòng thủ!`
            : BORDER_BRIEFING
        : (!this.state.dev.isDevMode&&!isRestHub(this.state.save.currentRegion) ? (raceDialogue(this.state.save,npcId)??shadowQuestDialogue(this.state.save,npcId)??starterQuestDialogue(this.state.save,npcId)) : undefined) ?? npc.dialog,
      x: npc.x - this.state.cameraX,
      y: npc.y - this.state.cameraY - 114,
    };
  }

  private restGuideLine():string {
    const h=restHubForRegion(this.state.save.currentRegion);
    if(!h)return 'Đã tới trạm nghỉ.';
    const portal=REGIONS[h.id].portals.find(p=>p.targetRegion===h.next);
    const quest=QUESTS[portal?.requiredQuestIndex??-1];
    return quest&&!isMainQuestDone(this.state.save,portal?.requiredQuestIndex??-1)?`${quest.title}: ${quest.description}`:`Đường tới ${REGIONS[h.next].name} đã được chuẩn bị. Nghỉ ngơi và hãy lên đường khi sẵn sàng.`;
  }
  public setInputPaused(paused: boolean): void {
    this.inputPaused = paused;
    if (paused) {
      cancelIreliaW(this.state);
      soundFX.setYasuoWindWallActive(false);
      this.cancelMeleeOrder();
      this.heldKeys.clear();
      this.justPressedKeys.clear();
    }
  }

  private faceBasicTarget(target: Pick<GameEngineContext['enemies'][number], 'x' | 'w'>): void {
    const p = this.state.player;
    const dx = target.x + target.w / 2 - (p.x + p.w / 2);
    if (dx !== 0) p.facing = dx > 0 ? 1 : -1;
  }

  private cancelMeleeOrder(): void {
    if (this.meleeAttackOrder && this.state.player.dashingTimer <= 0) this.state.player.vx = 0;
    this.meleeAttackOrder = undefined;
  }

  private isManualCombatInput(code: string): boolean {
    return ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'MobileDrop', 'KeyQ', 'KeyW', 'IreliaPointerW', 'KeyE', 'KeyR'].includes(code);
  }

  private handleAttackPointer = (e: PointerEvent): void => {
    const s = this.state;
    const touch=e.pointerType==='touch'||e.pointerType==='pen';
    if (e.button !== 0 || !e.isPrimary || this.inputPaused || s.gameState !== 'PLAYING' ||
        (!touch && (!s.meleeTargetingEnabled || (s.getChampion() === 'karma'||s.getChampion()==='yunara'))) || (s.dev.isDevMode && s.dev.panelOpen) ||
        bridgeCinematicLocked(s.bridgeAssist)) return;
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const { viewW, viewH } = s.getViewportSize();
    const x = (e.clientX - rect.left) * viewW / rect.width + s.cameraX;
    const y = (e.clientY - rect.top) * viewH / rect.height + s.cameraY;
    const candidates = s.enemies.filter(enemy => isBasicTargetable(s, enemy) &&
      x >= enemy.x - 8 && x <= enemy.x + enemy.w + 8 && y >= enemy.y - 12 && y <= enemy.y + enemy.h + 8);
    const target = selectRangedBasicTarget(s.getChampion(), s.player, candidates, undefined, Infinity);
    if (!target) return;
    e.preventDefault();
    this.cancelMeleeOrder();
    s.rangedBasicTargetUid = target.uid;
    this.meleeAttackOrder = { uid: target.uid, repeat:s.autoAttackOnFocus };
    this.faceBasicTarget(target);
    this.emitHud();
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    if (code === 'Tab'||(this.state.gameState==='PLAYING'&&this.state.dev.practice&&(this.state.dev.practiceEnding||this.state.player.hp<=0))) return;
    // The title UI owns its shortcuts and native keyboard button activation.
    if (this.state.gameState === 'TITLE_MENU') return;
    // Leave native keyboard activation/scrolling to the pause settings UI.
    if (this.state.gameState === 'PAUSED') {
      if (code === 'Escape' && !this.inputPaused && !e.repeat) {
        this.setGameState('PLAYING');
        soundFX.playUiClick();
      }
      return;
    }
    // Live shops and Dev inputs accept keyboard editing without steering the
    // player or opening map/bag underneath the focused number field.
    if (code !== 'Escape' &&
        (e.target as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable="true"], [role="textbox"]')) return;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      e.preventDefault();
    }

    if(this.state.gameState==='PLAYING'&&inRace(this.state)&&code==='KeyP'){this.exitKennenRace();return;}
    if (this.state.gameState === 'PLAYING' && code === 'KeyM') {
      if(this.state.dev.practice)return;
      this.state.callbacks.onToggleMap();
      return;
    }
    if (this.state.gameState === 'PLAYING' && code === 'KeyB') {
      this.state.callbacks.onToggleBag();
      return;
    }

    if (this.inputPaused) {
      return;
    }

    // Shop is an independent interaction, like F. The Dev panel itself must
    // not disable P when the keyboard is focused on gameplay.
    if (this.state.gameState === 'PLAYING' && (code === 'KeyP' || e.key?.toLowerCase() === 'p') &&
        !e.ctrlKey && !e.altKey && !e.metaKey && !e.isComposing) {
      if ((e.target as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable="true"], [role="textbox"]')) return;
      e.preventDefault();
      if (!e.repeat) this.state.callbacks.onOpenNearbyShop?.();
      return;
    }

    if (code === 'Escape') {
      if (e.repeat) return;
      if (this.state.gameState === 'PLAYING') {
        this.setGameState('PAUSED');
        soundFX.playUiClick();
      }
      return;
    }

    if (this.state.gameState !== 'PLAYING') return;
    if (this.isManualCombatInput(code)) this.cancelMeleeOrder();

    if ((code === 'Backquote' || e.key === String.fromCharCode(96)) &&
        !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey && hasBasicTargeting(this.state.getChampion())) {
      e.preventDefault();
      if (!e.repeat) this.cycleBasicTarget();
      return;
    }

    if (!this.heldKeys.has(code)) {
      this.justPressedKeys.add(code);
    }
    this.heldKeys.add(code);
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.heldKeys.delete(e.code);
  };

  public startLoop(): void {
    this.lastTimestamp = performance.now();
    this.mobileFrameGate.reset();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.max(0, Math.min(rawDt, 0.05));

      try{
        const recording=!!this.state.dev.practice&&this.state.gameState==='PLAYING'&&(!this.inputPaused||!!this.state.dev.practiceEnding||this.state.player.hp<=0);
        if(recording)this.practiceReplay.advance(dt);
        this.update(dt);
        if (this.state.hudVitalDirty) this.emitHud();
        // The title is opaque and does not display the world canvas.
        const completed=recording&&(this.state.gameState==='VICTORY'||this.state.gameState==='GAME_OVER');
        if (this.state.gameState !== 'TITLE_MENU'&&(completed||!this.mobileVisualLimit||this.mobileFrameGate.ready(now))){
          this.render();
          if(recording)this.practiceReplay.capture(this.canvas,completed);
        }
      }catch(error){
        // Stop the failing frame loop; the UI offers reload from the saved checkpoint.
        console.error('Runeterra frame recovery:',error);
        this.state.callbacks.onFatalError?.(error);
        return;
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public setGameState(state: GameScreenState): void {
    if(state==='PAUSED'&&this.state.dev.practice&&(this.state.dev.practiceEnding||this.state.player.hp<=0))return;
    if(state==='GAME_OVER'&&this.state.gameState!=='GAME_OVER'&&halveMejaiStacks(this.state.save))this.state.persistSave();
    if(state==='GAME_OVER'){this.state.player.arcaneOri=undefined;this.state.player.arcaneHandReadyAt=undefined;this.state.player.arcaneHandFlight=undefined;this.state.player.hextechReadyAt=undefined;this.state.player.hextechCooldownMax=undefined;this.state.player.hextechVolley=undefined;this.state.player.hextechSlow=undefined;this.state.doranHelmet=undefined;this.state.eclipse=undefined;this.state.slingshotReadyAt=undefined;this.state.twilightBow=undefined;this.state.krakenHits=0;this.state.guinsoo=undefined;this.state.player.grievousUntil=undefined;this.state.player.grievousThornmailUntil=undefined;this.state.player.thornReaction=undefined;this.state.player.hpRegenTickTimer=0;this.state.player.vowDebt=undefined;this.state.player.deathDanceMarks=undefined;this.state.player.mercurial=undefined;this.state.player.ruinedKingHits=0;this.state.player.ruinedKingSlowUntil=undefined;this.state.player.shojin=undefined;this.state.player.shieldbow=undefined;this.state.player.energizedCharge=0;this.state.player.shieldReaver=undefined;this.state.player.bloodthirster=undefined;this.state.player.cleaverHasteRemaining=0;this.state.player.cleaverShred=undefined;this.state.player.phageRageRemaining=0;this.state.player.deadMansCharge=0;this.state.player.deadMansConsumedAt=undefined;this.state.player.immolate=undefined;this.state.player.despair=undefined;this.state.player.despairPulseAt=undefined;this.state.player.adaptiveShell=undefined;this.state.slingshotSlowUntil=undefined;this.state.scytheProc=undefined;this.state.bootProc=undefined;if(loseDarkSealStacks(this.state.save))this.state.persistSave();}
    if (state !== 'PLAYING') { cancelIreliaW(this.state); soundFX.setYasuoWindWallActive(false); }
    this.cancelMeleeOrder();
    if(state==='TITLE_MENU')this.practiceReplay.reset();
    if (state === 'TITLE_MENU' && this.state.dev.isDevMode) {
      this.state.dev.practice=undefined;
      this.state.dev.practiceEnding=undefined;
      this.state.dev.bossScenarioId=undefined;this.state.dev.bossScenarioCompleted=undefined;this.state.dev.bossScenarioCutsceneOnly=undefined;
      this.state.dev.isDevMode = false;
      this.state.dev.godMode = this.state.dev.noCooldown = this.state.dev.enemyAiActive = false;
      this.state.dev.panelOpen = false;
      this.state.dev.timeScale = 1;
      this.state.dev.animationOverride = 'auto';
      this.state.save = loadSaveData() || createInitialSave();
      clearYoneCombat(this.state);
      this.state.player.passiveCd = 0;
      this.recalcPlayerStats(true);
      this.loadRegion(this.state.save.currentRegion);
    }
    this.state.gameState = state;
    this.heldKeys.clear();
    this.justPressedKeys.clear();
    this.state.callbacks.onGameStateChange(state);
    this.emitHud();
  }

  public startOrContinueGame(): void {
    this.practiceReplay.reset();
    soundFX.playUiClick();
    if (this.state.dev.isDevMode) {
      switchDevChampion(this.state, 'yasuo');
      this.state.dev.practice=undefined;
      this.state.dev.practiceEnding=undefined;
      this.state.dev.bossScenarioId=undefined;this.state.dev.bossScenarioCompleted=undefined;this.state.dev.bossScenarioCutsceneOnly=undefined;
      this.state.dev.isDevMode = false;
      this.state.dev.godMode = this.state.dev.noCooldown = this.state.dev.enemyAiActive = false;
      this.state.dev.panelOpen = false;
      this.state.dev.timeScale = 1;
      this.state.dev.animationOverride = 'auto';
      this.state.save = loadSaveData() || createInitialSave();
      this.recalcPlayerStats(true);
      this.loadRegion(this.state.save.currentRegion);
    }
    if (this.state.player.hp <= 0) {
      // Continuing after defeat uses the same safe checkpoint as Respawn.
      this.respawnInVillage();
      return;
    }
    this.setGameState('PLAYING');
    if (this.state.save.currentRegion === 'wasteland_prologue' && this.state.save.questIndex === 0) {
      this.state.showBanner('Màn 1 · Leo khỏi vực để tìm đường tới Cầu Gió Ionia');
    } else {
      this.state.showBanner(REGIONS[this.state.save.currentRegion].name);
    }
  }

  public startNewGame(): void {
    this.practiceReplay.reset();
    soundFX.playUiClick();
    switchDevChampion(this.state, 'yasuo');
    this.state.dev.practice=undefined;
    this.state.dev.practiceEnding=undefined;
    this.state.dev.bossScenarioId=undefined;this.state.dev.bossScenarioCompleted=undefined;this.state.dev.bossScenarioCutsceneOnly=undefined;
    this.state.dev.isDevMode = false;
    this.state.dev.godMode = this.state.dev.noCooldown = this.state.dev.enemyAiActive = false;
    this.state.dev.panelOpen = false;
    this.state.dev.timeScale = 1;
    this.state.dev.animationOverride = 'auto';
    this.offscreenRespawns.clear();
    this.state.respawnTimers = [];
    this.state.save = createInitialSave();
    clearYoneCombat(this.state);
    this.state.player.passiveCd = 0;
    this.state.victoryShownOnce = false;
    this.state.tutorialFlags = { moved: false, qTornado: false, windWall: false, dash: false, ult: false };
    this.state.persistSave();
    this.recalcPlayerStats(true);
    this.loadRegion('wasteland_prologue');
    this.setGameState('PLAYING');
    this.state.showBanner('Màn 1 · Leo khỏi vực để tìm đường tới Cầu Gió Ionia');
  }

  public startDevMode(): void {
    this.practiceReplay.reset();
    this.stashCurrentRespawns();
    startDevMode(this.state);
  }
  public getPracticeConfig():PracticeConfig|undefined{
    const config=this.state.dev.practice;
    return config?{level:config.level,player:{...config.player,gear:{...config.player.gear}},opponent:{...config.opponent,gear:{...config.opponent.gear}}}:undefined;
  }
  public getPracticeReplay():readonly PracticeReplayFrame[]{
    return this.state.dev.practice&&(this.state.gameState==='VICTORY'||this.state.gameState==='GAME_OVER')?this.practiceReplay.snapshot():[];
  }
  public startPracticeMode(config:PracticeConfig):void{
    this.practiceReplay.reset();
    this.stashCurrentRespawns();startPracticeMode(this.state,config);
  }
  public startDevBossScenario(kind: import('./systems/devBossScenarios').DevBossScenarioId,cutsceneOnly=false):boolean{
    if(!startDevBossScenario(this.state,kind,cutsceneOnly))return false;
    this.cancelMeleeOrder();this.heldKeys.clear();this.justPressedKeys.clear();
    updateCamera(this.state,1);
    return true;
  }
  public leaveDevBossScenario():void{
    leaveDevBossScenario(this.state);this.cancelMeleeOrder();this.heldKeys.clear();this.justPressedKeys.clear();
    updateCamera(this.state,1);
  }
  public selectDevUnit(unit: DevUnitKind): void { selectDevUnit(this.state, unit); }
  public selectAvailableDevUnit(unit:DevUnitKind):void {if(isSelectableDevUnit(unit))this.selectDevUnit(unit);}
  public spawnDevSelectedEnemy(): void { spawnDevSelectedEnemy(this.state); }
  public spawnDevPracticeLine(count: 10 | 15): void {
    if (!this.state.dev.isDevMode) return;
    spawnDevPracticeLine(this.state, count);
    this.cancelMeleeOrder();
    updateCamera(this.state, 1);
  }
  public clearDevEnemies(): void { clearDevEnemies(this.state); }
  public triggerDevUnitAttack(): void { triggerDevUnitAttack(this.state); }
  public triggerDevUnitAirborne(): void { triggerDevUnitAirborne(this.state); }
  public setDevAnimation(anim: string): void { setDevAnimation(this.state, anim); }
  public setDevConfig(opts: Parameters<typeof setDevConfig>[1]): void { setDevConfig(this.state, opts); }
  public setDevPanelOpen(open: boolean): void {
    setDevPanelOpen(this.state, open);
    if(open&&this.state.dev.bossScenarioId){this.heldKeys.clear();this.justPressedKeys.clear();this.cancelMeleeOrder();}
  }
  public skipFinalCutscene():boolean{
    if(this.state.gameState!=='PLAYING')return false;
    this.heldKeys.clear();this.justPressedKeys.clear();
    return skipFinalAtakhanReveal(this.state);
  }

  public resetDevPlayerState(): void {
    if(this.state.dev.bossScenarioId){this.startDevBossScenario(this.state.dev.bossScenarioId,this.state.dev.bossScenarioCutsceneOnly);return;}
    resetDevPlayerState(this.state);
  }
  public clearDevLogs(): void { clearDevLogs(this.state); }
  private resetRavineAttempt(): void {
    const { save } = this.state;
    if (this.state.dev.isDevMode || save.currentRegion !== 'wasteland_prologue') return;
    if (!save.unlockedRegions.includes('ionia_bridge') && save.questIndex <= 1) {
      // The exit is not reached yet: require the tutorial kills again, without paying its reward twice.
      if (save.questIndex === 1) save.ravineQuestRewardClaimed = true;
      save.questIndex = 0;
      save.questKills = 0;
      this.state.tutorialFlags = { moved: false, qTornado: false, windWall: false, dash: false, ult: false };
      this.state.persistSave();
    }
    this.state.respawnTimers = [];
    this.offscreenRespawns.delete('wasteland_prologue');
  }

  public respawnInVillage(): void {
    if(this.state.dev.isDevMode&&this.state.dev.bossScenarioId){this.startDevBossScenario(this.state.dev.bossScenarioId,this.state.dev.bossScenarioCutsceneOnly);return;}
    if(this.state.dev.practice){this.practiceReplay.reset();startPracticeMode(this.state,this.state.dev.practice);return;}
    if (getEngagedForestYone(this.state)) {
      this.state.respawnTimers = [];
      this.offscreenRespawns.delete('ionia_forest');
    }
    this.resetRavineAttempt();
    respawnInVillage(this.state, (kind) => startDevDuel(this.state, kind));
    const p=this.state.player;
    p.onGround=true;p.jumpsLeft=2;p.facing=1;
    updateCamera(this.state,1);
    if (this.state.getChampion() === 'yone') {
      soundFX.playYoneGameSfx('respawn');
      soundFX.playYoneGameVoice('respawnVoice', true);
    } else if (this.state.getChampion() === 'yasuo') {
      soundFX.playYasuoSfx('respawn');
    }
  }

  public getSaveSnapshot(): PlayerSaveData {
    return { ...this.state.save };
  }

  private recalcPlayerStats(restoreFull = false): void {
    const stats = computeChampionStats(this.state.save.level, this.state.getChampion(),this.state.save.ioniaGear,this.state.save.darkSealStacks,this.state.save.mejaiStacks);
    const p = this.state.player;
    const resource = newCombatResource(CHAMPION_RESOURCE[this.state.getChampion()], this.state.save.level,isIoniaGearEquipped(this.state.save.ioniaGear,'hextechGlp')?600:0);
    if (!restoreFull && resource && p.resource?.kind === resource.kind) resource.current = Math.min(resource.max, p.resource.current);
    p.resource = resource;
    p.maxHp = stats.maxHp;
    const champion=this.state.getChampion(), level=this.state.save.level;
    resizeChampionBody(p,champion);
    const cds=champion==='yone'?{...YONE_COOLDOWNS,Q:getChampionQCooldown(champion,level)}:
      champion==='zed'?{Q:4.2,W:9,E:5.5,R:16}:
      isPlayableIonianAlly(champion)?getAllyChampionCooldowns(champion,level):
      {Q:stats.maxCdQ,W:8.5,E:SWEEPING_BLADE.missCooldown,R:DUELIST_R_COOLDOWN};
    p.maxCdQ=cds.Q; p.maxCdW=cds.W; p.maxCdE=cds.E;
    if(champion!=='shen'||restoreFull||p.cdR<=0)p.maxCdR=cds.R;
    if (restoreFull) {
      this.trialResourceFractions={};
      this.state.doranHelmet=undefined;this.state.eclipse=undefined;this.state.slingshotReadyAt=undefined;this.state.twilightBow=undefined;this.state.krakenHits=0;this.state.guinsoo=undefined;this.state.player.grievousUntil=undefined;this.state.player.grievousThornmailUntil=undefined;this.state.player.thornReaction=undefined;this.state.player.hpRegenTickTimer=0;this.state.player.vowDebt=undefined;this.state.player.deathDanceMarks=undefined;this.state.player.mercurial=undefined;this.state.player.ruinedKingHits=0;this.state.player.ruinedKingSlowUntil=undefined;this.state.player.shojin=undefined;this.state.player.shieldbow=undefined;this.state.player.energizedCharge=0;this.state.player.shieldReaver=undefined;this.state.player.bloodthirster=undefined;this.state.player.cleaverHasteRemaining=0;this.state.player.cleaverShred=undefined;this.state.player.phageRageRemaining=0;this.state.player.deadMansCharge=0;this.state.player.deadMansConsumedAt=undefined;this.state.player.immolate=undefined;this.state.player.despair=undefined;this.state.player.despairPulseAt=undefined;this.state.player.adaptiveShell=undefined;this.state.slingshotSlowUntil=undefined;
      this.state.scytheProc=undefined;
      this.state.bootProc=undefined;
      p.hp = p.maxHp;
      p.passiveCd = 0;
      p.defeatTimer = 0;
      p.wAnimTimer = 0;
      p.basicAttackCooldown = 0;
      p.attackAnimTimer = 0;
    } else {
      p.hp = Math.min(p.hp, p.maxHp);
    }
  }

  private stashCurrentRespawns(): void {
    if (!this.state.dev.isDevMode && this.state.respawnTimers.length > 0) {
      this.offscreenRespawns.set(this.state.save.currentRegion, this.state.respawnTimers);
    }
  }

  private tickOffscreenRespawns(dt: number): void {
    if (this.state.dev.isDevMode) return;
    for (const [regionId, timers] of this.offscreenRespawns) {
      for (const timer of timers) timer.timer -= dt;
      const pending = timers.filter((timer) => timer.timer > 0);
      if (pending.length > 0) this.offscreenRespawns.set(regionId, pending);
      else this.offscreenRespawns.delete(regionId);
    }
  }

  public loadRegion(regionId: RegionId, spawnOverride?: { x: number; y: number }): void {
    this.state.player.deathDanceMarks=undefined;
    soundFX.resetBattleMusicEncounter();
    clearOriTransient(this.state.player);this.state.player.arcaneHandFlight=undefined;this.state.player.atakhanRend=undefined;
    this.cancelMeleeOrder();
    const region = REGIONS[regionId];
    if(!this.state.dev.practice)void soundFX.prepareNpcVoices(npcVoiceUrlsForRegion(regionId));
    if(regionId==='ionia_atakhan_camp'&&!this.state.dev.practice)void soundFX.prepareFinalZaahenAudio();
    if(this.state.dev.isDevMode||regionId==='ionia_atakhan_camp'||region.spawns.some(s=>s.kind==='boss_azakana'))void soundFX.prepareAtakhanDefeatAudio();
    const previousRegion=this.state.save.currentRegion;
    if(this.state.save.currentRegion!==regionId)trimRegionImages(this.state.save.currentRegion,regionId,this.state.getViewportSize().viewW);
    this.stashCurrentRespawns();
    this.state.bridgeAssist = undefined;
    this.state.finalAtakhan=undefined;this.state.finalAtakhanBriefings=undefined;
    this.state.shadowEncounter=undefined;
    this.state.kennenRace=undefined;
    this.state.fallsClimb=undefined;
    this.state.brushRevealUntil=0;
    this.state.templeBellStep = regionId==='ionia_wind_temple' && this.state.save.templeBellsSolved ? 3 : 0;
    this.state.templeBellRings = {};
    if (!this.state.save.templeBellsSolved && this.state.save.questIndex===3) this.state.save.questKills=0;
    this.state.rangedBasicTargetUid = undefined;
    const deck = regionId === 'ionia_bridge' ? region.platforms.find((p) => p.style === 'bridge') : undefined;
    this.windBridge = deck ? createWindBridge(deck, 52) : undefined;
    this.state.save.currentRegion = regionId;
    if(!this.state.dev.isDevMode&&!this.state.dev.practice&&regionId!==SHADOW_REGION&&regionId!==RACE_REGION)selectLegacyQuestForRegion(this.state.save,regionId);
    if(!this.state.dev.practice)recordVisitedRegion(this.state.save,regionId);
    if(!this.state.dev.isDevMode)recordQuestAcceptance(this.state.save);
    if (regionId!==SHADOW_REGION&&regionId!==RACE_REGION&&!this.state.save.unlockedRegions.includes(regionId)) {
      this.state.save.unlockedRegions.push(regionId);
    }
    this.state.persistSave();
    const yasuoDefense = this.state.getChampion() === 'yasuo'
      ? { shield: this.state.yone.shield, shieldTimer: this.state.yone.shieldTimer }
      : undefined;
    clearYoneCombat(this.state);
    this.state.zed=createZedState();
    resetAllyChampionState(this.state.allyChampion);
    if (yasuoDefense) Object.assign(this.state.yone, yasuoDefense);
    this.state.duelKnockup = 0;
    this.state.player.knockbackMotion=undefined;
    this.state.duelRoot = 0;
    this.state.player.hextechVolley=undefined;this.state.player.hextechSlow=undefined;
    this.state.dariusSlowUntil=0;
    this.state.shenQSlowUntil = undefined;this.state.slingshotSlowUntil=undefined;
    this.state.shenTaunt = undefined;
    this.state.duelStunTimer = 0;
    this.state.duelStunnedUntilLanding = false;

    const p = this.state.player;
    if((isRestHub(regionId)||regionId==='ionia_atakhan_camp')&&previousRegion!==regionId&&!this.state.dev.isDevMode&&p.hp>0){
      p.hp=p.maxHp;
      if(p.resource?.kind==='mana'||p.resource?.kind==='energy')p.resource.current=p.resource.max;
    }
    p.x = spawnOverride ? spawnOverride.x : region.spawnX;
    p.y = (spawnOverride ? spawnOverride.y : region.spawnY) - p.h;
    this.lastDeathGoldFooting = resolveDeathGoldFooting(regionId, p.x + p.w / 2, p.y + p.h);
    p.vx = 0;
    p.vy = 0;
    p.dashingTimer = 0;
    p.wAnimTimer = 0;
    p.attackAnimTimer = 0;
    p.basicAttackCooldown = 0;
    p.ultTimer = 0;
    p.scarfPoints = Array.from({ length: 6 }, () => ({
      x: p.x + p.w / 2,
      y: p.y + 18,
    }));

    this.state.enemies = [];
    this.state.respawnTimers = this.state.dev.isDevMode ? [] : (this.offscreenRespawns.get(regionId) ?? []);
    if (!this.state.dev.isDevMode) this.offscreenRespawns.delete(regionId);
    this.state.projectiles = [];
    this.state.karmaBlasts = [];
    this.state.tornadoes = [];
    this.state.windWalls = [];
    soundFX.setYasuoWindWallActive(false);
    this.state.slashArcs = [];
    this.state.drops = [];
    this.state.particles = [];
    this.state.floatingTexts = [];

    const waitingSpawns = new Set(this.state.respawnTimers.map((timer) => timer.spawnIndex));
    region.spawns.forEach((sp, index) => {
      if (waitingSpawns.has(index)) return;
      if (!this.state.dev.isDevMode && regionId===BORDER_REGION && cleanBorderWaveKills(this.state.save.borderWaveKills).includes(index)) return;
      if (!this.state.dev.isDevMode && regionId === 'ionia_bridge' && !bridgeCleared(this.state.save)
          && this.state.save.bridgeWaveKills?.includes(index)) return;
      spawnEnemyFromTemplate(this.state, index, sp.kind, sp.x, sp.y, sp.patrolMinX, sp.patrolMaxX);
    });

    completeRecordedCampaignQuest(this.state);
    this.emitHud();
  }

  public setMeleeTargetingEnabled(enabled: boolean): void {
    this.state.meleeTargetingEnabled = enabled;
    if (!enabled && (this.state.getChampion() !== 'karma'&&this.state.getChampion()!=='yunara')) {
      this.cancelMeleeOrder();
      this.state.rangedBasicTargetUid = undefined;
    }
  }

  public setAutoAttackOnFocus(enabled: boolean): void {
    this.state.autoAttackOnFocus = enabled;
    if (!enabled) this.cancelMeleeOrder();
  }

  public exitKennenRace():void {this.cancelMeleeOrder();leaveRace(this.state);this.heldKeys.clear();this.justPressedKeys.clear();}

  public activateQuickItem(index:number){
    const s=this.state;if(this.inputPaused||s.gameState!=='PLAYING'||s.player.hp<=0||s.dev.panelOpen||s.dev.practiceEnding||inRace(s)||shadowSceneLocked(s)||bridgeCinematicLocked(s.bridgeAssist))return false;
    const item=getQuickItemSlots(s.save)[index];
    if(item==='hp'){const before=s.save.hpPotions;useHpPotion(s);return s.save.hpPotions<before;}
    if(item==='mp')return useManaPotion(s);
    if(item==='mercurial')return activatePlayerMercurial(s);
    if(isManualHextech(item??undefined))return this.activateHextechItem();
    return false;
  }
  public activateHextechItem(){if(this.inputPaused)return false;const ok=activatePlayerHextech(this.state);if(!ok)this.state.showBanner('Hextech chưa sẵn sàng hoặc mục tiêu ngoài tầm.');return ok;}

  public triggerSkillFromUi(skill: CombatSkill | 'HP' | 'MP' | 'INTERACT', holdIreliaW = false): void {
    if(this.state.dev.bossScenarioId&&(skill==='INTERACT'||this.state.dev.panelOpen))return;
    if(isRocketDashing(this.state.player)&&skill!=='HP'&&skill!=='MP')return;
    if(inRace(this.state)){if(skill==='INTERACT'&&this.state.gameState==='PLAYING')tryInteract(this.state);return;}
    if (skill !== 'HP' && skill !== 'MP' && skill !== 'INTERACT') { this.cancelMeleeOrder(); this.state.dev.animationOverride='auto'; }
    if (this.state.gameState !== 'PLAYING' || this.state.dev.practiceEnding || this.state.player.hp<=0 || this.state.fallsClimb || shadowSceneLocked(this.state) || bridgeCinematicLocked(this.state.bridgeAssist)) return;
    if (skill !== 'HP' && skill !== 'MP' && (this.state.allyChampion.shenR || (this.state.shenTaunt?.until ?? 0) > this.state.time)) return;
    if ((this.state.duelKnockup > 0 || this.state.duelStunnedUntilLanding || (this.state.duelStunTimer ?? 0) > 0) &&
      (skill === 'Q' || skill === 'W' || skill === 'E' || skill === 'R')) {
      return;
    }
    const champ = this.state.getChampion();
    if (champ === 'irelia' && this.state.allyChampion.ireliaWHold !== undefined && skill !== 'HP') return;
    const keepsFacing = ((champ === 'irelia' || champ === 'shen') && skill === 'E') || (champ === 'yasuo' && skill === 'R');
    if (!keepsFacing && champ !== 'karma' && skill !== 'HP' && skill !== 'MP' && skill !== 'INTERACT') {
      const target = getLockedBasicTarget(this.state);
      const p = this.state.player;
      const gap = target ? target.x + target.w / 2 - p.x - p.w / 2 : 0;
      if (gap) p.facing = gap > 0 ? 1 : -1;
    }
    if (champ === 'yone' && (skill === 'Q' || skill === 'W' || skill === 'E' || skill === 'R')) {
      tryCastYoneSkill(this.state, skill);
      return;
    }
    if (champ === 'zed' && (skill === 'Q' || skill === 'W' || skill === 'E' || skill === 'R')) { castZedSkill(this.state, skill); return; }
    if (isPlayableIonianAlly(champ) && (skill === 'Q' || skill === 'W' || skill === 'E' || skill === 'R')) {
      tryCastAllyChampionSkill(this.state, skill, holdIreliaW);
      return;
    }
    if (skill === 'Q') tryCastQ(this.state);
    else if (skill === 'W') tryCastW(this.state);
    else if (skill === 'E') tryCastE(this.state);
    else if (skill === 'R') tryCastR(this.state);
    else if (skill === 'HP') useHpPotion(this.state);
    else if (skill === 'MP') useManaPotion(this.state);
    else if (skill === 'INTERACT') tryInteract(this.state);
  }

  private isIreliaWHeld(): boolean {
    return this.heldKeys.has('KeyW') || this.heldKeys.has('IreliaPointerW');
  }

  // A mobile tap can end between two simulation frames (including hitstop).
  // Start the target order immediately instead of relying on a held keyboard key.
  private startMobileBasicAttack(): void {
    const s=this.state;
    if(this.inputPaused||s.gameState!=='PLAYING'||s.player.hp<=0||s.fallsClimb||isRocketDashing(s.player)||
      (s.dev.isDevMode&&s.dev.panelOpen)||bridgeCinematicLocked(s.bridgeAssist))return;
    if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','MobileDrop'].some(key=>this.heldKeys.has(key)))return;
    const {viewW,viewH}=s.getViewportSize();
    const view={x:s.cameraX,y:s.cameraY,width:viewW,height:viewH};
    const target=getLockedBasicTarget(s)??selectRangedBasicTarget(s.getChampion(),s.player,
      s.enemies.filter(e=>isBasicTargetable(s,e)&&isTargetInView(e,view)),undefined,Infinity);
    if(!target)return;
    if(this.meleeAttackOrder?.uid!==target.uid)this.cancelMeleeOrder();
    s.rangedBasicTargetUid=target.uid;
    this.meleeAttackOrder={uid:target.uid,repeat:s.autoAttackOnFocus};
    this.faceBasicTarget(target);
    this.emitHud();
  }

  public setTouchKey(code: string, down: boolean): void {
    if(down&&this.state.dev.practice&&(this.state.dev.practiceEnding||this.state.player.hp<=0))return;
    if (code === 'KeyW' && (this.state.getChampion() === 'irelia' || this.heldKeys.has('IreliaPointerW'))) {
      code = 'IreliaPointerW';
    }
    if (down) {
      if (this.isManualCombatInput(code)) this.cancelMeleeOrder();
      if (!this.heldKeys.has(code)) {
        this.justPressedKeys.add(code);
        if(code==='MobileAttack')this.startMobileBasicAttack();
      }
      this.heldKeys.add(code);
    } else {
      this.heldKeys.delete(code);
    }
  }

  public cycleBasicTarget(): number | undefined {
    const s=this.state;
    if (this.inputPaused || s.gameState!=='PLAYING' || s.fallsClimb ||
        !hasBasicTargeting(s.getChampion()) || (s.dev.isDevMode && s.dev.panelOpen) ||
        bridgeCinematicLocked(s.bridgeAssist)) return;
    const previous=s.rangedBasicTargetUid, view=s.getViewportSize();
    s.rangedBasicTargetUid=cycleRangedBasicTarget(s.getChampion(),s.player,
      s.enemies.filter(e=>isBasicTargetable(s,e)),previous,
      {x:s.cameraX,y:s.cameraY,width:view.viewW,height:view.viewH});
    const focused=s.enemies.find(e=>e.uid===s.rangedBasicTargetUid);
    if (s.rangedBasicTargetUid!==previous || !focused) this.cancelMeleeOrder();
    if (focused) {
      if (s.autoAttackOnFocus && !this.meleeAttackOrder?.repeat) this.meleeAttackOrder={uid:focused.uid,repeat:true};
      this.faceBasicTarget(focused);
    }
    if (s.rangedBasicTargetUid !== previous) this.emitHud();
    return s.rangedBasicTargetUid;
  }

  public sellShopItem(item:BagItemId,quantity:number){return sellShopItem(this.state,item,quantity);}

  public actOnBag(item:BagItemId,action:BagAction,index?:number) {if(inRace(this.state))return {ok:false,message:"Không đổi đồ trong đường đua."};return actOnBagItem(this.state,item,action,index);}

  public buyPotion(type: 'hp'|'mp'): { ok: boolean; message: string } {
    return buyPotion(this.state, type);
  }

  public upgradeManaPotion() { return upgradeManaPotion(this.state); }

  public upgradeHpPotion(): { ok: boolean; message: string } {
    return upgradeHpPotion(this.state);
  }

  public travelToRegion(regionId: RegionId): boolean {
    if(this.state.dev.isDevMode&&this.state.dev.bossScenarioId)return false;
    return travelToRegion(this.state, regionId);
  }

  private update(rawDt: number): void {
    if (!Number.isFinite(rawDt) || rawDt <= 0) return;
    if(this.state.dev.isDevMode&&this.state.dev.bossScenarioId&&this.state.dev.panelOpen){
      this.justPressedKeys.clear();return;
    }
    if (this.inputPaused && !(this.state.gameState==='PLAYING'&&this.state.dev.practice&&(this.state.dev.practiceEnding||this.state.player.hp<=0))) {
      soundFX.setYasuoWindWallActive(false);
      this.justPressedKeys.clear();
      return;
    }

    const dt = this.state.dev.isDevMode && this.state.gameState === 'PLAYING'
      ? rawDt * this.state.dev.timeScale
      : rawDt;
    this.state.time += dt;

    for (const mote of this.ambientMotes) {
      mote.x += mote.speedX * dt;
      mote.y += mote.speedY * dt;
    }

    if (this.state.gameState !== 'PLAYING') {
      this.justPressedKeys.clear();
      return;
    }

    if (this.state.bannerTimer > 0) {
      this.state.bannerTimer -= dt;
      if (this.state.bannerTimer <= 0) this.state.bannerMessage = null;
    }

    const ending=this.state.dev.practiceEnding;
    if(ending){
      this.cancelMeleeOrder();this.heldKeys.clear();this.justPressedKeys.clear();
      this.state.player.vx=0;
      ending.elapsed+=rawDt;
      updateEffects(this.state,dt);updateCamera(this.state,dt);
      if(ending.elapsed>=PRACTICE_RESULT_DELAY-1e-6)this.setGameState(ending.result);
      return;
    }

    if (this.state.hitstopTimer > 0) {
      this.state.hitstopTimer -= dt;
      updateCamera(this.state, dt);
      this.justPressedKeys.clear();
      return;
    }

    const p = this.state.player;
    // Handle the scripted finale before generic death/penalty/Game Over.
    if(tickFinalAtakhanScene(this.state,dt)){
      this.cancelMeleeOrder();this.heldKeys.clear();this.justPressedKeys.clear();
      updateEffects(this.state,dt);updateCamera(this.state,dt);return;
    }
    if(inRace(this.state)){
      if(this.justPressedKeys.has('KeyF')||this.justPressedKeys.has('Enter'))tryInteract(this.state);
      const jump=this.justPressedKeys.has('Space')||this.justPressedKeys.has('ArrowUp');
      tickKennenRace(this.state,dt,{left:this.heldKeys.has('ArrowLeft'),right:this.heldKeys.has('ArrowRight'),jump:jump&&!this.heldKeys.has('ArrowDown'),drop:this.justPressedKeys.has('MobileDrop')||(jump&&this.heldKeys.has('ArrowDown'))});
      this.cancelMeleeOrder();updateEffects(this.state,dt);updateCamera(this.state,dt);this.justPressedKeys.clear();
      if(Math.floor(this.state.time*10)!==Math.floor((this.state.time-dt)*10))this.emitHud();
      return;
    }
    if(tickShadowEncounter(this.state,dt)){this.cancelMeleeOrder();updateEffects(this.state,dt);updateCamera(this.state,dt);this.justPressedKeys.clear();return;}
    if(tickAdaptiveShell(p,this.state.save.ioniaGear,dt,this.state.time))this.state.hudVitalDirty=true;
    tickPlayerVowDebt(this.state,dt);
    tickPlayerImmolate(this.state,dt);
    tickPlayerDespair(this.state,dt);
    if(this.state.finalAtakhan?.phase==='fight'&&p.hp<=0){tickFinalAtakhanScene(this.state,0);return;}
    if (p.hp <= 0) {
      if (p.defeatTimer === 0) {
        recordDeathGold(this.state, this.lastDeathGoldFooting);
        if (this.state.getChampion() === 'yone') {
          soundFX.playYoneGameSfx('death');
          soundFX.playYoneGameVoice('deathVoice', true);
        } else if (this.state.getChampion() === 'yasuo') {
          soundFX.playYasuoSfx('death');
          soundFX.playYasuoVoice('deathVoice', true);
        } else if (this.state.getChampion() === 'xinzhao'||this.state.getChampion()==='zaahen') {
          soundFX.playIonianCue(this.state.getChampion() as 'xinzhao'|'zaahen','death',()=>soundFX.playHurt());
        } else if (this.state.getChampion() === 'zed') {
          soundFX.playZedVoice('death');
        } else if (this.state.getChampion() === 'yunara') {
          soundFX.playIonianCue('yunara','death',()=>soundFX.playHurt());
        }
        resetPlayerCombatState(this.state, { keepVy: true, keepDefeatTimer: true });
      }
      p.defeatTimer += dt;
      p.vx = 0;
      updatePlayerPhysics(this.state, dt);
      updateEffects(this.state, dt);
      updateCamera(this.state, dt);
      this.justPressedKeys.clear();
      if (p.defeatTimer >= (this.state.dev.practice?PRACTICE_RESULT_DELAY:0.85)-1e-6) {
        this.resetRavineAttempt();
        this.setGameState('GAME_OVER');
      }
      return;
    }

    if (p.onGround) {
      this.lastDeathGoldFooting = resolveDeathGoldFooting(this.state.save.currentRegion, p.x + p.w / 2, p.y + p.h)
        ?? this.lastDeathGoldFooting;
    }
    maintainMercurial(this.state);
    this.updateCooldowns(dt);
    // Mana does not refill just by waiting in Ionia Village.
    if (this.state.save.currentRegion !== 'ionia_village' || p.resource?.kind !== 'mana') {
      updateResource(p.resource, dt);
    }
    refillDevPlayerResource(this.state);
    tickManaPotion(this.state,dt);
    tickDoranRing(this.state,dt);
    if (!this.state.fallsClimb) this.handleInputs(dt);
    else this.cancelMeleeOrder();
    if (bridgeCinematicLocked(this.state.bridgeAssist)) this.cancelMeleeOrder();
    if (this.state.getChampion() === 'yone') updateYoneCombat(this.state, dt);
    else if (isPlayableIonianAlly(this.state.getChampion())) updateAllyChampionCombat(this.state, dt, this.isIreliaWHeld());
    if (this.state.getChampion() === 'zed') updateZed(this.state, dt);
    const wasGrounded = p.onGround;
    const beforeWalkX = p.x;
    const flowSpeed = p.dashingTimer>0 ? Math.abs(p.dashVx) : getChampionMoveSpeed('yasuo',this.state.save.ioniaGear);
    const approachSpeed = this.windBridge && !wasGrounded ? Math.max(0, p.vy) : 0;
    if ((this.state.shenQSlowUntil ?? 0) > this.state.time && p.dashingTimer <= 0) p.vx *= reduceSlow(SHEN_Q_SLOW_MOVE_SCALE,this.state.save.ioniaGear);
    if(p.dashingTimer<=0)p.vx*=reduceSlow(hextechSlowScale(p,this.state.time),this.state.save.ioniaGear);
    if(p.dashingTimer<=0)p.vx*=reduceSlow(Math.min((this.state.slingshotSlowUntil??0)>this.state.time?.1:1,ruinedKingSlowScale(p,this.state.time)),this.state.save.ioniaGear);
    if ((this.state.dariusSlowUntil??0)>this.state.time&&p.dashingTimer<=0)p.vx*=reduceSlow(DARIUS.w.slowScale,this.state.save.ioniaGear);
    const intentionalWalk=wasGrounded&&p.dashingTimer<=0&&p.ultTimer<=0&&!this.state.yone.action&&!this.state.allyChampion.shenR&&!this.state.fallsClimb&&!this.state.shenTaunt&&!this.state.duelStunnedUntilLanding&&this.state.duelKnockup<=0&&(this.state.duelStunTimer??0)<=0&&(this.state.duelRoot??0)<=0&&(this.heldKeys.has('ArrowLeft')!==this.heldKeys.has('ArrowRight')||!!this.meleeAttackOrder);
    applyIslesMist(this.state);
    const intentionalVx=intentionalWalk?p.vx:0;
    applyZaunConveyor(this.state);applyFreljordWind(this.state);
    const climbed=advanceFallsClimb(this.state,dt);
    if (!climbed && !this.state.bridgeAssist?.phaseScene && !this.state.bridgeAssist?.collapse) updatePlayerPhysics(this.state, dt);
    tickZaunVents(this.state,dt);tickBilgewaterSurges(this.state,dt);tickIslesRifts(this.state,dt);tickVoidHazards(this.state,dt);tickFreljordFissures(this.state,dt);
    if (this.state.getChampion() === 'yone') {
      const cue = advanceYoneMoveAudio(this.yoneMoveAudio, dt,
        p.onGround && Math.abs(p.x - beforeWalkX) > 8 * dt, !!this.state.yone.action || !!this.state.yone.spirit);
      if (cue === 'idle') soundFX.playYoneGameSfx(cue);
      else if (cue) soundFX.playYoneGameVoice(cue);
    } else if (this.state.getChampion() === 'yasuo') {
      const cue = advanceYasuoMoveAudio(this.yasuoMoveAudio, dt, p.onGround && Math.abs(p.x - beforeWalkX) > 8 * dt,
        p.attackAnimTimer > 0 || p.wAnimTimer > 0 || p.dashingTimer > 0 || p.ultTimer > 0 || this.inputPaused);
      if (cue === 'idle') soundFX.playYasuoSfx(cue);
      if (cue === 'move') soundFX.playYasuoVoice(cue);
    }
    const movementChampion = this.state.getChampion();
    if (isPlayableIonianAlly(movementChampion) || movementChampion==='zed') {
      if (movementChampion !== this.ionianMoveChampion) this.ionianMoveAudio = createIonianMoveAudio();
      this.ionianMoveChampion = movementChampion;
      if (advanceIonianMoveAudio(this.ionianMoveAudio, dt,
        wasGrounded && p.onGround && Math.abs(p.x - beforeWalkX) > 8 * dt,
        this.inputPaused || this.state.dev.panelOpen || this.state.allyChampion.actionTimer > 0 ||
          p.attackAnimTimer > 0 || p.dashingTimer > 0)) soundFX.playIonianCue(movementChampion, 'move');
    } else this.ionianMoveChampion = undefined;
    if (this.state.getChampion() === 'shen') {
      const anim = this.state.allyChampion;
      if (!wasGrounded && p.onGround) anim.shenLandingTimer = SHEN_LANDING_DURATION;
      else if (!p.onGround) anim.shenLandingTimer = 0;
      if (wasGrounded && p.onGround && p.dashingTimer <= 0 && Math.abs(p.vx) > 15) {
        anim.shenRunDistance = advanceShenRunDistance(anim.shenRunDistance, p.x - beforeWalkX);
      } else {
        anim.shenRunDistance = 0;
      }
    }
    const region = REGIONS[this.state.save.currentRegion];
    clampBridgeCombatant(this.state.bridgeAssist,p);
    clampFinalAtakhan(this.state,p);
    if (!climbed && movementChampion === 'yasuo' && !bridgeCinematicLocked(this.state.bridgeAssist) &&
        this.state.duelKnockup <= 0 && !this.state.duelStunnedUntilLanding &&
        (this.state.duelStunTimer??0)<=0 && (this.state.duelRoot??0)<=0 && p.ultTimer<=0 &&
        !(this.state.dev.isDevMode && this.state.dev.panelOpen)) {
      const shield = chargeYasuoFlow(p.resource,p.x-beforeWalkX,dt,flowSpeed,
        p.maxHp,this.state.yone.shield,this.state.yone.shieldTimer);
      if (shield > 0) {
        this.state.yone.shield = reducedShield(shield,p,this.state.time);
        this.state.hudVitalDirty = true;
        if (!soundFX.playYasuoSfx('shieldOn')) soundFX.playBlockProjectile();
        spawnFloatingText(this.state,p.x+p.w/2,p.y-16,`KHIÊN +${Math.round(this.state.yone.shield)}`,'#67e8f9',.95);
      }
    }
    const invalidPosition = !Number.isFinite(p.x) || !Number.isFinite(p.y);
    const trappedInTerrain = !region.resetOnFall && !climbed && !bridgeCinematicLocked(this.state.bridgeAssist) &&
      p.ultTimer<=0 && this.state.yone.action?.kind!=='r' && this.state.yone.action?.kind!=='eBack' &&
      intersectsSolidTerrain(region,p);
    if (!this.state.bridgeAssist?.collapse && (invalidPosition || trappedInTerrain || p.y > region.height + 12)) {
      if (!invalidPosition && !this.state.dev.isDevMode && region.id === 'wasteland_prologue') {
        recordDeathGold(this.state, this.lastDeathGoldFooting);
        p.hp = 0;
        resetPlayerCombatState(this.state);
        this.resetRavineAttempt();
        this.setGameState('GAME_OVER');
        return;
      }
      if (!invalidPosition && region.id === 'ionia_bridge' && startBridgeCollapse(this.state)) return;
      // Keep normal ravine/bridge retries; other maps recover to last confirmed floor.
      // Never reset a save, HP, gold, quest, cooldowns or previously defeated enemies.
      const last = this.lastDeathGoldFooting?.regionId===region.id ? this.lastDeathGoldFooting : undefined;
      const retry = region.resetOnFall && !invalidPosition;
      const desiredX = retry ? region.spawnX : (last ? last.x-p.w/2 : region.spawnX);
      const desiredFoot = retry ? region.spawnY : (last?.y ?? region.spawnY);
      const site = findSkillFooting(this.state,{...p,x:desiredX},desiredX,desiredFoot);
      p.x = site?.x ?? region.spawnX;
      p.y = site?.y ?? region.spawnY-p.h;
      p.vx = p.vy = p.dashVx = p.dashingTimer = p.dropThroughTimer = 0;
      p.ultTimer = p.ultSlashStep = 0;
      p.ultTargets = [];
      p.onGround = true;
      p.jumpsLeft = 2;
      p.afterimages = [];
      this.state.yone.action = null;
      if (this.state.yone.spirit) {
        this.state.yone.spirit = null;
        p.cdE = Math.max(p.cdE,p.maxCdE);
      }
      this.state.allyChampion.shenR = undefined;
      cancelIreliaW(this.state);
      this.state.allyChampion.ireliaQVisual = undefined;
      this.state.allyChampion.ireliaDashTimer = 0;
      this.state.allyChampion.actionKind = 'none';
      this.state.allyChampion.actionTimer = 0;
      this.state.fallsClimb = undefined;
      this.state.duelKnockup = this.state.duelRoot = this.state.duelStunTimer = 0;
      p.knockbackMotion=undefined;
      this.state.duelStunnedUntilLanding = false;
      this.state.jumpBufferTimer = 0;
      this.cancelMeleeOrder();
      for (const point of p.scarfPoints) {point.x=p.x+p.w/2;point.y=p.y+18;}
      this.state.showBanner(retry ? 'Thử lại từ đầu đoạn đường.' : 'Đã đưa nhân vật về vị trí an toàn.');
    } else if (!climbed && intentionalWalk && Math.sign(p.x-beforeWalkX)===Math.sign(intentionalVx)) {
      const walkDx=Math.sign(intentionalVx)*Math.min(Math.abs(p.x-beforeWalkX),Math.abs(intentionalVx*dt));
      if(chargeEnergized(p,this.state.save.ioniaGear,Math.abs(walkDx)))this.state.hudVitalDirty=true;
      if(chargeDeadMansPlate(p,this.state.save.ioniaGear,Math.abs(walkDx),this.state.time))this.state.hudVitalDirty=true;
      if(itemVfxEnabled('deadMansPlate'))spawnDeadMansDust(this.state,p,this.state.save.ioniaGear,walkDx,dt);
    }
    updateUltSequence(this.state, dt);
    updateBridgeEncounter(this.state, dt);
    updateFinalAtakhanAllies(this.state,dt);
    if(this.state.finalAtakhan?.phase==='fight'&&p.hp<=0){tickFinalAtakhanScene(this.state,0);return;}
    updateDevBossScenario(this.state);
    if (this.state.gameState !== 'PLAYING') return;
    const enemyFallSpeeds = this.windBridge
      ? new Map(
          this.state.enemies
            .filter((e) => !e.dead && !e.onGround)
            .map((e) => [e.uid, Math.max(0, e.vy)])
        )
      : undefined;
    const flowTrack = this.state.enemies.filter(e=>e.bot?.champion==='yasuo' && !e.dead &&
      e.airborneTimer<=0 && e.suspendedTimer<=0 && !e.stunnedUntilLanding && (e.stunTimer??0)<=0)
      .map(e=>({e,x:e.x,dash:['e','eq1','eq2','eq3'].includes(e.bot?.action?.move??'')}));
    maintainMercurial(this.state);
    updateEnemies(this.state, dt);
    maintainMercurial(this.state);
    for(const {e,x,dash} of flowTrack) {
      const bot=e.bot!;
      const shield=chargeYasuoFlow(e.resource,e.x-x,dt,dash?1000:getChampionMoveSpeed('yasuo'),e.maxHp,bot.shield,bot.shieldTimer);
      if(shield>0) {
        bot.shield=reducedShield(shield,e,this.state.time);
        this.state.hudVitalDirty=true;
        spawnFloatingText(this.state,e.x+e.w/2,e.y-16,`KHIÊN +${Math.round(bot.shield)}`,'#67e8f9',.78);
      }
    }
    if (this.state.bridgeAssist) clampBridgeCombatant(this.state.bridgeAssist,this.state.bridgeAssist.enemy);
    if(this.state.finalAtakhan)clampFinalAtakhan(this.state,this.state.finalAtakhan.enemy);
    if (this.windBridge) {
      const loads: BridgeLoad[] = [
        { body: p, landingSpeed: p.onGround ? approachSpeed : 0, weightScale: 1 },
      ];
      for (const e of this.state.enemies) {
        if (e.dead) continue;
        const introLanding = this.state.bridgeAssist?.introImpactThisTick && this.state.bridgeAssist.enemy === e;
        const fallSpeed = introLanding ? 920 : enemyFallSpeeds?.get(e.uid) ?? 0;
        loads.push({
          body: e,
          landingSpeed: e.onGround ? fallSpeed : 0,
          weightScale: e.isBoss ? 1.85 : 0.9,
        });
      }
      const allies = this.state.bridgeAssist?.allies;
      if (allies) {
        for (const id of ['irelia', 'shen', 'karma'] as const) {
          const ally = allies[id];
          if (ally.defeated || ally.hp <= 0) continue;
          loads.push({
            body: { x: ally.x - ally.w / 2, y: ally.y, w: ally.w, h: ally.h, onGround: Math.abs(ally.y+ally.h-this.windBridge.deck.y)<2 },
            landingSpeed: 0,
            weightScale: 0.85,
          });
        }
      }
      updateWindBridgeLoads(this.windBridge, loads, dt);
    }
    updateAtakhanOutro(this.state);
    updateRespawns(this.state, dt);
    this.tickOffscreenRespawns(dt);
    updateTornadoes(this.state, dt);
    updateWindWalls(this.state, dt);
    const view = this.state.getViewportSize();
    const cx = this.state.cameraX, cy = this.state.cameraY;
    soundFX.setYasuoWindWallActive(this.state.windWalls.some(wall =>
      wall.life > 0 && wall.x + wall.w >= cx && wall.x <= cx + view.viewW &&
      wall.y + wall.h >= cy && wall.y <= cy + view.viewH
    ));
    updateProjectiles(this.state, dt);
    tickArcaneItems(this.state,dt);
    maintainMercurial(this.state);
    updateDrops(this.state, dt);
    updateEffects(this.state, dt);
    updateCamera(this.state, dt);
    if (this.state.rangedBasicTargetUid !== undefined && !getLockedBasicTarget(this.state)) {
      this.state.rangedBasicTargetUid = undefined;
    }

    this.justPressedKeys.clear();

    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.065) {
      this.hudSyncTimer = 0;
      this.emitHud();
    }
  }

  private updateCooldowns(dt: number): void {
    const p = this.state.player;
    this.state.duelKnockup = Math.max(0, this.state.duelKnockup - dt);
    this.state.duelRoot = Math.max(0, (this.state.duelRoot ?? 0) - dt);
    this.state.duelStunTimer = Math.max(0, (this.state.duelStunTimer ?? 0) - dt);
    const skillDt=dt/skillCooldownScale(this.state.save.ioniaGear,p);
    p.cdQ = Math.max(0, p.cdQ - (this.state.getChampion()==='yasuo'&&p.yasuoQAttackSpeedCooldown?dt:skillDt));
    p.cdW = Math.max(0, p.cdW - skillDt);
    p.cdE = Math.max(0, p.cdE - skillDt);
    p.cdR = Math.max(0, p.cdR - skillDt);
    p.hitFlashTimer = Math.max(0, p.hitFlashTimer - dt);
    if(tickShojin(p,this.state.save.ioniaGear,dt))this.state.hudVitalDirty=true;
    if(tickPhageRage(p,this.state.save.ioniaGear,dt))this.state.hudVitalDirty=true;
    p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    p.wAnimTimer = Math.max(0, p.wAnimTimer - dt);
    p.attackAnimTimer = Math.max(0, p.attackAnimTimer - dt);
    p.dropThroughTimer = Math.max(0, p.dropThroughTimer - dt);
    p.armorPenTimer = Math.max(0, p.armorPenTimer - dt);
    p.hpPotionCooldown = Math.max(0, p.hpPotionCooldown - dt);
    if (p.hpPotionRegenTimer > 0) {
      const regenDt = Math.min(dt, p.hpPotionRegenTimer);
      p.hpPotionRegenTimer = Math.max(0, p.hpPotionRegenTimer - regenDt);
      p.hpPotionRegenTickTimer += regenDt;
      while (p.hpPotionRegenTickTimer >= 1 - 1e-6) {
        p.hpPotionRegenTickTimer -= 1;
        const heal = p.maxHp * (this.state.save.hpPotionHealPercent / 100 / 6)*healingScale(p,this.state.time);
        p.hp = Math.min(p.maxHp, p.hp + heal);
        spawnFloatingText(this.state, p.x + p.w / 2, p.y - 12, `+${Math.round(heal)} HP`, '#4ade80', 0.78);
      }
      if (p.hpPotionRegenTimer === 0) {
        p.hpPotionRegenMaxDuration = 0;
        p.hpPotionRegenTickTimer = 0;
      }
    }
    p.basicAttackCooldown = Math.max(0, p.basicAttackCooldown - dt);
    const previousShield = this.state.yone.shield;
    const previousShieldTimer = this.state.yone.shieldTimer;
    const defense = tickChampionShield(previousShield, previousShieldTimer, p.passiveCd, dt,
      0,this.state.getChampion()==='yasuo'&&p.resource?.kind==='rage'&&p.resource.current>=p.resource.max?p.maxHp:undefined);
    this.state.yone.shield = defense.shield;
    this.state.yone.shieldTimer = defense.shieldTimer;
    if (this.state.getChampion() === 'yone' && previousShieldTimer > 0 && defense.shieldTimer <= 0) soundFX.playYoneGameSfx('wShieldEnd');
    if (this.state.getChampion() === 'yasuo' && previousShieldTimer > 0 && defense.shieldTimer <= 0 && defense.shield===0) soundFX.playYasuoSfx('shieldOff');
    p.passiveCd = defense.passiveCd;
    if (previousShield !== defense.shield) this.state.hudVitalDirty = true;
    p.q3ReadyFadeTimer = Math.max(0, p.q3ReadyFadeTimer - dt);

    for (const enemy of this.state.enemies) {
      enemy.markedByETimer = Math.max(0, enemy.markedByETimer - dt);
      if (enemy.ireliaMarkTimer) enemy.ireliaMarkTimer = Math.max(0, enemy.ireliaMarkTimer - dt);
    }

    if (p.qStacks > 0) {
      p.qStackTimer -= dt;
      if (p.qStackTimer <= 0) {
        if (p.qStacks >= 2) p.q3ReadyFadeTimer = 0.24;
        p.qStacks = 0;
      }
    }

    if(this.state.gameState==='PLAYING'&&!this.state.dev.practiceEnding&&tickBaseHealthRegen(p,this.state.save.ioniaGear,dt,this.state.time)>0)this.state.hudVitalDirty=true;

    p.scaleX += (1 - p.scaleX) * Math.min(1, dt * 14);
    p.scaleY += (1 - p.scaleY) * Math.min(1, dt * 14);
  }

  private handleInputs(dt: number): void {
    const p = this.state.player;
    const slots=getQuickItemSlots(this.state.save);
    for(let i=0;i<6;i++)if(slots[i]==='mercurial'&&this.justPressedKeys.has('Digit'+(i+1))){this.activateQuickItem(i);this.justPressedKeys.delete('Digit'+(i+1));}
    if(isRocketDashing(p)){this.cancelMeleeOrder();p.vx=0;return;}
    if(this.state.getChampion()==='zaahen'&&this.state.allyChampion.zaahen?.pending?.flight){this.cancelMeleeOrder();p.vx=0;return;}
    if (this.state.getChampion() === 'irelia' && this.state.allyChampion.ireliaWHold !== undefined) return;
    if (bridgeCinematicLocked(this.state.bridgeAssist) || p.ultTimer > 0 || this.state.yone.action?.kind === 'eBack' || this.state.duelKnockup > 0 || this.state.duelStunnedUntilLanding || (this.state.duelStunTimer ?? 0) > 0) {
      return;
    }

    if (this.state.allyChampion.shenR) { p.vx = 0; return; }
    const taunt = this.state.shenTaunt;
    if (taunt && taunt.until > this.state.time) {
      const source = this.state.enemies.find(e => e.uid === taunt.uid && !e.dead && e.hp > 0);
      if (source) {
        this.cancelMeleeOrder();
        const gap = source.x + source.w / 2 - p.x - p.w / 2;
        if (gap) p.facing = gap > 0 ? 1 : -1;
        this.state.rangedBasicTargetUid = source.uid;
        if (Math.abs(gap) <= 77) { p.vx = 0; this.fireBasicAttack(); }
        else p.vx = p.facing * (getChampionMoveSpeed(this.state.getChampion(),this.state.save.ioniaGear)+phageBonusSpeed(p,this.state.save.ioniaGear,this.state.getChampion()));
        return;
      }
    }
    if (taunt) this.state.shenTaunt = undefined;
    const rooted = (this.state.duelRoot ?? 0) > 0;
    if (rooted) this.cancelMeleeOrder();
    const left = !rooted && this.heldKeys.has('ArrowLeft');
    const right = !rooted && this.heldKeys.has('ArrowRight');
    const down = !rooted && this.heldKeys.has('ArrowDown');

    const jumpPressed =
      !rooted && (this.justPressedKeys.has('Space') ||
      this.justPressedKeys.has('ArrowUp'));

    if (!rooted && this.justPressedKeys.has('MobileDrop') && p.onGround && canDropThroughPlayerFloor(this.state)) {
      p.dropThroughTimer = 0.24;
      p.onGround = false;
      p.y += 4;
    }

    if (jumpPressed) {
      if (down && p.onGround && canDropThroughPlayerFloor(this.state)) {
        p.dropThroughTimer = 0.24;
        p.onGround = false;
        p.y += 4;
      } else {
        this.state.jumpBufferTimer = 0.11;
      }
    } else {
      this.state.jumpBufferTimer = Math.max(0, this.state.jumpBufferTimer - dt);
    }

    if (p.dashingTimer <= 0) {
      const moveDir = (right ? 1 : 0) - (left ? 1 : 0);
      if (moveDir !== 0) {
        this.state.tutorialFlags.moved = true;
        p.facing = moveDir as 1 | -1;
        const speedBoost = this.state.allyChampion.moveBoostTimer > 0 ? 1.28 : 1;
        p.vx = moveDir * (getChampionMoveSpeed(this.state.getChampion(),this.state.save.ioniaGear) * speedBoost+phageBonusSpeed(p,this.state.save.ioniaGear,this.state.getChampion()));
      } else {
        p.vx *= Math.pow(0.001, dt);
        if (Math.abs(p.vx) < 8) p.vx = 0;
      }

      if (this.state.jumpBufferTimer > 0) {
        if (p.onGround || this.state.coyoteTimer > 0) {
          p.vy = -JUMP_SPEED*jumpSpeedScale(this.state.save.ioniaGear);
          p.onGround = false;
          p.jumpsLeft = 1;
          this.state.coyoteTimer = 0;
          this.state.jumpBufferTimer = 0;
          p.scaleX = 0.84;
          p.scaleY = 1.18;
          soundFX.playJump();
          spawnJumpDust(this.state,p.x+p.w/2,p.y+p.h,p.w);
        } else if (canUseSecondJump(p.jumpsLeft, p.vy)) {
          p.vy = -DOUBLE_JUMP_SPEED*jumpSpeedScale(this.state.save.ioniaGear);
          p.jumpsLeft -= 1;
          this.state.jumpBufferTimer = 0;
          p.scaleX = 0.85;
          p.scaleY = 1.16;
          soundFX.playJump();
          spawnJumpDust(this.state,p.x+p.w/2,p.y+p.h,p.w,true);
        }
      }
    }

    if (this.justPressedKeys.has('KeyQ')) this.triggerSkillFromUi('Q');
    if (this.justPressedKeys.has('KeyW') || (this.state.getChampion() === 'irelia' && this.justPressedKeys.has('IreliaPointerW')))
      this.triggerSkillFromUi('W', true);
    if (this.justPressedKeys.has('KeyE')) this.triggerSkillFromUi('E');
    if (this.justPressedKeys.has('KeyR')) this.triggerSkillFromUi('R');
    const manualMove = left || right || down || jumpPressed || this.justPressedKeys.has('MobileDrop');
    const skillPressed = ['KeyQ', 'KeyW', 'IreliaPointerW', 'KeyE', 'KeyR'].some(code => this.justPressedKeys.has(code));
    this.handleBasicAttackInput(dt, manualMove || rooted, skillPressed, manualMove && !rooted);
    for(let i=0;i<6;i++)if(this.justPressedKeys.has('Digit'+(i+1)))this.activateQuickItem(i);
    if (!this.state.dev.bossScenarioId&&(this.justPressedKeys.has('KeyF') || this.justPressedKeys.has('Enter'))) tryInteract(this.state);
  }

  private fireBasicAttack(directional = false): boolean {
    this.state.dev.animationOverride='auto';
    const champ = this.state.getChampion();
    const cooldown = this.state.player.basicAttackCooldown;
    if (champ === 'yone') tryBasicAttackYone(this.state, directional);
    else if (champ === 'zed') tryBasicAttackZed(this.state, directional);
    else if (isPlayableIonianAlly(champ)) tryBasicAttackAllyChampion(this.state, directional);
    else tryBasicAttackYasuo(this.state, directional);
    return this.state.player.basicAttackCooldown > cooldown;
  }

  private handleBasicAttackInput(dt: number, manualMove: boolean, skillPressed: boolean, directionalMove = manualMove): void {
    const s = this.state, p = s.player, champ = s.getChampion();
    const pressed = this.justPressedKeys.has('KeyA') || this.justPressedKeys.has('MobileAttack');
    const held = this.heldKeys.has('KeyA') || this.heldKeys.has('MobileAttack');
    if (skillPressed) { this.cancelMeleeOrder(); return; }
    if (manualMove) this.meleeAttackOrder = undefined;
    const target = getLockedBasicTarget(s);
    const directional = directionalMove && champ !== 'karma' && champ !== 'yunara';
    if (target && pressed && !directional) this.faceBasicTarget(target);
    if (((champ !== 'karma' && champ !== 'yunara') || s.autoAttackOnFocus) && target && pressed && !manualMove && this.meleeAttackOrder?.uid !== target.uid) {
      this.meleeAttackOrder = { uid: target.uid, repeat:s.autoAttackOnFocus };
    }

    const order = this.meleeAttackOrder;
    if (order) {
      const moveSpeed = getChampionMoveSpeed(champ,s.save.ioniaGear)+phageBonusSpeed(p,s.save.ioniaGear,champ);
      if (p.dashingTimer > 0 || p.attackAnimTimer > 0 || p.wAnimTimer > 0 || s.yone.action) return;
      if (order.jump?.launched && !p.onGround) {
        const gap = order.jump.landingX - (p.x + p.w / 2);
        p.vx = Math.max(-moveSpeed, Math.min(moveSpeed, gap / Math.max(dt, 1e-6)));
        return;
      }
      if (!target || target.uid !== order.uid) { this.cancelMeleeOrder(); return; }
      if (!p.onGround) return;
      if (order.jump?.launched) order.jump = undefined;
      if (canAttackFromApproach(s, p, target)) {
        p.vx = 0;
        this.faceBasicTarget(target);
        if (this.fireBasicAttack() && !order.repeat) this.meleeAttackOrder = undefined;
        return;
      }

      const walk = getMeleeApproachVelocity(s, target, dt);
      if (walk !== undefined) {
        order.jump = undefined;
        p.vx = walk;
        if (walk && !pressed) p.facing = walk > 0 ? 1 : -1;
        return;
      }
      if (order.jump && Math.abs(order.jump.launchY - (p.y + p.h)) > 1) order.jump = undefined;
      const plan = order.jump ??= findMeleeJumpPlan(s, target, dt);
      if (!plan) { this.cancelMeleeOrder(); return; }
      const gap = plan.launchX - (p.x + p.w / 2);
      if (Math.abs(gap) > 0.75) {
        p.vx = Math.max(-moveSpeed, Math.min(moveSpeed, gap / Math.max(dt, 1e-6)));
        if (!pressed) p.facing = gap > 0 ? 1 : -1;
        return;
      }
      plan.launched = true;
      const travel = plan.landingX - (p.x + p.w / 2);
      p.vx = Math.max(-moveSpeed, Math.min(moveSpeed, travel / Math.max(dt, 1e-6)));
      if (travel !== 0 && !pressed) p.facing = travel > 0 ? 1 : -1;
      p.vy = plan.dropThrough ? 0 : -JUMP_SPEED*jumpSpeedScale(s.save.ioniaGear);
      if (plan.dropThrough) {
        p.dropThroughTimer = 0.24;
        p.y += 4;
      }
      p.onGround = false;
      p.jumpsLeft = plan.dropThrough ? 2 : 1;
      s.coyoteTimer = 0;
      s.jumpBufferTimer = 0;
      if (!plan.dropThrough) {soundFX.playJump();spawnJumpDust(s,p.x+p.w/2,p.y+p.h,p.w);}
      return;
    }

    if ((held || pressed) && (directional || (champ === 'karma' || champ === 'yunara') || !target || isMeleeBasicInRange(champ, p, target))) {
      this.fireBasicAttack(directional);
    }
  }

  private emitHud(): void {
    soundFX.setBattleMusicScene(backgroundMusicScene(this.state));
    this.state.hudVitalDirty = false;
    this.state.callbacks.onHudUpdate(buildHudSnapshot(this.state));
  }

  private render(): void {
    const { viewW, viewH } = this.state.getViewportSize();
    const region = REGIONS[this.state.save.currentRegion];
    const p = this.state.player;

    const shakeMag = this.state.shakeTimer > 0 ? this.state.shakeIntensity * (this.state.shakeTimer / 0.35) : 0;
    const shakeX = shakeMag > 0 ? (Math.random() - 0.5) * 2 * shakeMag : 0;
    const shakeY = shakeMag > 0 ? (Math.random() - 0.5) * 2 * shakeMag : 0;

    const worldState: RenderWorldState = {
      time: this.state.time,
      region: {...region,npcs:finalAtakhanNpcs(this.state,region)},
      hideNpcs: hideDevCombatNpcs(this.state),
      isDevMode:this.state.dev.isDevMode,
      playerOverheadVitals:soloPlayerVitals(this.state),
      cameraX: this.state.cameraX,
      cameraY: this.state.cameraY,
      shakeX,
      shakeY,
      windBridge: this.windBridge,
      bridgeAssist: this.state.bridgeAssist,
      finalAtakhan:this.state.finalAtakhan,
      templeBellStep: this.state.templeBellStep,
      templeBellRings: this.state.templeBellRings,
      targonSigils:this.state.save.targonSigils,
      ixtalAxiomStep:this.state.save.ixtalAxiomStep,
      ixtalVineId:this.state.fallsClimb?.swing?.id,
      ixtalBrushHidden:ixtalBrushHidden(this.state),
      piltoverPowerNodes:this.state.save.piltoverPowerNodes,
      zaunValves:this.state.save.zaunValves,
      piltoverLiftY:this.state.fallsClimb?.liftX!==undefined?p.y+p.h:region.id==='piltover_academy'&&Math.abs(p.x+p.w/2-1240)<95&&Math.abs(p.y+p.h-445)<8?445:undefined,
      shadowQuest: this.state.dev.isDevMode?undefined:{shadowClues:this.state.save.shadowClues,shadowQuestGuided:this.state.save.shadowQuestGuided,shadowQuestCompleted:this.state.save.shadowQuestCompleted},
      shadowEncounter:this.state.shadowEncounter,
      kennenRace:this.state.kennenRace,raceGate:this.state.dev.isDevMode?false:raceGateVisible(this.state.save),
      atakhanTrace: isAtakhanOutroPlaying(this.state) ? null : getAtakhanTracePosition(region, this.state.save, this.state.dev.isDevMode),
      player: {
        x: p.x,
        y: p.y,
        w: p.w,
        h: p.h,
        vx: p.vx,
        vy: p.vy,
        facing: p.facing,
        onGround: p.onGround,
        hp: p.hp,
        atakhanRend:p.atakhanRend,
        immolate:p.immolate,
        arcaneOri:oriEquipped(this.state.save.ioniaGear)?p.arcaneOri:undefined,
        arcaneOriEquipped:oriEquipped(this.state.save.ioniaGear),
        arcaneHandFlight:handEquipped(this.state.save.ioniaGear)?p.arcaneHandFlight:undefined,
        deadMansEquipped:hasDeadMansPlate(this.state.save.ioniaGear),
        deadMansCharge:p.deadMansCharge,
        thornReaction:p.thornReaction,
        vowDebt:p.vowDebt,
        adaptiveShell:p.adaptiveShell,
        adaptiveShellActive:adaptiveShellActive(this.state.save.ioniaGear,p.adaptiveShell),
        despairPulseAt:p.despairPulseAt,
        despairEquipped:isIoniaGearEquipped(this.state.save.ioniaGear,'unendingDespair'),
        hpPotionRegenTimer: p.hpPotionRegenTimer,
        defeatTimer: p.defeatTimer,
        scaleX: p.scaleX,
        scaleY: p.scaleY,
        hitFlashTimer: p.hitFlashTimer,
        invulnTimer: p.invulnTimer,
        dashingTimer: p.dashingTimer,
        cdE: p.cdE,
        wAnimTimer: p.wAnimTimer,
        ultTimer: p.ultTimer,
        armorPenTimer:p.armorPenTimer,
        attackAnimTimer: p.attackAnimTimer,
        attackAnimKind: p.attackAnimKind,
        basicAttackVariant: p.basicAttackVariant,
        qStacks: p.qStacks,
        qStackTimer: p.qStackTimer,
        q3ReadyFadeTimer: p.q3ReadyFadeTimer,
        scarfPoints: p.scarfPoints,
        afterimages: p.afterimages,
        devAnimationOverride: this.state.dev.isDevMode ? this.state.dev.animationOverride : 'auto',
      },
      playerSkillChannel: playerSkillChannel(this.state),
      enemies: this.state.enemies,
      rangedBasicTargetUid: this.state.rangedBasicTargetUid,
      meleeTargetingEnabled: this.state.meleeTargetingEnabled,
      champion: this.state.getChampion(),
      allyChampion: this.state.allyChampion,
      zed: this.state.zed,
      shield: this.state.yone.shield,
      yasuoShieldTimer:this.state.getChampion()==='yasuo'?this.state.yone.shieldTimer:undefined,
      eclipseShield:eclipseShield(this.state.save.ioniaGear,this.state.eclipse,this.state.time),
      yone: this.state.getChampion() === 'yone'
        ? { action: this.state.yone.action, spirit: this.state.yone.spirit, shield: this.state.yone.shield, wShieldRemaining: this.state.yone.shieldTimer }
        : undefined,
      rTargets: this.state.getChampion() === 'yasuo' && canCastR(this.state) ? getLastBreathTargets(this.state) : [],
      projectiles: this.state.projectiles,
      karmaBlasts: this.state.karmaBlasts,
      tornadoes: this.state.tornadoes,
      windWalls: this.state.windWalls,
      slashArcs: this.state.slashArcs,
      drops: this.state.drops,
      bagDrops:this.state.save.bagDrops,
      deathGold: this.state.dev.isDevMode ? undefined : this.state.save.deathGoldPouch,
      particles: this.state.particles,
      floatingTexts: this.state.floatingTexts,
      portalLockReason: (portal) => getPortalLockReason(this.state, portal),
      ambientMotes: this.ambientMotes,
    };

    renderGameWorld(this.ctx, viewW, viewH, worldState);
  }
}
