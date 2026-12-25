import { clearYoneCombat } from '../champions/yoneCombat';
import { createZedState } from '../champions/zedCombat';
import { resetAllyChampionState } from '../champions/ioniaAlliesCombat';
import { createInitialSave } from '../save';
import type { ChampionKind, EnemyEntity, EnemyKind, RegionId } from '../types';
import { ENEMY_TEMPLATES, REGIONS } from '../worldData';
import { spawnBurst, spawnFloatingText, resetPlayerCombatState } from './combat';
import type { GameEngineContext } from './context';
import { switchDevChampion } from './devSandbox';
import { IONIA_GEAR, IONIA_GEAR_IDS, canEquipIoniaGear, isIoniaGearActive, isStackableGear, gearCount, type IoniaGear } from './ioniaGear';
import { spawnEnemyFromTemplate } from './enemies';
import type {
  HextechAugmentDef,
  HextechAugmentId,
  HextechTowerHudState,
  HextechTowerRecord,
  HextechTowerShopOffer,
} from './hextechTowerTypes';

export const HEXTECH_TOWER_STORAGE_KEY = 'runeterra_hextech_tower_v1';
export const HEXTECH_TOWER_MAX_FLOORS = 10;
const TOWER_BOSSES: readonly EnemyKind[] = ['boss_darius', 'boss_ixtal_axiarch', 'boss_targon_guardian'];
const TOWER_CHAMPIONS: readonly ChampionKind[] = ['yasuo', 'yone', 'karma', 'shen', 'irelia', 'zed'];
const TOWER_REGIONS: readonly RegionId[] = [
  'ionia_village',
  'noxus_bastion',
  'piltover_harbor',
  'bilgewater_harbor',
  'freljord_tundra',
  'targon_summit',
];

