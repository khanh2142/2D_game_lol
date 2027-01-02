import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  computeChampionStats,
  getChampionCritChance,
  computeIncomingDamage,
  computeOutgoingDamage,
  computePlayerDefense,
  tickChampionShield,
} from '../src/game/systems/combat';
import { CHAMPION_BASE_STATS, getChampionQCooldown } from '../src/game/worldData';

test('computeChampionStats and computePlayerDefense scale linearly with level', () => {
  const lvl1 = computeChampionStats(1, 'yasuo');
  assert.equal(lvl1.maxHp, CHAMPION_BASE_STATS.hp);
  assert.equal(lvl1.attack, CHAMPION_BASE_STATS.attack);
  assert.equal(lvl1.armor, CHAMPION_BASE_STATS.armor);
  assert.equal(lvl1.magicResist, CHAMPION_BASE_STATS.magicResist);
  assert.equal(computePlayerDefense(1, 'physical'), CHAMPION_BASE_STATS.armor);
  assert.equal(computePlayerDefense(1, 'magic'), CHAMPION_BASE_STATS.magicResist);

  const lvl10 = computeChampionStats(10, 'yasuo');
  assert.equal(lvl10.maxHp, Math.round(CHAMPION_BASE_STATS.hp + 9 * CHAMPION_BASE_STATS.hpPerLevel));
  assert.equal(lvl10.attack, Math.round(CHAMPION_BASE_STATS.attack + 9 * CHAMPION_BASE_STATS.attackPerLevel));
  assert.equal(lvl10.maxCdQ,getChampionQCooldown("yasuo",10));
});

test('computeOutgoingDamage applies crit, armor penetration, and echo rules', () => {
  const normal = computeOutgoingDamage({
    rawDamage: 100,
    forceCrit: false,
    hitType: 'basic',
    armorPenActive: false,
    randomValue: 0.4,
  });
  assert.equal(normal.isCrit, false);
  assert.equal(normal.finalDamage, 100);

  const randomCrit = computeOutgoingDamage({
    rawDamage: 100,
    forceCrit: false,
    hitType: 'basic',
    armorPenActive: false,
    randomValue: 0.02,
  });
  assert.equal(randomCrit.isCrit, true);
  assert.equal(randomCrit.finalDamage, 130);

  const armorPenCrit = computeOutgoingDamage({
    rawDamage: 100,
    forceCrit: false,
    hitType: 'skill',
    armorPenActive: true,
    randomValue: 0.4,
  });
  assert.equal(armorPenCrit.isCrit, true);
  assert.equal(armorPenCrit.finalDamage, Math.round(100 * 1.3 * 1.2));

  const echoHit = computeOutgoingDamage({
    rawDamage: 100,
    forceCrit: false,
    hitType: 'echo',
    armorPenActive: true,
    randomValue: 0.0,
  });
  assert.equal(echoHit.isCrit, false);
  assert.equal(echoHit.finalDamage, 120);
});

test('computeOutgoingDamage applies bot resistance, Yasuo bot passive, and Yone bot shield', () => {
  const botStats = computeChampionStats(1, 'yasuo');

  // Yasuo bot already has a shield earned by moving.
  const blockedBasic = computeOutgoingDamage({
    rawDamage: 100,
    forceCrit: false,
    hitType: 'basic',
    armorPenActive: false,
    randomValue: 0.9,
    bot: { champion: 'yasuo', level: 1, passiveCd: 0, shield: 15 },
  });
  assert.equal(blockedBasic.finalDamage, 72);

  // Skills use the same finite shield as basic attacks.
  const reducedSkill = computeOutgoingDamage({
    rawDamage: 201,
    forceCrit: false,
    hitType: 'skill',
    armorPenActive: false,
    randomValue: 0.9,
    bot: { champion: 'yasuo', level: 1, passiveCd: 0, shield: 15 },
  });
  assert.equal(reducedSkill.shieldAbsorbed, 15);
  assert.equal(reducedSkill.finalDamage, 159);

  // Magic damage uses magicResist and consumes shield on Yone bot
  const mitigatedMagic = Math.round(100 * 130 / (130 + botStats.magicResist));
  const shieldedHit = computeOutgoingDamage({
    rawDamage: 100,
    forceCrit: false,
    hitType: 'skill',
    kind: 'magic',
    armorPenActive: false,
    randomValue: 0.9,
    bot: { champion: 'yone', level: 1, passiveCd: 0, shield: 30 },
  });
  assert.equal(shieldedHit.shieldAbsorbed, Math.min(30, mitigatedMagic));
  assert.equal(shieldedHit.finalDamage, mitigatedMagic - 30);
});

