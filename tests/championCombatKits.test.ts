import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IONIAN_COMBAT_KITS, getIonianCombatKit, isPlayableIonianAlly } from '../src/game/champions/ionianCombatKits';
import { ALLY_CHAMPION_SKILLS, ALLY_CHAMPION_COOLDOWNS } from '../src/game/champions/ionianChampionCatalog';
import { CHAMPION_NAMES, CHAMPION_Q_BASE_COOLDOWNS, isChampionKind } from '../src/game/championData';
import { fireXinBasic, castXinSkill, updateXinBot } from '../src/game/champions/xinzhaoCombat';
import { fireYunaraBasic, castYunaraSkill, updateYunaraBot } from '../src/game/champions/yunaraCombat';

test('every registered kit has typed skill metadata and cooldowns; built-in names do not match', () => {
  const keys = Object.keys(IONIAN_COMBAT_KITS).sort();
  assert.deepEqual(keys, Object.keys(ALLY_CHAMPION_SKILLS).sort());
  assert.deepEqual(keys, Object.keys(ALLY_CHAMPION_COOLDOWNS).sort());
  assert.deepEqual(Object.keys(CHAMPION_NAMES).sort(), Object.keys(CHAMPION_Q_BASE_COOLDOWNS).sort());
  for (const key of keys) {
    assert.equal(isChampionKind(key), true);
    assert.equal(isPlayableIonianAlly(key), true);
    const kit = getIonianCombatKit(key)!;
    assert.equal(typeof kit.basic, 'function');
    assert.equal(typeof kit.cast, 'function');
  }
  for (const key of ['yasuo', 'yone', 'zed', 'constructor', 'toString', '__proto__', 'unregistered']) {
    assert.equal(getIonianCombatKit(key), undefined);
  }
});

test('Xin Zhao and Yunara expose their real player and bot handlers through the same registry', () => {
  assert.equal(IONIAN_COMBAT_KITS.xinzhao.basic, fireXinBasic);
  assert.equal(IONIAN_COMBAT_KITS.xinzhao.cast, castXinSkill);
  assert.equal(IONIAN_COMBAT_KITS.xinzhao.bot, updateXinBot);
  assert.equal(IONIAN_COMBAT_KITS.yunara.basic, fireYunaraBasic);
  assert.equal(IONIAN_COMBAT_KITS.yunara.cast, castYunaraSkill);
  assert.equal(IONIAN_COMBAT_KITS.yunara.bot, updateYunaraBot);
});
