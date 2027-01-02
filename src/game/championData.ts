import { ZED_AVATAR_SRC, ZED_ICONS } from './champions/zedAssets';
import { getEquippedMoveSpeedBonus, getEquippedAttackSpeedBonus, gearCount, QUICK_ITEM_CAPACITY, IONIA_GEAR } from './systems/ioniaGear';
import type { ChampionKind, PlayerSaveData } from './types';

export const CHAMPION_NAMES: Record<ChampionKind, string> = {
  yasuo: 'Yasuo',
  yone: 'Yone',
  karma: 'Karma',
  shen: 'Shen',
  irelia: 'Irelia',
  zed: 'Zed',
  yunara: 'Yunara',
  xinzhao: 'Xin Zhao',
  zaahen: 'Zaahen',
};

export function isChampionKind(value: string): value is ChampionKind {
  return Object.prototype.hasOwnProperty.call(CHAMPION_NAMES, value);
}

// Official Riot Data Dragon icons, vendored for local/offline play.
const KARMA_ICON_ROOT = '/assets/ionia-allies/karma/icons';
export const KARMA_ICONS = {
  passive: `${KARMA_ICON_ROOT}/passive.png`,
  q: `${KARMA_ICON_ROOT}/q.png`,
  w: `${KARMA_ICON_ROOT}/w.png`,
  e: `${KARMA_ICON_ROOT}/e.png`,
  r: `${KARMA_ICON_ROOT}/r.png`,
} as const;
const SHEN_ICON_ROOT = '/assets/ionia-allies/shen/icons';
export const SHEN_ICONS = {
  passive: `${SHEN_ICON_ROOT}/passive.png`,
  q: `${SHEN_ICON_ROOT}/q.png`,
  w: `${SHEN_ICON_ROOT}/w.png`,
  e: `${SHEN_ICON_ROOT}/e.png`,
  r: `${SHEN_ICON_ROOT}/r.png`,
} as const;
const IRELIA_ICON_ROOT = '/assets/irelia/icons';
export const IRELIA_ICONS = {
  passive: `${IRELIA_ICON_ROOT}/passive.png`,
  q: `${IRELIA_ICON_ROOT}/q.png`,
  w: `${IRELIA_ICON_ROOT}/w.png`,
  e: `${IRELIA_ICON_ROOT}/e.png`,
  r: `${IRELIA_ICON_ROOT}/r.png`,
} as const;
export const YUNARA_ICONS={passive:'/assets/yunara/icons/passive.png',q:'/assets/yunara/icons/q.png',qReady:'/assets/yunara/icons/q-ready.png',w:'/assets/yunara/icons/w.png',e:'/assets/yunara/icons/e.png',r:'/assets/yunara/icons/r.png'} as const;
export const XIN_ICONS={passive:'/assets/xinzhao/icons/passive.png',q:'/assets/xinzhao/icons/q.png',w:'/assets/xinzhao/icons/w.png',e:'/assets/xinzhao/icons/e.png',r:'/assets/xinzhao/icons/r.png'} as const;
export const ZAAHEN_ICONS={passive:'/assets/zaahen/icons/passive.png',q:'/assets/zaahen/icons/q.png',w:'/assets/zaahen/icons/w.png',e:'/assets/zaahen/icons/e.png',r:'/assets/zaahen/icons/r.png'} as const;
const STAT_ICON_ROOT = '/assets/stat-icons';
export const CHAMPION_STAT_ICONS = {
  lifesteal: `${STAT_ICON_ROOT}/lifesteal.png`,
  spellVamp: `${STAT_ICON_ROOT}/lifesteal.png`,
  omnivamp: `${STAT_ICON_ROOT}/lifesteal.png`,
  skillHaste: `${STAT_ICON_ROOT}/skill-haste.png`,
  health: `${STAT_ICON_ROOT}/health.png`,
  attack: `${STAT_ICON_ROOT}/attack.svg`,
  magicPower: `${STAT_ICON_ROOT}/magic-power.svg`,
  armor: `${STAT_ICON_ROOT}/armor.svg`,
  magicResist: `${STAT_ICON_ROOT}/magic-resist.svg`,
  attackSpeed: `${STAT_ICON_ROOT}/attack-speed.png`,
  moveSpeed: `${STAT_ICON_ROOT}/move-speed.png`,
  level: `${STAT_ICON_ROOT}/level.svg`,
} as const;
export const CHAMPION_PASSIVES: Record<ChampionKind, { icon: string; label: string }> = {
  yasuo: { icon: '/assets/aistudio/yasuo-passive.png', label: 'Đạo Của Lãng Khách' },
  yone: { icon: '/assets/yone/passive.png', label: 'Đạo Của Kẻ Săn' },
  karma: { icon: KARMA_ICONS.passive, label: 'Tụ Hỏa' },
  shen: { icon: SHEN_ICONS.passive, label: 'Lá Chắn Kiếm Khí' },
  irelia: { icon: IRELIA_ICONS.passive, label: 'Tinh Thần Ionia' },
  xinzhao:{icon:XIN_ICONS.passive,label:'Quyết Đoán'},
  zaahen:{icon:ZAAHEN_ICONS.passive,label:'Kết Tinh Chiến Ý'},
  yunara: { icon: YUNARA_ICONS.passive, label: 'Thệ Ước Khởi Nguyên' },
  zed: { icon: ZED_ICONS.passive, label: 'Khinh Thường Kẻ Yếu' },
};
export const Q3_MIN_COOLDOWN = 1.25;
export const YASUO_Q_MIN_COOLDOWN=.65;
export const DUELIST_R_COOLDOWN = 16;

