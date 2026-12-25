import { createInitialAllyChampionState } from '../champions/ioniaAlliesCombat';
import { createZedState } from '../champions/zedCombat';
import type { EnemyEntity } from '../types';
import { REGIONS } from '../worldData';
import type { GameEngineContext } from './context';
import { eclipseShield } from './eclipse';
import { equippedGearIds } from './ioniaGear';
import type { PvpFighterSnapshot, PvpWorldSnapshot } from './pvpTypes';

const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;

function safeCloneJson<T>(val: T): T | undefined {
  if (val === undefined || val === null) return undefined;
  try {
    return JSON.parse(
      JSON.stringify(val, (_key, value) => (value instanceof Set ? [...value] : value instanceof Map ? [...value.entries()] : value)),
    ) as T;
  } catch {
    return undefined;
  }
}

function buildP1Snapshot(ctx: GameEngineContext): PvpFighterSnapshot {
  const p = ctx.player;
  const champion = ctx.getChampion();
  const isStunned = ctx.duelStunnedUntilLanding || (ctx.duelStunTimer ?? 0) > 0;
  return {
    champion,
    x: Math.round(p.x * 10) / 10,
    y: Math.round(p.y * 10) / 10,
    w: p.w,
    h: p.h,
    vx: Math.round(p.vx),
    vy: Math.round(p.vy),
    facing: p.facing,
    onGround: p.onGround,
    hp: Math.max(0, Math.round(p.hp)),
    maxHp: Math.max(1, Math.round(p.maxHp)),
    shield: Math.round(ctx.yone.shield),
    shieldTimer: ctx.yone.shieldTimer,
    eclipseShield: eclipseShield(ctx.save.ioniaGear, ctx.eclipse, ctx.time),
    resource: p.resource ? { ...p.resource } : undefined,
    attackAnimTimer: r2(p.attackAnimTimer),
    attackAnimKind: p.attackAnimKind,
    dashingTimer: r2(p.dashingTimer),
    wAnimTimer: r2(p.wAnimTimer),
    ultTimer: r2(p.ultTimer),
    hitFlashTimer: r2(p.hitFlashTimer),
    qStacks: p.qStacks,
    qStackTimer: r2(p.qStackTimer),
    stunTimer: isStunned ? Math.max(0.1, r2(ctx.duelStunTimer ?? 0)) : 0,
    airborneTimer: ctx.duelKnockup > 0 ? r2(ctx.duelKnockup) : 0,
    suspendedTimer: 0,
    tauntRemaining: Math.max(0, r2((ctx.shenTaunt?.until ?? 0) - ctx.time)),
    markedByETimer: 0,
    ireliaMarkTimer: 0,
    cooldowns: {
      q: Math.round(p.cdQ * 100) / 100,
      w: Math.round(p.cdW * 100) / 100,
      e: Math.round(p.cdE * 100) / 100,
      r: Math.round(p.cdR * 100) / 100,
      maxQ: p.maxCdQ,
      maxW: p.maxCdW,
      maxE: p.maxCdE,
      maxR: p.maxCdR,
    },
    gear: equippedGearIds(ctx.save.ioniaGear),
    yoneVisual: champion === 'yone' ? safeCloneJson({ action: ctx.yone.action, spirit: ctx.yone.spirit ? { x: ctx.yone.spirit.x, y: ctx.yone.spirit.y, facing: ctx.yone.spirit.facing, remaining: ctx.yone.spirit.remaining } : null, shield: ctx.yone.shield, shieldTimer: ctx.yone.shieldTimer, q3Recovery: ctx.yone.q3Recovery }) : undefined,
    allyVisual: (champion === 'karma' || champion === 'shen' || champion === 'irelia') ? safeCloneJson({
      actionTimer: ctx.allyChampion.actionTimer,
      actionDuration: ctx.allyChampion.actionDuration,
      actionKind: ctx.allyChampion.actionKind,
      hurtAnimTimer: ctx.allyChampion.hurtAnimTimer,
      karmaMantra: ctx.allyChampion.karmaMantra,
      karmaMantraStacks: ctx.allyChampion.karmaMantraStacks,
      shenEmpowerStacks: ctx.allyChampion.shenEmpowerStacks,
      shenDomeTimer: ctx.allyChampion.shenDomeTimer,
      shenBlade: ctx.allyChampion.shenBlade ? { x: ctx.allyChampion.shenBlade.x, y: ctx.allyChampion.shenBlade.y } : undefined,
      shenR: ctx.allyChampion.shenR,
      ireliaPassiveStacks: ctx.allyChampion.ireliaPassiveStacks,
      ireliaPassiveRemaining: ctx.allyChampion.ireliaPassiveRemaining,
      ireliaWHold: ctx.allyChampion.ireliaWHold,
      beamEffect: ctx.allyChampion.beamEffect,
      ringEffect: ctx.allyChampion.ringEffect,
      moveBoostTimer: ctx.allyChampion.moveBoostTimer,
    }) : undefined,
    zedVisual: champion === 'zed' ? safeCloneJson({
      shadows: ctx.zed.shadows,
      rShadow: ctx.zed.rShadow,
    }) : undefined,
  };
}

