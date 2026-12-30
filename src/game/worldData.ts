import {REST_HUBS,createRestHub,restHubLevels,REST_HUB_WIDTH,REST_HUB_GROUND} from './campaign/restHubs';
import type {RestHubId} from './types';
import {getExpToNext} from './systems/experienceCurve';
import {FRELJORD_MAPS,FRELJORD_ENEMIES,FRELJORD_QUESTS,FRELJORD_REGIONS} from './campaign/freljord';
import {DEMACIA_MAPS,DEMACIA_ENEMIES,DEMACIA_QUESTS,DEMACIA_REGIONS} from './campaign/demacia';
import {VOID_MAPS,VOID_ENEMIES,VOID_QUESTS,VOID_REGIONS} from './campaign/voidRegion';
import {ISLES_MAPS,ISLES_ENEMIES,ISLES_QUESTS,ISLES_REGIONS} from './campaign/shadowIsles';
import {BILGEWATER_MAPS,BILGEWATER_ENEMIES,BILGEWATER_QUESTS,BILGEWATER_REGIONS} from './campaign/bilgewater';
import {ZAUN_MAPS,ZAUN_ENEMIES,ZAUN_QUESTS,ZAUN_REGIONS} from './campaign/zaun';
import {PILTOVER_MAPS,PILTOVER_ENEMIES,PILTOVER_QUESTS,PILTOVER_REGIONS} from './campaign/piltover';
import {IXTAL_MAPS,IXTAL_ENEMIES,IXTAL_QUESTS,IXTAL_REGIONS} from './campaign/ixtal';
import { ZED_AVATAR_SRC, ZED_ICONS } from './champions/zedAssets';
import type { PlayerSaveData } from './types';
import { TARGON_MAPS,TARGON_ENEMIES,TARGON_QUESTS,TARGON_REGIONS } from './campaign/targon';
import { getEquippedMoveSpeedBonus, getEquippedAttackSpeedBonus,gearCount,IONIA_GEAR } from './systems/ioniaGear';
import type { CombatResourceConfig } from './systems/combatResource';
import { ChampionKind, EnemyKind, EnemySpawn, Platform, QuestDef, RegionDef, RegionId } from './types';

export const CRITICAL_HIT_ICON_SRC = '/assets/aistudio/criticon.png';
export const PORO_POTION_ICON_SRC = '/assets/icon/poro_health_potion.png';
export const PORO_POTION_BASE_HEAL_PERCENT = 8;
export const PORO_POTION_MAX_HEAL_PERCENT = 20;

/** Upgrade healing only; inventory quantity is independent of its healing tier. */
export function getNextPoroPotionUpgrade(healPercent: number): { healPercent: number; cost: number } | null {
  if (healPercent >= PORO_POTION_MAX_HEAL_PERCENT) return null;
  const nextPercent = healPercent + 1;
  return { healPercent: nextPercent, cost: (nextPercent - 8) * 1000 };
}
export const CHAMPION_NAMES: Record<ChampionKind, string> = {
  yasuo: 'Yasuo',
  yone: 'Yone',
  karma: 'Karma',
  shen: 'Shen',
  irelia: 'Irelia',
  zed: 'Zed',
  yunara: 'Yunara',
  xinzhao: 'Xin Zhao',
};

export function isChampionKind(value: string): value is ChampionKind {
  return value === 'yasuo' || value === 'yone' || value === 'karma' || value === 'shen' || value === 'irelia' || value === 'zed' || value === 'yunara' || value === 'xinzhao';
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
export const YUNARA_ICONS={passive:'/assets/yunara/icons/passive.png',q:'/assets/yunara/icons/q.png',w:'/assets/yunara/icons/w.png',e:'/assets/yunara/icons/e.png',r:'/assets/yunara/icons/r.png'} as const;
export const XIN_ICONS={passive:'/assets/xinzhao/icons/passive.png',q:'/assets/xinzhao/icons/q.png',w:'/assets/xinzhao/icons/w.png',e:'/assets/xinzhao/icons/e.png',r:'/assets/xinzhao/icons/r.png'} as const;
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
  yunara: { icon: YUNARA_ICONS.passive, label: 'Thệ Ước Khởi Nguyên' },
  zed: { icon: ZED_ICONS.passive, label: 'Khinh Thường Kẻ Yếu' },
};
export const Q3_MIN_COOLDOWN = 1.25;
export const DUELIST_R_COOLDOWN = 14;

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
  /** Basic attack interval: 900 ms at level 1, reduced by 3 ms each level (hard cap 2.5 attacks/s). */
  attackIntervalMs: 900,
  attackIntervalPerLevelMs: 3,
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
    CHAMPION_BASE_STATS.attackIntervalMs - (Math.max(1, level) - 1) * CHAMPION_BASE_STATS.attackIntervalPerLevelMs
  );
  const multiplier=Number.isFinite(attackSpeedMultiplier)&&attackSpeedMultiplier>0?attackSpeedMultiplier:1;
  return Math.max(1/CHAMPION_BASE_STATS.maxAttacksPerSecond,(intervalMs+(champion==='karma'?150:0))/1000/(multiplier*(1+getEquippedAttackSpeedBonus(gear)+Math.max(0,temporaryBonus))));
}

export function getChampionAttackSpeedScale(champion: ChampionKind, level: number): number {
  return CHAMPION_BASE_STATS.attackIntervalMs / (getChampionBasicAttackTime(champion, level) * 1000);
}

