import assert from 'node:assert/strict';
import test from 'node:test';
import { YasuoGameEngine } from '../src/game/engine';
import {
  applyRuneOutgoingDamage,
  createRuneState,
  getRuneAttackSpeedMultiplier,
  getRuneMoveSpeedMultiplier,
  loadKeystoneRune,
  onRuneHitLanded,
  onRuneTakedown,
  saveKeystoneRune,
  tickRuneState,
} from '../src/game/systems/runeLoadout';

const noop = () => {};
if (typeof (globalThis as any).window === 'undefined') {
  (globalThis as any).window = { addEventListener: noop, removeEventListener: noop, devicePixelRatio: 1 };
}
if (typeof (globalThis as any).Image === 'undefined') {
  (globalThis as any).Image = class { set src(_: string) {} };
}

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => { map.set(k, v); },
    removeItem: (k: string) => { map.delete(k); },
    clear: () => { map.clear(); },
  };
}

function createEngine() {
  return new YasuoGameEngine(
    { clientWidth: 1280, clientHeight: 720, getContext: () => ({ setTransform: noop }) } as any,
    { onHudUpdate: noop, onGameStateChange: noop, onOpenNpc: noop, onToggleMap: noop, onToggleBag: noop },
  ) as any;
}

function mockTarget(hp = 1000, maxHp = 1000) {
  return { uid: 99, x: 300, y: 300, w: 50, h: 70, hp, maxHp, dead: false, isDummy: false } as any;
}

test('Default keystone rune is none (no-op) and persists selection in localStorage', () => {
  const prevStorage = (globalThis as any).localStorage;
  (globalThis as any).localStorage = createMemoryStorage();
  try {
    assert.equal(loadKeystoneRune(), 'none');
    const engine = createEngine();
    const s = engine.state;
    s.runeState = createRuneState('none');
    assert.equal(applyRuneOutgoingDamage(s, 100), 100);
    assert.equal(getRuneMoveSpeedMultiplier(s), 1);
    assert.equal(getRuneAttackSpeedMultiplier(s), 1);

    saveKeystoneRune('electrocute');
    assert.equal(loadKeystoneRune(), 'electrocute');
  } finally {
    (globalThis as any).localStorage = prevStorage;
  }
});

test('Conqueror, Lethal Tempo, and Grasp scale damage/speed/healing accurately', () => {
  // Conqueror
  {
    const s = createEngine().state;
    s.player.maxHp = 1000;
    s.player.hp = 500;
    s.runeState = createRuneState('conqueror');
    const target = mockTarget();
    for (let i = 0; i < 5; i++) onRuneHitLanded(s, target, 'skill', 100);
    assert.equal(s.runeState.conquerorStacks, 10);
    assert.equal(Math.round(applyRuneOutgoingDamage(s, 100)), 120);
    assert.ok(s.player.hp > 500);
    tickRuneState(s, 5.1);
    assert.equal(s.runeState.conquerorStacks, 0);
  }

  // Lethal Tempo
  {
    const s = createEngine().state;
    s.runeState = createRuneState('lethal_tempo');
    const target = mockTarget();
    for (let i = 0; i < 6; i++) onRuneHitLanded(s, target, 'basic', 50);
    assert.equal(s.runeState.lethalStacks, 6);
    assert.ok(getRuneAttackSpeedMultiplier(s) > 1.4);
  }

  // Grasp
  {
    const s = createEngine().state;
    s.player.maxHp = 1000;
    s.player.hp = 500;
    s.runeState = createRuneState('grasp');
    const target = mockTarget(1000, 1000);
    s.enemies = [target];
    tickRuneState(s, 4.1);
    assert.equal(s.runeState.graspReady, true);
    onRuneHitLanded(s, target, 'basic', 50);
    assert.equal(target.hp, 960);
    assert.equal(s.player.hp, 530);
    assert.equal(s.runeState.graspReady, false);
  }
});

test('Electrocute, Dark Harvest (reset on kill), and Phase Rush trigger properly', () => {
  // Electrocute
  {
    const s = createEngine().state;
    s.save.level = 10;
    s.runeState = createRuneState('electrocute');
    const target = mockTarget(1000, 1000);
    onRuneHitLanded(s, target, 'basic', 50);
    onRuneHitLanded(s, target, 'skill', 50);
    onRuneHitLanded(s, target, 'basic', 50);
    assert.equal(target.hp, 1000 - (45 + 10 * 8));
    assert.equal(s.runeState.electrocuteCd, 10);
  }

  // Dark Harvest
  {
    const s = createEngine().state;
    s.save.level = 10;
    s.runeState = createRuneState('dark_harvest');
    const target = mockTarget(400, 1000);
    onRuneHitLanded(s, target, 'basic', 50);
    assert.equal(s.runeState.darkHarvestStacks, 1);
    assert.equal(target.hp, 400 - (35 + 10 * 5));
    assert.equal(s.runeState.darkHarvestCd, 12);
    onRuneTakedown(s);
    assert.equal(s.runeState.darkHarvestCd, 0);
  }

  // Phase Rush
  {
    const s = createEngine().state;
    s.runeState = createRuneState('phase_rush');
    const target = mockTarget();
    onRuneHitLanded(s, target, 'basic', 50);
    onRuneHitLanded(s, target, 'skill', 50);
    onRuneHitLanded(s, target, 'basic', 50);
    assert.equal(getRuneMoveSpeedMultiplier(s), 1.35);
    tickRuneState(s, 3.1);
    assert.equal(getRuneMoveSpeedMultiplier(s), 1);
  }
});