export const HEXTECH_AUGMENTS: Record<HextechAugmentId, HextechAugmentDef> = {
  // 6 Universal Augments
  chain_lightning: {
    id: 'chain_lightning',
    tier: 'gold',
    title: 'Tia Sét Hextech',
    description: 'Đòn chí mạng hoặc kỹ năng nặng phóng sét lan sang 2 kẻ địch gần nhất (35% công kích).',
    color: '#38bdf8',
  },
  flame_trail: {
    id: 'flame_trail',
    tier: 'silver',
    title: 'Vệt Lửa Hỏa Ngục',
    description: 'Lướt hoặc nhảy để lại vụ nổ lửa nhỏ gây sát thương phép lên kẻ địch cạnh bên.',
    color: '#fb923c',
  },
  swift_reflex: {
    id: 'swift_reflex',
    tier: 'gold',
    title: 'Phản Xạ Sấm Sét',
    description: 'Né chuẩn / đỡ chuẩn giảm ngay 2s hồi chiêu Q/W/E và tăng tốc chạy 2,5 giây.',
    color: '#facc15',
  },
  third_strike_nova: {
    id: 'third_strike_nova',
    tier: 'prismatic',
    title: 'Vụ Nổ Nhịp Ba',
    description: 'Mỗi đòn đánh thường thứ 3 nổ diện rộng 165 px gây 85% công kích + SMPT sát thương phép.',
    color: '#c084fc',
  },
  executioner_feast: {
    id: 'executioner_feast',
    tier: 'silver',
    title: 'Tiệc Máu Kẻ Săn',
    description: 'Hạ gục mỗi kẻ địch hồi ngay 15% máu tối đa và tăng tốc chạy trong 3 giây.',
    color: '#4ade80',
  },
  iron_resolve: {
    id: 'iron_resolve',
    tier: 'prismatic',
    title: 'Ý Chí Thép',
    description: 'Tăng 20% máu tối đa; 30% sát thương nhận vào được chuyển thành đốt chậm không chí tử.',
    color: '#94a3b8',
  },

  // Yasuo (2)
  yasuo_twin_gale: {
    id: 'yasuo_twin_gale',
    tier: 'prismatic',
    title: 'Song Lốc Vô Song',
    description: 'Khi tung Q3 lốc, tự động phóng thêm 1 cơn lốc phụ đi ngược/chéo để quét sạch đấu trường.',
    champion: 'yasuo',
    color: '#67e8f9',
  },
  yasuo_wind_surge: {
    id: 'yasuo_wind_surge',
    tier: 'gold',
    title: 'Gió Cuốn Không Ngừng',
    description: 'Mỗi khi Q hoặc E trúng địch, giảm thêm 0,6s hồi chiêu W và R.',
    champion: 'yasuo',
    color: '#22d3ee',
  },

  // Yone (2)
  yone_soul_echo: {
    id: 'yone_soul_echo',
    tier: 'prismatic',
    title: 'Dư Âm Hồn Kiếm',
    description: 'Đòn đánh trong trạng thái E gây thêm 25% sát thương chuẩn bùng nổ.',
    champion: 'yone',
    color: '#fb7185',
  },
  yone_crimson_cleave: {
    id: 'yone_crimson_cleave',
    tier: 'gold',
    title: 'Huyết Trảm Hồi Sinh',
    description: 'Dùng W hoặc R trúng địch hồi lại 6% máu tối đa và rút ngắn 1s hồi chiêu Q.',
    champion: 'yone',
    color: '#f43f5e',
  },

  // Karma (2)
  karma_double_mantra: {
    id: 'karma_double_mantra',
    tier: 'prismatic',
    title: 'Kinh Chú Song Trùng',
    description: 'Kỹ năng dùng kèm Mantra giảm ngay 40% hồi chiêu Q/W/E và nổ thêm 1 vòng sóng phụ.',
    champion: 'karma',
    color: '#6ee7b7',
  },
  karma_resonant_ring: {
    id: 'karma_resonant_ring',
    tier: 'gold',
    title: 'Linh Trận Cộng Hưởng',
    description: 'Mỗi lần dùng R (Linh Trận) tự hồi thêm 1 cộng dồn Mantra và giảm 3s hồi chiêu R.',
    champion: 'karma',
    color: '#34d399',
  },

  // Shen (2)
  shen_spirit_bastion: {
    id: 'shen_spirit_bastion',
    tier: 'prismatic',
    title: 'Pháo Đài Kiếm Hồn',
    description: 'Tăng 25% máu tối đa và khi dùng W phát xung sóng hồi 20 Nội năng + sát thương quanh người.',
    champion: 'shen',
    color: '#a5b4fc',
  },
  shen_taunt_shock: {
    id: 'shen_taunt_shock',
    tier: 'gold',
    title: 'Chấn Động Vô Ảnh',
    description: 'Khiêu khích E gây thêm vụ nổ phép 12% máu tối đa và kéo dài choáng phá giáp boss.',
    champion: 'shen',
    color: '#818cf8',
  },

  // Irelia (2)
  irelia_blade_storm: {
    id: 'irelia_blade_storm',
    tier: 'prismatic',
    title: 'Bão Kiếm Thanh Tẩy',
    description: 'Q trúng địch luôn giảm 1,2s hồi chiêu E/R và bắn 1 lưỡi kiếm phụ sang mục tiêu cạnh bên.',
    champion: 'irelia',
    color: '#7dd3fc',
  },
  irelia_flawless_hold: {
    id: 'irelia_flawless_hold',
    tier: 'gold',
    title: 'Thủ Thế Hoàn Mỹ',
    description: 'Dùng W hoặc E làm choáng hồi lại 8% máu tối đa và nạp thêm 2 cộng dồn nội tại.',
    champion: 'irelia',
    color: '#38bdf8',
  },

  // Zed (2)
  zed_twin_shadow: {
    id: 'zed_twin_shadow',
    tier: 'prismatic',
    title: 'Song Bóng Đoạt Mệnh',
    description: 'Khi Q trúng địch sẽ tự giảm 1,5s hồi chiêu W và tạo sóng bóng phụ gây 40% AD.',
    champion: 'zed',
    color: '#f87171',
  },
  zed_death_harvest: {
    id: 'zed_death_harvest',
    tier: 'gold',
    title: 'Gặt Hái Tử Thần',
    description: 'Hạ địch khi dùng R hoặc khi có bóng đang mở giúp giảm 4s hồi chiêu R và hồi 12% máu.',
    champion: 'zed',
    color: '#ef4444',
  },
};

export const HEXTECH_AUGMENT_IDS = Object.keys(HEXTECH_AUGMENTS) as HextechAugmentId[];

export function hasTowerAugment(ctx: GameEngineContext, id: HextechAugmentId): boolean {
  return Boolean(ctx.hextechTower?.augments.includes(id));
}

export function towerMaxHpScale(ctx: GameEngineContext): number {
  if (!ctx.hextechTower) return 1;
  let scale = 1;
  if (hasTowerAugment(ctx, 'iron_resolve')) scale += 0.2;
  if (hasTowerAugment(ctx, 'shen_spirit_bastion')) scale += 0.25;
  return scale;
}

