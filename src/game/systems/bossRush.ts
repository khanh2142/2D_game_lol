import type { ChampionKind, EnemyKind, PlayerSaveData, RegionId } from '../types';
import { createInitialSave } from '../save';
import { REGIONS, ENEMY_TEMPLATES } from '../worldData';
import type { GameEngineContext } from './context';
import { spawnEnemyFromTemplate } from './enemies';
import { spawnBurst, spawnFloatingText } from './combat';
import type { IoniaGear } from './ioniaGear';
import { soundFX } from '../audio';

export type BossRushPack = 'short' | 'full';
export type BossRushGrade = 'S+' | 'S' | 'A' | 'B' | 'C';
export type BossRushPhase = 'playing' | 'victory' | 'defeat';

export interface BossRushRecord {
  champion: ChampionKind;
  pack: BossRushPack;
  grade: BossRushGrade;
  bestMs: number;
  fewestHits: number;
  updatedAt: number;
}

export interface BossRushState {
  phase: BossRushPhase;
  champion: ChampionKind;
  pack: BossRushPack;
  bossList: EnemyKind[];
  bossIndex: number;
  elapsedMs: number;
  hitsTaken: number;
  potionsRemaining: number;
  grade?: BossRushGrade;
  isNewRecord?: boolean;
  savedCampaign: PlayerSaveData;
  regionId: RegionId;
}

export interface BossRushHudState {
  phase: BossRushPhase;
  champion: ChampionKind;
  pack: BossRushPack;
  bossIndex: number;
  totalBosses: number;
  currentBossName: string;
  elapsedMs: number;
  hitsTaken: number;
  potionsRemaining: number;
  grade?: BossRushGrade;
  isNewRecord?: boolean;
}

export const BOSS_RUSH_RECORDS_KEY = 'yasuo-game:boss-rush-records';

export const BOSS_RUSH_PACKS: Record<BossRushPack, { label: string; bosses: EnemyKind[]; sPlusMs: number; sMs: number; aMs: number; bMs: number }> = {
  short: {
    label: 'Ngắn (4 Boss)',
    bosses: ['boss_darius', 'boss_azir', 'boss_ixtal_axiarch', 'boss_targon_guardian'],
    sPlusMs: 75_000,
    sMs: 110_000,
    aMs: 165_000,
    bMs: 240_000,
  },
  full: {
    label: 'Toàn Tuyến (10 Boss)',
    bosses: [
      'boss_yone',
      'boss_darius',
      'boss_azir',
      'boss_hextech_drake',
      'boss_chemtech_drake',
      'boss_bilgewater_nautilus',
      'boss_isles_hecarim',
      'boss_ixtal_axiarch',
      'boss_freljord_lissandra',
      'boss_targon_guardian',
    ],
    sPlusMs: 210_000,
    sMs: 300_000,
    aMs: 420_000,
    bMs: 600_000,
  },
};

export const BOSS_RUSH_GEAR_PRESETS: Record<ChampionKind, Partial<Record<IoniaGear, boolean | number>>> = {
  yasuo: { bootsAgility: true, krakenSlayer: true, guinsoo: true, witsEnd: true, jaksho: true },
  yone: { bootsAgility: true, krakenSlayer: true, guinsoo: true, deadMansPlate: true, jaksho: true },
  zed: { bootsInsight: true, krakenSlayer: true, witsEnd: true, deadMansPlate: true, jaksho: true },
  karma: { bootsInsight: true, mejai: true, demonBook: true, jaksho: true, unendingDespair: true },
  shen: { bootsImmortal: true, sunfireAegis: true, jaksho: true, unendingDespair: true, thornmail: true },
  irelia: { bootsAgility: true, krakenSlayer: true, guinsoo: true, witsEnd: true, sunfireAegis: true },
};

const GRADE_RANK: Record<BossRushGrade, number> = { 'S+': 5, S: 4, A: 3, B: 2, C: 1 };

export function computeBossRushGrade(pack: BossRushPack, elapsedMs: number, hitsTaken: number): BossRushGrade {
  const cfg = BOSS_RUSH_PACKS[pack];
  if (elapsedMs <= cfg.sPlusMs && hitsTaken <= (pack === 'short' ? 2 : 5)) return 'S+';
  if (elapsedMs <= cfg.sMs && hitsTaken <= (pack === 'short' ? 5 : 12)) return 'S';
  if (elapsedMs <= cfg.aMs && hitsTaken <= (pack === 'short' ? 10 : 22)) return 'A';
  if (elapsedMs <= cfg.bMs) return 'B';
  return 'C';
}

