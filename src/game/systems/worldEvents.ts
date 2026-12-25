import { soundFX } from '../audio';
import type { EnemyKind, RegionId } from '../types';
import { REGIONS } from '../worldData';
import { spawnBurst, spawnFloatingText } from './combat';
import type { GameEngineContext } from './context';
import { spawnEnemyFromTemplate } from './enemies';
import { IONIA_GEAR, isIoniaGearEquipped, type IoniaGear } from './ioniaGear';

export type WorldEventKind = 'cursed_chest' | 'runeterra_altar' | 'wandering_merchant';

export interface WorldEventState {
  regionId: RegionId;
  kind: WorldEventKind;
  x: number;
  y: number;
  activated: boolean;
  completed: boolean;
  /** Cursed chest: countdown remaining (seconds) & spawned enemy UIDs. */
  chestTimer?: number;
  chestEnemyUids?: number[];
  /** Wandering merchant: offered gear ID & discounted price. */
  offerGearId?: IoniaGear;
  offerPrice?: number;
}

export interface WorldEventHudState {
  kind: WorldEventKind;
  title: string;
  detail: string;
  timer?: number;
  buffRemaining?: number;
}

const EXCLUDED_REGIONS = new Set<RegionId>([
  'wasteland_prologue',
  'ionia_bridge',
  'ionia_village',
  'ionia_kennen_race',
]);

export const CURSED_CHEST_SECONDS = 15;
export const ALTAR_BUFF_SECONDS = 45;
export const ALTAR_DAMAGE_MULTIPLIER = 1.25;
export const MERCHANT_DISCOUNT = 0.7;

export function isWorldEventEligibleRegion(regionId: RegionId): boolean {
  return !EXCLUDED_REGIONS.has(regionId);
}

export function worldEventDamageMultiplier(ctx: GameEngineContext): number {
  return (ctx.worldEventBuffRemaining ?? 0) > 0 ? ALTAR_DAMAGE_MULTIPLIER : 1;
}

function pickMerchantOffer(ctx: GameEngineContext): { gearId: IoniaGear; price: number } | null {
  const candidates = (Object.keys(IONIA_GEAR) as IoniaGear[]).filter(
    (id) => IONIA_GEAR[id].minLevel <= ctx.save.level + 2 && !isIoniaGearEquipped(ctx.save.ioniaGear, id)
  );
  if (candidates.length === 0) return null;
  const pick = candidates[Math.floor(Math.random() * candidates.length)];
  return { gearId: pick, price: Math.max(1, Math.round(IONIA_GEAR[pick].cost * MERCHANT_DISCOUNT)) };
}

function pickEliteKind(regionId: RegionId): EnemyKind {
  const region = REGIONS[regionId];
  const nonBoss = region.spawns.find((s) => !s.kind.startsWith('boss_') && s.kind !== 'dummy');
  return nonBoss?.kind ?? 'spirit_wisp';
}

export function maybeSpawnWorldEvent(ctx: GameEngineContext, regionId: RegionId, rng = Math.random): WorldEventState | undefined {
  if (ctx.dev.isDevMode || ctx.dev.practice || !isWorldEventEligibleRegion(regionId)) {
    ctx.worldEvent = undefined;
    return undefined;
  }
  const region = REGIONS[regionId];
  if (rng() > 0.75) {
    ctx.worldEvent = undefined;
    return undefined;
  }
  const kinds: WorldEventKind[] = ['cursed_chest', 'runeterra_altar', 'wandering_merchant'];
  const kind = kinds[Math.floor(rng() * kinds.length) % kinds.length];
  const x = Math.round(region.width * 0.42 + rng() * region.width * 0.2);
  const y = region.groundY;
  const state: WorldEventState = {
    regionId,
    kind,
    x,
    y,
    activated: false,
    completed: false,
  };
  if (kind === 'wandering_merchant') {
    const offer = pickMerchantOffer(ctx);
    if (!offer) {
      state.kind = 'runeterra_altar';
    } else {
      state.offerGearId = offer.gearId;
      state.offerPrice = offer.price;
    }
  }
  ctx.worldEvent = state;
  return state;
}

