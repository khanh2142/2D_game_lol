import { cancelDariusAction } from '../champions/dariusKit';
import type { EnemyEntity, EnemyKind } from '../types';
import { REGIONS } from '../worldData';
import { addShake, damagePlayer, spawnBurst, spawnFloatingText } from './combat';
import type { GameEngineContext } from './context';

export type ReworkedBossKind = 'boss_darius' | 'boss_ixtal_axiarch' | 'boss_targon_guardian';
export type QiyanaElement = 'ice' | 'earth' | 'brush';

export interface BossTelegraph {
  id: number;
  kind: 'shockwave' | 'ice_zone' | 'earth_pillar' | 'brush_slash' | 'meteor';
  x: number;
  y: number;
  w: number;
  h: number;
  elapsed: number;
  duration: number;
  damage: number;
  color: string;
  resolved: boolean;
}

export interface BossPhaseState {
  kind: ReworkedBossKind;
  phase: 1 | 2;
  transitionTimer: number;
  stagger: number;
  staggerMax: number;
  staggeredTimer: number;
  staggerCount: number;
  qiyanaElement: QiyanaElement;
  elementTimer: number;
  specialCd: number;
  orbitAngle: number;
  telegraphs: BossTelegraph[];
  nextTelegraphId: number;
}

export function isReworkedBossKind(kind: EnemyKind): kind is ReworkedBossKind {
  return kind === 'boss_darius' || kind === 'boss_ixtal_axiarch' || kind === 'boss_targon_guardian';
}

export function createBossPhaseState(kind: ReworkedBossKind): BossPhaseState {
  return {
    kind,
    phase: 1,
    transitionTimer: 0,
    stagger: 0,
    staggerMax: 100,
    staggeredTimer: 0,
    staggerCount: 0,
    qiyanaElement: 'ice',
    elementTimer: 6.0,
    specialCd: 2.2,
    orbitAngle: 0,
    telegraphs: [],
    nextTelegraphId: 1,
  };
}

export function addBossStagger(ctx: GameEngineContext, e: EnemyEntity, amount: number): boolean {
  const bp = e.bossPhase;
  if (!bp || e.dead || e.hp <= 0 || bp.transitionTimer > 0 || bp.staggeredTimer > 0 || amount <= 0) {
    return false;
  }
  bp.stagger = Math.min(bp.staggerMax, bp.stagger + amount);
  if (bp.stagger >= bp.staggerMax) {
    bp.stagger = 0;
    bp.staggerCount += 1;
    bp.staggeredTimer = 2.5;
    bp.staggerMax = Math.round(bp.staggerMax * 1.35);
    bp.telegraphs = [];
    if (e.kind === 'boss_darius') cancelDariusAction(e);
    e.vx = 0;
    e.attackCooldown = Math.max(e.attackCooldown, 2.5);
    spawnFloatingText(ctx, e.x + e.w / 2, e.y - 34, 'VỠ THẾ! +30% DMG', '#fde047', 1.05, true);
    spawnBurst(ctx, e.x + e.w / 2, e.y + e.h * 0.45, '#fde047', 22, 230);
    addShake(ctx, 8, 0.22);
    ctx.hudVitalDirty = true;
    return true;
  }
  ctx.hudVitalDirty = true;
  return false;
}

