import type { BotMoveId, ChampionBotState } from '../championBot';
import { BOT_MOVES } from '../championBot';
import type { EnemyEntity, RegionDef } from '../types';
import { getChampionMoveSpeed, REGIONS } from '../worldData';
import type { GameEngineContext } from './context';
import { botJumpSpeedScale, botMoveSpeed } from './devBotGear';
import { DOUBLE_JUMP_SPEED, JUMP_SPEED } from './physics';
import { EMPTY_PVP_INPUT, type PvpInputState } from './pvpTypes';
import { canStepInDirection, getWalkableSpanAt } from './terrainAwareness';

/** Dedicated 1040 px flat + platform arena in Ionia Village so both fighters stay framed cleanly. */
export const PVP_ARENA = {
  regionId: 'ionia_village' as const,
  minX: 460,
  maxX: 1500,
  p1SpawnX: 720,
  p2SpawnX: 1220,
  groundY: REGIONS.ionia_village.groundY,
} as const;

export type PvpActionKey = keyof PvpInputState;

export type PvpKeymap = Readonly<Record<string, PvpActionKey>>;

/**
 * 1-Machine 2P — Player 1 (Left hand): WASD + F (basic) + Q/E/R/T (skills).
 * Zero overlap with Player 2.
 */
export const P1_LOCAL_KEYMAP: PvpKeymap = {
  KeyA: 'left',
  KeyD: 'right',
  KeyW: 'jump',
  KeyS: 'drop',
  KeyF: 'basic',
  KeyQ: 'q',
  KeyE: 'w',
  KeyR: 'e',
  KeyT: 'r',
};

/**
 * 1-Machine 2P — Player 2 (Right hand): Arrows + J/Numpad0 (basic) + U/I/O/P or Numpad 1/2/3/4 (skills).
 * Zero overlap with Player 1.
 */
export const P2_LOCAL_KEYMAP: PvpKeymap = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'jump',
  ArrowDown: 'drop',
  KeyJ: 'basic',
  Numpad0: 'basic',
  KeyU: 'q',
  Numpad1: 'q',
  KeyI: 'w',
  Numpad2: 'w',
  KeyO: 'e',
  Numpad3: 'e',
  KeyP: 'r',
  Numpad4: 'r',
};

/** Standard 1-player controls used by Host (P1) and Guest (P2) in LAN / Online matches. */
export const SOLO_SCREEN_KEYMAP: PvpKeymap = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  Space: 'jump',
  ArrowUp: 'jump',
  ArrowDown: 'drop',
  KeyA: 'basic',
  KeyQ: 'q',
  KeyW: 'w',
  KeyE: 'e',
  KeyR: 'r',
};

export const P1_KEY_LABELS = {
  left: 'A',
  right: 'D',
  jump: 'W',
  drop: 'S',
  basic: 'F',
  q: 'Q',
  w: 'E',
  e: 'R',
  r: 'T',
} as const;

export const P2_KEY_LABELS = {
  left: '←',
  right: '→',
  jump: '↑',
  drop: '↓',
  basic: 'J',
  q: 'U',
  w: 'I',
  e: 'O',
  r: 'P',
} as const;

export function readPvpInput(heldKeys: ReadonlySet<string>, keymap: PvpKeymap): PvpInputState {
  const out: PvpInputState = { ...EMPTY_PVP_INPUT };
  for (const [code, action] of Object.entries(keymap)) {
    if (heldKeys.has(code)) out[action] = true;
  }
  return out;
}

export function pvpKeyJustPressed(input: PvpInputState, prev: PvpInputState, action: PvpActionKey): boolean {
  return input[action] && !prev[action];
}

export function hasPvpKeymapCollision(a: PvpKeymap, b: PvpKeymap): string[] {
  return Object.keys(a).filter((code) => Object.prototype.hasOwnProperty.call(b, code));
}

export function computePvpCamera(
  p1: { x: number; y: number; w: number; h: number },
  p2: { x: number; y: number; w: number; h: number } | undefined,
  viewW: number,
  viewH: number,
  region: RegionDef,
): { targetX: number; targetY: number } {
  const p1Cx = p1.x + p1.w / 2;
  const p1Cy = p1.y + p1.h / 2;
  const midX = p2 ? (p1Cx + (p2.x + p2.w / 2)) * 0.5 : p1Cx;
  const midY = p2 ? (p1Cy + (p2.y + p2.h / 2)) * 0.5 : p1Cy;
  const arenaWidth = PVP_ARENA.maxX - PVP_ARENA.minX;
  const rawX = viewW >= arenaWidth ? (PVP_ARENA.minX + PVP_ARENA.maxX - viewW) * 0.5 : midX - viewW * 0.5;
  const minCamX = Math.max(0, PVP_ARENA.minX - 60);
  const maxCamX = Math.max(minCamX, Math.min(region.width - viewW, PVP_ARENA.maxX - viewW + 60));
  const targetX = viewW >= arenaWidth ? Math.max(0, Math.min(region.width - viewW, rawX)) : Math.max(minCamX, Math.min(maxCamX, rawX));
  const targetY = Math.max(0, Math.min(region.height - viewH, midY - viewH * 0.58));
  return { targetX, targetY };
}

