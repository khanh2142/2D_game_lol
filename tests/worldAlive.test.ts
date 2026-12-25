import assert from 'node:assert/strict';
import test from 'node:test';
import { YasuoGameEngine } from '../src/game/engine';
import { BGM_THEME_LABELS, BGM_THEMES, DynamicBgmEngine, resolveBgmTheme } from '../src/game/systems/dynamicBgm';
import { DEFAULT_BGM_VOLUME } from '../src/game/settings';
import {
  ALTAR_BUFF_SECONDS,
  ALTAR_DAMAGE_MULTIPLIER,
  CURSED_CHEST_SECONDS,
  isWorldEventEligibleRegion,
  maybeSpawnWorldEvent,
  tickWorldEvents,
  tryInteractWorldEvent,
  worldEventDamageMultiplier,
} from '../src/game/systems/worldEvents';

const noop = () => {};
if (typeof (globalThis as any).window === 'undefined') {
  (globalThis as any).window = { addEventListener: noop, removeEventListener: noop, devicePixelRatio: 1 };
}
if (typeof (globalThis as any).Image === 'undefined') {
  (globalThis as any).Image = class { set src(_: string) {} };
}

function createEngine() {
  return new YasuoGameEngine(
    { clientWidth: 1280, clientHeight: 720, getContext: () => ({ setTransform: noop }) } as any,
    { onHudUpdate: noop, onGameStateChange: noop, onOpenNpc: noop, onToggleMap: noop, onToggleBag: noop },
  ) as any;
}

test('Dynamic BGM maps all 13 Runeterra regions to distinct soundscapes + Boss / Boss P2, respects mute and volume', () => {
  const sampleRegions = [
    ['wasteland_prologue', 'wasteland'],
    ['ionia_forest', 'ionia'],
    ['noxus_bastion', 'noxus'],
    ['shurima_ruins', 'shurima'],
    ['targon_summit', 'targon'],
    ['ixtal_ixaocan', 'ixtal'],
    ['piltover_hextech', 'piltover'],
    ['zaun_sump', 'zaun'],
    ['bilgewater_harbor', 'bilgewater'],
    ['isles_sanctum', 'isles'],
    ['void_rift', 'void'],
    ['demacia_capital', 'demacia'],
    ['freljord_pass', 'freljord'],
  ] as const;
  const resolved = sampleRegions.map(([region, expected]) => {
    const theme = resolveBgmTheme(region);
    assert.equal(theme, expected, `${region} should resolve to ${expected}`);
    return theme;
  });
  assert.equal(new Set(resolved).size, 13, 'all 13 regions must have distinct BGM themes');

  for (const [id, cfg] of Object.entries(BGM_THEMES)) {
    assert.equal(cfg.notes.length, 16, `${id} should have 16 melodic steps`);
    assert.equal(cfg.bass.length, 8, `${id} should have 8 bass steps`);
    assert.ok(cfg.filterHz > 0, `${id} must have a valid filterHz`);
    assert.ok(BGM_THEME_LABELS[id as keyof typeof BGM_THEME_LABELS], `missing label for ${id}`);
  }

  assert.equal(resolveBgmTheme('ionia_forest', { hp: 800, maxHp: 1000 }), 'boss');
  assert.equal(resolveBgmTheme('ionia_forest', { hp: 400, maxHp: 1000 }), 'boss_p2');
  assert.equal(resolveBgmTheme('ionia_forest', { hp: 500, maxHp: 1000, isDummy: true }), 'ionia');
  assert.ok(BGM_THEMES.boss_p2.bpm > BGM_THEMES.boss.bpm);

  const bgm = new DynamicBgmEngine();
  assert.equal(bgm.getVolume(), DEFAULT_BGM_VOLUME);
  bgm.setVolume(0.75);
  assert.equal(bgm.getVolume(), 0.75);
  assert.equal(bgm.sync('noxus_bastion', null, true, 0.55), 'noxus');
  assert.equal(bgm.isMuted(), true);
  assert.equal(bgm.getActiveNodeCount(), 0);
  bgm.stop();
  assert.equal(bgm.getCurrentTheme(), null);
});

