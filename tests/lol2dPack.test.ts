import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { test } from 'node:test';
import { YasuoGameEngine } from '../src/game/engine';
import { IONIA_GEAR, ioniaGearBonus, getEquippedAttackSpeedBonus, getEquippedCritChanceBonus } from '../src/game/systems/ioniaGear';
import { getPracticeGearGroups } from '../src/game/systems/practiceGearGroups';
import { skillHaste } from '../src/game/systems/bootEffects';
import { ENEMY_TEMPLATES, getGearMoveSpeedMultiplier } from '../src/game/worldData';
import { LOL_2D_BOSS_UPGRADES, LOL_2D_MONSTER_SKIN_MAP, isLolMonsterModelsEnabled, monsterModelSrc } from '../src/game/systems/monsterModels';
import { LOL_OFFICIAL_PORTRAITS, getChampionPortraitSrc } from '../src/game/systems/lolPortraits';
import { loadLolMonsterModels, loadLolPortraits, saveLolMonsterModels, saveLolPortraits } from '../src/game/settings';
import type { ChampionKind, EnemyKind } from '../src/game/types';

const LOL_ITEMS = ['infinityEdge', 'rabadon', 'zhonya', 'bork', 'trinityForce', 'guardianAngel'] as const;
const LOL_UNITS: EnemyKind[] = [
  'lol_minion_melee',
  'lol_minion_caster',
  'lol_minion_cannon',
  'lol_minion_super',
  'lol_red_brambleback',
  'lol_blue_sentinel',
];
const LOL_BOSSES: EnemyKind[] = [
  'boss_ixtal_axiarch',
  'boss_targon_guardian',
  'boss_demacia_galio',
  'boss_freljord_lissandra',
];
const CHAMPIONS: ChampionKind[] = ['yasuo', 'yone', 'zed', 'karma', 'shen', 'irelia'];

test('6 official Riot Data Dragon LoL items exist, appear in practice gear picker, and grant stats', () => {
  const pickerItems = getPracticeGearGroups(30, 'type').flatMap(g => g.items);
  for (const id of LOL_ITEMS) {
    const gear = IONIA_GEAR[id];
    assert.ok(gear, `missing IONIA_GEAR.${id}`);
    const file = 'public' + gear.icon;
    assert.ok(existsSync(file), `missing item icon ${file}`);
    assert.ok(statSync(file).size > 2048, `item icon too small: ${file}`);
    assert.ok(pickerItems.includes(id), `item missing from practice gear picker: ${id}`);
  }
  assert.equal(ioniaGearBonus({ infinityEdge: true }).attack, 70);
  assert.equal(getEquippedCritChanceBonus({ infinityEdge: true }), 0.25);
  assert.equal(ioniaGearBonus({ rabadon: true }).magicPower, 140);
  assert.equal(ioniaGearBonus({ zhonya: true }).magicPower, 105);
  assert.equal(ioniaGearBonus({ zhonya: true }).armor, 50);
  assert.equal(ioniaGearBonus({ bork: true }).omnivamp, 0.08);
  assert.equal(getEquippedAttackSpeedBonus({ bork: true }), 0.25);
  assert.equal(ioniaGearBonus({ trinityForce: true }).maxHp, 300);
  assert.equal(getEquippedAttackSpeedBonus({ trinityForce: true }), 0.30);
  assert.equal(skillHaste({ trinityForce: true }), 15);
  assert.equal(getGearMoveSpeedMultiplier({ trinityForce: true }), 1.04);
  assert.equal(ioniaGearBonus({ guardianAngel: true }).attack, 55);
  assert.equal(ioniaGearBonus({ guardianAngel: true }).armor, 45);
});

test('6 painted 2D LoL minions/jungle buffs and 4 upgraded boss models exist with valid specs', () => {
  for (const kind of LOL_UNITS) {
    assert.ok(ENEMY_TEMPLATES[kind], `missing template for ${kind}`);
    const src = monsterModelSrc(kind);
    assert.ok(src?.endsWith('.webp'), `expected .webp monsterModelSrc for ${kind}, got ${src}`);
    const file = 'public' + src;
    assert.ok(existsSync(file), `missing unit sprite ${file}`);
    assert.ok(statSync(file).size > 2048, `unit sprite too small: ${file}`);
  }
  for (const kind of LOL_BOSSES) {
    const svgSrc = monsterModelSrc(kind);
    assert.ok(svgSrc?.endsWith('.svg'), `monsterModelSrc(${kind}) must stay .svg for existing tests`);
    const upgrade = LOL_2D_BOSS_UPGRADES[kind];
    assert.ok(upgrade?.endsWith('.webp'), `missing upgrade webp for ${kind}`);
    const file = 'public' + upgrade;
    assert.ok(existsSync(file), `missing upgraded boss sprite ${file}`);
    assert.ok(statSync(file).size > 2048, `upgraded boss sprite too small: ${file}`);
  }
});