function buildP2Snapshot(ctx: GameEngineContext, e: EnemyEntity | undefined): PvpFighterSnapshot {
  const fallbackChamp = ctx.pvp?.config.p2.champion ?? 'irelia';
  if (!e || !e.bot) {
    return {
      champion: fallbackChamp,
      x: 1220,
      y: REGIONS.ionia_village.groundY - 68,
      w: 38,
      h: 68,
      vx: 0,
      vy: 0,
      facing: -1,
      onGround: true,
      hp: 0,
      maxHp: 100,
      shield: 0,
      shieldTimer: 0,
      eclipseShield: 0,
      attackAnimTimer: 0,
      attackAnimKind: 'basic',
      dashingTimer: 0,
      wAnimTimer: 0,
      ultTimer: 0,
      hitFlashTimer: 0,
      qStacks: 0,
      qStackTimer: 0,
      stunTimer: 0,
      airborneTimer: 0,
      suspendedTimer: 0,
      tauntRemaining: 0,
      markedByETimer: 0,
      ireliaMarkTimer: 0,
      cooldowns: { q: 0, w: 0, e: 0, r: 0, maxQ: 1, maxW: 1, maxE: 1, maxR: 1 },
      gear: [],
    };
  }
  const b = e.bot;
  const cd = b.cooldowns;
  return {
    champion: b.champion,
    x: Math.round(e.x * 10) / 10,
    y: Math.round(e.y * 10) / 10,
    w: e.w,
    h: e.h,
    vx: Math.round(e.vx),
    vy: Math.round(e.vy),
    facing: e.facing,
    onGround: e.onGround,
    hp: Math.max(0, Math.round(e.hp)),
    maxHp: Math.max(1, Math.round(e.maxHp)),
    shield: Math.round(b.shield),
    shieldTimer: b.shieldTimer,
    eclipseShield: eclipseShield(b.devGear?.gear, b.devGear?.eclipse, ctx.time),
    resource: e.resource ? { ...e.resource } : undefined,
    attackAnimTimer: b.action ? Math.max(0.05, b.action.spec.duration - b.action.elapsed) : 0,
    attackAnimKind: b.action ? (b.action.move.startsWith('q') ? 'q1' : b.action.move === 'w' ? 'w' : b.action.move === 'e' ? 'e' : b.action.move === 'r' ? 'r' : 'basic') : 'basic',
    dashingTimer: b.action?.move === 'e' ? 0.1 : 0,
    wAnimTimer: b.action?.move === 'w' ? 0.1 : 0,
    ultTimer: b.action?.move === 'r' ? 0.1 : 0,
    hitFlashTimer: r2(e.hitFlashTimer),
    qStacks: b.qStacks,
    qStackTimer: r2(b.qTimer),
    stunTimer: r2(e.stunTimer ?? 0),
    airborneTimer: r2(e.airborneTimer),
    suspendedTimer: r2(e.suspendedTimer),
    tauntRemaining: Math.max(0, r2((e.shenTauntedUntil ?? 0) - ctx.time)),
    markedByETimer: r2(e.markedByETimer ?? 0),
    ireliaMarkTimer: r2(e.ireliaMarkTimer ?? 0),
    cooldowns: {
      q: r2(cd.q),
      w: r2(cd.w),
      e: r2(cd.e),
      r: r2(cd.r),
      maxQ: Math.max(r2(cd.q), 4),
      maxW: Math.max(r2(cd.w), 8),
      maxE: Math.max(r2(cd.e), 7),
      maxR: Math.max(r2(cd.r), 14),
    },
    gear: b.devGear ? equippedGearIds(b.devGear.gear) : [],
    botAction: b.action ? safeCloneJson({ move: b.action.move, elapsed: r2(b.action.elapsed), spec: b.action.spec, x: r1(b.action.x), y: r1(b.action.y), endX: r1(b.action.endX), endY: r1(b.action.endY), facing: b.action.facing }) : undefined,
    botSpirit: b.spirit ? safeCloneJson({ x: b.spirit.x, y: b.spirit.y, facing: b.spirit.facing, remaining: b.spirit.remaining }) : undefined,
    botIonianVisual: b.ionian?.visual ? safeCloneJson({
      actionTimer: b.ionian.visual.actionTimer,
      actionDuration: b.ionian.visual.actionDuration,
      actionKind: b.ionian.visual.actionKind,
      karmaMantra: b.ionian.visual.karmaMantra,
      karmaMantraStacks: b.ionian.visual.karmaMantraStacks,
      shenEmpowerStacks: b.ionian.visual.shenEmpowerStacks,
      shenDomeTimer: b.ionian.visual.shenDomeTimer,
      shenBlade: b.ionian.visual.shenBlade ? { x: b.ionian.visual.shenBlade.x, y: b.ionian.visual.shenBlade.y } : undefined,
      ireliaPassiveStacks: b.ionian.visual.ireliaPassiveStacks,
      ireliaWHold: b.ionian.visual.ireliaWHold,
      beamEffect: b.ionian.visual.beamEffect,
      ringEffect: b.ionian.visual.ringEffect,
      moveBoostTimer: b.ionian.visual.moveBoostTimer,
    }) : undefined,
    botZedVisual: b.zed ? safeCloneJson({
      shadows: b.zed.shadows,
      rShadow: b.zed.rShadow,
      animation: b.zed.animation,
    }) : undefined,
  };
}