export function clampPvpX(x: number, width: number): number {
  return Math.max(PVP_ARENA.minX, Math.min(PVP_ARENA.maxX - width, x));
}

/** Moves a human-controlled P2 fighter with exact player jump/double-jump/drop-through feel. */
export function stepHumanP2Movement(
  ctx: GameEngineContext,
  e: EnemyEntity,
  bot: ChampionBotState,
  input: PvpInputState,
  prev: PvpInputState,
  dt: number,
): void {
  const region = REGIONS[ctx.save.currentRegion];
  const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const speed = botMoveSpeed(e) || getChampionMoveSpeed(bot.champion);
  const centerX = e.x + e.w / 2;
  const span = e.onGround ? getWalkableSpanAt(region, centerX, e.y + e.h, e.w) : null;

  if (moveDir !== 0) {
    e.facing = moveDir > 0 ? 1 : -1;
    const canMove = !span || canStepInDirection(region, centerX, e.y + e.h, e.w, moveDir as 1 | -1, 4);
    e.vx = canMove ? moveDir * speed : 0;
  } else {
    e.vx = 0;
  }

  const jumpPressed = pvpKeyJustPressed(input, prev, 'jump');
  const dropTap = pvpKeyJustPressed(input, prev, 'drop');
  const dropThrough = (input.drop && input.jump) || dropTap;
  if (dropThrough && e.onGround && e.y + e.h < region.groundY - 4) {
    e.dropThroughTimer = 0.24;
    e.onGround = false;
    e.y += 4;
    e.vy = Math.max(e.vy, 110);
  } else if (jumpPressed) {
    if (e.onGround) {
      e.vy = -JUMP_SPEED * botJumpSpeedScale(e);
      e.onGround = false;
      bot.jumpCount = 1;
    } else if (bot.jumpCount < 2 && e.vy > -120) {
      e.vy = -DOUBLE_JUMP_SPEED * botJumpSpeedScale(e);
      bot.jumpCount = 2;
    }
  }

  if (dt > 0) {
    e.x = clampPvpX(e.x, e.w);
  }
}

/**
 * Translates human P2 input into a concrete Yasuo/Yone BotMoveId.
 * Uses the exact same cooldown, stack, airborne R, and E-recall rules as the real champion kits.
 */
export function chooseHumanYasuoYoneMove(
  ctx: GameEngineContext,
  e: EnemyEntity,
  bot: ChampionBotState,
  input: PvpInputState,
  prev: PvpInputState,
): BotMoveId | undefined {
  const p = ctx.player;
  const cd = bot.cooldowns;
  const dx = p.x + p.w / 2 - (e.x + e.w / 2);
  const dy = p.y + p.h / 2 - (e.y + e.h / 2);
  const dist = Math.hypot(dx, dy);

  const rPressed = pvpKeyJustPressed(input, prev, 'r');
  const ePressed = pvpKeyJustPressed(input, prev, 'e');
  const wPressed = pvpKeyJustPressed(input, prev, 'w');
  const qPressed = pvpKeyJustPressed(input, prev, 'q');
  const basicPressed = input.basic;

  // R
  if (rPressed && cd.r <= 0 && BOT_MOVES[bot.champion].r) {
    if (bot.champion === 'yasuo') {
      const playerAirborne = p.y + p.h < REGIONS[ctx.save.currentRegion].groundY - 12 || ctx.duelKnockup > 0;
      if (playerAirborne && dist <= 400) return 'r';
    } else {
      return 'r';
    }
  }

  // E (or Yone E recall when spirit is active)
  if (ePressed) {
    if (bot.champion === 'yone' && bot.spirit) return 'recall';
    if (cd.e <= 0 && BOT_MOVES[bot.champion].e) return 'e';
  }

  // W
  if (wPressed && cd.w <= 0 && BOT_MOVES[bot.champion].w) {
    return 'w';
  }

  // Q (Q1 / Q2 / Q3)
  if (qPressed && cd.q <= 0) {
    if (bot.qStacks >= 2) return 'q3';
    if (bot.qStacks === 1) return 'q2';
    return 'q1';
  }

  // Basic attack (hold or tap)
  if (basicPressed && cd.basic <= 0) {
    return 'basic';
  }

  return undefined;
}