export function getChampionQCooldown(champion: ChampionKind, level: number): number {
  const baseCooldown =
    champion === 'zed' ? 4.2
    : champion === 'yone' ? 0.8
    : champion === 'karma' ? 3.2
    : champion === 'shen' ? 4.2
    : champion === 'xinzhao' ? 6
    : champion === 'yunara' ? 1
    : champion === 'irelia' ? 3.8
    : 0.65;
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

export const QUESTS: QuestDef[] = [
  {
    id: 'q_tutorial_wasteland',
    title: 'Thoát Khỏi Đèo Hoang',
    description: 'Leo khỏi vực và hạ 3 kẻ truy sát dọc đường leo để mở đường ra cầu Ionia.',
    regionHint: 'Đèo Gió Hoang Vắng',
    targetEnemyKind: 'wasteland_stalker',
    targetCount: 3,
    rewardGold: 90,
    rewardExp: 80,
  },
  {
    id: 'q_ionia_spirits',
    title: 'Thanh Tẩy Rừng Linh Hồn',
    description: 'Tiêu diệt Bóng Ma Rừng đang quấy nhiễu vùng rừng cổ Ionia.',
    regionHint: 'Rừng Linh Hồn Ionia',
    targetEnemyKind: 'spirit_wisp',
    targetCount: 5,
    rewardGold: 180,
    rewardExp: 140,
  },
  {
    id: 'q_ionia_boss',
    title: 'Đối mặt Yone',
    description: 'Gặp Yone ở cuối Rừng Linh Hồn. Vượt qua trận quyết đấu để tới Đền Ba Chuông Gió, vẫn thuộc Ionia.',
    regionHint: 'Rừng Linh Hồn Ionia',
    targetEnemyKind: 'boss_yone',
    unlocksRegion: 'ionia_wind_temple',
    targetCount: 1,
    rewardGold: 320,
    rewardExp: 280,
  },
  {
    id: 'q_ionia_wind_temple',
    title: 'Giải Phong Ấn Đền Ba Chuông Gió',
    description: 'Gặp Shen ở cửa đền, đọc phù điêu rồi rung ba chuông đúng thứ tự để mở phong ấn Ionia.',
    regionHint: 'Đền Ba Chuông Gió',
    giver: 'Shen',
    targetCount: 3,
    rewardGold: 120,
    rewardExp: 95,
    unlocksRegion: 'ionia_spirit_falls',
  },
  {
    id:'q_ionia_spirit_falls',title:'Qua Thác Linh Thủy',
    description:'Leo dây lên đỉnh thác hoặc men hồ vào hang. Tìm mốc đường bên kia thác.',
    regionHint:'Thác Linh Thủy',targetCount:1,rewardGold:145,rewardExp:125,unlocksRegion:'ionia_border_gate',
  },
  {
    id:'q_ionia_border_gate',title:'Giữ Cổng Biên Ionia',
    description:'Gặp Irelia ở đầu cổng, đánh bại cả bảy tên Noxus ở ba chốt phòng tuyến để mở đường đến Pháo Đài Noxus.',
    regionHint:'Cổng Biên Ionia',giver:'Irelia',targetCount:7,rewardGold:250,rewardExp:200,
    unlocksRegion:'noxus_bastion',
  },
  {
    id: 'q_noxus_troopers',
    title: 'Đột Kích Tiền Đồn Noxus',
    description: 'Tiến vào Pháo Đài Noxus và hạ gục 6 Lính Xung Kích Noxus.',
    regionHint: 'Pháo Đài Noxus',
    targetEnemyKind: 'noxus_trooper',
    targetCount: 6,
    rewardGold: 420,
    rewardExp: 420,
  },
  {
    id: 'q_noxus_boss',
    title: 'Quyết Đấu Tướng Quân Darius',
    description: 'Hạ gục Darius Bóng Tối tại đỉnh Pháo Đài Noxus để mở đường tới Piltover.',
    regionHint: 'Pháo Đài Noxus',
    targetEnemyKind: 'boss_darius',
    targetCount: 1,
    rewardGold: 680,
    rewardExp: 650,
    unlocksRegion: 'piltover_harbor',
  },
  ...PILTOVER_QUESTS,
  ...ZAUN_QUESTS,
  ...BILGEWATER_QUESTS,
  ...ISLES_QUESTS,
  ...IXTAL_QUESTS,
  ...VOID_QUESTS,
  {
    id: 'q_shurima_final',
    title: 'Chinh Phục Đĩa Mặt Trời',
    description: 'Từ Icathia băng qua sa mạc, đánh bại Hoàng Đế Cát Azir Huyễn Ảnh để tới Demacia.',
    regionHint: 'Phế Tích Shurima',
    targetEnemyKind: 'boss_azir',
    targetCount: 1,
    rewardGold: 1200,
    rewardExp: 1200,
    unlocksRegion: 'demacia_fields',
  },
  ...DEMACIA_QUESTS,
  ...FRELJORD_QUESTS,
  ...TARGON_QUESTS,
];

export interface EnemyTemplate {
  resource?: CombatResourceConfig;
  name: string;
  isBoss: boolean;
  isDummy?: boolean;
  botChampion?: ChampionKind;
  hovers?: boolean;
  w: number;
  h: number;
  hp: number;
  atk: number;
  magicPower?: number;
  expReward: number;
  goldReward: number;
  speed: number;
  attackRange: number;
  attackType: 'melee' | 'ranged' | 'leap' | 'summon';
  telegraphDuration: number;
  primaryColor: string;
  accentColor: string;
}

const DUEL_BOT = {
  isBoss: false, w: 38, h: 68, hp: 438, atk: 58, expReward: 0, goldReward: 0,
  speed: 232, attackRange: 172, attackType: 'melee', telegraphDuration: 0.24, primaryColor: '#111827',
} as const;

/**
 * Danh sách template kẻ địch & đối tượng sân đấu:
 * - Unit thường (!isBoss && !isDummy && !botChampion): 8 loại quái xuất hiện theo vùng đất.
 * - Lưu ý: `dummy` (Bù Nhìn Tập Kiếm, isDummy: true) KHÔNG phải unit thường mà là mục tiêu luyện tập bất tử.
 * - Boss khu vực (isBoss: true) và Bot tướng (botChampion) được tách nhóm riêng.
 */
export const ENEMY_TEMPLATES: Record<EnemyKind, EnemyTemplate> = {
  ...TARGON_ENEMIES,
  ...IXTAL_ENEMIES,
  ...PILTOVER_ENEMIES,
  ...ZAUN_ENEMIES,
  ...BILGEWATER_ENEMIES,
  ...ISLES_ENEMIES,
  ...VOID_ENEMIES,
  ...DEMACIA_ENEMIES,
  ...FRELJORD_ENEMIES,
  yasuo_bot: { ...DUEL_BOT, name: 'Bot Yasuo', botChampion: 'yasuo', accentColor: '#67e8f9' },
  yone_bot: { ...DUEL_BOT, name: 'Bot Yone', botChampion: 'yone', accentColor: '#fb7185' },
  zed_bot: { ...DUEL_BOT, name: 'Bot Zed', botChampion: 'zed', accentColor: '#991b1b' },
  karma_bot: { ...DUEL_BOT, name: 'Bot Karma', botChampion: 'karma', speed: DUEL_BOT.speed * getChampionMoveSpeed('karma') / CHAMPION_BASE_STATS.moveSpeed, attackType: 'ranged', attackRange: 480, accentColor: '#6ee7b7' },
  shen_bot: { ...DUEL_BOT, name: 'Bot Shen', botChampion: 'shen', accentColor: '#a5b4fc' },
  irelia_bot: { ...DUEL_BOT, name: 'Bot Irelia', botChampion: 'irelia', accentColor: '#7dd3fc' },
  yunara_bot: { ...DUEL_BOT, name: 'Bot Yunara', botChampion: 'yunara', accentColor: '#c084fc' },
  xinzhao_bot: { ...DUEL_BOT, name: 'Bot Xin Zhao', botChampion: 'xinzhao', accentColor: '#fbbf24' },
  wasteland_stalker: {
    name: 'Kẻ Truy Sát Hoang Mạc',
    isBoss: false,
    w: 42,
    h: 64,
    hp: 340,
    atk: 36,
    expReward: 38,
    goldReward: 34,
    speed: 108,
    attackRange: 64,
    attackType: 'melee',
    telegraphDuration: 0.52,
    primaryColor: '#3f3f46',
    accentColor: '#a1a1aa',
  },
  wasteland_scout: {
    name: 'Lính Canh Hoang Đảo',
    isBoss: false,
    w: 40,
    h: 62,
    hp: 280,
    atk: 39,
    expReward: 42,
    goldReward: 38,
    speed: 84,
    attackRange: 340,
    attackType: 'ranged',
    telegraphDuration: 0.6,
    primaryColor: '#52525b',
    accentColor: '#f59e0b',
  },
  // Lưu ý: Bù nhìn tập kiếm KHÔNG phải unit thường (mục tiêu tập luyện, HP vô hạn, ATK = 0).
  dummy: {
    name: 'Bù Nhìn Tập Kiếm',
    isBoss: false,
    isDummy: true,
    w: 38,
    h: 68,
    hp: Number.POSITIVE_INFINITY,
    atk: 0,
    expReward: 0,
    goldReward: 0,
    speed: 0,
    attackRange: 0,
    attackType: 'melee',
    telegraphDuration: 0.5,
    primaryColor: '#a16207',
    accentColor: '#fef08a',
  },
  spirit_wisp: {
    name: 'Bóng Ma Rừng',
    isBoss: false,
    hovers: true,
    w: 42,
    h: 54,
    hp: 500,
    atk: 54,
    expReward: 56,
    goldReward: 45,
    speed: 124,
    attackRange: 64,
    attackType: 'melee',
    telegraphDuration: 0.42,
    primaryColor: '#0f766e',
    accentColor: '#5eead4',
  },
  shadow_archer: {
    name: 'Xạ Thủ Bóng Tối',
    isBoss: false,
    w: 40,
    h: 62,
    hp: 420,
    atk: 60,
    expReward: 64,
    goldReward: 52,
    speed: 96,
    attackRange: 380,
    attackType: 'ranged',
    telegraphDuration: 0.52,
    primaryColor: '#4c1d95',
    accentColor: '#c084fc',
  },
  temple_sentinel: {
    name:'Hộ Linh Đá', isBoss:false, w:47, h:63,
    hp:710, atk:67, expReward:56, goldReward:46,
    speed:117, attackRange:76, attackType:'melee', telegraphDuration:.53,
    primaryColor:'#40564f', accentColor:'#9ce7bd',
  },
  temple_echo: {
    name:'Vọng Linh Chuông', isBoss:false, w:40, h:55, hovers:true,
    hp:620, atk:73, magicPower:74, expReward:64, goldReward:49,
    speed:93, attackRange:300, attackType:'ranged', telegraphDuration:.64,
    primaryColor:'#3d446f', accentColor:'#d0b7fa',
  },
  falls_skimmer: {
    name:'Thủy Linh Hồ',isBoss:false,hovers:true,w:46,h:44,hp:790,atk:78,magicPower:78,
    expReward:65,goldReward:51,speed:156,attackRange:84,attackType:'leap',telegraphDuration:.47,
    primaryColor:'#087d8b',accentColor:'#a0eff0',
  },
  falls_channeler: {
    name:'Linh Thể Phun Nước',isBoss:false,hovers:true,w:38,h:58,hp:690,atk:81,magicPower:82,
    expReward:74,goldReward:55,speed:96,attackRange:340,attackType:'ranged',telegraphDuration:.67,
    primaryColor:'#2c639e',accentColor:'#a6d5f4',
  },
  boss_azakana: {
    name: 'Atakhan · Sứ Giả Hủy Diệt',
    isBoss: true,
    w: 76,
    h: 96,
    hp: 1150,
    atk: 34,
    expReward: 250,
    goldReward: 260,
    speed: 138,
    attackRange: 360,
    attackType: 'leap',
    telegraphDuration: 0.65,
    primaryColor: '#881337',
    accentColor: '#fb7185',
  },
  boss_yone: {
    ...DUEL_BOT,
    name: 'Yone · Kẻ Săn Ác Linh',
    isBoss: true,
    botChampion: 'yone',
    w: 44, h: 72, hp: 1060, atk: 54, expReward: 250, goldReward: 260,
    accentColor: '#fb7185',
  },
  noxus_trooper: {
    name: 'Lính Xung Kích Noxus',
    isBoss: false,
    w: 48,
    h: 68,
    hp: 760,
    atk: 84,
    expReward: 98,
    goldReward: 74,
    speed: 135,
    attackRange: 72,
    attackType: 'melee',
    telegraphDuration: 0.44,
    primaryColor: '#7f1d1d',
    accentColor: '#f87171',
  },
  noxus_cannoneer: {
    name: 'Pháo Thủ Hắc Hỏa',
    isBoss: false,
    w: 52,
    h: 68,
    hp: 620,
    atk: 96,
    expReward: 110,
    goldReward: 85,
    speed: 84,
    attackRange: 440,
    attackType: 'ranged',
    telegraphDuration: 0.6,
    primaryColor: '#450a0a',
    accentColor: '#fb923c',
  },
  boss_darius: {
    name: 'Tướng Quân Darius Bóng Tối',
    isBoss: true,
    w: 84,
    h: 108,
    hp: 1650,
    atk: 46,
    expReward: 460,
    goldReward: 480,
    speed: 145,
    attackRange: 140,
    attackType: 'leap',
    telegraphDuration: 0.68,
    primaryColor: '#450a0a',
    accentColor: '#ef4444',
  },
  sand_sentinel: {
    name: 'Vệ Binh Cát Shurima',
    isBoss: false,
    w: 46,
    h: 72,
    hp: 1180,
    atk: 118,
    expReward: 165,
    goldReward: 125,
    speed: 154,
    attackRange: 88,
    attackType: 'melee',
    telegraphDuration: 0.4,
    primaryColor: '#92400e',
    accentColor: '#fbbf24',
  },
  sun_mage: {
    name: 'Pháp Sư Thái Dương',
    isBoss: false,
    hovers: true,
    w: 44,
    h: 68,
    hp: 960,
    atk: 130,
    magicPower: 130,
    expReward: 185,
    goldReward: 140,
    speed: 98,
    attackRange: 460,
    attackType: 'ranged',
    telegraphDuration: 0.54,
    primaryColor: '#78350f',
    accentColor: '#fde047',
  },
  boss_azir: {
    name: 'Hoàng Đế Cát Azir Huyễn Ảnh',
    isBoss: true,
    hovers: true,
    w: 88,
    h: 116,
    hp: 2900,
    atk: 58,
    magicPower: 58,
    expReward: 900,
    goldReward: 950,
    speed: 130,
    attackRange: 480,
    attackType: 'summon',
    telegraphDuration: 0.72,
    primaryColor: '#713f12',
    accentColor: '#facc15',
  },
};

const WIND_BRIDGE_SPAN = 1814;
export const WIND_BRIDGE_EAST_SHIFT = WIND_BRIDGE_SPAN - 1344;
const BASE_REGIONS: Record<Exclude<RegionId,RestHubId>, RegionDef> = {
  ionia_kennen_race:{
    id:'ionia_kennen_race',name:'Đường Đua Lôi Ảnh',subtitle:'Ionia · Thử thách tốc độ với Kennen',
    bgImage:'/assets/terrain/campaign/duong-dua-loi-anh.webp',width:3300,height:940,groundY:790,
    ambientColor:'#f5d38b',skyTop:'#294953',skyBottom:'#8c936e',particleType:'sakura',
    spawnX:145,spawnY:790,
    platforms:[
      {x:0,y:790,w:3300,h:175,style:'moss'},
      {x:360,y:710,w:250,h:27,oneWay:true,style:'stone'},
      {x:590,y:620,w:230,h:26,oneWay:true,style:'wood'},
      {x:800,y:535,w:535,h:36,oneWay:true,style:'wood'},
      {x:1485,y:555,w:575,h:36,oneWay:true,style:'bridge'},
      {x:2210,y:520,w:545,h:36,oneWay:true,style:'wood'},
      {x:2730,y:615,w:300,h:26,oneWay:true,style:'stone'},
      {x:2990,y:705,w:240,h:26,oneWay:true,style:'stone'},
    ],
    portals:[],npcs:[],spawns:[],
  },
  shadow_order_ruins: {
    id:'shadow_order_ruins',name:'Phế Tích Hội Bóng Tối',subtitle:'Ẩn cảnh · Hội Bóng Tối',
    bgImage:'/assets/terrain/campaign/shadow-order-ruins.webp',width:1500,height:880,groundY:700,
    ambientColor:'#a855f7',skyTop:'#080815',skyBottom:'#261c30',particleType:'spirit',
    spawnX:220,spawnY:700,platforms:[{x:0,y:700,w:1500,h:220,style:'stone'}],
    portals:[],npcs:[],spawns:[],
  },
  ...TARGON_MAPS,
  ...IXTAL_MAPS,
  ...PILTOVER_MAPS,
  ...ZAUN_MAPS,
  ...BILGEWATER_MAPS,
  ...ISLES_MAPS,
  ...VOID_MAPS,
  ...DEMACIA_MAPS,
  ...FRELJORD_MAPS,
  wasteland_prologue: {
    id: 'wasteland_prologue',
    name: 'Đèo Gió Hoang Vắng',
    subtitle: 'Màn 1 · Leo Khỏi Vực',
    bgImage: '/assets/terrain/ionia-ravine/deo-gio-ionia.webp',
    width: 3067,
    height: 1420,
    groundY: 520,
    ambientColor: '#77978f',
    skyTop: '#172b3b',
    skyBottom: '#36565c',
    particleType: 'sakura',
    resetOnFall: true,
    spawnX: 130,
    spawnY: 1120,
    platforms: [
      { x: 0, y: 1120, w: 360, h: 300, style: 'stone' },
      { x: 307, y: 1042, w: 307, h: 303, style: 'stone' },
      { x: 562, y: 928, w: 224, h: 134, style: 'sandstone' },
      { x: 721, y: 844, w: 337, h: 202, style: 'stone' },
      { x: 993, y: 725, w: 246, h: 125, style: 'sandstone' },
      { x: 1166, y: 634, w: 344, h: 191, style: 'stone' },
      { x: 1460, y: 520, w: 1607, h: 180, style: 'stone' },
    ],
    portals: [{
      id: 'prologue_to_bridge', x: 2937, y: 520, targetRegion: 'ionia_bridge',
      targetX: 150, targetY: 620, label: 'Cầu Gió Ionia', requiredQuestIndex: 1,
    }],
    npcs: [],
    spawns: [
      { kind: 'wasteland_stalker', x: 528, y: 1042, patrolMinX: 489, patrolMaxX: 577, respawnSec: 24 },
      { kind: 'wasteland_stalker', x: 721, y: 928, patrolMinX: 688, patrolMaxX: 752, respawnSec: 24 },
      { kind: 'wasteland_stalker', x: 964, y: 844, patrolMinX: 908, patrolMaxX: 1019, respawnSec: 24 },
      { kind: 'wasteland_stalker', x: 1390, y: 634, patrolMinX: 1334, patrolMaxX: 1468, respawnSec: 24 },
      { kind: 'shadow_archer', x: 1920, y: 520, patrolMinX: 1840, patrolMaxX: 2000, respawnSec: 28 },
      { kind: 'shadow_archer', x: 2430, y: 520, patrolMinX: 2320, patrolMaxX: 2520, respawnSec: 28 },
    ],
  },

  ionia_bridge: {
    id: 'ionia_bridge',
    name: 'Cầu Gió Ionia',
    subtitle: 'Màn 2 · Qua Cầu, Tập Đánh',
    bgImage: '/assets/terrain/ionia-bridge/cau-gio-ionia.webp',
    width: 1840 + WIND_BRIDGE_EAST_SHIFT,
    height: 960,
    groundY: 620,
    ambientColor: '#67e8f9',
    skyTop: '#34465e',
    skyBottom: '#799298',
    particleType: 'sakura',
    resetOnFall: true,
    spawnX: 150,
    spawnY: 620,
    platforms: [
      { x: 0, y: 620, w: 264, h: 320, style: 'stone' },
      { x: 248, y: 620, w: WIND_BRIDGE_SPAN, h: 24, style: 'bridge' },
      { x: 1576 + WIND_BRIDGE_EAST_SHIFT, y: 620, w: 264, h: 320, style: 'moss' },
    ],
    portals: [
      { id: 'bridge_to_prologue', x: 48, y: 620, targetRegion: 'wasteland_prologue',
        targetX: 2760, targetY: 520, label: 'Đỉnh Đèo Gió' },
      { id: 'bridge_to_village', x: 1750 + WIND_BRIDGE_EAST_SHIFT, y: 620, targetRegion: 'ionia_village',
        targetX: 260, targetY: 620, label: 'Làng Cổ Ionia', requiredQuestIndex: 1 },
    ],
    npcs: [],
    spawns: [
      // Evenly spaced; keep both landings and the boss staging area clear.
      { kind: 'wasteland_stalker', x: 405, y: 620, patrolMinX: 370, patrolMaxX: 450, respawnSec: 30 },
      { kind: 'wasteland_scout', x: 675, y: 620, patrolMinX: 625, patrolMaxX: 720, respawnSec: 36 },
      { kind: 'wasteland_stalker', x: 945, y: 620, patrolMinX: 890, patrolMaxX: 985, respawnSec: 30 },
      { kind: 'wasteland_stalker', x: 1215, y: 620, patrolMinX: 1160, patrolMaxX: 1260, respawnSec: 30 },
      { kind: 'wasteland_scout', x: 1485, y: 620, patrolMinX: 1430, patrolMaxX: 1530, respawnSec: 36 },
      { kind: 'wasteland_stalker', x: 1755, y: 620, patrolMinX: 1705, patrolMaxX: 1790, respawnSec: 30 },
    ],
  },

  ionia_village: {
    id: 'ionia_village',
    name: 'Làng Cổ Ionia',
    subtitle: 'Khu An Toàn · Đạo Quán Gió',
    bgImage: '/assets/terrain/campaign/lang-ionia.webp',
    width: 1900,
    height: 900,
    groundY: 700,
    ambientColor: '#2dd4bf',
    skyTop: '#0b1d26',
    skyBottom: '#163842',
    particleType: 'sakura',
    isSafeZone: true,
    spawnX: 260,
    spawnY: 620,
    platforms: [
      { x: 0, y: 700, w: 1900, h: 240, style: 'moss' },
      { x: 240, y: 560, w: 260, h: 22, oneWay: true, style: 'wood' },
      { x: 640, y: 470, w: 280, h: 22, oneWay: true, style: 'wood' },
      { x: 1040, y: 550, w: 300, h: 22, oneWay: true, style: 'wood' },
      { x: 1420, y: 440, w: 260, h: 22, oneWay: true, style: 'wood' },
    ],
    portals: [
      { id: 'village_to_bridge', x: 75, y: 700, targetRegion: 'ionia_bridge',
        targetX: 1660, targetY: 620, label: 'Cầu Gió Ionia' },
      {
        id: 'to_ionia_forest',
        x: 1760,
        y: 700,
        targetRegion: 'ionia_forest',
        targetX: 160,
        targetY: 620,
        label: 'Rừng Linh Hồn',
      },
    ],
    npcs: [
      {
        id: 'merchant_hayun',
        name: 'Kennen',
        title: 'Trái Tim Sấm Sét · Giày & thử thách',
        x: 420,
        y: 700,
        dialog: 'Hé, kiếm một đôi giày tốt đi! Tốc độ giúp ngươi tránh nguy hiểm. Khi sẵn sàng, ta sẽ cùng ngươi thử sức trên Đường Đua Lôi Ảnh.',
      },
      {
        id: 'merchant_arelia',
        name: 'Karma',
        title: 'Bình máu Poro',
        x: 860,
        y: 700,
        dialog: 'Ngươi đã vượt qua Cầu Gió. Cầm lấy Bình máu Poro này trước khi tiến vào Rừng Linh Hồn.',
      },
      {
        id: 'merchant_shen',
        name: 'Shen',
        title: 'Vũ khí phòng thủ',
        x: 1190,
        y: 700,
        dialog: 'Giữ thế thủ trước. Ta có linh kiếm hộ thể nếu ngươi cần.',
      },
      {
        id: 'merchant_irelia',
        name: 'Irelia',
        title: 'Vũ khí tấn công',
        x: 1515,
        y: 700,
        dialog: 'Nhờ ngươi mà cầu đã thông. Ta có một lưỡi kiếm tốt hơn cho chuyến đi tới.',
      },
    ],
    spawns: [
      { kind: 'dummy', x: 1320, y: 700, patrolMinX: 1320, patrolMaxX: 1320, respawnSec: 2 },
    ],
  },

  ionia_forest: {
    id: 'ionia_forest',
    name: 'Rừng Linh Hồn Ionia',
    subtitle: 'Vùng Chiến Đấu · Cấp 3+',
    bgImage: '/assets/terrain/campaign/rung-linh-hon.webp',
    width: 3000,
    height: 900,
    groundY: 700,
    ambientColor: '#5eead4',
    skyTop: '#071720',
    skyBottom: '#13353d',
    particleType: 'spirit',
    spawnX: 160,
    spawnY: 620,
    platforms: [
      { x: 0, y: 700, w: 3000, h: 240, style: 'moss' },
      { x: 340, y: 560, w: 260, h: 22, oneWay: true, style: 'wood' },
      { x: 680, y: 430, w: 280, h: 22, oneWay: true, style: 'wood' },
      { x: 1050, y: 540, w: 300, h: 22, oneWay: true, style: 'stone' },
      { x: 1460, y: 420, w: 260, h: 22, oneWay: true, style: 'wood' },
      { x: 1840, y: 550, w: 320, h: 22, oneWay: true, style: 'stone' },
      { x: 2260, y: 430, w: 280, h: 22, oneWay: true, style: 'wood' },
    ],
    portals: [
      {
        id: 'back_to_village',
        x: 90,
        y: 700,
        targetRegion: 'ionia_village',
        targetX: 1640,
        targetY: 620,
        label: 'Làng Cổ Ionia',
      },
      {
        id: 'to_wind_temple',
        x: 2890,
        y: 700,
        targetRegion: 'ionia_wind_temple',
        targetX: 175,
        targetY: 700,
        label: 'Đền Ba Chuông Gió',
      },
    ],
    npcs: [],
    spawns: [
      { kind: 'spirit_wisp', x: 520, y: 700, patrolMinX: 380, patrolMaxX: 760, respawnSec: 35 },
      { kind: 'spirit_wisp', x: 820, y: 430, patrolMinX: 690, patrolMaxX: 940, respawnSec: 35 },
      { kind: 'shadow_archer', x: 1180, y: 540, patrolMinX: 1060, patrolMaxX: 1330, respawnSec: 42 },
      { kind: 'spirit_wisp', x: 1360, y: 700, patrolMinX: 1150, patrolMaxX: 1640, respawnSec: 35 },
      { kind: 'shadow_archer', x: 1580, y: 420, patrolMinX: 1470, patrolMaxX: 1700, respawnSec: 42 },
      { kind: 'spirit_wisp', x: 1960, y: 550, patrolMinX: 1850, patrolMaxX: 2140, respawnSec: 35 },
      { kind: 'shadow_archer', x: 2140, y: 700, patrolMinX: 1920, patrolMaxX: 2380, respawnSec: 42 },
      { kind: 'boss_yone', x: 2580, y: 700, patrolMinX: 2320, patrolMaxX: 2800, respawnSec: 90 },
    ],
  },

  ionia_wind_temple: {
    id:'ionia_wind_temple',name:'Đền Ba Chuông Gió',subtitle:'Ionia · Giải phong ấn · Cấp 8+',
    bgImage:'/assets/terrain/campaign/den-ba-chuong-gio.webp',
    width:2180,height:870,groundY:700,ambientColor:'#86debc',skyTop:'#172a3f',skyBottom:'#365966',
    particleType:'sakura',spawnX:175,spawnY:700,
    platforms:[
      {x:0,y:700,w:715,h:195,style:'stone'},
      {x:715,y:645,w:558,h:250,style:'stone'},
      {x:1273,y:750,w:907,h:145,style:'stone'},
      // The old walkway is a low alternate way back uphill, not a stacked route.
      {x:1263,y:697,w:190,h:20,style:'wood',oneWay:true},
    ],
    portals:[
      {id:'temple_back_to_forest',x:95,y:700,targetRegion:'ionia_forest',targetX:2780,targetY:700,label:'Rừng Linh Hồn'},
      {id:'temple_to_falls',x:2095,y:750,targetRegion:'ionia_spirit_falls',targetX:160,targetY:700,label:'Thác Linh Thủy'},
    ],
    npcs:[{id:'temple_shen',name:'Shen',title:'Người Giữ Phong Ấn',x:285,y:700,
      dialog:'Phong ấn không mở bằng kiếm. Hãy nhìn phù điêu ở lối vào, rồi đánh thức ba chuông theo đúng thứ tự.'}],
    spawns:[
      {kind:'temple_sentinel',x:547,y:700,patrolMinX:480,patrolMaxX:640,respawnSec:44},
      {kind:'temple_echo',x:940,y:645,patrolMinX:867,patrolMaxX:1020,respawnSec:52},
      {kind:'temple_sentinel',x:1125,y:645,patrolMinX:1010,patrolMaxX:1200,respawnSec:44},
      {kind:'temple_echo',x:1460,y:750,patrolMinX:1420,patrolMaxX:1520,respawnSec:52},
      {kind:'temple_sentinel',x:1720,y:750,patrolMinX:1580,patrolMaxX:1810,respawnSec:44},
    ],
  },
  ionia_spirit_falls: {
    id:'ionia_spirit_falls',name:'Thác Linh Thủy',subtitle:'Ionia · Vách thác và Hang Ngầm · Cấp 9+',
    bgImage:'/assets/terrain/campaign/thac-linh-thuy.webp',
    width:2360,height:925,groundY:700,ambientColor:'#87dfe0',skyTop:'#173849',skyBottom:'#355670',
    particleType:'spirit',spawnX:160,spawnY:700,
    platforms:[
      {x:0,y:700,w:942,h:225,style:'moss'},
      {x:942,y:765,w:1418,h:160,style:'stone'},
      {x:689,y:465,w:526,h:38,style:'moss',oneWay:true},
      {x:1190,y:579,w:185,h:26,style:'stone',oneWay:true},
      {x:925,y:711,w:115,h:22,style:'stone',oneWay:true},
    ],
    portals:[
      {id:'falls_back_to_temple',x:87,y:700,targetRegion:'ionia_wind_temple',targetX:2050,targetY:750,label:'Đền Ba Chuông Gió'},
      {id:'falls_to_border',x:2280,y:765,targetRegion:'ionia_border_gate',targetX:160,targetY:700,label:'Cổng Biên Ionia'},
    ],
    npcs:[],
    spawns:[
      {kind:'falls_skimmer',x:536,y:700,patrolMinX:465,patrolMaxX:630,respawnSec:46},
      {kind:'falls_channeler',x:960,y:465,patrolMinX:890,patrolMaxX:1035,respawnSec:55},
      {kind:'falls_skimmer',x:1130,y:765,patrolMinX:1040,patrolMaxX:1220,respawnSec:46},
      {kind:'falls_skimmer',x:1475,y:765,patrolMinX:1400,patrolMaxX:1545,respawnSec:46},
      {kind:'falls_channeler',x:1745,y:765,patrolMinX:1695,patrolMaxX:1800,respawnSec:55},
    ],
  },
  ionia_border_gate: {
    id:'ionia_border_gate',name:'Cổng Biên Ionia',subtitle:'Ionia · Tuyến phòng thủ · Cấp 10+',
    bgImage:'/assets/terrain/campaign/cong-bien-ionia.webp',
    width:2920,height:900,groundY:700,ambientColor:'#c6ddaa',skyTop:'#29464a',skyBottom:'#889b86',
    particleType:'sakura',spawnX:160,spawnY:700,
    // Long war road with a single raised guard bastion and a lower eastern courtyard.
    // The step is traversable with one jump; there are no voids or mandatory stacked platforms.
    platforms:[
      {x:0,y:700,w:1120,h:240,style:'stone'},
      {x:1120,y:635,w:640,h:300,style:'stone'},
      {x:1760,y:725,w:1160,h:215,style:'moss'},
      // Optional wooden lookout above the eastern gate.
      {x:1990,y:573,w:265,h:22,oneWay:true,style:'wood'},
    ],
    portals:[
      {id:'border_back_to_falls',x:83,y:700,targetRegion:'ionia_spirit_falls',targetX:2190,targetY:765,label:'Thác Linh Thủy'},
      {id:'border_to_noxus',x:2840,y:725,targetRegion:'noxus_bastion',targetX:160,targetY:620,label:'Pháo Đài Noxus'},
    ],
    npcs:[{id:'border_irelia',name:'Irelia',title:'Người Giữ Cổng Biên',x:295,y:700,
      dialog:'Trinh sát Noxus đã vượt biên. Hãy dọn đủ bảy tên ở ba chốt dọc đường để mở cổng sang Noxus.'}],
    // Three distinct groups, not a boss encounter; slots are saved until the skirmish is cleared.
    spawns:[
      {kind:'noxus_trooper',x:630,y:700,patrolMinX:540,patrolMaxX:760,respawnSec:55},
      {kind:'noxus_trooper',x:914,y:700,patrolMinX:850,patrolMaxX:1050,respawnSec:55},
      {kind:'noxus_trooper',x:1265,y:635,patrolMinX:1190,patrolMaxX:1390,respawnSec:55},
      {kind:'noxus_cannoneer',x:1535,y:635,patrolMinX:1490,patrolMaxX:1710,respawnSec:65},
      {kind:'noxus_cannoneer',x:2120,y:573,patrolMinX:2045,patrolMaxX:2210,respawnSec:65},
      {kind:'noxus_trooper',x:2270,y:725,patrolMinX:2160,patrolMaxX:2370,respawnSec:55},
      {kind:'noxus_trooper',x:2650,y:725,patrolMinX:2545,patrolMaxX:2740,respawnSec:55},
    ],
  },
  noxus_bastion: {
    id: 'noxus_bastion',
    name: 'Pháo Đài Noxus',
    subtitle: 'Vùng Chiến Đấu · Cấp 10+',
    bgImage: '/assets/terrain/campaign/phao-dai-noxus.webp',
    width: 4133,
    height: 940,
    groundY: 700,
    ambientColor: '#f87171',
    skyTop: '#16090c',
    skyBottom: '#2d1115',
    particleType: 'ember',
    spawnX: 160,
    spawnY: 620,
    // The road itself crosses a real stepped citadel; no repeated flat ladder
    // extension. The optional one-way battlements/bridges sit above these
    // continuous foundations. Keep the entrance, shadow clue and Darius arena.
    platforms: [
      {x:0,y:700,w:690,h:240,style:'iron'},
      {x:690,y:615,w:330,h:325,style:'iron'},
      {x:1020,y:530,w:430,h:410,style:'iron'},
      {x:1450,y:620,w:450,h:320,style:'iron'},
      {x:1900,y:735,w:470,h:205,style:'iron'},
      {x:2370,y:640,w:360,h:300,style:'iron'},
      {x:2730,y:550,w:400,h:390,style:'iron'},
      {x:3130,y:630,w:240,h:310,style:'iron'},
      {x:3370,y:700,w:763,h:240,style:'iron'},
      // Passable rooftop arches, palace balconies and elevated bridges.
      {x:380,y:560,w:280,h:28,oneWay:true,style:'iron'},
      {x:800,y:505,w:190,h:28,oneWay:true,style:'iron'},
      {x:1130,y:420,w:260,h:30,oneWay:true,style:'iron'},
      {x:1550,y:510,w:255,h:28,oneWay:true,style:'iron'},
      {x:2000,y:625,w:300,h:30,oneWay:true,style:'bridge'},
      {x:2460,y:530,w:230,h:28,oneWay:true,style:'iron'},
      {x:2820,y:440,w:250,h:30,oneWay:true,style:'iron'},
      {x:3150,y:520,w:210,h:28,oneWay:true,style:'iron'},
    ],
    portals: [
      {id:'back_to_border',x:90,y:700,targetRegion:'ionia_border_gate',targetX:2715,targetY:725,label:'Cổng Biên Ionia'},
      {id:'to_shurima',x:4023,y:700,targetRegion:'shurima_ruins',targetX:160,targetY:620,label:'Phế Tích Shurima',requiredQuestIndex:8},
    ],
    npcs: [],
    // Original spawn order and kinds retained so consumed boss IDs and saved
    // defeat records remain valid. All patrol endpoints fit their support.
    spawns: [
      {kind:'noxus_trooper',x:520,y:700,patrolMinX:380,patrolMaxX:650,respawnSec:45},
      {kind:'noxus_cannoneer',x:890,y:505,patrolMinX:815,patrolMaxX:975,respawnSec:55},
      {kind:'noxus_trooper',x:1260,y:420,patrolMinX:1155,patrolMaxX:1370,respawnSec:45},
      {kind:'noxus_trooper',x:1480,y:620,patrolMinX:1470,patrolMaxX:1760,respawnSec:45},
      {kind:'noxus_cannoneer',x:1690,y:510,patrolMinX:1580,patrolMaxX:1780,respawnSec:55},
      {kind:'noxus_trooper',x:2970,y:440,patrolMinX:2840,patrolMaxX:3050,respawnSec:45},
      {kind:'noxus_cannoneer',x:3233,y:520,patrolMinX:3170,patrolMaxX:3340,respawnSec:55},
      {kind:'noxus_trooper',x:3393,y:700,patrolMinX:3390,patrolMaxX:3500,respawnSec:45},
      {kind:'boss_darius',x:3713,y:700,patrolMinX:3433,patrolMaxX:3913,respawnSec:120},
      {kind:'noxus_trooper',x:2200,y:625,patrolMinX:2015,patrolMaxX:2280,respawnSec:45},
    ],
  },

  shurima_ruins: {
    id: 'shurima_ruins',
    name: 'Phế Tích Shurima',
    subtitle: 'Vùng Chiến Đấu · Cấp 20+',
    bgImage: '/assets/terrain/campaign/phe-tich-shurima.webp',
    width: 3200,
    height: 900,
    groundY: 700,
    ambientColor: '#fbbf24',
    skyTop: '#241507',
    skyBottom: '#42280c',
    particleType: 'sand',
    spawnX: 160,
    spawnY: 620,
    platforms: [
      { x: 0, y: 700, w: 3200, h: 240, style: 'sandstone' },
      { x: 360, y: 560, w: 280, h: 24, oneWay: true, style: 'sandstone' },
      { x: 740, y: 430, w: 290, h: 24, oneWay: true, style: 'sandstone' },
      { x: 1130, y: 540, w: 320, h: 24, oneWay: true, style: 'sandstone' },
      { x: 1560, y: 410, w: 280, h: 24, oneWay: true, style: 'sandstone' },
      { x: 1960, y: 540, w: 320, h: 24, oneWay: true, style: 'sandstone' },
      { x: 2400, y: 420, w: 280, h: 24, oneWay: true, style: 'sandstone' },
    ],
    portals: [
      {
        id: 'back_to_noxus',
        x: 90,
        y: 700,
        targetRegion: 'noxus_bastion',
        targetX: 2820,
        targetY: 620,
        label: 'Pháo Đài Noxus',
      },
      { id:'shurima_targon',x:3090,y:700,targetRegion:'targon_rakkor',targetX:120,targetY:725,label:'Chân Núi Rakkor',requiredQuestIndex:9 },
    ],
    npcs: [],
    spawns: [
      { kind: 'sand_sentinel', x: 540, y: 700, patrolMinX: 380, patrolMaxX: 780, respawnSec: 50 },
      { kind: 'sun_mage', x: 880, y: 430, patrolMinX: 750, patrolMaxX: 1010, respawnSec: 60 },
      { kind: 'sand_sentinel', x: 1280, y: 540, patrolMinX: 1140, patrolMaxX: 1430, respawnSec: 50 },
      { kind: 'sand_sentinel', x: 1540, y: 700, patrolMinX: 1320, patrolMaxX: 1800, respawnSec: 50 },
      { kind: 'sun_mage', x: 1700, y: 410, patrolMinX: 1570, patrolMaxX: 1820, respawnSec: 60 },
      { kind: 'sand_sentinel', x: 2100, y: 540, patrolMinX: 1970, patrolMaxX: 2260, respawnSec: 50 },
      { kind: 'sun_mage', x: 2280, y: 700, patrolMinX: 2050, patrolMaxX: 2460, respawnSec: 60 },
      { kind: 'boss_azir', x: 2760, y: 700, patrolMinX: 2460, patrolMaxX: 3000, respawnSec: 150 },
    ],
  },
};

// Insert a traversal section between existing platforms rather than scaling
// the whole map (which would change established jump and combat distances).
const ROUTE_EXTENSIONS: Partial<Record<RegionId, {
  at: number;
  platform: NonNullable<Platform['style']>;
  enemy?: Pick<EnemySpawn, 'kind' | 'respawnSec'>;
}>> = {
  ionia_village: { at: 990, platform: 'wood' },
  ionia_forest: { at: 1740, platform: 'wood', enemy: { kind: 'spirit_wisp', respawnSec: 35 } },
  shurima_ruins: { at: 1870, platform: 'sandstone', enemy: { kind: 'sand_sentinel', respawnSec: 50 } },
};

function addedRouteWidth(id: RegionId): number {
  return Math.round((BASE_REGIONS[id as Exclude<RegionId,RestHubId>]?.width??0) / 3);
}

function extendRouteX(id: RegionId, x: number): number {
  const extension = ROUTE_EXTENSIONS[id];
  return extension && x >= extension.at ? x + addedRouteWidth(id) : x;
}

function extendRegionRoute(base: RegionDef): RegionDef {
  const extra = addedRouteWidth(base.id);
  const extension = ROUTE_EXTENSIONS[base.id];
  if (!extension) return { ...base, portals: base.portals.map(p => ({ ...p, targetX: extendRouteX(p.targetRegion,p.targetX) })) };
  const { at, platform, enemy } = extension;
  const moveX = (x: number) => extendRouteX(base.id, x);
  const count = extra >= 900 ? 3 : 2;
  const step = extra / count;
  const rises = [110, 205, 125];
  const footholds: Platform[] = Array.from({ length: count }, (_, index) => ({
    x: at + Math.round((index + 0.12) * step),
    y: base.groundY - rises[index],
    w: Math.round(step * 0.72),
    h: 22,
    oneWay: true,
    style: platform,
  }));
  const spawns = base.spawns.map((spawn) => {
    // Put the permanent training dummy in the middle of the extended village, not past the added section.
    const offset = base.id === 'ionia_village' && spawn.kind === 'dummy'
      ? Math.floor((base.width + extra) / 2) - spawn.x
      : moveX(spawn.x) - spawn.x;
    return {
      ...spawn,
      x: spawn.x + offset,
      patrolMinX: spawn.patrolMinX + offset,
      patrolMaxX: spawn.patrolMaxX + offset,
    };
  });
  if (enemy) {
    const x = at + Math.round(extra * 0.52);
    spawns.push({ ...enemy, x, y: base.groundY, patrolMinX: x - 100, patrolMaxX: x + 100 });
  }
  return {
    ...base,
    width: base.width + extra,
    spawnX: moveX(base.spawnX),
    platforms: [
      ...base.platforms.map((p) => p.x < at && p.x + p.w > at ? { ...p, w: p.w + extra } : { ...p, x: moveX(p.x) }),
      ...footholds,
    ],
    portals: base.portals.map((p) => ({ ...p, x: moveX(p.x), targetX: extendRouteX(p.targetRegion, p.targetX) })),
    npcs: base.npcs.map((npc) => ({ ...npc, x: moveX(npc.x) })),
    spawns,
  };
}

export const REGIONS = Object.fromEntries(
  Object.values(BASE_REGIONS).map((region) => [region.id, extendRegionRoute(region)])
) as Record<RegionId, RegionDef>;

// Author cross-chapter exits once using actual extended-region ground at each end.
// Internal authored portals retain their labels; obsolete cross-chapter links are removed.
const CROSSED_CHAPTERS:readonly (readonly RegionId[])[]=[
 ['noxus_bastion'],PILTOVER_REGIONS,ZAUN_REGIONS,BILGEWATER_REGIONS,ISLES_REGIONS,IXTAL_REGIONS,VOID_REGIONS,
 ['shurima_ruins'],DEMACIA_REGIONS,FRELJORD_REGIONS,TARGON_REGIONS,
];
for(const chapter of CROSSED_CHAPTERS){
 for(const id of chapter){
  const map=REGIONS[id];
  map.portals=map.portals.filter(p=>chapter.includes(p.targetRegion)||(id==='noxus_bastion'&&p.targetRegion==='ionia_border_gate'));
  for(const p of map.portals){
   const targetIndex=chapter.indexOf(p.targetRegion),sourceIndex=chapter.indexOf(id);
   if(targetIndex>sourceIndex)p.requiredQuestIndex=QUESTS.findIndex(q=>q.targetRegion===p.targetRegion);
  }
 }
}
const groundAt=(map:RegionDef,x:number)=>map.platforms.find(p=>!p.oneWay&&x>=p.x&&x<p.x+p.w)?.y??map.groundY;
// Insert a safe camp at each land boundary without adding quest indexes.
for(const h of REST_HUBS){
 const a=REGIONS[h.previous],b=REGIONS[h.next],hub=createRestHub(h,b);
 REGIONS[h.id]=hub;
 const oldExit=a.portals.find(p=>p.targetRegion===b.id);
 const ax=oldExit?.x??a.width-110,ay=oldExit?.y??groundAt(a,ax);
 const bx=65,by=groundAt(b,bx);
 const targetIndex=QUESTS.findIndex(q=>q.targetRegion===b.id||(b.id==='shurima_ruins'&&q.id==='q_shurima_final')||(b.id==='noxus_bastion'&&q.id==='q_noxus_troopers'));
 a.portals=a.portals.filter(p=>p.targetRegion!==b.id);
 b.portals=b.portals.filter(p=>p.targetRegion!==a.id);
 a.portals.push({id:'route_to_'+hub.id,x:ax,y:ay,targetRegion:hub.id,targetX:150,targetY:REST_HUB_GROUND,label:hub.name,requiredQuestIndex:targetIndex});
 hub.portals.push({id:'rest_back_'+a.id,x:65,y:REST_HUB_GROUND,targetRegion:a.id,targetX:ax-105,targetY:groundAt(a,ax-105),label:a.name});
 hub.portals.push({id:'rest_forward_'+b.id,x:REST_HUB_WIDTH-80,y:REST_HUB_GROUND,targetRegion:b.id,targetX:b.spawnX,targetY:groundAt(b,b.spawnX),label:b.name,requiredQuestIndex:targetIndex});
 b.portals.push({id:'route_back_'+hub.id,x:bx,y:by,targetRegion:hub.id,targetX:REST_HUB_WIDTH-170,targetY:REST_HUB_GROUND,label:hub.name});
 const q=QUESTS[targetIndex-1];if(q)q.unlocksRegion=hub.id;
}


export function getStoryRespawnRegion(unlockedRegions: readonly RegionId[]): RegionId {
  return unlockedRegions.includes('ionia_village') ? 'ionia_village' : 'wasteland_prologue';
}

export const REGION_ORDER: Exclude<RegionId,"shadow_order_ruins"|"ionia_kennen_race">[] = [
  'wasteland_prologue',
  'ionia_bridge',
  'ionia_village',
  'ionia_forest',
  'ionia_wind_temple',
  'ionia_spirit_falls',
  'ionia_border_gate',
  'rest_noxus','noxus_bastion',
  'rest_piltover',...PILTOVER_REGIONS,
  'rest_zaun',...ZAUN_REGIONS,
  'rest_bilgewater',...BILGEWATER_REGIONS,
  'rest_isles',...ISLES_REGIONS,
  'rest_ixtal',...IXTAL_REGIONS,
  'rest_void',...VOID_REGIONS,
  'rest_shurima','shurima_ruins',
  'rest_demacia',...DEMACIA_REGIONS,
  'rest_freljord',...FRELJORD_REGIONS,
  'rest_targon',...TARGON_REGIONS,
];

export const REGION_MIN_LEVEL: Record<RegionId, number> = {
  ...restHubLevels,
  shadow_order_ruins:10,ionia_kennen_race:10,
  wasteland_prologue: 1,
  ionia_bridge: 2,
  ionia_village: 3,
  ionia_forest: 3,
  ionia_wind_temple: 8,
  ionia_spirit_falls: 12,
  ionia_border_gate: 16,
  noxus_bastion: 21,
  piltover_harbor:31,piltover_academy:35,piltover_hextech:39,piltover_council:43,
  zaun_sump:57,zaun_industrial:61,zaun_market:65,zaun_chemtech:69,
  bilgewater_harbor:81,bilgewater_alley:85,bilgewater_wreck:89,bilgewater_strait:93,
  isles_shore:105,isles_forest:109,isles_helia:113,isles_sanctum:117,
  ixtal_mistwood:129,ixtal_elemental_valley:133,ixtal_axiom_ruins:137,ixtal_ixaocan:141,
  void_icathia:153,void_chitin:157,void_abyss:161,void_rift:165,
  shurima_ruins:177,
  demacia_fields:189,demacia_petricite:193,demacia_silver:197,demacia_capital:201,
  freljord_tundra:213,freljord_pass:217,freljord_ice:221,freljord_fortress:225,
  targon_rakkor:237,targon_solari:241,targon_lunari:245,targon_summit:249,
};
for(const id of REGION_ORDER){const r=REGIONS[id];r.subtitle=r.subtitle.replace(/Cấp\s*\d+\+/g,'Cấp '+REGION_MIN_LEVEL[id]+'+');}


// Only forward progression is gated. Returning to an earlier map is always allowed by level.
export function getForwardLevelRequirement(current: RegionId, target: RegionId, level: number): number | undefined {
  const minimum = REGION_MIN_LEVEL[target];
  return REGION_ORDER.findIndex(id=>id===target) > REGION_ORDER.findIndex(id=>id===current) && level < minimum ? minimum : undefined;
}

// Rewards scale by authored campaign area. A full clear at the prior gate should fund the next gate; opening rewards stay intact.
export const REGION_EXP_MULTIPLIER: Partial<Record<RegionId, number>> = {
  ionia_forest: 8,
  ionia_wind_temple: 32,
  ionia_spirit_falls: 45,
  ionia_border_gate: 67,
  noxus_bastion: 110,
  piltover_harbor:185,piltover_academy:215,piltover_hextech:245,piltover_council:275,
  zaun_sump:270,zaun_industrial:300,zaun_market:330,zaun_chemtech:360,
  bilgewater_harbor:410,bilgewater_alley:440,bilgewater_wreck:470,bilgewater_strait:500,
  isles_shore:550,isles_forest:580,isles_helia:610,isles_sanctum:640,
  ixtal_mistwood:680,ixtal_elemental_valley:710,ixtal_axiom_ruins:740,ixtal_ixaocan:770,
  void_icathia:890,void_chitin:920,void_abyss:950,void_rift:980,
  shurima_ruins:1160,
  demacia_fields:1260,demacia_petricite:1290,demacia_silver:1320,demacia_capital:1350,
  freljord_tundra:1480,freljord_pass:1510,freljord_ice:1540,freljord_fortress:1570,
  targon_rakkor:1730,targon_solari:1760,targon_lunari:1790,targon_summit:1820,
};

/** Opening quests remain accessible; later farming is slower and does not scale with player level. */
export function campaignMonsterExpScale(region:RegionId):number {
  if(region==='ionia_forest'||region==='ionia_wind_temple'||region==='ionia_spirit_falls')return .5;
  if(region==='noxus_bastion'||region.startsWith('piltover_'))return .35;
  if(REGION_ORDER.indexOf(region as typeof REGION_ORDER[number])>=REGION_ORDER.indexOf('zaun_sump'))return .2;
  return 1;
}
const usesNewRewardCurve=(region:RegionId)=>REGION_ORDER.indexOf(region as typeof REGION_ORDER[number])>=REGION_ORDER.indexOf('piltover_harbor');
const openingReward=(region:RegionId)=>region==='wasteland_prologue'||region==='ionia_bridge'||region==='ionia_village';
export const CAMPAIGN_FARM_EXP_FACTOR=.8;
export const CAMPAIGN_QUEST_EXP_FACTOR=.9;
export const CAMPAIGN_BOSS_EXP_FACTOR=.95;
export function getCampaignEnemyExperience(region:RegionId,kind:EnemyKind,baseExp=ENEMY_TEMPLATES[kind].expReward):number{
 const enemy=ENEMY_TEMPLATES[kind];
 if(baseExp<=0||enemy.isDummy)return 0;
 const boss=enemy.isBoss||!!enemy.botChampion;
 const scale=openingReward(region)?1:boss?CAMPAIGN_BOSS_EXP_FACTOR:CAMPAIGN_FARM_EXP_FACTOR;
 if(usesNewRewardCurve(region)){
  const xp=getExpToNext(REGION_MIN_LEVEL[region],true);
  if(boss)return Math.round(xp*3.6*scale);
  const normal=REGIONS[region].spawns.map(s=>ENEMY_TEMPLATES[s.kind]).filter(e=>!e.isBoss&&!e.botChampion&&!e.isDummy);
  const reference=normal.length?normal.reduce((sum,e)=>sum+e.expReward,0)/normal.length:baseExp;
  return Math.max(0,Math.round(xp*Math.max(.10,Math.min(.16,.13*baseExp/Math.max(1,reference)))*scale));
 }
 return Math.max(0,Math.round(baseExp*(REGION_EXP_MULTIPLIER[region]??1)*(boss?1:campaignMonsterExpScale(region))*scale));
}
export function getCampaignQuestExperience(q:QuestDef,region:RegionId):number {
 const boss=!!q.targetEnemyKind&&ENEMY_TEMPLATES[q.targetEnemyKind].isBoss;
 const scale=openingReward(region)?1:boss?CAMPAIGN_BOSS_EXP_FACTOR:CAMPAIGN_QUEST_EXP_FACTOR;
 if(!usesNewRewardCurve(region))return Math.round(q.rewardExp*(REGION_EXP_MULTIPLIER[region]??1)*scale);
 const xp=getExpToNext(REGION_MIN_LEVEL[region],true);
 return Math.round(xp*(boss?(region==='piltover_council'?10.7:8.5):2.7)*scale);
}
// Gold does not grow into full-item payouts just because the region is later.
// Keep the opening affordable, then cap late-game rewards below full-item prices.
function campaignGoldFactor(region:RegionId):number {
 return openingReward(region) ? 1 : usesNewRewardCurve(region) ? .4 : region==='noxus_bastion' ? .65 : .8;
}
export function getCampaignEnemyGold(region:RegionId,kind:EnemyKind,baseGold=ENEMY_TEMPLATES[kind].goldReward):number {
 const e=ENEMY_TEMPLATES[kind];
 if(baseGold<=0||e.isDummy||region.startsWith('targon_'))return 0;
 const cap=usesNewRewardCurve(region)?(e.isBoss||e.botChampion?650:150):Infinity;
 return Math.min(cap,Math.max(0,Math.round(baseGold*campaignGoldFactor(region))));
}
export function getCampaignQuestGold(q:QuestDef,region:RegionId):number {
 const boss=!!q.targetEnemyKind&&ENEMY_TEMPLATES[q.targetEnemyKind].isBoss;
 const cap=usesNewRewardCurve(region)?(boss?900:600):Infinity;
 return Math.min(cap,Math.max(0,Math.round(q.rewardGold*campaignGoldFactor(region))));
}

export function getGearMoveSpeedMultiplier(gear?:PlayerSaveData['ioniaGear']):number {
  return 1+(gearCount(gear,'deadMansPlate')>0?IONIA_GEAR.deadMansPlate.moveSpeedPercent:0)+Math.min(6,gearCount(gear,'swiftBelt'))*IONIA_GEAR.swiftBelt.moveSpeedPercent+(gearCount(gear,'krakenSlayer')>0?IONIA_GEAR.krakenSlayer.moveSpeedPercent:0)+Math.min(6,gearCount(gear,'songSwords'))*IONIA_GEAR.songSwords.moveSpeedPercent+Math.min(6,gearCount(gear,'tailFeather'))*IONIA_GEAR.tailFeather.moveSpeedPercent;
}
export function getChampionMoveSpeed(champion: ChampionKind, gear?: PlayerSaveData['ioniaGear']): number {
  return (getBaseChampionMoveSpeed(champion) + getEquippedMoveSpeedBonus(gear))*getGearMoveSpeedMultiplier(gear);
}