test('computeIncomingDamage uses diminishing resistance, Yasuo passive shield, and Yone shield/execute', () => {
  // 10 damage × 130/(130+50) rounds to 7.
  const floored = computeIncomingDamage({
    rawAtk: 10,
    hitType: 'basic',
    mode: 'normal',
    defense: 50,
    champion: 'yone',
    passiveCd: 0,
    yoneShield: 0,
  });
  assert.equal(floored.mitigated, 7);
  assert.equal(floored.finalDamage, 7);

  // At 500 maximum HP a 15-point shield can absorb only 15 of this attack.
  const yasuoBlock = computeIncomingDamage({
    rawAtk: 120, hitType: 'basic', defense: 20, champion: 'yasuo',
    passiveCd: 0, yoneShield: 15, maxHp: 500,
  });
  assert.equal(yasuoBlock.finalDamage, 89);

  const yasuoSkill = computeIncomingDamage({
    rawAtk: 111, hitType: 'skill', defense: 20, champion: 'yasuo',
    passiveCd: 0, yoneShield: 300, maxHp: 10_000,
  });
  assert.equal(yasuoSkill.shieldAbsorbed, 96);
  assert.equal(yasuoSkill.finalDamage, 0);

  // Yone shield absorbs normal/echo damage, but execute bypasses both defense and shield
  const yoneShielded = computeIncomingDamage({
    rawAtk: 80,
    hitType: 'skill',
    mode: 'echo',
    defense: 30,
    champion: 'yone',
    passiveCd: 0,
    yoneShield: 50,
  });
  assert.equal(yoneShielded.shieldAbsorbed, 50);
  assert.equal(yoneShielded.finalDamage, 30);

  const yoneExecute = computeIncomingDamage({
    rawAtk: 250,
    hitType: 'skill',
    mode: 'execute',
    defense: 30,
    champion: 'yone',
    passiveCd: 0,
    yoneShield: 200,
  });
  assert.equal(yoneExecute.shieldAbsorbed, 0);
  assert.equal(yoneExecute.finalDamage, 250);
});


test('Yasuo waits out the full shield window even if the shield breaks early', () => {
  const hit = computeIncomingDamage({
    rawAtk: 150, hitType: 'skill', defense: 0, champion: 'yasuo',
    passiveCd: 0, shieldTimer: 1.5, yoneShield: 0, maxHp: 10_000,
  });
  assert.equal(hit.finalDamage, 150);
  assert.deepEqual(tickChampionShield(0, 1.25, 0, 1, 11), { shield: 0, shieldTimer: 0.25, passiveCd: 0 });
  assert.deepEqual(tickChampionShield(0, 0.25, 0, 0.25, 0), { shield: 0, shieldTimer: 0, passiveCd: 0 });
  assert.equal(tickChampionShield(0, 0, 9, 8, 9).passiveCd, 1);
  assert.equal(tickChampionShield(0, 0, 1, 1, 9).passiveCd, 0);
  assert.equal(tickChampionShield(20, 1, 0, 1, 0).shield, 0);
});

test('crit chance grows with the attacker level without altering forced hits, echo, or the R buff', () => {
  assert.equal(getChampionCritChance(1), .05);
  assert.ok(Math.abs(getChampionCritChance(30) - .1225) < 1e-10);
  const base = { rawDamage: 100, forceCrit: false, hitType: 'skill' as const,
    armorPenActive: false, randomValue: .10 };
  assert.equal(computeOutgoingDamage({ ...base, attackerLevel: 1 }).finalDamage, 100);
  assert.equal(computeOutgoingDamage({ ...base, attackerLevel: 30 }).finalDamage, 130);
  assert.equal(computeOutgoingDamage({ ...base, attackerLevel: 30, randomValue: .123 }).finalDamage, 100);
  assert.equal(computeOutgoingDamage({ ...base, forceCrit: true, randomValue: .99 }).finalDamage, 130);
  assert.equal(computeOutgoingDamage({ ...base, hitType: 'echo', randomValue: 0 }).finalDamage, 100);
  assert.equal(computeOutgoingDamage({ ...base, randomValue: .49, armorPenActive: true }).finalDamage, 156);
});

test('resistance curve matches 130 baseline and caps reduction at 75% for player and bots',()=>{
 const input={rawAtk:88,hitType:'skill' as const,champion:'shen' as const,passiveCd:0,yoneShield:0};
 for(const [defense,dmg] of [[0,88],[34,70],[74,56],[234,31],[390,22],[10000,22]] as const){
  for(const kind of ['physical','magic'] as const)assert.equal(computeIncomingDamage({...input,defense,kind}).finalDamage,dmg);
 }
 assert.equal(computeIncomingDamage({...input,kind:'true',defense:10000}).finalDamage,88);
 const hit={rawDamage:88,forceCrit:false,armorPenActive:false,hitType:'skill' as const,allowRandomCrit:false};
 const bot={champion:'yasuo' as const,level:15,passiveCd:0,shield:0,gearDefense:200};
 assert.equal(computeOutgoingDamage({...hit,bot,kind:'physical'}).finalDamage,31);
 assert.equal(computeOutgoingDamage({...hit,bot,kind:'magic'}).finalDamage,31);
 assert.equal(computeOutgoingDamage({...hit,bot:{...bot,gearDefense:10000},kind:'physical'}).finalDamage,22);
 assert.equal(computeOutgoingDamage({...hit,bot,kind:'true'}).finalDamage,88);
});