export function getNearbyWorldEventPrompt(ctx: GameEngineContext): string | null {
  const ev = ctx.worldEvent;
  if (!ev || ev.completed || ev.regionId !== ctx.save.currentRegion || ctx.dev.isDevMode || ctx.dev.practice) {
    return null;
  }
  const px = ctx.player.x + ctx.player.w / 2;
  const py = ctx.player.y + ctx.player.h;
  if (Math.hypot(ev.x - px, ev.y - py) > 105) return null;

  if (ev.kind === 'cursed_chest') {
    return ev.activated ? null : '[F] Mở Rương Bị Nguyền (15s · Thưởng lớn)';
  }
  if (ev.kind === 'runeterra_altar') {
    return ctx.player.hp >= ctx.player.maxHp * 0.35
      ? '[F] Bệ Tế Runeterra (-30% HP → +25% Sát thương 45s)'
      : '[F] Bệ Tế Runeterra (Nhận vàng an toàn)';
  }
  if (ev.kind === 'wandering_merchant' && ev.offerGearId && ev.offerPrice !== undefined) {
    return `[F] Mua ${IONIA_GEAR[ev.offerGearId].title} (${ev.offerPrice}v · -30%)`;
  }
  return null;
}

export function tryInteractWorldEvent(ctx: GameEngineContext): boolean {
  const ev = ctx.worldEvent;
  if (!ev || ev.completed || ev.regionId !== ctx.save.currentRegion || ctx.dev.isDevMode || ctx.dev.practice) {
    return false;
  }
  const px = ctx.player.x + ctx.player.w / 2;
  const py = ctx.player.y + ctx.player.h;
  if (Math.hypot(ev.x - px, ev.y - py) > 105) return false;

  if (ev.kind === 'cursed_chest') {
    if (ev.activated) return false;
    ev.activated = true;
    ev.chestTimer = CURSED_CHEST_SECONDS;
    const eliteKind = pickEliteKind(ev.regionId);
    const uids: number[] = [];
    for (const off of [-140, 0, 140]) {
      const before = ctx.enemies.length;
      const sx = Math.max(80, Math.min(REGIONS[ev.regionId].width - 80, ev.x + off));
      spawnEnemyFromTemplate(ctx, -50 - uids.length, eliteKind, sx, ev.y, sx - 180, sx + 180);
      const mob = ctx.enemies[before];
      if (mob) {
        mob.name = `${mob.name} · Tinh Anh`;
        mob.maxHp = Math.round(mob.maxHp * 1.35);
        mob.hp = mob.maxHp;
        mob.atk = Math.round(mob.atk * 1.15);
        uids.push(mob.uid);
      }
    }
    ev.chestEnemyUids = uids;
    spawnBurst(ctx, ev.x, ev.y - 24, '#c084fc', 18, 210);
    ctx.showBanner('Rương Bị Nguyền! Dọn 3 tinh anh trong 15s để nhận thưởng.');
    soundFX.playUiClick();
    ctx.emitHud();
    return true;
  }

  if (ev.kind === 'runeterra_altar') {
    ev.activated = true;
    ev.completed = true;
    if (ctx.player.hp >= ctx.player.maxHp * 0.35) {
      const cost = Math.floor(ctx.player.hp * 0.3);
      ctx.player.hp = Math.max(1, ctx.player.hp - cost);
      ctx.worldEventBuffRemaining = ALTAR_BUFF_SECONDS;
      spawnFloatingText(ctx, ctx.player.x + ctx.player.w / 2, ctx.player.y - 30, '+25% DMG · 45s', '#f97316', 1.0, true);
      ctx.showBanner('Bệ Tế Runeterra: Đã hiến tế 30% máu → +25% Sát thương trong 45s!');
    } else {
      const gold = 140 + ctx.save.level * 8;
      ctx.save.gold += gold;
      spawnFloatingText(ctx, ctx.player.x + ctx.player.w / 2, ctx.player.y - 30, `+${gold}v`, '#fbbf24', 0.95);
      ctx.showBanner(`Bệ Tế ban phước an toàn: +${gold} vàng!`);
      ctx.persistSave();
    }
    soundFX.playUiClick();
    ctx.hudVitalDirty = true;
    ctx.emitHud();
    return true;
  }

  if (ev.kind === 'wandering_merchant' && ev.offerGearId && ev.offerPrice !== undefined) {
    if (ctx.save.gold < ev.offerPrice) {
      ctx.showBanner(`Không đủ vàng! Cần ${ev.offerPrice} vàng.`);
      return true;
    }
    ctx.save.gold -= ev.offerPrice;
    ctx.save.ioniaGear = ctx.save.ioniaGear ?? {};
    if (ev.offerGearId === 'doran' || ev.offerGearId === 'doranRing' || ev.offerGearId === 'doranHelmet') {
      ctx.save.ioniaGear[ev.offerGearId] = ((ctx.save.ioniaGear[ev.offerGearId] as number) || 0) + 1;
    } else {
      ctx.save.ioniaGear[ev.offerGearId] = true;
    }
    ctx.recalcPlayerStats(false);
    ev.activated = true;
    ev.completed = true;
    spawnFloatingText(ctx, ev.x, ev.y - 44, `Đã mua ${IONIA_GEAR[ev.offerGearId].title}`, '#fde68a', 0.95);
    ctx.showBanner(`Thương Nhân Lữ Hành: Đã mua ${IONIA_GEAR[ev.offerGearId].title} (-30%)!`);
    soundFX.playUiClick();
    ctx.persistSave();
    ctx.emitHud();
    return true;
  }

  return false;
}