test('World event eligibility excludes prologue/bridge/village/race and Dev mode', () => {
  assert.equal(isWorldEventEligibleRegion('wasteland_prologue'), false);
  assert.equal(isWorldEventEligibleRegion('ionia_bridge'), false);
  assert.equal(isWorldEventEligibleRegion('ionia_village'), false);
  assert.equal(isWorldEventEligibleRegion('ionia_kennen_race'), false);
  assert.equal(isWorldEventEligibleRegion('ionia_forest'), true);

  const engine = createEngine();
  const s = engine.state;
  s.dev.isDevMode = true;
  assert.equal(maybeSpawnWorldEvent(s, 'ionia_forest', () => 0.1), undefined);
});

test('All 3 Campaign world events work via F interaction and clean up properly', () => {
  // 1. Cursed chest spawns 3 elites & rewards gold + potion when cleared within 15s
  {
    const engine = createEngine();
    const s = engine.state;
    s.dev.isDevMode = false;
    s.save.currentRegion = 'ionia_forest';
    s.save.gold = 100;
    s.save.hpPotions = 0;
    s.worldEvent = { regionId: 'ionia_forest', kind: 'cursed_chest', x: s.player.x + 20, y: s.player.y + s.player.h, activated: false, completed: false };
    assert.equal(tryInteractWorldEvent(s), true);
    assert.equal(s.worldEvent.activated, true);
    assert.equal(s.worldEvent.chestTimer, CURSED_CHEST_SECONDS);
    assert.equal(s.worldEvent.chestEnemyUids?.length, 3);
    // Kill all 3 elites before timeout
    for (const uid of s.worldEvent.chestEnemyUids!) {
      const m = s.enemies.find((e: any) => e.uid === uid);
      if (m) { m.hp = 0; m.dead = true; }
    }
    tickWorldEvents(s, 1.0);
    assert.equal(s.worldEvent.completed, true);
    assert.ok(s.save.gold > 100);
    assert.equal(s.save.hpPotions, 1);
  }

  // 2. Runeterra Altar sacrifices 30% HP for +25% dmg buff (45s), or safe gold when low HP
  {
    const engine = createEngine();
    const s = engine.state;
    s.dev.isDevMode = false;
    s.save.currentRegion = 'noxus_bastion';
    s.player.maxHp = 1000;
    s.player.hp = 1000;
    s.worldEvent = { regionId: 'noxus_bastion', kind: 'runeterra_altar', x: s.player.x + 10, y: s.player.y + s.player.h, activated: false, completed: false };
    assert.equal(tryInteractWorldEvent(s), true);
    assert.equal(s.player.hp, 700);
    assert.equal(s.worldEventBuffRemaining, ALTAR_BUFF_SECONDS);
    assert.equal(worldEventDamageMultiplier(s), ALTAR_DAMAGE_MULTIPLIER);
    tickWorldEvents(s, ALTAR_BUFF_SECONDS + 1);
    assert.equal(worldEventDamageMultiplier(s), 1);

    // Low HP gives safe gold instead of sacrificing HP
    s.player.hp = 200;
    const goldBefore = s.save.gold;
    s.worldEvent = { regionId: 'noxus_bastion', kind: 'runeterra_altar', x: s.player.x + 10, y: s.player.y + s.player.h, activated: false, completed: false };
    assert.equal(tryInteractWorldEvent(s), true);
    assert.equal(s.player.hp, 200);
    assert.ok(s.save.gold > goldBefore);
  }

  // 3. Wandering Merchant sells discounted gear when affordable
  {
    const engine = createEngine();
    const s = engine.state;
    s.dev.isDevMode = false;
    s.save.currentRegion = 'shurima_ruins';
    s.save.gold = 9999;
    s.worldEvent = { regionId: 'shurima_ruins', kind: 'wandering_merchant', x: s.player.x + 10, y: s.player.y + s.player.h, activated: false, completed: false, offerGearId: 'doran', offerPrice: 315 };
    assert.equal(tryInteractWorldEvent(s), true);
    assert.equal(s.worldEvent.completed, true);
    assert.equal(s.save.gold, 9999 - 315);
  }
});