export function buildPvpWorldSnapshot(ctx: GameEngineContext): PvpWorldSnapshot | null {
  if (!ctx.pvp) return null;
  ctx.pvp.snapshotSeq += 1;
  const p2 = ctx.enemies[0];
  return {
    seq: ctx.pvp.snapshotSeq,
    time: r2(ctx.time),
    cameraX: r1(ctx.cameraX),
    cameraY: r1(ctx.cameraY),
    round: ctx.pvp.round,
    score: [ctx.pvp.score[0], ctx.pvp.score[1]],
    roundWinner: ctx.pvp.roundWinner,
    matchWinner: ctx.pvp.matchWinner,
    countdown: Math.max(0, r2(ctx.pvp.countdown)),
    p1: buildP1Snapshot(ctx),
    p2: buildP2Snapshot(ctx, p2),
    projectiles: ctx.projectiles.slice(0, 16).map(({ hitIds: _h, owner: _o, homing: _hm, karmaFlight: _kf, ireliaPassiveCast: _ip, ireliaRVolleyVisual: _ir, ...rest }) => ({ ...rest, x: r1(rest.x), y: r1(rest.y), vx: Math.round(rest.vx), vy: Math.round(rest.vy), life: r2(rest.life), damage: Math.round(rest.damage) })),
    tornadoes: ctx.tornadoes.slice(0, 8).map(({ hitIds: _h, owner: _o, ...rest }) => ({ ...rest, x: r1(rest.x), y: r1(rest.y), vx: Math.round(rest.vx), life: r2(rest.life), rotation: r2(rest.rotation) })),
    windWalls: ctx.windWalls.slice(0, 6).map(({ owner: _o, ...rest }) => ({ ...rest, x: r1(rest.x), y: r1(rest.y), life: r2(rest.life) })),
    slashArcs: ctx.slashArcs.slice(0, 10).map((s) => ({ ...s, x: r1(s.x), y: r1(s.y) })),
    karmaBlasts: (ctx.karmaBlasts ?? []).slice(0, 4).map(({ owner: _o, ...rest }) => ({ ...rest, x: r1(rest.x), y: r1(rest.y), remaining: r2(rest.remaining) })),
    floatingTexts: ctx.floatingTexts.slice(-4).map((t) => ({ ...t, x: Math.round(t.x), y: Math.round(t.y), life: r2(t.life), scale: r2(t.scale) })),
    particles: ctx.particles.slice(-3).map((pt) => ({ ...pt, x: Math.round(pt.x), y: Math.round(pt.y), vx: Math.round(pt.vx), vy: Math.round(pt.vy), size: r1(pt.size), life: r2(pt.life), maxLife: r2(pt.maxLife) })),
  };
}

