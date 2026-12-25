import assert from 'node:assert/strict';
import test from 'node:test';
import { YasuoGameEngine } from '../src/game/engine';
import {
  COMBO_DECAY_SECONDS,
  PERFECT_INTERNAL_CD,
  comboGoldMultiplier,
  onPlayerDamagedCombo,
  recordComboHit,
  recordDefensiveAction,
  tickCombatFeel,
  triggerHitFeedback,
  tryPerfectDeflectOrDodge,
} from '../src/game/systems/combatFeel';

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

test('Alternating moves climbs D → S+ faster than spamming one key, decays after 4s, drops 1 rank on hit', () => {
  const e1 = createEngine();
  const e2 = createEngine();
  for (let i = 0; i < 6; i++) recordComboHit(e1.state, 'basic', false);
  const moves = ['basic', 'Q', 'E', 'basic', 'Q', 'R'];
  for (const m of moves) recordComboHit(e2.state, m, m === 'R');

  assert.ok(e2.state.combatFeel.styleScore > e1.state.combatFeel.styleScore, 'Varied moves must earn more style');
  assert.equal(e2.state.combatFeel.comboCount, 6);

  // Push to S+
  for (let i = 0; i < 16; i++) recordComboHit(e2.state, moves[i % moves.length], i % 4 === 0);
  assert.equal(e2.state.combatFeel.rank, 'S+');
  assert.equal(comboGoldMultiplier('S+'), 1.08);
  assert.equal(comboGoldMultiplier('S'), 1.05);
  assert.equal(comboGoldMultiplier('A'), 1);

  // Taking damage drops exactly 1 rank tier (S+ -> S) and resets streak
  onPlayerDamagedCombo(e2.state);
  assert.equal(e2.state.combatFeel.rank, 'S');
  assert.equal(e2.state.combatFeel.comboCount, 0);

  // Decay resets completely after 4s
  tickCombatFeel(e2.state, COMBO_DECAY_SECONDS + 0.1);
  assert.equal(e2.state.combatFeel.rank, 'D');
  assert.equal(e2.state.combatFeel.styleScore, 0);
});

test('Perfect Deflect/Dodge respects 0.18s window, 3s internal CD, reduces cdQ by 1.5s, restores 15 resource', () => {
  const engine = createEngine();
  const s = engine.state;
  s.time = 10;
  s.player.cdQ = 3.0;
  s.player.resource = { kind: 'energy', current: 50, max: 100, perSecond: 5 };

  // Outside window fails
  assert.equal(tryPerfectDeflectOrDodge(s, 'deflect', 100, 100), false);

  // Inside 0.18s window succeeds
  recordDefensiveAction(s, 'deflect');
  s.time = 10.12;
  assert.equal(tryPerfectDeflectOrDodge(s, 'deflect', 100, 100), true);
  assert.equal(s.player.cdQ, 1.5);
  assert.equal(s.player.resource.current, 65);
  assert.ok(s.combatFeel.perfectRing !== null);

  // Internal 3s cooldown prevents spam
  recordDefensiveAction(s, 'dodge');
  s.time = 11.0;
  assert.equal(tryPerfectDeflectOrDodge(s, 'dodge', 100, 100), false);

  // Ready again after 3s
  tickCombatFeel(s, PERFECT_INTERNAL_CD);
  recordDefensiveAction(s, 'dodge');
  s.time = 11.1;
  assert.equal(tryPerfectDeflectOrDodge(s, 'dodge', 100, 100), true);
});

test('Combat feel toggle cleanly disables visual hitstop and directional camera kick', () => {
  const engine = createEngine();
  const s = engine.state;
  engine.setCombatFeelEnabled(false);
  triggerHitFeedback(s, 'finisher', 1);
  assert.equal(s.combatFeel?.hitstopVisualTimer ?? 0, 0);
  assert.equal(s.combatFeel?.kickX ?? 0, 0);

  engine.setCombatFeelEnabled(true);
  triggerHitFeedback(s, 'finisher', -1);
  assert.equal(s.combatFeel.hitstopVisualTimer, 0.075);
  assert.ok(s.combatFeel.kickX < 0);
});