export const IRELIA_BASIC_REACH = 80;
// Other Irelia actors check center-to-center instead of a hitbox edge.
export const IRELIA_BOT_BASIC_CAST_REACH = IRELIA_BASIC_REACH - 6;
export const IRELIA_BOT_BASIC_HIT_REACH = IRELIA_BASIC_REACH + 2;

export const CHAMPION_BASE_STATS = {
  hp: 500,
  attack: 60,
  magicPower: 60,
  armor: 20,
  magicResist: 20,
  hpPerLevel: 60,
  attackPerLevel: 3,
  magicPowerPerLevel: 3,
  armorPerLevel: 1,
  magicResistPerLevel: 1,
  /** Basic attack interval: 900 ms at level 1; -3 ms/level normally, -2 for Yasuo. Hard cap 2.5 attacks/s. */
  attackIntervalMs: 900,
  attackIntervalPerLevelMs: 3,
  yasuoAttackIntervalPerLevelMs:2,
  minAttackIntervalMs: 400,
  maxAttacksPerSecond: 2.5,
  /** World-space horizontal movement speed in pixels per second. */
  moveSpeed: 320,
} as const;

function getBaseChampionMoveSpeed(champion: ChampionKind): number {
  return champion === 'karma' ? 295 : CHAMPION_BASE_STATS.moveSpeed;
}

export function getChampionBasicAttackTime(champion: ChampionKind, level: number, attackSpeedMultiplier = 1, gear?: PlayerSaveData['ioniaGear'], temporaryBonus=0): number {
  const intervalMs = Math.max(
    CHAMPION_BASE_STATS.minAttackIntervalMs,
    CHAMPION_BASE_STATS.attackIntervalMs - (Math.max(1, level) - 1) * (champion==='yasuo'?CHAMPION_BASE_STATS.yasuoAttackIntervalPerLevelMs:CHAMPION_BASE_STATS.attackIntervalPerLevelMs)
  );
  const multiplier=Number.isFinite(attackSpeedMultiplier)&&attackSpeedMultiplier>0?attackSpeedMultiplier:1;
  return Math.max(1/CHAMPION_BASE_STATS.maxAttacksPerSecond,(intervalMs+(champion==='karma'?150:0))/1000/(multiplier*(1+getEquippedAttackSpeedBonus(gear)+Math.max(0,temporaryBonus))));
}