function lerpPosition(cur: number, target: number, alpha: number): number {
  return Math.abs(target - cur) > 140 ? target : cur + (target - cur) * alpha;
}

/**
 * Smoothly interpolates Guest fighter & camera positions toward the latest Host snapshot
 * and dead-reckons projectiles/tornadoes between packets for fluid 60/120fps rendering.
 */
export function stepGuestInterpolation(ctx: GameEngineContext, dt: number): void {
  const snap = ctx.pvp?.remoteSnapshot;
  if (!snap || dt <= 0) return;
  const alpha = 1 - Math.exp(-22 * dt);
  ctx.cameraX = lerpPosition(ctx.cameraX, snap.cameraX, alpha);
  ctx.cameraY = lerpPosition(ctx.cameraY, snap.cameraY, alpha);
  ctx.player.x = lerpPosition(ctx.player.x, snap.p1.x, alpha);
  ctx.player.y = lerpPosition(ctx.player.y, snap.p1.y, alpha);
  const p2 = ctx.enemies[0];
  if (p2) {
    p2.x = lerpPosition(p2.x, snap.p2.x, alpha);
    p2.y = lerpPosition(p2.y, snap.p2.y, alpha);
  }
  for (const proj of ctx.projectiles) {
    proj.x += proj.vx * dt;
    proj.y += proj.vy * dt;
  }
  for (const tor of ctx.tornadoes) {
    tor.x += tor.vx * dt;
    tor.rotation += dt * 10;
  }
}

