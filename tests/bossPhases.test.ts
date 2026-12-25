import assert from 'node:assert/strict';
import test from 'node:test';
import { YasuoGameEngine } from '../src/game/engine';
import { addBossStagger, createBossPhaseState, isReworkedBossKind, tickBossPhases } from '../src/game/systems/bossPhases';
import { damageEnemy, knockupEnemy } from '../src/game/systems/combat';
import { spawnEnemyFromTemplate } from '../src/game/systems/enemies';
import type { EnemyEntity } from '../src/game/types';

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

function makeReworkedBoss(engine: any, kind: 'boss_darius' | 'boss_ixtal_axiarch' | 'boss_targon_guardian'): EnemyEntity {
  const s = engine.state;
  const before = s.enemies.length;
  spawnEnemyFromTemplate(s, 0, kind, s.player.x + 180, s.player.y, 0, 1600);
  const e: EnemyEntity = s.enemies[before];
  e.maxHp = 4000;
  e.hp = 4000;
  e.atk = 60;
  e.armor = 20;
  e.magicResist = 20;
  e.bossEngaged = true;
  e.bossPhase = createBossPhaseState(kind);
  return e;
}

test('All 3 reworked bosses initialize Phase 1 + Stagger state and enter Phase 2 at < 50% HP with 1.2s invulnerability', () => {
  const kinds = ['boss_darius', 'boss_ixtal_axiarch', 'boss_targon_guardian'] as const;
  for (const kind of kinds) {
    assert.equal(isReworkedBossKind(kind), true);
    const engine = createEngine();
    const s = engine.state;
    const boss = makeReworkedBoss(engine, kind);
    assert.equal(boss.bossPhase?.phase, 1);
    assert.equal(boss.bossPhase?.staggerMax, 100);

    // Drop below 50% HP -> triggers Phase 2 transition
    boss.hp = Math.floor(boss.maxHp * 0.49);
    const paused = tickBossPhases(s, boss, 0.016);
    assert.equal(paused, true);
    assert.equal(boss.bossPhase?.phase, 2);
    assert.ok((boss.bossPhase?.transitionTimer ?? 0) > 1.0);

    // During transition, boss is invulnerable
    const hpBefore = boss.hp;
    const blocked = damageEnemy(s, boss, 500, false, true, 'Q', 'skill', 'physical');
    assert.equal(blocked, 0);
    assert.equal(boss.hp, hpBefore);

    // After 1.2s transition ends, Phase 2 accepts damage again
    tickBossPhases(s, boss, 1.3);
    assert.equal(boss.bossPhase?.transitionTimer, 0);
    const dealt = damageEnemy(s, boss, 100, false, false, 'Q', 'skill', 'physical');
    assert.ok(dealt > 0);
    assert.ok(boss.hp < hpBefore);
  }
});

test('Stagger breaks at threshold, boosts damage taken by 30%, clears telegraphs, and scales next threshold by +35%', () => {
  const engine = createEngine();
  const s = engine.state;
  const boss = makeReworkedBoss(engine, 'boss_darius');
  boss.armor = 0;
  boss.magicResist = 0;

  // Baseline damage before stagger break
  const baseline = damageEnemy(s, boss, 100, false, false, 'Đánh', 'basic', 'true', undefined, false, { allowRandomCrit: false });
  assert.equal(baseline, 100);
  assert.equal(boss.bossPhase?.stagger, 6);

  // Knockup adds 28 stagger
  knockupEnemy(s, boss, 0.5);
  assert.equal(boss.bossPhase?.stagger, 34);

  // Push over 100 stagger -> VỠ THẾ!
  boss.bossPhase!.telegraphs.push({
    id: 99, kind: 'shockwave', x: 0, y: 0, w: 100, h: 40, elapsed: 0, duration: 0.85, damage: 40, color: '#ef4444', resolved: false,
  });
  const broke = addBossStagger(s, boss, 70);
  assert.equal(broke, true);
  assert.equal(boss.bossPhase?.staggerCount, 1);
  assert.equal(boss.bossPhase?.staggerMax, 135);
  assert.equal(boss.bossPhase?.staggeredTimer, 2.5);
  assert.equal(boss.bossPhase?.telegraphs.length, 0);

  // Boss pauses AI while staggered and takes 1.3x damage
  assert.equal(tickBossPhases(s, boss, 0.1), true);
  const boosted = damageEnemy(s, boss, 100, false, false, 'Đánh', 'basic', 'true', undefined, false, { allowRandomCrit: false });
  assert.equal(boosted, 130);

  // Stagger ends after remaining 2.4s
  tickBossPhases(s, boss, 2.5);
  assert.equal(boss.bossPhase?.staggeredTimer, 0);
});

test('Phase 2 spawns telegraphs (Darius shockwave, Qiyana 3-element cycle, Aurelion Sol 3 meteors) and telegraphs are dodgeable', () => {
  // Darius shockwave is low/jumpable
  {
    const engine = createEngine();
    const s = engine.state;
    const boss = makeReworkedBoss(engine, 'boss_darius');
    boss.hp = boss.maxHp * 0.4;
    tickBossPhases(s, boss, 0.016); // trigger phase 2
    tickBossPhases(s, boss, 1.25); // finish transition
    tickBossPhases(s, boss, 1.2); // spawn shockwave
    assert.equal(boss.bossPhase?.telegraphs.length, 1);
    const tg = boss.bossPhase!.telegraphs[0];
    assert.equal(tg.kind, 'shockwave');
    assert.ok(tg.h <= 45, 'Shockwave must be low enough to jump over');

    // Player jumps high above shockwave -> takes 0 damage on resolution
    s.player.y = tg.y - s.player.h - 30;
    const hpBefore = s.player.hp;
    tickBossPhases(s, boss, tg.duration + 0.05);
    assert.equal(s.player.hp, hpBefore);
  }

  // Qiyana cycles ice -> earth -> brush
  {
    const engine = createEngine();
    const s = engine.state;
    const boss = makeReworkedBoss(engine, 'boss_ixtal_axiarch');
    boss.hp = boss.maxHp * 0.4;
    tickBossPhases(s, boss, 0.016);
    tickBossPhases(s, boss, 1.25);
    assert.equal(boss.bossPhase?.qiyanaElement, 'ice');
    tickBossPhases(s, boss, 1.2);
    assert.equal(boss.bossPhase?.telegraphs.at(-1)?.kind, 'ice_zone');

    // Advance elementTimer (initial 6.0s)
    tickBossPhases(s, boss, 5.0);
    assert.equal(boss.bossPhase?.qiyanaElement, 'earth');
    tickBossPhases(s, boss, 5.6);
    assert.equal(boss.bossPhase?.qiyanaElement, 'brush');
    tickBossPhases(s, boss, 5.6);
    assert.equal(boss.bossPhase?.qiyanaElement, 'ice');
  }

  // Aurelion Sol spawns 3 spaced meteor telegraphs
  {
    const engine = createEngine();
    const s = engine.state;
    const boss = makeReworkedBoss(engine, 'boss_targon_guardian');
    boss.hp = boss.maxHp * 0.4;
    tickBossPhases(s, boss, 0.016);
    tickBossPhases(s, boss, 1.25);
    tickBossPhases(s, boss, 1.2);
    const meteors = boss.bossPhase?.telegraphs.filter((t) => t.kind === 'meteor') ?? [];
    assert.equal(meteors.length, 3);
    assert.ok(meteors[1].x - (meteors[0].x + meteors[0].w) >= 80, 'Safe gap between meteors must be walkable');
  }
});
