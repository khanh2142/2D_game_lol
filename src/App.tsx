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
import { EMPTY_PVP_INPUT, clonePvpInput, type PvpConfig, type PvpInputState, type PvpLobbyState, type PvpTransportMode } from './game/systems/pvpTypes';
import { SOLO_SCREEN_KEYMAP, readPvpInput } from './game/systems/pvpController';
import type { PvpTransport } from './game/systems/pvpTransport';
import { soundFX } from './game/audio';
import type { YasuoGameEngine } from './game/engine';
import { loadAutoAttackOnFocus, loadMeleeTargeting, saveAutoAttackOnFocus, saveChannelVolume, saveGameVolume, saveMeleeTargeting, type AudioChannel } from './game/settings';
import { loadSaveData } from './game/save';
import { DevUnitKind, GameScreenState, HudSnapshot, NpcId, PlayerSaveData, RegionId } from './game/types';
import { CHAMPION_BASE_STATS, Q3_MIN_COOLDOWN, SWEEPING_BLADE } from './game/worldData';

const PracticeSetup=lazy(()=>import('./components/PracticeSetup').then(mod=>({default:mod.PracticeSetup})));
const DevPanel = lazy(() => import('./components/DevPanel').then(mod => ({default: mod.DevPanel})));
const GameModals = lazy(() => import('./components/GameModals').then(mod => ({default: mod.GameModals})));
const PvpLobbyModal = lazy(() => import('./components/PvpLobbyModal').then(mod => ({ default: mod.PvpLobbyModal })));
const PvpHud = lazy(() => import('./components/PvpHud').then(mod => ({ default: mod.PvpHud })));

const DEFAULT_PVP_LOBBY: PvpLobbyState = {
  level: 30,
  format: 3,
  p1: { champion: 'yasuo', preset: 'high', gear: {} },
  p2: { champion: 'zed', preset: 'high', gear: {} },
};