export function applyPvpWorldSnapshot(ctx: GameEngineContext, snap: PvpWorldSnapshot, lerpAlpha = 0.55): void {
  if (!ctx.pvp) return;
  if (snap.seq <= ctx.pvp.lastAppliedSeq && snap.round === ctx.pvp.round) return;
  const roundChanged = snap.round !== ctx.pvp.round;
  ctx.pvp.lastAppliedSeq = snap.seq;
  ctx.pvp.remoteSnapshot = snap;
  ctx.pvp.round = snap.round;
  ctx.pvp.score = [snap.score[0], snap.score[1]];
  ctx.pvp.roundWinner = snap.roundWinner;
  ctx.pvp.matchWinner = snap.matchWinner;
  ctx.pvp.countdown = snap.countdown;
  ctx.time = snap.time;
  const posAlpha = roundChanged ? 1 : lerpAlpha;
  if (posAlpha > 0) {
    ctx.cameraX = lerpPosition(ctx.cameraX, snap.cameraX, posAlpha);
    ctx.cameraY = lerpPosition(ctx.cameraY, snap.cameraY, posAlpha);
  }

  // Sync P1 (ctx.player)
  const p = ctx.player;
  const s1 = snap.p1;
  ctx.dev.champion = s1.champion;
  if (posAlpha > 0 || Math.abs(s1.x - p.x) > 140 || Math.abs(s1.y - p.y) > 140) {
    p.x = posAlpha > 0 ? lerpPosition(p.x, s1.x, posAlpha) : s1.x;
    p.y = posAlpha > 0 ? lerpPosition(p.y, s1.y, posAlpha) : s1.y;
  }
  p.w = s1.w;
  p.h = s1.h;
  p.vx = s1.vx;
  p.vy = s1.vy;
  p.facing = s1.facing;
  p.onGround = s1.onGround;
  p.hp = s1.hp;
  p.maxHp = s1.maxHp;
  p.resource = s1.resource ? { ...s1.resource, perSecond: 0 } : undefined;
  p.attackAnimTimer = s1.attackAnimTimer;
  p.attackAnimKind = s1.attackAnimKind;
  p.dashingTimer = s1.dashingTimer;
  p.wAnimTimer = s1.wAnimTimer;
  p.ultTimer = s1.ultTimer;
  p.hitFlashTimer = s1.hitFlashTimer;
  p.qStacks = s1.qStacks;
  p.qStackTimer = s1.qStackTimer;
  p.cdQ = s1.cooldowns.q;
  p.cdW = s1.cooldowns.w;
  p.cdE = s1.cooldowns.e;
  p.cdR = s1.cooldowns.r;
  p.maxCdQ = s1.cooldowns.maxQ;
  p.maxCdW = s1.cooldowns.maxW;
  p.maxCdE = s1.cooldowns.maxE;
  p.maxCdR = s1.cooldowns.maxR;
  ctx.duelStunTimer = s1.stunTimer;
  ctx.duelKnockup = s1.airborneTimer;
  ctx.yone.shield = s1.shield;
  ctx.yone.shieldTimer = s1.shieldTimer;

  if (s1.yoneVisual && typeof s1.yoneVisual === 'object') {
    const yv = s1.yoneVisual as Record<string, any>;
    ctx.yone.action = yv.action ?? null;
    ctx.yone.spirit = yv.spirit ? { ...yv.spirit, damage: new Map() } : null;
    ctx.yone.q3Recovery = yv.q3Recovery ?? 0;
  }
  if (s1.allyVisual && typeof s1.allyVisual === 'object') {
    Object.assign(ctx.allyChampion, createInitialAllyChampionState(), s1.allyVisual);
  }
  if (s1.zedVisual && typeof s1.zedVisual === 'object') {
    const zv = s1.zedVisual as Record<string, any>;
    ctx.zed = { ...createZedState(), shadows: zv.shadows ?? [], rShadow: zv.rShadow ?? null };
  }

  // Sync P2 (ctx.enemies[0])
  const p2 = ctx.enemies[0];
  const s2 = snap.p2;
  if (p2) {
    if (posAlpha > 0 || Math.abs(s2.x - p2.x) > 140 || Math.abs(s2.y - p2.y) > 140) {
      p2.x = posAlpha > 0 ? lerpPosition(p2.x, s2.x, posAlpha) : s2.x;
      p2.y = posAlpha > 0 ? lerpPosition(p2.y, s2.y, posAlpha) : s2.y;
    }
    p2.w = s2.w;
    p2.h = s2.h;
    p2.vx = s2.vx;
    p2.vy = s2.vy;
    p2.facing = s2.facing;
    p2.onGround = s2.onGround;
    p2.hp = s2.hp;
    p2.maxHp = s2.maxHp;
    p2.dead = s2.hp <= 0;
    p2.resource = s2.resource ? { ...s2.resource, perSecond: 0 } : undefined;
    p2.hitFlashTimer = s2.hitFlashTimer;
    p2.stunTimer = s2.stunTimer;
    p2.airborneTimer = s2.airborneTimer;
    p2.suspendedTimer = s2.suspendedTimer;
    p2.markedByETimer = s2.markedByETimer;
    p2.ireliaMarkTimer = s2.ireliaMarkTimer;
    if (p2.bot) {
      p2.bot.champion = s2.champion;
      p2.bot.shield = s2.shield;
      p2.bot.shieldTimer = s2.shieldTimer;
      p2.bot.qStacks = s2.qStacks;
      p2.bot.qTimer = s2.qStackTimer;
      p2.bot.cooldowns.q = s2.cooldowns.q;
      p2.bot.cooldowns.w = s2.cooldowns.w;
      p2.bot.cooldowns.e = s2.cooldowns.e;
      p2.bot.cooldowns.r = s2.cooldowns.r;
      p2.bot.action = (s2.botAction as any) ?? null;
      p2.bot.spirit = s2.botSpirit ? { ...(s2.botSpirit as any), damage: new Map() } : null;
      if (s2.botIonianVisual && typeof s2.botIonianVisual === 'object') {
        p2.bot.ionian = p2.bot.ionian ?? { visual: createInitialAllyChampionState(), marked: 0, tether: 0 };
        Object.assign(p2.bot.ionian.visual, createInitialAllyChampionState(), s2.botIonianVisual);
      }
      if (s2.botZedVisual && typeof s2.botZedVisual === 'object') {
        const zv = s2.botZedVisual as Record<string, any>;
        p2.bot.zed = { ...(p2.bot.zed ?? createZedState()), invulnerableUntil: 0, passiveUntil: 0, wReturned: false, rReturned: false, shadows: zv.shadows ?? [], rShadow: zv.rShadow ?? null, animation: zv.animation };
      }
    }
  }

  ctx.projectiles = snap.projectiles.map((proj) => ({ ...proj, hitIds: new Set<number>() }));
  ctx.tornadoes = snap.tornadoes.map((tor) => ({ ...tor, hitIds: new Set<number>() }));
  ctx.windWalls = snap.windWalls.map((wall) => ({ ...wall }));
  ctx.slashArcs = snap.slashArcs.map((arc) => ({ ...arc }));
  ctx.karmaBlasts = snap.karmaBlasts.map((blast) => ({ ...blast }));
  ctx.floatingTexts = snap.floatingTexts.map((txt) => ({ ...txt }));
  ctx.particles = snap.particles.map((pt) => ({ ...pt }));
}