export function getChampionAttackSpeedScale(champion: ChampionKind, level: number): number {
  return CHAMPION_BASE_STATS.attackIntervalMs / (getChampionBasicAttackTime(champion, level) * 1000);
}

export const CHAMPION_Q_BASE_COOLDOWNS: Readonly<Record<ChampionKind, number>> = {
  yasuo: 1.25, yone: .8, karma: 3.2, shen: 4.2, irelia: 4, zed: 4.2, yunara: 1, xinzhao: 6, zaahen:6,
};

export function getChampionQCooldown(champion: ChampionKind, level: number,gear?:PlayerSaveData['ioniaGear'],temporaryBonus=0): number {
  if(champion==='yasuo')return Math.max(YASUO_Q_MIN_COOLDOWN,CHAMPION_Q_BASE_COOLDOWNS.yasuo*getChampionBasicAttackTime(champion,level,1,gear,temporaryBonus)/(CHAMPION_BASE_STATS.attackIntervalMs/1000));
  const baseCooldown = CHAMPION_Q_BASE_COOLDOWNS[champion];
  if(champion==='irelia')return baseCooldown;
  return baseCooldown / getChampionAttackSpeedScale(champion, level);
}

export const LAST_BREATH_ICON_SRC = '/assets/aistudio/image_0fc5ddfc.png';
export const CHAMPION_PORTRAITS: Record<ChampionKind, string> = {
  yasuo: '/assets/aistudio/yasuo-hud-portrait.png',
  yone: '/assets/yone/portrait.png',
  karma: '/assets/aistudio/image_3bef3627.png',
  shen: '/assets/aistudio/image_b3857438.png',
  irelia: '/assets/aistudio/image_a3e267bf.png',
  zed: ZED_AVATAR_SRC,
  yunara: '/assets/yunara/portrait.png',
  xinzhao: '/assets/xinzhao/portrait.png',
  zaahen:'/assets/zaahen/portrait.png',
};
export const DEV_CHAMPION_LEVEL = 30;
export const DEV_LEVEL_LIMIT = 9999;
export const YASUO_TORNADO_RECOVERY = 0.25;
export const YASUO_TORNADO = { speed: 576, life: 0.65 };
export const LAST_BREATH = { range: 400, groupRadius: 115, duration: 0.96 };

export const SWEEPING_BLADE = {
  apRatio: 0.9,
  hitCooldown: 0.75,
  missCooldown: 3,
  markDuration: 3,
};

export function getGearMoveSpeedMultiplier(gear?:PlayerSaveData['ioniaGear']):number {
  return 1+(gearCount(gear,'statikkShiv')>0?IONIA_GEAR.statikkShiv.moveSpeedPercent:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(gear,'aetherWisp'))*IONIA_GEAR.aetherWisp.moveSpeedPercent+(gearCount(gear,'deadMansPlate')>0?IONIA_GEAR.deadMansPlate.moveSpeedPercent:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(gear,'swiftBelt'))*IONIA_GEAR.swiftBelt.moveSpeedPercent+(gearCount(gear,'krakenSlayer')>0?IONIA_GEAR.krakenSlayer.moveSpeedPercent:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(gear,'songSwords'))*IONIA_GEAR.songSwords.moveSpeedPercent+Math.min(QUICK_ITEM_CAPACITY,gearCount(gear,'tailFeather'))*IONIA_GEAR.tailFeather.moveSpeedPercent;
}
export function getChampionMoveSpeed(champion: ChampionKind, gear?: PlayerSaveData['ioniaGear']): number {
  return (getBaseChampionMoveSpeed(champion) + getEquippedMoveSpeedBonus(gear))*getGearMoveSpeedMultiplier(gear);
}
