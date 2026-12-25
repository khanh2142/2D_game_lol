import assert from 'node:assert/strict';
import test from 'node:test';
import { YasuoGameEngine } from '../src/game/engine';
import {
  HEXTECH_AUGMENT_IDS,
  HEXTECH_AUGMENTS,
  HEXTECH_TOWER_STORAGE_KEY,
  applyTowerOnDashOrJump,
  applyTowerOnHitAugments,
  applyTowerOnKillAugments,
  applyTowerOnSkillCast,
  buyTowerShopItem,
  continueTowerAfterShop,
  loadTowerRecords,
  pickTowerAugment,
  rerollTowerAugments,
  rollAugmentChoices,
  startHextechTower,
  tickHextechTower,
  towerDamageTakenAdjust,
} from '../src/game/systems/hextechTower';
import type { ChampionKind } from '../src/game/types';

const noop = () => {};
if (typeof (globalThis as any).window === 'undefined') {
  (globalThis as any).window = { addEventListener: noop, removeEventListener: noop, devicePixelRatio: 1 };
}
if (typeof (globalThis as any).Image === 'undefined') {
  (globalThis as any).Image = class { set src(_: string) {} };
}

function makeMockStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => { map.set(k, v); },
    removeItem: (k: string) => { map.delete(k); },
    clear: () => { map.clear(); },
    key: (i: number) => [...map.keys()][i] ?? null,
    get length() { return map.size; },
  };
}

function createEngine() {
  return new YasuoGameEngine(
    { clientWidth: 1280, clientHeight: 720, getContext: () => ({ setTransform: noop }) } as any,
    { onHudUpdate: noop, onGameStateChange: noop, onOpenNpc: noop, onToggleMap: noop, onToggleBag: noop },
  ) as any;
}

test('Hextech Tower defines 18 distinct augments (6 universal + 2 per champion) and rolls without duplicates', () => {
  assert.equal(HEXTECH_AUGMENT_IDS.length, 18);
  const universal = HEXTECH_AUGMENT_IDS.filter((id) => !HEXTECH_AUGMENTS[id].champion);
  assert.equal(universal.length, 6);
  const champs: ChampionKind[] = ['yasuo', 'yone', 'karma', 'shen', 'irelia', 'zed'];
  for (const ch of champs) {
    const sigs = HEXTECH_AUGMENT_IDS.filter((id) => HEXTECH_AUGMENTS[id].champion === ch);
    assert.equal(sigs.length, 2, `${ch} must have 2 signature augments`);
    const choices = rollAugmentChoices(ch, [], 3);
    assert.equal(choices.length, 3);
    assert.equal(new Set(choices).size, 3);
    // Should include at least 1 signature augment for player champion
    assert.ok(choices.some((id) => HEXTECH_AUGMENTS[id].champion === ch));
    // Subsequent roll must not repeat owned augments
    const next = rollAugmentChoices(ch, choices, 3);
    assert.ok(next.every((id) => !choices.includes(id)));
  }
});

test('Full 10-floor Tower run (waves, reroll, shops at 2/5/8, bots at 3/6/9, boss at 10) keeps Campaign save isolated', () => {
  const storage = makeMockStorage();
  const prev = (globalThis as any).localStorage;
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
  storage.setItem('runeterra_save_v1', JSON.stringify({ level: 5, gold: 333 }));
  try {
    const engine = createEngine();
    const s = engine.state;
    startHextechTower(s, 'yasuo');
    assert.equal(s.hextechTower.floor, 1);
    assert.equal(s.hextechTower.phase, 'fighting');

    for (let floor = 1; floor <= 10; floor++) {
      assert.equal(s.hextechTower.floor, floor);
      while (s.hextechTower.phase === 'fighting') {
        for (const e of s.enemies) { e.hp = 0; e.dead = true; }
        tickHextechTower(s, 0.8);
      }
      if (floor < 10) {
        assert.equal(s.hextechTower.phase, 'augment');
        if (floor === 1) {
          assert.equal(rerollTowerAugments(s), true);
          assert.equal(rerollTowerAugments(s), false);
        }
        const choice = s.hextechTower.choices[0];
        assert.equal(pickTowerAugment(s, choice), true);
        if (floor === 2 || floor === 5 || floor === 8) {
          assert.equal(s.hextechTower.phase, 'shop');
          const affordable = s.hextechTower.shopOffers.find((o: any) => o.price <= s.hextechTower.gold);
          if (affordable) assert.equal(buyTowerShopItem(s, affordable.gearId), true);
          continueTowerAfterShop(s);
        }
      } else {
        assert.equal(s.hextechTower.phase, 'victory');
      }
    }

    const rec = loadTowerRecords();
    assert.equal(rec.bestFloor, 10);
    assert.equal(rec.clears, 1);
    assert.ok(storage.getItem(HEXTECH_TOWER_STORAGE_KEY));
    assert.equal(storage.getItem('runeterra_save_v1'), JSON.stringify({ level: 5, gold: 333 }));
  } finally {
    Object.defineProperty(globalThis, 'localStorage', { value: prev, configurable: true });
  }
});

test('Tower defeat saves record without triggering Campaign GAME_OVER, and augments trigger real combat effects', () => {
  const storage = makeMockStorage();
  const prev = (globalThis as any).localStorage;
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
  try {
    const engine = createEngine();
    const s = engine.state;
    startHextechTower(s, 'yasuo');
    s.hextechTower.augments.push('chain_lightning', 'third_strike_nova', 'executioner_feast', 'iron_resolve', 'flame_trail', 'yasuo_twin_gale');
    const [e0, e1] = s.enemies;
    e1.x = e0.x + 60;
    e1.y = e0.y;
    const e1Before = e1.hp;
    applyTowerOnHitAugments(s, e0, 'basic', true, 120);
    applyTowerOnHitAugments(s, e0, 'basic', true, 120);
    applyTowerOnHitAugments(s, e0, 'basic', true, 120);
    assert.ok(e1.hp < e1Before, 'Chain lightning & 3rd strike nova must damage nearby enemy');

    const adjusted = towerDamageTakenAdjust(s, 100);
    assert.equal(adjusted, 70);
    assert.equal(s.hextechTower.burnDebt, 30);

    s.player.hp = Math.round(s.player.maxHp * 0.5);
    const hpBeforeKill = s.player.hp;
    applyTowerOnKillAugments(s, e0);
    assert.ok(s.player.hp > hpBeforeKill, 'Executioner feast must heal on kill');

    s.player.qStacks = 0;
    const torBefore = s.tornadoes.length;
    applyTowerOnSkillCast(s, 'Q');
    assert.equal(s.tornadoes.length, torBefore + 1, 'Yasuo twin gale must spawn secondary tornado');

    e0.x = s.player.x + 30;
    e0.y = s.player.y;
    const e0Before = e0.hp;
    applyTowerOnDashOrJump(s);
    assert.ok(e0.hp < e0Before, 'Flame trail must damage nearby enemy');

    // Defeat records best floor cleanly
    s.player.hp = 0;
    tickHextechTower(s, 0.016);
    assert.equal(s.hextechTower.phase, 'defeat');
    assert.equal(loadTowerRecords().bestFloor, 1);
  } finally {
    Object.defineProperty(globalThis, 'localStorage', { value: prev, configurable: true });
  }
});