export function tickWorldEvents(ctx: GameEngineContext, dt: number): void {
  if ((ctx.worldEventBuffRemaining ?? 0) > 0) {
    ctx.worldEventBuffRemaining = Math.max(0, (ctx.worldEventBuffRemaining ?? 0) - dt);
  }
  const ev = ctx.worldEvent;
  if (!ev || ev.completed || !ev.activated || ev.kind !== 'cursed_chest' || !ev.chestEnemyUids) return;
  ev.chestTimer = Math.max(0, (ev.chestTimer ?? 0) - dt);
  const alive = ev.chestEnemyUids.filter((uid) => {
    const mob = ctx.enemies.find((e) => e.uid === uid);
    return mob && !mob.dead && mob.hp > 0;
  });
  if (alive.length === 0) {
    ev.completed = true;
    const gold = 220 + ctx.save.level * 15;
    ctx.save.gold += gold;
    if (ctx.save.hpPotions < 5) {
      ctx.save.hpPotions = Math.min(5, ctx.save.hpPotions + 1);
    }
    spawnBurst(ctx, ev.x, ev.y - 24, '#fbbf24', 24, 240);
    spawnFloatingText(ctx, ev.x, ev.y - 48, `RƯƠNG MỞ: +${gold}v`, '#fde047', 1.05, true);
    ctx.showBanner(`Rương Bị Nguyền hoàn tất! +${gold} vàng & hồi bình máu.`);
    ctx.persistSave();
    ctx.emitHud();
    return;
  }
  if (ev.chestTimer <= 0) {
    ev.completed = true;
    ctx.showBanner('Rương Bị Nguyền khép lại — hết giờ!');
    ctx.emitHud();
  }
}

export function buildWorldEventHud(ctx: GameEngineContext): WorldEventHudState | undefined {
  const buff = ctx.worldEventBuffRemaining ?? 0;
  const ev = ctx.worldEvent;
  if (ev && !ev.completed && ev.activated && ev.kind === 'cursed_chest') {
    const alive = (ev.chestEnemyUids ?? []).filter((uid) => {
      const mob = ctx.enemies.find((e) => e.uid === uid);
      return mob && !mob.dead && mob.hp > 0;
    }).length;
    return {
      kind: 'cursed_chest',
      title: 'Rương Bị Nguyền',
      detail: `Còn ${alive} tinh anh`,
      timer: Number((ev.chestTimer ?? 0).toFixed(1)),
      buffRemaining: buff > 0 ? Math.ceil(buff) : undefined,
    };
  }
  if (buff > 0) {
    return {
      kind: 'runeterra_altar',
      title: 'Huyết Ấn Bệ Tế',
      detail: '+25% Sát thương',
      buffRemaining: Math.ceil(buff),
    };
  }
  return undefined;
}