function readInitialPvpParams(): { room: string; relay: string } {
  if (typeof window === 'undefined') return { room: '', relay: '' };
  const params = new URLSearchParams(window.location.search);
  return {
    room: (params.get('pvpRoom') ?? '').trim().toUpperCase(),
    relay: (params.get('relay') ?? '').trim(),
  };
}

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
  const [practiceSetupOpen,setPracticeSetupOpen]=useState(false);
  const closePracticeSetup=useCallback(()=>setPracticeSetupOpen(false),[]);
  const initialPvpParams = useRef(readInitialPvpParams());
  const [pvpLobbyOpen, setPvpLobbyOpen] = useState(() => Boolean(initialPvpParams.current.room || initialPvpParams.current.relay));
  const [pvpTransport, setPvpTransport] = useState<PvpTransport | null>(null);
  const pvpTransportRef = useRef<PvpTransport | null>(null);
  const [pvpNetRole, setPvpNetRole] = useState<'host' | 'guest' | null>(null);
  const pvpNetRoleRef = useRef<'host' | 'guest' | null>(null);
  const [pvpNetMode, setPvpNetMode] = useState<PvpTransportMode>('lan');
  const [pvpLobbyState, setPvpLobbyState] = useState<PvpLobbyState>(DEFAULT_PVP_LOBBY);
  const pvpLobbyRef = useRef<PvpLobbyState>(DEFAULT_PVP_LOBBY);
  pvpLobbyRef.current = pvpLobbyState;
  const guestHeldKeysRef = useRef<Set<string>>(new Set());
  const guestTouchInputRef = useRef<PvpInputState>({ ...EMPTY_PVP_INPUT });
  const guestSeqRef = useRef(0);
  const lastGuestInputJsonRef = useRef('');
  const pvpActiveRef = useRef(false);
  pvpActiveRef.current = Boolean(hud.pvp) && gameState === 'PLAYING';
  const closePvpLobby = useCallback(() => setPvpLobbyOpen(false), []);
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
  const entryRequest = useRef<AbortController | null>(null);
  const [entryError, setEntryError] = useState(false);
  useEffect(() => {
    // Fast Refresh preserves React state, but the old engine is destroyed by
    // the cleanup below. Never leave a live-looking bag over a dead session.
    if(!engineRef.current && (gameState!=='TITLE_MENU'||loadingEntry!==null)){
      setGameState('TITLE_MENU');setActiveModal(null);setLoadingEntry(null);
      setHud(DEFAULT_HUD);setExistingSave(loadSaveData());closeIntro();
    }
    return ()=>{
      entryRequest.current?.abort();entryRequest.current=null;
      pvpTransportRef.current?.close();pvpTransportRef.current=null;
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
  const visibleModal = distantShop ? null : activeModal;
  const npcAnchor = introAnchor && engineRef.current?.getNpcDialogue(introAnchor.id, true);
  const closeDistantNpc = introAnchor !== null && !npcAnchor;
  useEffect(() => { if (closeDistantNpc) closeIntro(); }, [closeDistantNpc, closeIntro]);

  const handleOpenAudio = useCallback(() => setActiveModal('AUDIO'), []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundFX.toggleMute();
    setMuted(nextMuted);
  }, []);

  const beginEntry = useCallback((kind: 'continue' | 'new' | 'dev' | 'practice',practice?:PracticeConfig) => {
    if (entryRequest.current) return;
    setEntryError(false);
    // Safari requires this call inside the Start/Dev click, not after a Promise.
    soundFX.unlockFromUserGesture();
    const controller = new AbortController();
    entryRequest.current = controller;
    const mode=kind==='practice'?'practice':kind==='dev'?'dev':'story';
    const continuedSave=kind==='continue'?loadSaveData():null;
    const region = kind === 'dev' || kind==='practice' ? 'ionia_village' : continuedSave?.currentRegion ?? 'wasteland_prologue';
    setActiveModal(null);setPracticeSetupOpen(false);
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
        if(kind==='practice'&&practice)engine.startPracticeMode(practice);
        else if (kind === 'dev') engine.startDevMode();
        else if (kind === 'new') engine.startNewGame();
        else engine.startOrContinueGame();
      });
  }, [createEngine]);

  const beginPvpEntry = useCallback((config: PvpConfig) => {
    if (entryRequest.current) return;
    setEntryError(false);
    soundFX.unlockFromUserGesture();
    const controller = new AbortController();
    entryRequest.current = controller;
    setActiveModal(null);
    setPracticeSetupOpen(false);
    setPvpLobbyOpen(false);
    const jobs = [
      async (signal: AbortSignal) => {
        const { getEntryVisuals } = await import('./game/systems/entryAssets');
        if (signal.aborted) return;
        await Promise.allSettled(getEntryVisuals('ionia_village', true).map((job) =>
          Promise.resolve().then(() => job(signal))));
      },
      async () => {
        for (const champion of new Set([config.p1.champion, config.p2.champion])) {
          if (champion === 'yasuo' || champion === 'yone') await soundFX.prepareChampionAudio(champion);
          else soundFX.preloadChampionGameAudio(champion);
        }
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
        guestHeldKeysRef.current.clear();
        guestTouchInputRef.current = { ...EMPTY_PVP_INPUT };
        lastGuestInputJsonRef.current = '';
        if (config.role === 'guest') {
          engine.startPvpGuest(config);
        } else {
          engine.startPvpMatch(config);
        }
        engine.setPvpNetworkMeta({
          pingMs: pvpTransportRef.current?.getPingMs() ?? null,
          peerConnected: config.role === 'local' ? true : Boolean(pvpTransportRef.current),
        });
      });
  }, [createEngine]);
  const beginPvpEntryRef = useRef(beginPvpEntry);
  beginPvpEntryRef.current = beginPvpEntry;

  const disconnectPvp = useCallback(() => {
    pvpTransportRef.current?.close();
    pvpTransportRef.current = null;
    setPvpTransport(null);
    pvpNetRoleRef.current = null;
    setPvpNetRole(null);
    guestHeldKeysRef.current.clear();
    guestTouchInputRef.current = { ...EMPTY_PVP_INPUT };
  }, []);

  const handleAttachPvpTransport = useCallback((
    transport: PvpTransport,
    role: 'host' | 'guest',
    mode: PvpTransportMode,
  ) => {
    if (pvpTransportRef.current && pvpTransportRef.current !== transport) {
      pvpTransportRef.current.close();
    }
    pvpTransportRef.current = transport;
    setPvpTransport(transport);
    pvpNetRoleRef.current = role;
    setPvpNetRole(role);
    setPvpNetMode(mode);
  }, []);

  const handleUpdatePvpLobby = useCallback((lobby: PvpLobbyState) => {
    setPvpLobbyState(lobby);
    if (pvpTransportRef.current && pvpNetRoleRef.current === 'host') {
      pvpTransportRef.current.send({ type: 'lobby_state', lobby });
    }
  }, []);

  const handleStartLocalPvp = useCallback((config: PvpConfig) => {
    disconnectPvp();
    beginPvpEntry({ ...config, mode: 'local', role: 'local' });
  }, [beginPvpEntry, disconnectPvp]);

  const handleStartNetworkPvp = useCallback((config: PvpConfig) => {
    const transport = pvpTransportRef.current;
    if (!transport) return;
    const hostConfig: PvpConfig = { ...config, role: 'host' };
    transport.send({ type: 'match_start', config: { ...config, role: 'guest' } });
    beginPvpEntry(hostConfig);
  }, [beginPvpEntry]);

  const handlePvpRematch = useCallback(() => {
    const role = hud.pvp?.role;
    if (!role) return;
    if (role === 'guest') {
      pvpTransportRef.current?.send({ type: 'rematch' });
      return;
    }
    engineRef.current?.rematchPvp();
    if (role === 'host') {
      pvpTransportRef.current?.send({ type: 'rematch' });
      const snap = engineRef.current?.getPvpWorldSnapshot();
      if (snap) pvpTransportRef.current?.send({ type: 'state', snap });
    }
  }, [hud.pvp?.role]);

  const handlePvpBackToLobby = useCallback(() => {
    const role = hud.pvp?.role;
    if (role === 'host' || role === 'guest') {
      pvpTransportRef.current?.send({ type: 'back_to_lobby' });
    }
    setActiveModal(null);
    engineRef.current?.setGameState('TITLE_MENU');
    setPvpLobbyOpen(true);
  }, [hud.pvp?.role]);

  const handleExitPvp = useCallback(() => {
    disconnectPvp();
    setActiveModal(null);
    setPvpLobbyOpen(false);
    engineRef.current?.setGameState('TITLE_MENU');
  }, [disconnectPvp]);

  const handlePvpLocalInput = useCallback((action: keyof PvpInputState, down: boolean) => {
    const role = hud.pvp?.role;
    if (role === 'guest') {
      guestTouchInputRef.current = { ...guestTouchInputRef.current, [action]: down };
      const keyInput = readPvpInput(guestHeldKeysRef.current, SOLO_SCREEN_KEYMAP);
      const merged: PvpInputState = {
        left: keyInput.left || guestTouchInputRef.current.left,
        right: keyInput.right || guestTouchInputRef.current.right,
        jump: keyInput.jump || guestTouchInputRef.current.jump,
        drop: keyInput.drop || guestTouchInputRef.current.drop,
        basic: keyInput.basic || guestTouchInputRef.current.basic,
        q: keyInput.q || guestTouchInputRef.current.q,
        w: keyInput.w || guestTouchInputRef.current.w,
        e: keyInput.e || guestTouchInputRef.current.e,
        r: keyInput.r || guestTouchInputRef.current.r,
      };
      guestSeqRef.current += 1;
      pvpTransportRef.current?.send({ type: 'input', seq: guestSeqRef.current, input: merged });
      return;
    }
    const map: Record<keyof PvpInputState, string> = {
      left: 'ArrowLeft',
      right: 'ArrowRight',
      jump: 'Space',
      drop: 'MobileDrop',
      basic: 'MobileAttack',
      q: 'KeyQ',
      w: 'KeyW',
      e: 'KeyE',
      r: 'KeyR',
    };
    engineRef.current?.setTouchKey(map[action], down);
  }, [hud.pvp?.role]);

  // Wire PvP transport messages (lobby sync, input, snapshots, rematch, disconnect).
  useEffect(() => {
    if (!pvpTransport) return;
    const offMsg = pvpTransport.onMessage((msg) => {
      const role = pvpNetRoleRef.current;
      if (msg.type === 'peer_joined' && role === 'host') {
        pvpTransport.send({ type: 'lobby_state', lobby: pvpLobbyRef.current });
        engineRef.current?.setPvpNetworkMeta({ peerConnected: true });
      } else if (msg.type === 'lobby_state' && role === 'guest') {
        setPvpLobbyState(msg.lobby);
      } else if (msg.type === 'guest_pick' && role === 'host') {
        setPvpLobbyState((cur) => {
          const next = { ...cur, p2: msg.side };
          pvpTransport.send({ type: 'lobby_state', lobby: next });
          return next;
        });
      } else if (msg.type === 'match_start' && role === 'guest') {
        beginPvpEntryRef.current({ ...msg.config, role: 'guest' });
      } else if (msg.type === 'input' && role === 'host') {
        engineRef.current?.setRemoteP2Input(msg.input);
      } else if (msg.type === 'state' && role === 'guest') {
        engineRef.current?.applyRemotePvpSnapshot(msg.snap);
      } else if (msg.type === 'rematch') {
        engineRef.current?.rematchPvp();
        if (role === 'host') {
          pvpTransport.send({ type: 'rematch' });
          const snap = engineRef.current?.getPvpWorldSnapshot();
          if (snap) pvpTransport.send({ type: 'state', snap });
        }
      } else if (msg.type === 'back_to_lobby') {
        setActiveModal(null);
        engineRef.current?.setGameState('TITLE_MENU');
        setPvpLobbyOpen(true);
      }
    });
    const offStatus = pvpTransport.onStatus((status) => {
      if (status === 'connected') {
        engineRef.current?.setPvpNetworkMeta({ peerConnected: true });
        if (pvpNetRoleRef.current === 'host') {
          pvpTransport.send({ type: 'lobby_state', lobby: pvpLobbyRef.current });
        }
      } else if (status === 'disconnected' || status === 'error') {
        engineRef.current?.setPvpNetworkMeta({ peerConnected: false });
      }
    });
    return () => {
      offMsg();
      offStatus();
    };
  }, [pvpTransport]);

  // Host 45Hz snapshot broadcast + immediate round-result push + ping meta update.
  const pvpRoleActive = hud.pvp?.role;
  const pvpOutcomeKey = `${hud.pvp?.round ?? 0}:${hud.pvp?.roundWinner ?? 0}:${hud.pvp?.matchWinner ?? 0}`;
  useEffect(() => {
    if (!pvpTransport || pvpRoleActive !== 'host' || gameState !== 'PLAYING') return;
    const sendSnap = () => {
      const snap = engineRef.current?.getPvpWorldSnapshot();
      if (snap) pvpTransport.send({ type: 'state', snap });
    };
    sendSnap();
    const snapTimer = setInterval(sendSnap, 22);
    const metaTimer = setInterval(() => {
      engineRef.current?.setPvpNetworkMeta({ pingMs: pvpTransport.getPingMs() });
    }, 500);
    return () => {
      clearInterval(snapTimer);
      clearInterval(metaTimer);
    };
  }, [pvpTransport, pvpRoleActive, gameState]);

  useEffect(() => {
    if (!pvpTransport || pvpRoleActive !== 'host' || gameState !== 'PLAYING') return;
    const snap = engineRef.current?.getPvpWorldSnapshot();
    if (snap) pvpTransport.send({ type: 'state', snap });
  }, [pvpOutcomeKey, pvpTransport, pvpRoleActive, gameState]);

  // Guest input sender: immediate edge send + 50ms heartbeat + blur release guard.
  useEffect(() => {
    if (!pvpTransport || pvpRoleActive !== 'guest' || gameState !== 'PLAYING') return;
    const buildMerged = (): PvpInputState => {
      const k = readPvpInput(guestHeldKeysRef.current, SOLO_SCREEN_KEYMAP);
      const t = guestTouchInputRef.current;
      return {
        left: k.left || t.left,
        right: k.right || t.right,
        jump: k.jump || t.jump,
        drop: k.drop || t.drop,
        basic: k.basic || t.basic,
        q: k.q || t.q,
        w: k.w || t.w,
        e: k.e || t.e,
        r: k.r || t.r,
      };
    };
    const sendInput = (force = false) => {
      const input = buildMerged();
      const json = JSON.stringify(input);
      if (!force && json === lastGuestInputJsonRef.current) return;
      lastGuestInputJsonRef.current = json;
      guestSeqRef.current += 1;
      pvpTransport.send({ type: 'input', seq: guestSeqRef.current, input: clonePvpInput(input) });
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.closest?.('input, textarea, select')) return;
      if (e.code in SOLO_SCREEN_KEYMAP) {
        e.preventDefault();
        guestHeldKeysRef.current.add(e.code);
        sendInput(false);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (guestHeldKeysRef.current.delete(e.code)) {
        sendInput(false);
      }
    };
    const onBlur = () => {
      guestHeldKeysRef.current.clear();
      guestTouchInputRef.current = { ...EMPTY_PVP_INPUT };
      sendInput(true);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    const heartbeat = setInterval(() => sendInput(true), 50);
    const metaTimer = setInterval(() => {
      engineRef.current?.setPvpNetworkMeta({ pingMs: pvpTransport.getPingMs() });
    }, 500);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      clearInterval(heartbeat);
      clearInterval(metaTimer);
    };
  }, [pvpTransport, pvpRoleActive, gameState]);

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

  useEffect(() => {
    if (gameState !== 'TITLE_MENU' || activeModal !== null || loadingEntry || practiceSetupOpen || pvpLobbyOpen) return;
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
  }, [gameState, activeModal, loadingEntry, handleStartContinue, practiceSetupOpen, pvpLobbyOpen]);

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
    engineRef.current?.respawnInVillage();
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
            onOpenPvp={()=>setPvpLobbyOpen(true)}
          />
        </div>
      )}

      {!loadingEntry&&gameState==='TITLE_MENU'&&practiceSetupOpen&&<Suspense fallback={null}><PracticeSetup onStart={handleStartPractice} onClose={closePracticeSetup}/></Suspense>}

      {!loadingEntry && gameState === 'TITLE_MENU' && pvpLobbyOpen && (
        <Suspense fallback={null}>
          <PvpLobbyModal
            initialRoomCode={initialPvpParams.current.room}
            initialRelayUrl={initialPvpParams.current.relay}
            activeTransport={pvpTransport}
            activeRole={pvpNetRole}
            activeMode={pvpNetMode}
            activeLobby={pvpLobbyState}
            onStartLocal={handleStartLocalPvp}
            onAttachTransport={handleAttachPvpTransport}
            onUpdateLobby={handleUpdatePvpLobby}
            onStartNetworkMatch={handleStartNetworkPvp}
            onDisconnect={disconnectPvp}
            onClose={closePvpLobby}
          />
        </Suspense>
      )}

      {!loadingEntry && gameState !== 'TITLE_MENU' && hud.pvp && (
        <Suspense fallback={null}>
          <PvpHud
            pvp={hud.pvp}
            onRematch={handlePvpRematch}
            onBackToLobby={handlePvpBackToLobby}
            onExit={handleExitPvp}
            onLocalInput={hud.pvp.role === 'local' ? undefined : handlePvpLocalInput}
          />
        </Suspense>
      )}

      {!loadingEntry && gameState !== 'TITLE_MENU' && !hud.pvp && GameHud && (
        <GameHud
          hud={hud}
          onPause={handlePause}
          onExitRace={()=>engineRef.current?.exitKennenRace()}
          onOpenMap={() => {if(!hud.isPracticeMode)setActiveModal((prev) => (prev === 'WORLD_MAP' ? null : 'WORLD_MAP'));}}
          onOpenStats={() => setActiveModal((prev) => (prev === 'PLAYER_STATS' ? null : 'PLAYER_STATS'))}
          onOpenNearbyShop={handleOpenNearbyShop}
          onOpenQuestLog={() => setActiveModal((prev) => (prev === 'QUEST_LOG' ? null : 'QUEST_LOG'))}
          onTriggerSkill={handleTriggerSkill}
          onCycleTarget={() => engineRef.current?.cycleBasicTarget()}
          onTouchKey={handleTouchKey}
        />
      )}

      {!loadingEntry && gameState === 'PLAYING' && hud.isDevMode && !hud.isPracticeMode && (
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
