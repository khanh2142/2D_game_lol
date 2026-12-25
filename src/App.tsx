import type { BossRushPack } from './game/systems/bossRush';
import { loadKeystoneRune, saveKeystoneRune, type KeystoneRuneId } from './game/systems/runeLoadoutTypes';
import {GameRecovery} from './components/GameRecovery';
import { getExpToNext } from './game/systems/experienceCurve';
import { canKeepShopOpen, guardedShopTrade, isShopModal, modalBlocksGameplay, nearbyShopModal } from './game/systems/liveShopModal';
import { isTitleStartShortcut } from './game/systems/titleStartShortcut';
import { GameLoadingScreen } from './components/GameLoadingScreen';
import { prepareEntryAssets, type EntryProgress } from './game/systems/entryPreparation';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { NpcDialogue as NpcDialogueComponent, NpcDialogueMode } from './components/NpcDialogue';
import type { GameHud as GameHudComponent } from './components/GameHud';
import type { ActiveModalType } from './components/GameModals';
import { TitleScreen } from './components/TitleScreen';
import type {PracticeConfig} from './game/systems/practiceMode';
import { soundFX } from './game/audio';
import type { YasuoGameEngine } from './game/engine';
import { loadAutoAttackOnFocus, loadMeleeTargeting, saveAutoAttackOnFocus, saveChannelVolume, saveGameVolume, saveMeleeTargeting, type AudioChannel } from './game/settings';
import { loadSaveData } from './game/save';
import { DevUnitKind, GameScreenState, HudSnapshot, NpcId, PlayerSaveData, RegionId, type ChampionKind } from './game/types';
import { CHAMPION_BASE_STATS, Q3_MIN_COOLDOWN, SWEEPING_BLADE } from './game/worldData';

import type { ChampionKind } from './game/types';
const PracticeSetup=lazy(()=>import('./components/PracticeSetup').then(mod=>({default:mod.PracticeSetup})));
const HextechTowerSetup = lazy(() => import('./components/HextechTowerModal').then((mod) => ({ default: mod.HextechTowerSetup })));
const HextechTowerOverlay = lazy(() => import('./components/HextechTowerModal').then((mod) => ({ default: mod.HextechTowerOverlay })));
const BossRushModal = lazy(() => import('./components/BossRushModal').then((mod) => ({ default: mod.BossRushModal })));
const RuneLoadoutModal = lazy(() => import('./components/RuneLoadoutModal').then((mod) => ({ default: mod.RuneLoadoutModal })));
const DevPanel = lazy(() => import('./components/DevPanel').then(mod => ({default: mod.DevPanel})));
const GameModals = lazy(() => import('./components/GameModals').then(mod => ({default: mod.GameModals})));