export function rollAugmentChoices(
  champion: ChampionKind,
  owned: readonly HextechAugmentId[],
  count = 3,
): HextechAugmentId[] {
  const ownedSet = new Set(owned);
  const sigPool = HEXTECH_AUGMENT_IDS.filter(
    (id) => !ownedSet.has(id) && HEXTECH_AUGMENTS[id].champion === champion,
  );
  const uniPool = HEXTECH_AUGMENT_IDS.filter(
    (id) => !ownedSet.has(id) && !HEXTECH_AUGMENTS[id].champion,
  );
  const shuffle = <T,>(arr: T[]) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  const sigs = shuffle(sigPool);
  const unis = shuffle(uniPool);
  const out: HextechAugmentId[] = [];
  if (sigs.length > 0) out.push(sigs.shift()!);
  const rest = shuffle([...sigs, ...unis]);
  for (const id of rest) {
    if (out.length >= count) break;
    if (!out.includes(id)) out.push(id);
  }
  // Floor 9 has 9 total picks while each champion has 8 unique eligible augments (6 universal + 2 signature).
  // When the unowned pool runs dry, refill remaining slots from universal augments so players always get 3 choices.
  if (out.length < count) {
    const fallback = shuffle(HEXTECH_AUGMENT_IDS.filter((id) => !HEXTECH_AUGMENTS[id].champion || HEXTECH_AUGMENTS[id].champion === champion));
    for (const id of fallback) {
      if (out.length >= count) break;
      if (!out.includes(id)) out.push(id);
    }
  }
  return out;
}