export function formatBossRushTime(ms: number): string {
  const total = Math.max(0, Math.round(ms));
  const minutes = Math.floor(total / 60_000);
  const seconds = Math.floor((total % 60_000) / 1000);
  const millis = total % 1000;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(millis).padStart(3, '0')}`;
}

export function loadBossRushRecords(): Record<string, BossRushRecord> {
  try {
    const raw = globalThis.localStorage?.getItem(BOSS_RUSH_RECORDS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveBossRushRecord(record: BossRushRecord): { isNewRecord: boolean; records: Record<string, BossRushRecord> } {
  const records = loadBossRushRecords();
  const key = `${record.champion}:${record.pack}`;
  const prev = records[key];
  const better =
    !prev ||
    GRADE_RANK[record.grade] > GRADE_RANK[prev.grade] ||
    (GRADE_RANK[record.grade] === GRADE_RANK[prev.grade] && record.bestMs < prev.bestMs);
  if (better) {
    records[key] = record;
    try {
      globalThis.localStorage?.setItem(BOSS_RUSH_RECORDS_KEY, JSON.stringify(records));
    } catch { /* ignore storage errors */ }
  }
  return { isNewRecord: better, records };
}

function spawnCurrentBoss(ctx: GameEngineContext, br: BossRushState): void {
  const region = REGIONS[br.regionId];
  const kind = br.bossList[br.bossIndex];
  const tmpl = ENEMY_TEMPLATES[kind];
  if (!tmpl) return;
  ctx.enemies = [];
  ctx.projectiles = [];
  ctx.karmaBlasts = [];
  ctx.tornadoes = [];
  const spawnX = Math.min(region.width - 180, ctx.player.x + 360);
  spawnEnemyFromTemplate(ctx, 0, kind, spawnX, region.groundY, 80, region.width - 80);
  const boss = ctx.enemies[0];
  if (boss) {
    boss.bossEngaged = true;
    // Balanced Boss Rush scaling across Lv.30 presets
    boss.maxHp = Math.max(2200, Math.round(boss.maxHp * (1 + br.bossIndex * 0.08)));
    boss.hp = boss.maxHp;
    boss.atk = Math.max(48, Math.round(boss.atk * 0.9));
    ctx.showBanner(`Boss ${br.bossIndex + 1}/${br.bossList.length}: ${boss.name}`);
  }
}

export function startBossRushRun(ctx: GameEngineContext, champion: ChampionKind, pack: BossRushPack): BossRushState {
  const savedCampaign = JSON.parse(JSON.stringify(ctx.save)) as PlayerSaveData;
  const regionId: RegionId = 'noxus_bastion';
  const region = REGIONS[regionId];

  const runSave = createInitialSave();
  runSave.level = 30;
  runSave.gold = 0;
  runSave.hpPotions = 2;
  runSave.manaPotions = 2;
  runSave.currentRegion = regionId;
  runSave.unlockedRegions = [regionId];
  runSave.ioniaGear = { ...BOSS_RUSH_GEAR_PRESETS[champion] };

  ctx.dev.isDevMode = false;
  ctx.dev.practice = undefined;
  ctx.dev.practiceEnding = undefined;
  ctx.save = runSave;
  ctx.setChampion?.(champion);
  ctx.recalcPlayerStats(true);

  ctx.player.x = 260;
  ctx.player.y = region.groundY - ctx.player.h;
  ctx.player.vx = 0;
  ctx.player.vy = 0;
  ctx.player.onGround = true;
  ctx.player.hp = ctx.player.maxHp;
  ctx.player.cdQ = ctx.player.cdW = ctx.player.cdE = ctx.player.cdR = 0;

  const br: BossRushState = {
    phase: 'playing',
    champion,
    pack,
    bossList: [...BOSS_RUSH_PACKS[pack].bosses],
    bossIndex: 0,
    elapsedMs: 0,
    hitsTaken: 0,
    potionsRemaining: 2,
    savedCampaign,
    regionId,
  };
  ctx.bossRush = br;
  spawnCurrentBoss(ctx, br);
  ctx.setGameState('PLAYING');
  soundFX.playUiClick();
  ctx.emitHud();
  return br;
}

export function exitBossRushRun(ctx: GameEngineContext): void {
  const br = ctx.bossRush;
  if (!br) return;
  ctx.save = br.savedCampaign;
  ctx.bossRush = undefined;
  ctx.recalcPlayerStats(true);
  ctx.setGameState('TITLE_MENU');
  ctx.emitHud();
}

export function recordBossRushHit(ctx: GameEngineContext): void {
  if (ctx.bossRush && ctx.bossRush.phase === 'playing') {
    ctx.bossRush.hitsTaken += 1;
  }
}

export function useBossRushPotion(ctx: GameEngineContext): boolean {
  const br = ctx.bossRush;
  if (!br || br.phase !== 'playing' || br.potionsRemaining <= 0 || ctx.player.hp >= ctx.player.maxHp) return false;
  br.potionsRemaining -= 1;
  ctx.save.hpPotions = br.potionsRemaining;
  const heal = Math.round(ctx.player.maxHp * 0.25);
  ctx.player.hp = Math.min(ctx.player.maxHp, ctx.player.hp + heal);
  spawnFloatingText(ctx, ctx.player.x + ctx.player.w / 2, ctx.player.y - 24, `+${heal} HP`, '#4ade80', 0.95);
  ctx.hudVitalDirty = true;
  ctx.emitHud();
  return true;
}

export function tickBossRush(ctx: GameEngineContext, dt: number): boolean {
  const br = ctx.bossRush;
  if (!br) return false;
  if (br.phase !== 'playing') return true;

  br.elapsedMs += dt * 1000;
  ctx.save.hpPotions = br.potionsRemaining;

  if (ctx.player.hp <= 0) {
    br.phase = 'defeat';
    br.grade = 'C';
    ctx.showBanner('Boss Rush thất bại!');
    ctx.emitHud();
    return true;
  }

  const currentBoss = ctx.enemies[0];
  if (!currentBoss || currentBoss.dead || currentBoss.hp <= 0) {
    if (br.bossIndex + 1 >= br.bossList.length) {
      br.phase = 'victory';
      br.grade = computeBossRushGrade(br.pack, br.elapsedMs, br.hitsTaken);
      const { isNewRecord } = saveBossRushRecord({
        champion: br.champion,
        pack: br.pack,
        grade: br.grade,
        bestMs: Math.round(br.elapsedMs),
        fewestHits: br.hitsTaken,
        updatedAt: Date.now(),
      });
      br.isNewRecord = isNewRecord;
      spawnBurst(ctx, ctx.player.x + ctx.player.w / 2, ctx.player.y + ctx.player.h / 2, '#facc15', 32, 260);
      ctx.showBanner(`Hoàn thành Boss Rush · Hạng ${br.grade}!`);
      ctx.emitHud();
      return true;
    }

    br.bossIndex += 1;
    br.potionsRemaining = Math.min(2, br.potionsRemaining + 1);
    ctx.save.hpPotions = br.potionsRemaining;
    const heal = Math.round(ctx.player.maxHp * 0.35);
    ctx.player.hp = Math.min(ctx.player.maxHp, ctx.player.hp + heal);
    spawnFloatingText(ctx, ctx.player.x + ctx.player.w / 2, ctx.player.y - 30, `Hồi +${heal} HP & +1 bình`, '#6ee7b7', 0.95);
    spawnCurrentBoss(ctx, br);
    ctx.hudVitalDirty = true;
    ctx.emitHud();
  }
  return false;
}

export function buildBossRushHud(ctx: GameEngineContext): BossRushHudState | undefined {
  const br = ctx.bossRush;
  if (!br) return undefined;
  const kind = br.bossList[br.bossIndex];
  return {
    phase: br.phase,
    champion: br.champion,
    pack: br.pack,
    bossIndex: br.bossIndex,
    totalBosses: br.bossList.length,
    currentBossName: ENEMY_TEMPLATES[kind]?.name ?? kind,
    elapsedMs: Math.round(br.elapsedMs),
    hitsTaken: br.hitsTaken,
    potionsRemaining: br.potionsRemaining,
    grade: br.grade,
    isNewRecord: br.isNewRecord,
  };
}