function spawnPhase2Special(ctx: GameEngineContext, e: EnemyEntity, bp: BossPhaseState): void {
  const region = REGIONS[ctx.save.currentRegion];
  const groundY = region.groundY;
  const px = ctx.player.x + ctx.player.w / 2;
  const ex = e.x + e.w / 2;
  const baseDmg = Math.max(36, e.atk * 0.95);

  if (bp.kind === 'boss_darius') {
    // Low ground shockwave — jumpable by every champion!
    const dir = px >= ex ? 1 : -1;
    const width = 420;
    const tx = dir > 0 ? ex : ex - width;
    bp.telegraphs.push({
      id: bp.nextTelegraphId++,
      kind: 'shockwave',
      x: Math.max(20, Math.min(region.width - width - 20, tx)),
      y: groundY - 40,
      w: width,
      h: 40,
      elapsed: 0,
      duration: 0.85,
      damage: baseDmg,
      color: '#ef4444',
      resolved: false,
    });
    spawnFloatingText(ctx, ex, e.y - 26, 'SÓNG HUYẾT NỘ · NHẢY NÉ!', '#fca5a5', 0.88);
    bp.specialCd = 4.6;
    return;
  }

  if (bp.kind === 'boss_ixtal_axiarch') {
    const el = bp.qiyanaElement;
    if (el === 'ice') {
      bp.telegraphs.push({
        id: bp.nextTelegraphId++,
        kind: 'ice_zone',
        x: Math.max(40, Math.min(region.width - 260, px - 110)),
        y: groundY - 34,
        w: 220,
        h: 34,
        elapsed: 0,
        duration: 0.85,
        damage: Math.max(34, (e.magicPower ?? e.atk) * 0.85),
        color: '#38bdf8',
        resolved: false,
      });
      spawnFloatingText(ctx, ex, e.y - 26, 'BĂNG NGUYÊN TỐ!', '#7dd3fc', 0.85);
    } else if (el === 'earth') {
      bp.telegraphs.push({
        id: bp.nextTelegraphId++,
        kind: 'earth_pillar',
        x: Math.max(40, Math.min(region.width - 130, px - 45)),
        y: groundY - 210,
        w: 90,
        h: 210,
        elapsed: 0,
        duration: 0.85,
        damage: Math.max(38, e.atk * 0.9),
        color: '#f59e0b',
        resolved: false,
      });
      spawnFloatingText(ctx, ex, e.y - 26, 'ĐẤT NGUYÊN TỐ!', '#fcd34d', 0.85);
    } else {
      bp.telegraphs.push({
        id: bp.nextTelegraphId++,
        kind: 'brush_slash',
        x: Math.max(40, Math.min(region.width - 220, px - 95)),
        y: groundY - 90,
        w: 190,
        h: 90,
        elapsed: 0,
        duration: 0.55,
        damage: Math.max(36, e.atk * 0.85),
        color: '#34d399',
        resolved: false,
      });
      spawnFloatingText(ctx, ex, e.y - 26, 'CỎ NGUYÊN TỐ!', '#6ee7b7', 0.85);
    }
    bp.specialCd = 3.8;
    return;
  }

  // Aurelion Sol Phase 2: 3 spaced meteor strikes (guarantee walkable safe gaps even near walls)
  const anchorX = Math.max(280, Math.min(region.width - 280, px));
  const offsets = [-210, 0, 210];
  for (const off of offsets) {
    const mx = anchorX + off;
    bp.telegraphs.push({
      id: bp.nextTelegraphId++,
      kind: 'meteor',
      x: mx - 46,
      y: groundY - 92,
      w: 92,
      h: 92,
      elapsed: 0,
      duration: 0.9,
      damage: Math.max(42, (e.magicPower ?? e.atk) * 0.95),
      color: '#fbbf24',
      resolved: false,
    });
  }
  spawnFloatingText(ctx, ex, e.y - 26, 'THIÊN THẠCH RƠI!', '#fde68a', 0.9);
  bp.specialCd = 4.2;
}

