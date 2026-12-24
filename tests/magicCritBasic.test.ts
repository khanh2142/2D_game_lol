import assert from 'node:assert/strict';
import { test } from 'node:test';
import { soundFX } from '../src/game/audio';
import { BOT_MOVES } from '../src/game/championBot';
import { damagePlayer } from '../src/game/systems/combat';
import type { GameEngineContext } from '../src/game/systems/context';
import { CHAMPION_BASE_STATS } from '../src/game/worldData';
import { YONE_MOVES,yoneBasicStrikeDamage } from '../src/game/yone';

test('Yone swords scale with their own stat, without changing skill damage', () => {
  assert.equal(YONE_MOVES.slashLeft.strike.multiplier, 0.74);
  assert.equal(YONE_MOVES.slashRight.strike.multiplier, 0.74);
  assert.equal(BOT_MOVES.yone.basic?.power, 0.78);
  assert.equal(YONE_MOVES.w.strike.multiplier, 1.05);
  assert.equal(yoneBasicStrikeDamage(100,300,false),74);
  assert.ok(Math.abs(yoneBasicStrikeDamage(100,300,true)-133.2)<1e-9);
  assert.ok(Math.abs(yoneBasicStrikeDamage(300,100,true)-162.8)<1e-9);
  assert.ok(Math.abs(yoneBasicStrikeDamage(100,300,true,.78)-140.4)<1e-9);
  assert.ok(Math.abs(yoneBasicStrikeDamage(100,0,true)-44.4)<1e-9);
  assert.equal(yoneBasicStrikeDamage(100,100,true),74);
});

test('a magic critical basic attack uses magic resistance and keeps its magic color', () => {
  const mutableStats = CHAMPION_BASE_STATS as { armor: number; magicResist: number };
  const original = { armor: mutableStats.armor, magicResist: mutableStats.magicResist };
  const mute = soundFX.isMuted();
  soundFX.setMuted(true);
  try {
    mutableStats.armor = 100;
    mutableStats.magicResist = 20;
    const player = { x: 0, y: 0, w: 38, h: 68, maxHp: 1000, hp: 1000, invulnTimer: 0, passiveCd: 10 };
    const ctx = {
      player, time: 0, getChampion: () => 'yasuo', save: { level: 1 }, gameState: 'PLAYING',
      yone: { shield: 0, shieldTimer: 0 }, dev: { isDevMode: true, godMode: false, damageLogs: [], logUid: 0 },
      floatingTexts: [], particles: [], shakeTimer: 0, shakeIntensity: 0,
    } as unknown as GameEngineContext;
    assert.equal(damagePlayer(ctx, 130, 'basic', 'Yone', 'normal', 'magic', true), 113);
    assert.equal(player.hp, 887);
    assert.match(ctx.dev.damageLogs[0].note, /Chí mạng phép/);
    assert.equal(ctx.floatingTexts[0].critical, true);
    assert.equal(ctx.floatingTexts[0].color, '#5ab9ff');
  } finally {
    Object.assign(CHAMPION_BASE_STATS, original);
    soundFX.setMuted(mute);
  }
});