export function loadTowerRecords(): HextechTowerRecord {
  const fallback: HextechTowerRecord = {
    bestFloor: 0,
    bestClearSec: null,
    lastChampion: 'yasuo',
    clears: 0,
    updatedAt: 0,
  };
  try {
    const raw = globalThis.localStorage?.getItem(HEXTECH_TOWER_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<HextechTowerRecord>;
    return {
      bestFloor: Number.isFinite(parsed.bestFloor) ? Number(parsed.bestFloor) : 0,
      bestClearSec: typeof parsed.bestClearSec === 'number' && Number.isFinite(parsed.bestClearSec) ? parsed.bestClearSec : null,
      lastChampion: parsed.lastChampion && TOWER_CHAMPIONS.includes(parsed.lastChampion) ? parsed.lastChampion : 'yasuo',
      clears: Number.isFinite(parsed.clears) ? Number(parsed.clears) : 0,
      updatedAt: Number.isFinite(parsed.updatedAt) ? Number(parsed.updatedAt) : 0,
    };
  } catch {
    return fallback;
  }
}

export function saveTowerRecord(champion: ChampionKind, floorReached: number, cleared: boolean, elapsedSec: number): HextechTowerRecord {
  const prev = loadTowerRecords();
  const next: HextechTowerRecord = {
    bestFloor: Math.max(prev.bestFloor, floorReached),
    bestClearSec: cleared
      ? prev.bestClearSec === null
        ? Math.round(elapsedSec * 10) / 10
        : Math.min(prev.bestClearSec, Math.round(elapsedSec * 10) / 10)
      : prev.bestClearSec,
    lastChampion: champion,
    clears: prev.clears + (cleared ? 1 : 0),
    updatedAt: Date.now(),
  };
  try {
    globalThis.localStorage?.setItem(HEXTECH_TOWER_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage optional
  }
  return next;
}

function buildTowerShopOffers(level: number): HextechTowerShopOffer[] {
  const eligible = IONIA_GEAR_IDS.filter((id) => {
    if (!isIoniaGearActive(id)) return false;
    const def = IONIA_GEAR[id];
    return def.minLevel <= Math.max(20, level) && def.cost >= 1000 && def.slot !== 'starter';
  });
  const pool = [...eligible];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 4).map((gearId) => {
    const orig = IONIA_GEAR[gearId].cost;
    return { gearId, price: Math.round(orig * 0.7), originalPrice: orig, purchased: false };
  });
}

function pickWaveEnemies(floor: number, wave: number): EnemyKind[] {
  if (floor <= 2) return wave === 1 ? ['wasteland_stalker', 'wasteland_scout', 'shadow_archer'] : ['spirit_wisp', 'noxus_trooper', 'noxus_cannoneer'];
  if (floor <= 5) return wave === 1 ? ['noxus_trooper', 'noxus_cannoneer', 'temple_sentinel'] : wave === 2 ? ['sand_sentinel', 'sun_mage', 'falls_channeler'] : ['piltover_patrol_warden', 'piltover_evolution_turret', 'ixtal_earth_guard'];
  return wave === 1 ? ['bilgewater_jagged_butcher', 'bilgewater_powder_monkey', 'freljord_icevale_archer'] : wave === 2 ? ['isles_undying', 'isles_wraithcaller', 'freljord_rimefang_wolf'] : ['void_dunebreaker', 'void_blaster', 'demacia_vanguard'];
}

function floorRegion(floor: number): RegionId {
  return TOWER_REGIONS[(floor - 1) % TOWER_REGIONS.length];
}

function floorWaves(floor: number): number {
  if (floor === 3 || floor === 6 || floor === 9 || floor === HEXTECH_TOWER_MAX_FLOORS) return 1;
  return floor <= 4 ? 2 : 3;
}

function spawnTowerWave(ctx: GameEngineContext): void {
  const tower = ctx.hextechTower;
  if (!tower) return;
  const region = REGIONS[tower.regionId];
  const centerX = Math.max(420, Math.min(region.width - 420, ctx.player.x + 260));
  const groundY = region.groundY;
  const floorScale = 0.65 + tower.floor * 0.14;

  ctx.enemies = [];
  ctx.respawnTimers = [];
  ctx.projectiles = [];
  ctx.karmaBlasts = [];
  ctx.tornadoes = [];

  if (tower.floor === 10) {
    const bossKind = tower.bossKind;
    spawnEnemyFromTemplate(ctx, -1, bossKind, centerX + 120, groundY, Math.max(120, centerX - 320), Math.min(region.width - 120, centerX + 420));
    const boss = ctx.enemies[ctx.enemies.length - 1];
    if (boss) {
      boss.hp = boss.maxHp = Math.round(Math.max(boss.maxHp, ctx.player.maxHp * 3.8));
      boss.atk = Math.round(boss.atk * (1 + tower.floor * 0.08));
      boss.level = ctx.save.level + 2;
      boss.bossEngaged = true;
    }
    ctx.showBanner(`Tầng 10/10 · Boss Cuối: ${ENEMY_TEMPLATES[bossKind].name}!`);
    return;
  }

  if (tower.floor === 3 || tower.floor === 6 || tower.floor === 9) {
    const others = TOWER_CHAMPIONS.filter((c) => c !== tower.champion);
    const foe = others[(tower.floor / 3 + tower.kills) % others.length];
    spawnEnemyFromTemplate(ctx, -1, `${foe}_bot` as EnemyKind, centerX + 120, groundY, Math.max(120, centerX - 320), Math.min(region.width - 120, centerX + 420));
    const botEnemy = ctx.enemies[ctx.enemies.length - 1];
    if (botEnemy) {
      botEnemy.hp = botEnemy.maxHp = Math.round(ctx.player.maxHp * (0.95 + tower.floor * 0.07));
      botEnemy.atk = Math.round((ctx.player.maxHp * 0.045) + 45 + tower.floor * 12);
      botEnemy.level = ctx.save.level;
      botEnemy.botEngaged = true;
      if (botEnemy.bot) botEnemy.bot.hpPotions = 0;
    }
    ctx.showBanner(`Tầng ${tower.floor}/10 · Đấu Tướng: Bot ${foe.toUpperCase()}!`);
    return;
  }

  const kinds = pickWaveEnemies(tower.floor, tower.wave);
  kinds.forEach((kind, idx) => {
    const sx = Math.max(140, Math.min(region.width - 140, centerX - 110 + idx * 145));
    spawnEnemyFromTemplate(ctx, -1, kind, sx, groundY, Math.max(80, sx - 260), Math.min(region.width - 80, sx + 260));
    const e = ctx.enemies[ctx.enemies.length - 1];
    if (e) {
      e.hp = e.maxHp = Math.round(Math.max(420, (e.maxHp * 0.45 + ctx.player.maxHp * 0.25) * floorScale));
      e.atk = Math.round(Math.max(28, 32 + tower.floor * 11));
      e.magicPower = Math.round(Math.max(28, 32 + tower.floor * 11));
      e.level = ctx.save.level;
      e.aiState = 'chase';
    }
  });
  ctx.showBanner(`Tầng ${tower.floor}/10 · Đợt ${tower.wave}/${tower.totalWaves}`);
}

function enterTowerFloor(ctx: GameEngineContext, floor: number): void {
  const tower = ctx.hextechTower;
  if (!tower) return;
  tower.floor = floor;
  tower.regionId = floorRegion(floor);
  tower.wave = 1;
  tower.totalWaves = floorWaves(floor);
  tower.phase = 'fighting';
  tower.waveDelayTimer = 0;
  ctx.save.level = Math.min(100, 15 + floor * 3);
  ctx.save.currentRegion = tower.regionId;
  const region = REGIONS[tower.regionId];
  const hpRatio = ctx.player.maxHp > 0 ? Math.max(0.25, Math.min(1, ctx.player.hp / ctx.player.maxHp)) : 1;
  ctx.recalcPlayerStats(false);
  ctx.player.maxHp = Math.round(ctx.player.maxHp * towerMaxHpScale(ctx));
  ctx.player.hp = Math.min(ctx.player.maxHp, Math.round(ctx.player.maxHp * (floor === 1 ? 1 : Math.min(1, hpRatio + 0.25))));
  ctx.loadRegion(tower.regionId, { x: Math.max(220, Math.min(region.width - 620, 420)), y: region.groundY });
  ctx.player.facing = 1;
  ctx.player.invulnTimer = 0.6;
  spawnTowerWave(ctx);
  ctx.emitHud();
}

export function startHextechTower(ctx: GameEngineContext, champion: ChampionKind): void {
  ctx.dev.practice = undefined;
  ctx.dev.practiceEnding = undefined;
  const bossKind = TOWER_BOSSES[Math.floor(Math.random() * TOWER_BOSSES.length)];
  ctx.hextechTower = {
    active: true,
    champion,
    regionId: floorRegion(1),
    floor: 1,
    maxFloors: HEXTECH_TOWER_MAX_FLOORS,
    wave: 1,
    totalWaves: floorWaves(1),
    phase: 'fighting',
    augments: [],
    choices: [],
    rerollsLeft: 1,
    shopOffers: [],
    gold: 600,
    elapsedSec: 0,
    kills: 0,
    basicCounter: 0,
    hasteBuffTimer: 0,
    burnDebt: 0,
    bossKind,
    waveDelayTimer: 0,
    flameTickTimer: 0,
  };
  Object.assign(ctx.dev, {
    isDevMode: true,
    panelOpen: false,
    selectedUnit: 'wasteland_stalker',
    timeScale: 1,
    godMode: false,
    noCooldown: false,
    enemyAiActive: true,
    botGearPreset: 'medium',
    animationOverride: 'auto',
    damageLogs: [],
    lastDamageDealt: 0,
    totalDamageDealt: 0,
    lastDamageTaken: 0,
    totalDamageTaken: 0,
    logUid: 1,
  });
  ctx.save = {
    ...createInitialSave(),
    level: 18,
    gold: 600,
    hpPotions: 2,
    manaPotions: champion === 'karma' || champion === 'irelia' ? 2 : 0,
    firstPotionGranted: true,
    currentRegion: floorRegion(1),
    unlockedRegions: [...TOWER_REGIONS],
    ioniaGear: {},
    ioniaGearStored: {},
  };
  ctx.dev.champion = '' as ChampionKind;
  switchDevChampion(ctx, champion);
  ctx.zed = createZedState();
  clearYoneCombat(ctx);
  resetAllyChampionState(ctx.allyChampion);
  resetPlayerCombatState(ctx);
  enterTowerFloor(ctx, 1);
  ctx.setGameState('PLAYING');
  ctx.emitHud();
}

export function clearTowerState(ctx: GameEngineContext): void {
  ctx.hextechTower = undefined;
}

export function tickHextechTower(ctx: GameEngineContext, dt: number): boolean {
  const tower = ctx.hextechTower;
  if (!tower) return false;
  if (tower.phase !== 'fighting') {
    ctx.player.vx = 0;
    return true;
  }
  tower.elapsedSec += dt;
  if (tower.hasteBuffTimer > 0) tower.hasteBuffTimer = Math.max(0, tower.hasteBuffTimer - dt);
  if (tower.burnDebt > 0 && ctx.player.hp > 1) {
    const tick = Math.min(tower.burnDebt, Math.max(8, tower.burnDebt * 0.45) * dt);
    tower.burnDebt -= tick;
    ctx.player.hp = Math.max(1, ctx.player.hp - tick);
  }

  // Handle defeat inside Tower without opening Campaign GAME_OVER
  if (ctx.player.hp <= 0) {
    tower.phase = 'defeat';
    saveTowerRecord(tower.champion, tower.floor, false, tower.elapsedSec);
    ctx.player.vx = 0;
    ctx.emitHud();
    return true;
  }

  const alive = ctx.enemies.filter((e) => !e.dead && e.hp > 0);
  if (alive.length > 0) return false;

  if (tower.waveDelayTimer <= 0) {
    tower.waveDelayTimer = 0.7;
    return false;
  }
  tower.waveDelayTimer -= dt;
  if (tower.waveDelayTimer > 0) return false;

  if (tower.wave < tower.totalWaves) {
    tower.wave += 1;
    spawnTowerWave(ctx);
    ctx.emitHud();
    return false;
  }

  // Floor cleared!
  const floorReward = 450 + tower.floor * 160;
  tower.gold += floorReward;
  ctx.save.gold = tower.gold;
  const heal = Math.round(ctx.player.maxHp * 0.25);
  ctx.player.hp = Math.min(ctx.player.maxHp, ctx.player.hp + heal);
  spawnFloatingText(ctx, ctx.player.x + ctx.player.w / 2, ctx.player.y - 26, `+${floorReward}v · +${heal} HP`, '#fde68a', 0.95);

  if (tower.floor >= tower.maxFloors) {
    tower.phase = 'victory';
    saveTowerRecord(tower.champion, tower.maxFloors, true, tower.elapsedSec);
    ctx.emitHud();
    return true;
  }

  tower.choices = rollAugmentChoices(tower.champion, tower.augments, 3);
  tower.phase = 'augment';
  ctx.player.vx = 0;
  ctx.emitHud();
  return true;
}

export function pickTowerAugment(ctx: GameEngineContext, id: HextechAugmentId): boolean {
  const tower = ctx.hextechTower;
  if (!tower || tower.phase !== 'augment' || !tower.choices.includes(id)) return false;
  tower.augments.push(id);
  tower.choices = [];
  if (id === 'iron_resolve' || id === 'shen_spirit_bastion') {
    const prevMax = ctx.player.maxHp;
    ctx.recalcPlayerStats(false);
    ctx.player.maxHp = Math.round(ctx.player.maxHp * towerMaxHpScale(ctx));
    ctx.player.hp = Math.min(ctx.player.maxHp, ctx.player.hp + Math.max(0, ctx.player.maxHp - prevMax));
  }
  if (tower.floor === 2 || tower.floor === 5 || tower.floor === 8) {
    tower.shopOffers = buildTowerShopOffers(ctx.save.level);
    tower.phase = 'shop';
    ctx.emitHud();
    return true;
  }
  enterTowerFloor(ctx, tower.floor + 1);
  return true;
}

export function rerollTowerAugments(ctx: GameEngineContext): boolean {
  const tower = ctx.hextechTower;
  if (!tower || tower.phase !== 'augment' || tower.rerollsLeft <= 0) return false;
  tower.rerollsLeft -= 1;
  tower.choices = rollAugmentChoices(tower.champion, tower.augments, 3);
  ctx.emitHud();
  return true;
}

export function buyTowerShopItem(ctx: GameEngineContext, gearId: IoniaGear): boolean {
  const tower = ctx.hextechTower;
  if (!tower || tower.phase !== 'shop') return false;
  const offer = tower.shopOffers.find((o) => o.gearId === gearId && !o.purchased);
  if (!offer || tower.gold < offer.price) return false;
  const nextGear = { ...ctx.save.ioniaGear };
  if (!canEquipIoniaGear(nextGear, gearId)) return false;
  nextGear[gearId] = isStackableGear(gearId) ? gearCount(nextGear, gearId) + 1 : true;
  ctx.save.ioniaGear = nextGear;
  tower.gold -= offer.price;
  ctx.save.gold = tower.gold;
  offer.purchased = true;
  ctx.recalcPlayerStats(false);
  ctx.player.maxHp = Math.round(ctx.player.maxHp * towerMaxHpScale(ctx));
  ctx.player.hp = Math.min(ctx.player.maxHp, ctx.player.hp);
  ctx.emitHud();
  return true;
}

export function continueTowerAfterShop(ctx: GameEngineContext): void {
  const tower = ctx.hextechTower;
  if (!tower || tower.phase !== 'shop') return;
  tower.shopOffers = [];
  enterTowerFloor(ctx, tower.floor + 1);
}

// ---------------------------------------------------------------------------
// Real Combat Augment Hooks (called safely only when ctx.hextechTower exists)
// ---------------------------------------------------------------------------

export function towerDamageTakenAdjust(ctx: GameEngineContext, finalDamage: number): number {
  const tower = ctx.hextechTower;
  if (!tower || finalDamage <= 0 || !hasTowerAugment(ctx, 'iron_resolve')) return finalDamage;
  const deferred = finalDamage * 0.3;
  tower.burnDebt += deferred;
  return finalDamage - deferred;
}

export function applyTowerOnKillAugments(ctx: GameEngineContext, killed: EnemyEntity): void {
  const tower = ctx.hextechTower;
  if (!tower) return;
  tower.kills += 1;
  tower.gold += killed.isBoss ? 250 : 35;
  ctx.save.gold = tower.gold;
  if (hasTowerAugment(ctx, 'executioner_feast')) {
    const heal = Math.round(ctx.player.maxHp * 0.15);
    ctx.player.hp = Math.min(ctx.player.maxHp, ctx.player.hp + heal);
    tower.hasteBuffTimer = 3.0;
    spawnFloatingText(ctx, ctx.player.x + ctx.player.w / 2, ctx.player.y - 24, `TIỆC MÁU +${heal}`, '#4ade80', 0.85);
  }
  if (hasTowerAugment(ctx, 'zed_death_harvest') && ctx.getChampion() === 'zed') {
    const heal = Math.round(ctx.player.maxHp * 0.12);
    ctx.player.hp = Math.min(ctx.player.maxHp, ctx.player.hp + heal);
    ctx.player.cdR = Math.max(0, ctx.player.cdR - 4);
    spawnFloatingText(ctx, ctx.player.x + ctx.player.w / 2, ctx.player.y - 38, 'GẶT HÁI -4s R', '#f87171', 0.8);
  }
}

export function applyTowerOnHitAugments(
  ctx: GameEngineContext,
  target: EnemyEntity,
  hitType: 'basic' | 'skill' | 'echo',
  isCrit: boolean,
  baseDamage: number,
): void {
  const tower = ctx.hextechTower;
  if (!tower || target.dead || hitType === 'echo') return;
  const cx = target.x + target.w / 2;
  const cy = target.y + target.h / 2;

  if (hitType === 'basic') {
    tower.basicCounter += 1;
    if (hasTowerAugment(ctx, 'third_strike_nova') && tower.basicCounter % 3 === 0) {
      const novaDmg = Math.round(Math.max(40, baseDamage * 0.85));
      for (const e of ctx.enemies) {
        if (e.dead || e.hp <= 0) continue;
        if (Math.hypot(e.x + e.w / 2 - cx, e.y + e.h / 2 - cy) <= 165) {
          e.hp -= novaDmg;
          spawnFloatingText(ctx, e.x + e.w / 2, e.y - 12, `${novaDmg}`, '#c084fc', 0.85);
        }
      }
      spawnBurst(ctx, cx, cy, '#c084fc', 16, 200);
    }
  }

  if (hasTowerAugment(ctx, 'chain_lightning') && (isCrit || (hitType === 'skill' && baseDamage >= 90))) {
    const zapDmg = Math.round(Math.max(25, baseDamage * 0.35));
    const nearby = ctx.enemies
      .filter((e) => !e.dead && e.hp > 0 && e !== target && Math.hypot(e.x + e.w / 2 - cx, e.y + e.h / 2 - cy) <= 280)
      .slice(0, 2);
    for (const foe of nearby) {
      foe.hp -= zapDmg;
      spawnFloatingText(ctx, foe.x + foe.w / 2, foe.y - 10, `⚡${zapDmg}`, '#38bdf8', 0.78);
      spawnBurst(ctx, foe.x + foe.w / 2, foe.y + foe.h / 2, '#38bdf8', 6, 120);
    }
  }

  const champ = ctx.getChampion();
  if (champ === 'yasuo' && hasTowerAugment(ctx, 'yasuo_wind_surge') && hitType === 'skill') {
    ctx.player.cdW = Math.max(0, ctx.player.cdW - 0.6);
    ctx.player.cdR = Math.max(0, ctx.player.cdR - 0.6);
  }
  if (champ === 'yone' && hasTowerAugment(ctx, 'yone_soul_echo') && ctx.yone.spirit) {
    const bonus = Math.round(baseDamage * 0.25);
    target.hp -= bonus;
    spawnFloatingText(ctx, cx, target.y - 18, `+${bonus}`, '#fb7185', 0.75);
  }
  if (champ === 'irelia' && hasTowerAugment(ctx, 'irelia_blade_storm') && hitType === 'skill') {
    ctx.player.cdE = Math.max(0, ctx.player.cdE - 1.2);
    ctx.player.cdR = Math.max(0, ctx.player.cdR - 1.2);
  }
  if (champ === 'zed' && hasTowerAugment(ctx, 'zed_twin_shadow') && hitType === 'skill') {
    ctx.player.cdW = Math.max(0, ctx.player.cdW - 1.5);
  }
  if (champ === 'shen' && hasTowerAugment(ctx, 'shen_taunt_shock') && hitType === 'skill') {
    const shock = Math.round(ctx.player.maxHp * 0.08);
    target.hp -= shock;
    spawnBurst(ctx, cx, cy, '#818cf8', 8, 130);
  }
}

export function applyTowerOnDashOrJump(ctx: GameEngineContext): void {
  const tower = ctx.hextechTower;
  if (!tower || !hasTowerAugment(ctx, 'flame_trail')) return;
  if (tower.flameTickTimer > ctx.time) return;
  tower.flameTickTimer = ctx.time + 0.45;
  const px = ctx.player.x + ctx.player.w / 2;
  const py = ctx.player.y + ctx.player.h;
  const dmg = Math.round(35 + ctx.save.level * 3);
  for (const e of ctx.enemies) {
    if (e.dead || e.hp <= 0) continue;
    if (Math.hypot(e.x + e.w / 2 - px, e.y + e.h / 2 - py) <= 135) {
      e.hp -= dmg;
      spawnFloatingText(ctx, e.x + e.w / 2, e.y - 10, `${dmg}`, '#fb923c', 0.75);
    }
  }
  spawnBurst(ctx, px, py - 8, '#fb923c', 10, 140);
}

export function applyTowerOnSkillCast(ctx: GameEngineContext, skill: 'Q' | 'W' | 'E' | 'R'): void {
  const tower = ctx.hextechTower;
  if (!tower) return;
  const champ = ctx.getChampion();
  if (champ === 'yasuo' && skill === 'Q' && ctx.player.qStacks === 0 && hasTowerAugment(ctx, 'yasuo_twin_gale')) {
    const px = ctx.player.x + ctx.player.w / 2;
    const py = ctx.player.y + ctx.player.h * 0.45;
    ctx.tornadoes.push({
      x: px,
      y: py,
      vx: -ctx.player.facing * 420,
      radius: 34,
      life: 1.0,
      damage: Math.round(60 + ctx.save.level * 4),
      hitIds: new Set(),
      rotation: 0,
    });
  }
  if (champ === 'yone' && (skill === 'W' || skill === 'R') && hasTowerAugment(ctx, 'yone_crimson_cleave')) {
    ctx.player.hp = Math.min(ctx.player.maxHp, ctx.player.hp + Math.round(ctx.player.maxHp * 0.06));
    ctx.player.cdQ = Math.max(0, ctx.player.cdQ - 1.0);
  }
  if (champ === 'karma' && skill === 'R' && hasTowerAugment(ctx, 'karma_resonant_ring')) {
    ctx.allyChampion.karmaMantraStacks = Math.min(3, ctx.allyChampion.karmaMantraStacks + 1);
    ctx.player.cdR = Math.max(0, ctx.player.cdR - 3);
  }
  if (champ === 'karma' && (skill === 'Q' || skill === 'W' || skill === 'E') && ctx.allyChampion.karmaMantra && hasTowerAugment(ctx, 'karma_double_mantra')) {
    ctx.player.cdQ *= 0.6;
    ctx.player.cdW *= 0.6;
    ctx.player.cdE *= 0.6;
  }
  if (champ === 'shen' && skill === 'W' && hasTowerAugment(ctx, 'shen_spirit_bastion')) {
    if (ctx.player.resource?.kind === 'energy') {
      ctx.player.resource.current = Math.min(ctx.player.resource.max, ctx.player.resource.current + 20);
    }
    spawnBurst(ctx, ctx.player.x + ctx.player.w / 2, ctx.player.y + ctx.player.h / 2, '#a5b4fc', 12, 160);
  }
  if (champ === 'irelia' && (skill === 'W' || skill === 'E') && hasTowerAugment(ctx, 'irelia_flawless_hold')) {
    ctx.player.hp = Math.min(ctx.player.maxHp, ctx.player.hp + Math.round(ctx.player.maxHp * 0.08));
    ctx.allyChampion.ireliaPassiveStacks = Math.min(4, ctx.allyChampion.ireliaPassiveStacks + 2);
  }
}

export function buildTowerHudSnapshot(ctx: GameEngineContext): HextechTowerHudState | undefined {
  const tower = ctx.hextechTower;
  if (!tower) return undefined;
  const alive = ctx.enemies.filter((e) => !e.dead && e.hp > 0);
  return {
    champion: tower.champion,
    floor: tower.floor,
    maxFloors: tower.maxFloors,
    wave: tower.wave,
    totalWaves: tower.totalWaves,
    phase: tower.phase,
    augments: [...tower.augments],
    choices: [...tower.choices],
    rerollsLeft: tower.rerollsLeft,
    shopOffers: tower.shopOffers.map((o) => ({ ...o })),
    gold: Math.round(tower.gold),
    elapsedSec: Math.round(tower.elapsedSec * 10) / 10,
    kills: tower.kills,
    enemiesRemaining: alive.length,
    bossName: tower.floor === 10 ? ENEMY_TEMPLATES[tower.bossKind].name : undefined,
  };
}