function resolveTelegraph(ctx: GameEngineContext, e: EnemyEntity, tg: BossTelegraph): void {
  const p = ctx.player;
  const hit =
    p.x + p.w > tg.x &&
    p.x < tg.x + tg.w &&
    p.y + p.h > tg.y &&
    p.y < tg.y + tg.h;
  const cx = tg.x + tg.w / 2;
  const cy = tg.y + tg.h / 2;
  spawnBurst(ctx, cx, cy, tg.color, 16, 210);
  addShake(ctx, 6, 0.16);
  if (!hit || p.hp <= 0) return;
  const dmgKind = tg.kind === 'ice_zone' || tg.kind === 'meteor' ? 'magic' : 'physical';
  const dealt = damagePlayer(ctx, tg.damage, 'skill', `${e.name} · Pha 2`, 'normal', dmgKind, false, false, undefined, false, e);
  if (dealt !== null && dealt > 0) {
    if (tg.kind === 'ice_zone') ctx.dariusSlowUntil = Math.max(ctx.dariusSlowUntil ?? 0, ctx.time + 1.8);
    if (tg.kind === 'earth_pillar' && p.onGround) {
      p.vy = -420;
      p.onGround = false;
    }
  }
}

/**
 * Advances Phase 2 transition, stagger break, Qiyana element cycling, and telegraphed attacks.
 * Returns true if normal boss AI should pause this frame (during transition or stagger break).
 */
export function tickBossPhases(ctx: GameEngineContext, e: EnemyEntity, dt: number): boolean {
  const bp = e.bossPhase;
  if (!bp || e.dead || e.hp <= 0) return false;
  bp.orbitAngle = (bp.orbitAngle + dt * 2.4) % (Math.PI * 2);

  // Trigger Phase 2 strictly below 50% HP
  if (bp.phase === 1 && e.hp < e.maxHp * 0.5) {
    bp.phase = 2;
    bp.transitionTimer = 1.2;
    bp.specialCd = 1.1;
    if (e.kind === 'boss_darius') cancelDariusAction(e);
    e.vx = 0;
    const callout =
      bp.kind === 'boss_darius'
        ? 'DARIUS · PHA 2: HUYẾT NỘ TOÀN PHẦN!'
        : bp.kind === 'boss_ixtal_axiarch'
        ? 'QIYANA · PHA 2: TAM NGUYÊN TỐ!'
        : 'AURELION SOL · PHA 2: THIÊN THẠCH RƠI!';
    ctx.showBanner(callout);
    spawnFloatingText(ctx, e.x + e.w / 2, e.y - 36, 'PHA 2!', '#f97316', 1.15, true);
    spawnBurst(ctx, e.x + e.w / 2, e.y + e.h / 2, '#f97316', 24, 240);
    addShake(ctx, 10, 0.25);
    ctx.hudVitalDirty = true;
    return true;
  }

  // Advance active telegraphs independently
  for (let i = bp.telegraphs.length - 1; i >= 0; i--) {
    const tg = bp.telegraphs[i];
    tg.elapsed += dt;
    if (!tg.resolved && tg.elapsed >= tg.duration) {
      tg.resolved = true;
      resolveTelegraph(ctx, e, tg);
      bp.telegraphs.splice(i, 1);
    }
  }

  if (bp.transitionTimer > 0) {
    bp.transitionTimer = Math.max(0, bp.transitionTimer - dt);
    e.vx = 0;
    return true;
  }

  if (bp.staggeredTimer > 0) {
    bp.staggeredTimer = Math.max(0, bp.staggeredTimer - dt);
    e.vx = 0;
    return true;
  }

  if (bp.phase === 2 && (e.bossEngaged || Math.abs(ctx.player.x - e.x) < 620) && !(ctx.dev.isDevMode && !ctx.dev.enemyAiActive)) {
    if (bp.kind === 'boss_ixtal_axiarch') {
      bp.elementTimer -= dt;
      if (bp.elementTimer <= 0) {
        bp.elementTimer = 5.5;
        bp.qiyanaElement = bp.qiyanaElement === 'ice' ? 'earth' : bp.qiyanaElement === 'earth' ? 'brush' : 'ice';
      }
    }
    bp.specialCd -= dt;
    if (bp.specialCd <= 0) {
      spawnPhase2Special(ctx, e, bp);
    }
  }
  return false;
}
