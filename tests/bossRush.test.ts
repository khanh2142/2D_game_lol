import assert from 'node:assert/strict';
import test from 'node:test';
import { YasuoGameEngine } from '../src/game/engine';
import {
  BOSS_RUSH_PACKS,
  BOSS_RUSH_RECORDS_KEY,
  computeBossRushGrade,
  exitBossRushRun,
  formatBossRushTime,
  loadBossRushRecords,
  recordBossRushHit,
  saveBossRushRecord,
  startBossRushRun,
  tickBossRush,
  useBossRushPotion,
} from '../src/game/systems/bossRush';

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

test('Boss Rush grades S+/S/A/B/C accurately and formats millisecond timers', () => {
  assert.equal(computeBossRushGrade('short', 60_000, 1), 'S+');
  assert.equal(computeBossRushGrade('short', 60_000, 4), 'S'); // too many hits for S+
  assert.equal(computeBossRushGrade('short', 150_000, 8), 'A');
  assert.equal(computeBossRushGrade('short', 220_000, 20), 'B');
  assert.equal(computeBossRushGrade('short', 300_000, 30), 'C');
  assert.equal(computeBossRushGrade('full', 200_000, 4), 'S+');
  assert.equal(formatBossRushTime(65_432), '01:05.432');
});

test('Boss Rush short run progresses through 4 bosses, caps potions at 2, tracks hits, saves record, and isolates Campaign save', () => {
  const prevStorage = (globalThis as any).localStorage;
  (globalThis as any).localStorage = createMemoryStorage();
  try {
    const engine = createEngine();
    const s = engine.state;
    s.save.level = 7;
    s.save.gold = 1234;
    s.save.currentRegion = 'ionia_forest';

    const br = startBossRushRun(s, 'yone', 'short');
    assert.equal(br.bossList.length, BOSS_RUSH_PACKS.short.bosses.length);
    assert.equal(br.potionsRemaining, 2);
    assert.equal(s.save.level, 30);

    // Spend a potion and record a hit
    s.player.hp = Math.round(s.player.maxHp * 0.5);
    assert.equal(useBossRushPotion(s), true);
    assert.equal(br.potionsRemaining, 1);
    recordBossRushHit(s);
    assert.equal(br.hitsTaken, 1);

    // Defeat first 3 bosses -> potion refills capped at 2
    for (let i = 0; i < 3; i++) {
      s.enemies[0].hp = 0;
      s.enemies[0].dead = true;
      tickBossRush(s, 5);
      assert.equal(br.bossIndex, i + 1);
      assert.ok(br.potionsRemaining <= 2);
    }

    // Defeat final boss -> victory & saved personal best
    s.enemies[0].hp = 0;
    s.enemies[0].dead = true;
    tickBossRush(s, 5);
    assert.equal(br.phase, 'victory');
    assert.equal(br.grade, 'S+');
    assert.equal(br.isNewRecord, true);
    const saved = loadBossRushRecords();
    assert.equal(saved['yone:short']?.grade, 'S+');
    assert.ok(globalThis.localStorage.getItem(BOSS_RUSH_RECORDS_KEY));

    // Slower run does not overwrite better personal best
    const worse = saveBossRushRecord({ champion: 'yone', pack: 'short', grade: 'B', bestMs: 200_000, fewestHits: 9, updatedAt: Date.now() });
    assert.equal(worse.isNewRecord, false);

    // Exiting restores exact Campaign save
    exitBossRushRun(s);
    assert.equal(s.bossRush, undefined);
    assert.equal(s.save.level, 7);
    assert.equal(s.save.gold, 1234);
    assert.equal(s.save.currentRegion, 'ionia_forest');
  } finally {
    (globalThis as any).localStorage = prevStorage;
  }
});

test('Boss Rush defeat sets phase to defeat without triggering Campaign GAME_OVER', () => {
  const engine = createEngine();
  const s = engine.state;
  const br = startBossRushRun(s, 'yasuo', 'full');
  assert.equal(br.bossList.length, 10);
  s.player.hp = 0;
  tickBossRush(s, 0.1);
  assert.equal(br.phase, 'defeat');
  assert.equal(s.gameState, 'PLAYING');
});