test('6 official Riot Data Dragon champion portraits exist and lolPortraits defaults to true', () => {
  const prevStorage = (globalThis as any).localStorage;
  const mem = new Map<string, string>();
  (globalThis as any).localStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => mem.set(k, v),
    removeItem: (k: string) => mem.delete(k),
  };
  try {
    assert.equal(loadLolPortraits(), true);
    saveLolPortraits(false);
    assert.equal(loadLolPortraits(), false);
    saveLolPortraits(true);
    assert.equal(loadLolPortraits(), true);
    for (const champ of CHAMPIONS) {
      const src = LOL_OFFICIAL_PORTRAITS[champ];
      assert.ok(src, `missing portrait for ${champ}`);
      assert.equal(getChampionPortraitSrc(champ, true), src);
      assert.notEqual(getChampionPortraitSrc(champ, false), src);
      const file = 'public' + src;
      assert.ok(existsSync(file), `missing portrait file ${file}`);
      assert.ok(statSync(file).size > 2048, `portrait file too small: ${file}`);
    }
  } finally {
    (globalThis as any).localStorage = prevStorage;
  }
});

test('LoL 2D monster skin map defaults to true, covers all 48 campaign monsters with dedicated regional sprites', () => {
  const prevStorage = (globalThis as any).localStorage;
  const mem = new Map<string, string>();
  (globalThis as any).localStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => mem.set(k, v),
    removeItem: (k: string) => mem.delete(k),
  };
  try {
    assert.equal(loadLolMonsterModels(), true);
    saveLolMonsterModels(false);
    assert.equal(loadLolMonsterModels(), false);
    assert.ok(LOL_2D_MONSTER_SKIN_MAP.wasteland_stalker, 'missing Map 1 stalker skin');
    assert.ok(LOL_2D_MONSTER_SKIN_MAP.wasteland_scout, 'missing Map 1 scout skin');
    const entries = Object.entries(LOL_2D_MONSTER_SKIN_MAP);
    assert.equal(entries.length, 48, `expected 48 mapped regular campaign monsters, got ${entries.length}`);
    const uniqueTargets = new Set<string>();
    for (const [kind, src] of entries) {
      assert.equal(src, `/assets/lol-2d/monsters/${kind}.webp`, `expected dedicated regional sprite for ${kind}`);
      uniqueTargets.add(src!);
      const file = 'public' + src;
      assert.ok(existsSync(file), `missing mapped monster sprite ${file}`);
      assert.ok(statSync(file).size > 2048, `mapped monster sprite too small: ${file}`);
    }
    assert.equal(uniqueTargets.size, 48);
  } finally {
    (globalThis as any).localStorage = prevStorage;
  }
});

test('engine.spawnLolMinionWave spawns 3 melee + 2 caster + 1 cannon minions in Dev Mode', () => {
  const prevWindow = globalThis.window;
  const prevImage = globalThis.Image;
  const noop = () => {};
  Object.assign(globalThis, {
    window: { innerWidth: 1280, innerHeight: 720, addEventListener: noop, removeEventListener: noop, matchMedia: () => ({ matches: false }) },
    Image: class {},
  });
  try {
    const eng = new YasuoGameEngine(
      { clientWidth: 1280, clientHeight: 720, getContext: () => ({ setTransform: noop }) } as unknown as HTMLCanvasElement,
      { onHudUpdate: noop, onGameStateChange: noop, onOpenNpc: noop, onToggleMap: noop, onToggleBag: noop },
    );
    const state = (eng as any).state;
    eng.startDevMode();
    const before = state.enemies.length;
    eng.spawnLolMinionWave();
    const added = state.enemies.slice(before).map((e: any) => e.kind);
    assert.equal(added.length, 6);
    assert.equal(added.filter((k: string) => k === 'lol_minion_melee').length, 3);
    assert.equal(added.filter((k: string) => k === 'lol_minion_caster').length, 2);
    assert.equal(added.filter((k: string) => k === 'lol_minion_cannon').length, 1);
    eng.spawnDevPracticeLine(10);
    const practiceKinds = state.enemies.filter((e: any) => e.devPracticeMinion).map((e: any) => e.kind);
    assert.equal(practiceKinds.length, 10);
    assert.ok(practiceKinds.every((k: string) => k === (isLolMonsterModelsEnabled() ? 'lol_minion_melee' : 'wasteland_stalker')));
    eng.destroy();
  } finally {
    Object.assign(globalThis, { window: prevWindow, Image: prevImage });
  }
});