const DEFAULT_HUD: HudSnapshot = {
  hp: 180,
  maxHp: 180,
  passiveCd: 0,
  passiveMaxCd: 0,
  level: 1,
  attackDamage: CHAMPION_BASE_STATS.attack,
  omnivamp: 0,
  magicPower: CHAMPION_BASE_STATS.magicPower,
  armor: 20,
  magicResist: 20,
  attackSpeed: 1.11,
  moveSpeed: 320,
  exp: 0,
  expToNext: getExpToNext(1),
  gold: 120,
  hpPotions: 0,
  firstPotionGranted: false,
  hpPotionHealPercent: 8,
  hpPotionCooldown: 0,
  hpPotionRegenTimer: 0,
  hpPotionRegenMaxDuration: 0,
  maxPotionCooldown: 1,
  qStacks: 0,
  qStackTimer: 0,
  cdQ: 0,
  maxCdQ: Q3_MIN_COOLDOWN,
  cdW: 0,
  maxCdW: 8.5,
  cdE: 0,
  maxCdE: SWEEPING_BLADE.missCooldown,
  cdR: 0,
  maxCdR: 13.0,
  rReadyAirborne: false,
  regionId: 'wasteland_prologue',
  regionName: 'Đèo Gió Hoang Vắng',
  regionSubtitle: 'Khúc Mở Đầu · Luyện Kiếm',
  questIndex: 0,
  questKills: 0,
  unlockedRegions: ['wasteland_prologue'],
  visitedRegions: ['wasteland_prologue'],
  totalKills: 0,
  bossesDefeated: [],
  nearbyPrompt: null,
  nearbyNpcId: null,
  activeBoss: null,
  bannerMessage: null,
  tutorialFlags: {
    moved: false,
    qTornado: false,
    windWall: false,
    dash: false,
    ult: false,
  },
  isDevMode: false,
  devDuel: false,
  duelPlayerExecuteReady: false,
  champion: 'yasuo',
  yoneShield: 0,
  yoneWShieldTimer: 0,
  yoneSpiritTimer: null,
  yoneRecallTimer: null,
  devSelectedUnit: 'wasteland_stalker',
  devTimeScale: 1,
  devGodMode: true,
  devNoCooldown: true,
  skillHaste: 0,
  devEnemyAiActive: false,
  devBotGearPreset: 'medium',
  devAnimationOverride: 'auto',
  devActiveEnemiesCount: 0,
  devLastDamageDealt: 0,
  devTotalDamageDealt: 0,
  devLastDamageTaken: 0,
  devTotalDamageTaken: 0,
  devDamageLogs: [],
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<YasuoGameEngine | null>(null);
  // Load the required gameplay HUD during entry, not while the title is idle.
  const gameplayUiRef = useRef<{ GameHud: typeof GameHudComponent; NpcDialogue: typeof NpcDialogueComponent } | null>(null);

  const [gameState, setGameState] = useState<GameScreenState>('TITLE_MENU');
  const [hud, setHud] = useState<HudSnapshot>(DEFAULT_HUD);
  const [activeModal, setActiveModal] = useState<ActiveModalType>(null);
  const [inspectedOpponent,setInspectedOpponent]=useState<number|null>(null);
  const [practiceSetupOpen,setPracticeSetupOpen]=useState(false);
  const closePracticeSetup=useCallback(()=>setPracticeSetupOpen(false),[]);
  const [towerSetupOpen, setTowerSetupOpen] = useState(false);
  const closeTowerSetup = useCallback(() => setTowerSetupOpen(false), []);
  const introOpen = useRef(false);
  const advanceNpc = useRef<(() => void) | null>(null);
  const [introAnchor, setIntroAnchor] = useState<{ id: NpcId; name: string; line: string; mode: NpcDialogueMode } | null>(null);
  const closeIntro = useCallback(() => {
    introOpen.current = false;
    setIntroAnchor(null);
  }, []);
  const openNpcMenu = useCallback(() => {
    const shop=nearbyShopModal(engineRef.current);
    closeIntro();
    if (shop) setActiveModal(shop);
  }, [closeIntro]);
  const claimIntroGift = useCallback(() => engineRef.current?.finishAreliaIntro() ?? false, []);
  const [meleeTargeting, setMeleeTargeting] = useState(loadMeleeTargeting);
  const handleMeleeTargeting = (enabled: boolean) => {
    setMeleeTargeting(enabled);
    saveMeleeTargeting(enabled);
    engineRef.current?.setMeleeTargetingEnabled(enabled);
  };
  const [autoAttackOnFocus, setAutoAttackOnFocus] = useState(loadAutoAttackOnFocus);
  const handleAutoAttackOnFocus = (enabled: boolean) => {
    setAutoAttackOnFocus(enabled);
    saveAutoAttackOnFocus(enabled);
    engineRef.current?.setAutoAttackOnFocus(enabled);
  };
  const handleOpenNearbyShop = useCallback(() => {
    const shop = nearbyShopModal(engineRef.current);
    if (shop) setActiveModal(shop);
  }, []);
  const [muted, setMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState(() => soundFX.getVolume());
  const handleVolume = (value: number) => {
    soundFX.setVolume(value);
    setVolume(soundFX.getVolume());
    saveGameVolume(soundFX.getVolume());
  };
  const [channelVolumes, setChannelVolumes] = useState(() => ({
    sfx: soundFX.getChannelVolume('sfx'),
    voice: soundFX.getChannelVolume('voice'),
  }));
  const handleChannelVolume = (channel: AudioChannel, value: number) => {
    soundFX.setChannelVolume(channel, value);
    const normalized = soundFX.getChannelVolume(channel);
    setChannelVolumes(previous => ({ ...previous, [channel]: normalized }));
    saveChannelVolume(channel, normalized);
  };
  const [existingSave, setExistingSave] = useState<PlayerSaveData | null>(() => loadSaveData());
  const [loadingEntry, setLoadingEntry] = useState<(EntryProgress & { mode: 'story' | 'dev' | 'practice' }) | null>(null);
  const [bossRushOpen, setBossRushOpen] = useState(false);
  const [runeModalOpen, setRuneModalOpen] = useState(false);
  const [selectedRune, setSelectedRune] = useState<KeystoneRuneId>(() => loadKeystoneRune());
  const handleSelectRune = useCallback((id: KeystoneRuneId) => {
    setSelectedRune(id);
    saveKeystoneRune(id);
    engineRef.current?.setKeystoneRune(id);
  }, []);
  const entryRequest = useRef<AbortController | null>(null);
  const [entryError, setEntryError] = useState(false);
  const [runtimeError,setRuntimeError]=useState(false);
  useEffect(() => {
    // Fast Refresh preserves React state, but the old engine is destroyed by
    // the cleanup below. Never leave a live-looking bag over a dead session.
    if(!engineRef.current && (gameState!=='TITLE_MENU'||loadingEntry!==null)){
      setGameState('TITLE_MENU');setActiveModal(null);setLoadingEntry(null);
      setHud(DEFAULT_HUD);setExistingSave(loadSaveData());closeIntro();
    }
    return ()=>{
      entryRequest.current?.abort();entryRequest.current=null;
      engineRef.current?.destroy();engineRef.current=null;
    };
  }, []);


  useEffect(() => {
    // Safari/iOS only allows audio playback after a real user gesture. Unlock it
    // before the game loop tries to emit combat sounds from its animation frame.
    const unlockAudio = () => soundFX.unlockFromUserGesture();
    window.addEventListener('pointerdown', unlockAudio, { capture: true, once: true });
    window.addEventListener('touchstart', unlockAudio, { capture: true, once: true, passive: true });
    window.addEventListener('keydown', unlockAudio, { capture: true, once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio, true);
      window.removeEventListener('touchstart', unlockAudio, true);
      window.removeEventListener('keydown', unlockAudio, true);
    };
  }, []);

  const createEngine = useCallback((Engine: typeof YasuoGameEngine) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const engine = new Engine(canvas, {
      onHudUpdate: (snapshot) => setHud(snapshot),
      onFatalError:()=>setRuntimeError(true),
      onGameStateChange: (nextState) => {
        setGameState(nextState);
        if (nextState !== 'PLAYING') closeIntro();
        if (nextState === 'TITLE_MENU') {
          setExistingSave(loadSaveData());
          setActiveModal(null);
        } else if (nextState === 'PAUSED' || nextState === 'GAME_OVER' || nextState === 'VICTORY') {
          setActiveModal(null);
        }
      },
      onOpenNpc: (npcId, needsIntro) => {
        if (introOpen.current) return;
        const npc = engine.getNpcDialogue(npcId);
        if (!npc) return;
        const mode = needsIntro ? 'intro' : 'merchant';
        const line = npc.line;
        introOpen.current = true;
        setIntroAnchor({ id: npcId, ...npc, mode, line });
      },
      onToggleMap: () => {
        if (introOpen.current) return;
        setActiveModal((prev) => (prev === 'WORLD_MAP' ? null : 'WORLD_MAP'));
      },
      onOpenNearbyShop: handleOpenNearbyShop,
      onToggleBag: () => {
        if (introOpen.current) return;
        setActiveModal((prev) => (prev === 'PLAYER_STATS' ? null : 'PLAYER_STATS'));
      },
    });

    engineRef.current = engine;
    engine.startLoop();

    return engine;
  }, [closeIntro, handleOpenNearbyShop]);

  useEffect(() => {
    engineRef.current?.setInputPaused(modalBlocksGameplay(activeModal, loadingEntry !== null));
    if (activeModal) closeIntro();
    if (!activeModal) return;

    const onEsc = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        // Shops are live overlays: Escape closes the shop, not the game.
        if (isShopModal(activeModal)) {
          e.preventDefault();
          e.stopImmediatePropagation();
          if (e.repeat) return;
        }
        setActiveModal(null);
      }
    };
    const capture = isShopModal(activeModal);
    window.addEventListener('keydown', onEsc, capture);
    return () => window.removeEventListener('keydown', onEsc, capture);
  }, [activeModal, closeIntro, loadingEntry !== null]);
  // The engine emits a fresh HUD every 65ms while playing. Validate against
  // current coordinates/combat status, not the snapshot taken when opening.
  const distantShop = isShopModal(activeModal) &&
    (gameState !== 'PLAYING' || !canKeepShopOpen(activeModal, engineRef.current));
  useEffect(() => {
    if (distantShop) setActiveModal(previous => previous === activeModal ? null : previous);
  }, [distantShop, activeModal]);
  const missingOpponent=activeModal==='OPPONENT_STATS'&&(hud.activeBoss?.uid!==inspectedOpponent||!hud.activeBoss||gameState!=='PLAYING');
  useEffect(()=>{if(missingOpponent)setActiveModal(previous=>previous==='OPPONENT_STATS'?null:previous);},[missingOpponent]);
  const visibleModal = distantShop||missingOpponent ? null : activeModal;
  const npcAnchor = introAnchor && engineRef.current?.getNpcDialogue(introAnchor.id, true);
  const closeDistantNpc = introAnchor !== null && !npcAnchor;
  useEffect(() => { if (closeDistantNpc) closeIntro(); }, [closeDistantNpc, closeIntro]);

  const handleOpenAudio = useCallback(() => setActiveModal('AUDIO'), []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundFX.toggleMute();
    setMuted(nextMuted);
  }, []);

  const beginEntry = useCallback((kind: 'continue' | 'new' | 'dev' | 'practice' | 'bossrush', practice?: PracticeConfig, bossRushCfg?: { champion: ChampionKind; pack: BossRushPack }) => {
    if (entryRequest.current) return;
    setEntryError(false);
    // Safari requires this call inside the Start/Dev click, not after a Promise.
    soundFX.unlockFromUserGesture();
    const controller = new AbortController();
    entryRequest.current = controller;
    const mode=kind==='practice'?'practice':kind==='dev'||kind==='bossrush'?'dev':'story';
    const continuedSave=kind==='continue'?loadSaveData():null;
    const region = kind === 'dev' || kind==='practice' || kind==='bossrush' ? 'ionia_village' : continuedSave?.currentRegion ?? 'wasteland_prologue';
    setActiveModal(null);setPracticeSetupOpen(false);setBossRushOpen(false);
    const jobs = [
      // The visual module imports renderers and sprite definitions. Keep all of that
      // off the title path; the same bounded entry deadline covers its lazy import.
      async (signal: AbortSignal) => {
        const { getEntryVisuals } = await import('./game/systems/entryAssets');
        if (signal.aborted) return;
        await Promise.allSettled(getEntryVisuals(region, kind === 'dev'||kind==='practice').map(job =>
          Promise.resolve().then(() => job(signal))));
      },
      async () => { const champion=practice?.player.champion??continuedSave?.campaignChampion??'yasuo'; if(champion==='yasuo'||champion==='yone')await soundFX.prepareChampionAudio(champion);else soundFX.preloadChampionGameAudio(champion); },
    ];
    if (!gameplayUiRef.current) jobs.unshift(async signal => {
      const [{ GameHud }, { NpcDialogue }] = await Promise.all([
        import('./components/GameHud'),
        import('./components/NpcDialogue'),
      ]);
      if (!signal.aborted) gameplayUiRef.current = { GameHud, NpcDialogue };
    });
    // The entry screen prepares optional art and the required game code in parallel.
    let Engine: typeof YasuoGameEngine | undefined;
    if (!engineRef.current) jobs.unshift(async signal => {
      const module = await import('./game/engine');
      if (!signal.aborted) Engine = module.YasuoGameEngine;
    });
    void prepareEntryAssets(jobs, progress => setLoadingEntry({ ...progress, mode }), 5500, controller.signal)
      .finally(() => {
        if (controller.signal.aborted || entryRequest.current !== controller) return;
        entryRequest.current = null;
        setLoadingEntry(null);
        if (!gameplayUiRef.current) { setEntryError(true); return; }
        const engine = engineRef.current ?? (Engine ? createEngine(Engine) : null);
        if (!engine) { setEntryError(true); return; }
        if(kind==='bossrush'&&bossRushCfg)engine.startBossRush(bossRushCfg.champion,bossRushCfg.pack);
        else if(kind==='practice'&&practice)engine.startPracticeMode(practice);
        else if (kind === 'dev') engine.startDevMode();
        else if (kind === 'new') engine.startNewGame();
        else engine.startOrContinueGame();
      });
  }, [createEngine]);

  const handleStartContinue = useCallback(() => beginEntry('continue'), [beginEntry]);
  const handleNewGame = useCallback(() => {
    if (existingSave || loadSaveData() || gameState !== 'TITLE_MENU') {
      setActiveModal('CONFIRM_NEW_GAME');
      return;
    }
    beginEntry('new');
  }, [beginEntry,existingSave,gameState]);
  const confirmNewGame = useCallback(() => beginEntry('new'), [beginEntry]);
  const handleStartDevMode = useCallback(() => beginEntry('dev'), [beginEntry]);
  const handleStartPractice=useCallback((config:PracticeConfig)=>beginEntry('practice',config),[beginEntry]);

  const handleStartTower = useCallback((champion: ChampionKind) => {
    if (entryRequest.current) return;
    setEntryError(false);
    soundFX.unlockFromUserGesture();
    const controller = new AbortController();
    entryRequest.current = controller;
    setActiveModal(null);
    setTowerSetupOpen(false);
    setPracticeSetupOpen(false);
    const jobs = [
      async (signal: AbortSignal) => {
        const { getEntryVisuals } = await import('./game/systems/entryAssets');
        if (signal.aborted) return;
        await Promise.allSettled(getEntryVisuals('ionia_village', true).map((job) => Promise.resolve().then(() => job(signal))));
      },
      async () => {
        if (champion === 'yasuo' || champion === 'yone') await soundFX.prepareChampionAudio(champion);
        else soundFX.preloadChampionGameAudio(champion);
      },
    ];
    if (!gameplayUiRef.current) jobs.unshift(async (signal) => {
      const [{ GameHud }, { NpcDialogue }] = await Promise.all([
        import('./components/GameHud'),
        import('./components/NpcDialogue'),
      ]);
      if (!signal.aborted) gameplayUiRef.current = { GameHud, NpcDialogue };
    });
    let Engine: typeof YasuoGameEngine | undefined;
    if (!engineRef.current) jobs.unshift(async (signal) => {
      const module = await import('./game/engine');
      if (!signal.aborted) Engine = module.YasuoGameEngine;
    });
    void prepareEntryAssets(jobs, (progress) => setLoadingEntry({ ...progress, mode: 'practice' }), 5500, controller.signal)
      .finally(() => {
        if (controller.signal.aborted || entryRequest.current !== controller) return;
        entryRequest.current = null;
        setLoadingEntry(null);
        if (!gameplayUiRef.current) { setEntryError(true); return; }
        const engine = engineRef.current ?? (Engine ? createEngine(Engine) : null);
        if (!engine) { setEntryError(true); return; }
        engine.startHextechTower(champion);
      });
  }, [createEngine]);

  useEffect(() => {
    if (gameState !== 'TITLE_MENU' || activeModal !== null || loadingEntry || practiceSetupOpen || towerSetupOpen) return;
    const onTitleKey = (event: KeyboardEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const interactive = Boolean(target?.closest(
        'button, a[href], input, select, textarea, summary, [contenteditable]:not([contenteditable="false"]), [role="button"], [role="link"], [role="slider"]',
      ));
      if (!isTitleStartShortcut(event, interactive)) return;
      event.preventDefault();
      handleStartContinue();
    };
    window.addEventListener('keydown', onTitleKey);
    return () => window.removeEventListener('keydown', onTitleKey);
  }, [gameState, activeModal, loadingEntry, handleStartContinue, practiceSetupOpen, towerSetupOpen]);

  const handlePause = useCallback(() => {
    setActiveModal(null);
    engineRef.current?.setGameState('PAUSED');
  }, []);

  const handleResume = useCallback(() => {
    setActiveModal(null);
    engineRef.current?.setGameState('PLAYING');
  }, []);

  const handleRestart = handleNewGame;

  const handleRespawn = useCallback(() => {
    setActiveModal(null);
    try{engineRef.current?.respawnInVillage();}
    catch(error){console.error('Runeterra respawn recovery:',error);engineRef.current?.destroy();engineRef.current=null;setRuntimeError(true);}
  }, []);

  const handleReturnTitle = useCallback(() => {
    setActiveModal(null);
    engineRef.current?.setGameState('TITLE_MENU');
  }, []);

  const handleTriggerSkill = useCallback(
    (skill: 'Q' | 'W' | 'E' | 'R' | 'HP' | 'MP' | 'INTERACT') => {
      if (skill === 'INTERACT' && advanceNpc.current) advanceNpc.current();
      else engineRef.current?.triggerSkillFromUi(skill);
    },
    []
  );

  const handleTouchKey = useCallback((code: string, down: boolean) => {
    engineRef.current?.setTouchKey(code, down);
  }, []);

  // Guard every mutation too: the player can leave range between HUD frames.
  const trade = (action: (engine:YasuoGameEngine) => {ok:boolean;message:string}) => {
    const engine = engineRef.current;
    return guardedShopTrade(activeModal, engine, () => engine
      ? action(engine) : {ok:false,message:'Cửa hàng chưa sẵn sàng.'});
  };

  const handleTravelRegion = useCallback((regionId: RegionId) => {
    return engineRef.current?.travelToRegion(regionId) || false;
  }, []);

  const GameHud = gameplayUiRef.current?.GameHud;
  const NpcDialogue = gameplayUiRef.current?.NpcDialogue;

  if(runtimeError)return <GameRecovery/>;
  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#070b14]">
      {/* Isolated 60fps Game Viewport */}
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
      />

      {loadingEntry && <GameLoadingScreen {...loadingEntry} />}
      {entryError && !loadingEntry && (
        <p role="alert" className="fixed inset-x-4 top-20 z-50 mx-auto max-w-md rounded border border-red-300/40 bg-slate-900 px-4 py-3 text-sm text-red-200">
          Không tải được game. Hãy thử lại hoặc tải lại trang.
        </p>
      )}

      {!loadingEntry && gameState === 'TITLE_MENU' && (
        <div className="fixed inset-0 z-20">
          <TitleScreen
            existingSave={existingSave}
            muted={muted}
            onOpenAudio={handleOpenAudio}
            onStartContinue={handleStartContinue}
            onNewGame={handleNewGame}
            onStartDevMode={handleStartDevMode}
            onOpenPractice={()=>setPracticeSetupOpen(true)}
            onOpenTower={()=>setTowerSetupOpen(true)}
            onOpenBossRush={()=>setBossRushOpen(true)}
            onOpenRunes={()=>setRuneModalOpen(true)}
          />
        </div>
      )}

      {!loadingEntry&&gameState==='TITLE_MENU'&&bossRushOpen&&(
        <Suspense fallback={null}>
          <BossRushModal
            mode="setup"
            onStart={(champ, pack: BossRushPack) => beginEntry('bossrush', undefined, { champion: champ, pack })}
            onClose={() => setBossRushOpen(false)}
          />
        </Suspense>
      )}

      {!loadingEntry&&gameState!=='TITLE_MENU'&&hud.bossRush&&(hud.bossRush.phase==='victory'||hud.bossRush.phase==='defeat')&&(
        <Suspense fallback={null}>
          <BossRushModal
            mode="summary"
            summary={hud.bossRush}
            onStart={(champ, pack: BossRushPack) => engineRef.current?.startBossRush(champ, pack)}
            onClose={() => engineRef.current?.exitBossRush()}
            onExitRun={() => engineRef.current?.exitBossRush()}
          />
        </Suspense>
      )}

      {!loadingEntry&&runeModalOpen&&(
        <Suspense fallback={null}>
          <RuneLoadoutModal selected={selectedRune} onSelect={handleSelectRune} onClose={()=>setRuneModalOpen(false)} />
        </Suspense>
      )}

      {!loadingEntry&&gameState==='TITLE_MENU'&&practiceSetupOpen&&<Suspense fallback={null}><PracticeSetup onStart={handleStartPractice} onClose={closePracticeSetup}/></Suspense>}
      {!loadingEntry && gameState === 'TITLE_MENU' && towerSetupOpen && (
        <Suspense fallback={null}>
          <HextechTowerSetup onStart={handleStartTower} onClose={closeTowerSetup} />
        </Suspense>
      )}
      {!loadingEntry && gameState === 'PLAYING' && hud.hextechTower && (
        <Suspense fallback={null}>
          <HextechTowerOverlay
            tower={hud.hextechTower}
            onPickAugment={(id) => engineRef.current?.pickTowerAugment(id)}
            onReroll={() => engineRef.current?.rerollTowerAugments()}
            onBuyItem={(gearId) => engineRef.current?.buyTowerShopItem(gearId)}
            onContinueShop={() => engineRef.current?.continueTowerAfterShop()}
            onRestart={() => engineRef.current?.startHextechTower(hud.hextechTower!.champion)}
            onExit={handleReturnTitle}
          />
        </Suspense>
      )}

      {!loadingEntry && gameState !== 'TITLE_MENU' && GameHud && (
        <GameHud
          hud={hud}
          onPause={handlePause}
          onExitRace={()=>engineRef.current?.exitKennenRace()}
          onOpenMap={() => {if(!hud.isPracticeMode)setActiveModal((prev) => (prev === 'WORLD_MAP' ? null : 'WORLD_MAP'));}}
          onOpenStats={() => setActiveModal((prev) => (prev === 'PLAYER_STATS' ? null : 'PLAYER_STATS'))}
          onInspectOpponent={uid=>{if(gameState==='PLAYING'&&hud.activeBoss?.uid===uid){setInspectedOpponent(uid);setActiveModal('OPPONENT_STATS');}}}
          onOpenNearbyShop={handleOpenNearbyShop}
          onOpenQuestLog={() => setActiveModal((prev) => (prev === 'QUEST_LOG' ? null : 'QUEST_LOG'))}
          onTriggerSkill={handleTriggerSkill}
          onCycleTarget={() => engineRef.current?.cycleBasicTarget()}
          onTouchKey={handleTouchKey}
        />
      )}

      {!loadingEntry && gameState === 'PLAYING' && hud.isDevMode && !hud.isPracticeMode && !hud.hextechTower && (
        <Suspense fallback={null}>
        <DevPanel
          hud={hud}
          onSelectUnit={(unit: DevUnitKind) => engineRef.current?.selectDevUnit(unit)}
          onSpawnUnit={() => engineRef.current?.spawnDevSelectedEnemy()}
          onSpawnPracticeLine={(count) => engineRef.current?.spawnDevPracticeLine(count)}
          onClearUnits={() => engineRef.current?.clearDevEnemies()}
          onTriggerAttack={() => engineRef.current?.triggerDevUnitAttack()}
          onSelectAnimation={(anim) => engineRef.current?.setDevAnimation(anim)}
          onUpdateConfig={(opts) => engineRef.current?.setDevConfig(opts)}
          onResetPlayer={() => engineRef.current?.resetDevPlayerState()}
          onClearLogs={() => engineRef.current?.clearDevLogs()}
          onPanelVisibilityChange={(visible) => engineRef.current?.setDevPanelOpen(visible)}
          onExitDevMode={handleReturnTitle}
        />
        </Suspense>
      )}

      {NpcDialogue && introAnchor && npcAnchor && !activeModal && gameState === 'PLAYING' && (
        <NpcDialogue
          anchor={npcAnchor} advanceRef={advanceNpc} mode={introAnchor.mode} speaker={introAnchor.name} line={introAnchor.line}
          onClaim={claimIntroGift} onClose={closeIntro} onMenu={openNpcMenu} canOpenShop={['merchant_arelia','merchant_hayun','merchant_shen','merchant_irelia'].includes(introAnchor.id)}
        />
      )}

      <Suspense fallback={null}>
      {(visibleModal !== null || gameState === 'PAUSED' || gameState === 'GAME_OVER' || gameState === 'VICTORY') && <GameModals
        gameState={gameState}
        activeModal={visibleModal}
        hud={hud}
        muted={muted}
        onToggleMute={handleToggleMute}
        volume={volume}
        onVolume={handleVolume}
        channelVolumes={channelVolumes}
        onChannelVolume={handleChannelVolume}
        meleeTargeting={meleeTargeting}
        onMeleeTargeting={handleMeleeTargeting}
        autoAttackOnFocus={autoAttackOnFocus}
        onAutoAttackOnFocus={handleAutoAttackOnFocus}
        onOpenSettings={handleOpenAudio}
        onCloseModal={() => setActiveModal(null)}
        onResume={handleResume}
        onRestart={handleRestart}
        onConfirmNewGame={confirmNewGame}
        onRespawn={handleRespawn}
        onReturnTitle={handleReturnTitle}
        onBuyPotion={(type)=>trade(engine=>engine.buyPotion(type))}
        onSellShopItem={(item,quantity)=>trade(engine=>engine.sellShopItem(item,quantity))}
        onBuyTrial={()=>trade(engine=>engine.buyTrialCard())}
        onTrial={(champion)=>{
          const result=engineRef.current?.startChampionTrial(champion)??{ok:false,message:'Chưa sẵn sàng.'};
          if (result.ok) setActiveModal(null);
          return result;
        }}
        onBagAction={(id,action)=>engineRef.current?.actOnBag(id,action)??{ok:false,message:'Ba lô chưa sẵn sàng.'}}
        onBuyIoniaGear={(key)=>trade(engine=>engine.buyIoniaGear(key))}
        onUpgradeHpPotion={()=>trade(engine=>engine.upgradeHpPotion())}
        onUpgradeManaPotion={()=>trade(engine=>engine.upgradeManaPotion())}
        onTravelRegion={handleTravelRegion}
      />}
      </Suspense>
    </main>
  );
}
