import {castXinSkill,fireXinBasic,tickXinPlayer,type XinState} from './xinzhaoCombat';
import {YUNARA_MAX_STACKS} from './yunaraVisual';
import {castYunaraSkill,fireYunaraBasic,tickYunara} from './yunaraCombat';
import {healingScale,type ThornStrike} from '../systems/grievousWounds';
import {guinsooAttackSpeed} from '../systems/guinsoo';
import { karmaHandOrigin, karmaProjectileFlight } from '../systems/karmaProjectileOrigin';
import {botCrowdControlScale} from '../systems/devBotGear';
import { limitSkillTravelX, safeSkillDestination } from '../systems/skillTerrain';
import { findShenSoloLandingFor, shenSoloRecovery } from '../systems/shenSoloRecall';
import { beginShenQ, beginShenW, getShenBlade, refreshShenPassive, refundShenEnergy, shenCenter, shenEDamage, shenQDamage, shenQSpeed, shenRefugeProtects, shenRShield, tickShenKit, triggerShenPassive,
  SHEN_BASIC_ENERGY_REFUND, SHEN_E_TAUNT_SECONDS, SHEN_Q_SLOW_SECONDS, SHEN_R_CHANNEL_SECONDS, SHEN_R_SOLO_CHANNEL_SECONDS, SHEN_R_SHIELD_SECONDS, SHEN_R_SOLO_COOLDOWN, shenRCooldown, type ShenKitState } from './shenKit';
import type { BridgeAllyId } from '../systems/bridgeEncounter';
import { canSpendResource, championSkillCost, spendResource } from '../systems/combatResource';
import { IRELIA_E_MAGIC_RATIO, IRELIA_Q_ATTACK_RATIO, IRELIA_R_BLADE_ATTACK_RATIO } from './ireliaSkillBalance';
import { IRELIA_R_BLADE_LAYOUT, IRELIA_R_FLIGHT_SECONDS, IRELIA_R_FLIGHT_SPEED, IRELIA_R_PLAYER_WINDUP, newIreliaRVolleyVisual } from '../systems/ireliaRVisual';
import { karmaWireBlocked } from '../systems/karmaWindWall';
import { IRELIA_E_CUT_DELAY_SECONDS, IRELIA_E_STUN_SECONDS, endIreliaE, ireliaECutBlocked, ireliaECutHits, ireliaELineBounds, placeIreliaE, type IreliaECut, type IreliaEPlacement } from '../systems/ireliaE';
import { IRELIA_MARK_SECONDS, ireliaPassiveAttackBonus, ireliaPassiveAttackSpeedMultiplier, newIreliaPassiveCast, tickIreliaPassive, type IreliaPassiveCast } from './ireliaPassive';
import { IRELIA_W_COOLDOWN, IRELIA_W_MAX_HOLD, ireliaWStrikeRatio } from './ireliaWBalance';
import type { IreliaWFinish } from '../systems/ireliaWFinish';
import { IRELIA_W_ORBIT_SECONDS } from '../systems/ireliaWOrbit';
import { recordIreliaBasicVisual, type IreliaBasicSwing, type IreliaBasicVisual } from '../systems/ireliaBasicVisual';
import { ireliaQInRange, planIreliaQDash, healIreliaQKill, IRELIA_Q_KILL_HEAL_CAP, IRELIA_Q_KILL_HEAL_RATIO, IRELIA_Q_MISS_DISTANCE, IRELIA_Q_RANGE_X } from './ireliaQ';
import { beginIreliaQVisual, sampleIreliaQVisual, type IreliaQVisual } from '../systems/ireliaQVisual';
import { aimMeleeBasicAttack, getLockedBasicTarget, isBasicTargetable } from '../systems/meleeTargeting';
import { grantBridgeAllyShield } from '../systems/bridgeEncounter';
import { KARMA_BLAST_POWER, KARMA_R_AP_RATIO,KARMA_R_BASE_DAMAGE,KARMA_R_COOLDOWN,KARMA_R_RADIUS,KARMA_R_TARGET_RANGE,KARMA_R_WARNING_SECONDS,KARMA_R_STUN_SECONDS,queueKarmaR } from './karmaMantraBlast';
import { makeKarmaEShieldVisual, type KarmaEShieldVisual, healFromKarmaE, KARMA_E, KARMA_MANTRA_E_RADIUS, KARMA_MANTRA_E } from './karmaShield';
import { advanceKarmaW, advanceKarmaMantra, KARMA_MANTRA_W_BURST_RATIO, KARMA_MANTRA_W_STUN_SECONDS, KARMA_MANTRA_W_TICK_RATIO, KARMA_W_BURST_RATIO, KARMA_W_LINK_SECONDS, KARMA_W_STUN_SECONDS, KARMA_W_TICK_RATIO,  type KarmaWTimeline } from './karmaPassive';
import { KARMA_BASIC_BOLT_SPEED,KARMA_BASIC_BOLT_LIFETIME,KARMA_TARGET_RANGE, RANGED_BASIC_TURN_RATE, selectRangedBasicTarget } from '../systems/rangedBasicTarget';
import { soundFX } from '../audio';
import type { ChampionKind, CombatSkill, EnemyEntity } from '../types';
import { getChampionBasicAttackTime, getChampionQCooldown, IRELIA_BASIC_REACH, IRELIA_ICONS, KARMA_ICONS, REGIONS, SHEN_ICONS,YUNARA_ICONS,XIN_ICONS } from '../worldData';
import {
  addShake,
  computeChampionStats,
  combatTargetMaxHp,
  damageEnemy,
  getChampionCritChance,
  pushDevLog,
  knockupEnemy,
  spawnBurst,
  spawnFloatingText,
} from '../systems/combat';
import type { GameEngineContext } from '../systems/context';
import { handleEnemyDeath } from '../systems/quests';

export const KARMA_MANTRA_W_RADIUS = 360;

export const SHEN_Q_EMPOWER_STACKS = 3;
export { IRELIA_W_MAX_HOLD };
const IRELIA_W_RECOVERY = .42;

export type PlayableIonianAlly = 'karma' | 'shen' | 'irelia' | 'yunara' | 'xinzhao';

export interface AllyChampionState extends ShenKitState {
  shenR?: { target: BridgeAllyId; until: number; soloRoll?: never } | { target?: never; until: number; soloRoll: number };
  shenRBot?: { uid: number; until: number; soloRoll?: never } | { uid?: never; until: number; soloRoll: number };
  actionTimer: number;
  actionDuration: number;
  actionKind: 'none' | 'basic' | 'q' | 'w' | 'e' | 'r';
  hurtAnimTimer: number;
  karmaMantra: boolean;
  karmaMantraStacks: number;
  karmaWTether: (KarmaWTimeline & { uid: number; magicPower: number; critical: boolean; refunded?: boolean }) | null;
  karmaMantraTether: (KarmaWTimeline & { uids: number[]; magicPower: number; critical: boolean }) | null;
  karmaEShieldVisual?: KarmaEShieldVisual;
  shenEmpowerStacks: number;
  shenBasicEmpowered?: boolean;
  shenLandingTimer: number;
  shenRunDistance: number;
  shenDomeTimer: number;
  moveBoostTimer: number;
  xin?: XinState;
  yunaraStacks?:number; yunaraQRemaining?:number; yunaraRRemaining?:number; yunaraEVisualFacing?:1|-1;
  ireliaPassiveStacks: number;
  ireliaPassiveRemaining: number;
  ireliaDashTimer: number;
  ireliaQVisual?: IreliaQVisual;
  ireliaEPlacement?: IreliaEPlacement;
  ireliaECut?: IreliaECut;
  ireliaECutDelay?: number;
  ireliaWHold?: number;
  ireliaWReleased?: boolean;
  ireliaWFinish?: IreliaWFinish;
  ireliaRLaunch?: { remaining: number; facing: 1 | -1; attack: number };
  ireliaNextBasic?: IreliaBasicSwing;
  ireliaBasicVisual?: IreliaBasicVisual;
  dashHitIds: Set<number>;
  beamEffect: { x1: number; y1: number; x2: number; y2: number; color: string; life: number; maxLife: number } | null;
  ringEffect: { x: number; y: number; radius: number; maxRadius: number; color: string; life: number; maxLife: number } | null;
}

export function createInitialAllyChampionState(): AllyChampionState {
  return {
    actionTimer: 0,
    actionDuration: 0.4,
    actionKind: 'none',
    hurtAnimTimer: 0,
    karmaMantra: false,
    karmaMantraStacks: 0,
    karmaWTether: null,
    karmaMantraTether: null,
    shenEmpowerStacks: 0,
    shenLandingTimer: 0,
    shenRunDistance: 0,
    shenDomeTimer: 0,
    moveBoostTimer: 0,
    ireliaPassiveStacks: 0,
    ireliaPassiveRemaining: 0,
    ireliaDashTimer: 0,
    dashHitIds: new Set<number>(),
    beamEffect: null,
    ringEffect: null,
  };
}

export function resetAllyChampionState(state: AllyChampionState): void {
  state.actionTimer = 0;
  state.actionDuration = 0.4;
  state.actionKind = 'none';
  state.hurtAnimTimer = 0;
  state.karmaMantra = false;
  state.karmaMantraStacks = 0;
  state.karmaWTether = null;
  state.karmaMantraTether = null;
  state.karmaEShieldVisual = undefined;
  state.shenEmpowerStacks = 0;
  state.shenBasicEmpowered = undefined;
  state.shenBlade = state.shenQStrong = state.shenQUntil = state.shenWArming = state.shenPassiveCd = state.shenERefunded = undefined;
  state.shenR = state.shenRBot = undefined;
  state.shenLandingTimer = 0;
  state.shenRunDistance = 0;
  state.shenDomeTimer = 0;
  state.moveBoostTimer = 0;
  state.yunaraStacks=state.yunaraQRemaining=state.yunaraRRemaining=0;
  state.xin=undefined;
  state.ireliaPassiveStacks = state.ireliaPassiveRemaining = 0;
  state.ireliaDashTimer = 0;
  state.ireliaQVisual = undefined;
  state.ireliaEPlacement = state.ireliaECut = state.ireliaECutDelay = undefined;
  state.ireliaWHold = undefined;
  state.ireliaWReleased = undefined;
  state.ireliaWFinish = undefined;
  state.ireliaRLaunch = undefined;
  state.ireliaNextBasic = undefined;
  state.ireliaBasicVisual = undefined;
  state.dashHitIds.clear();
  state.beamEffect = null;
  state.ringEffect = null;
}

export function isPlayableIonianAlly(champion: string): champion is PlayableIonianAlly {
  return champion === 'karma' || champion === 'shen' || champion === 'irelia' || champion==='yunara'||champion==='xinzhao';
}

export const ALLY_CHAMPION_COOLDOWNS: Record<PlayableIonianAlly, Record<CombatSkill, number>> = {
  karma: { Q: 3.2, W: 6.5, E: 5.5, R: KARMA_R_COOLDOWN },
  shen: { Q: 4.2, W: 7.5, E: 6.5, R: SHEN_R_SOLO_COOLDOWN },
  irelia: { Q: 3.8, W: IRELIA_W_COOLDOWN, E: 7.5, R: 18 },
  yunara: {Q:1,W:8,E:7,R:35},
  xinzhao:{Q:6,W:7,E:9,R:24},
};

export interface AllySkillMeta {
  key: CombatSkill;
  name: string;
  label: string;
  icon: string;
  detail: string;
  mantraDetail?: string;
}

export const ALLY_CHAMPION_SKILLS: Record<PlayableIonianAlly, {
  passiveDetail: string;
  accent: string;
  skills: AllySkillMeta[];
}> = {
  xinzhao:{accent:'#fbbf24',passiveDetail:'Quyết Đoán: mỗi đòn đánh trúng thứ 3 thêm 20 + 15% SMCK sát thương vật lý và hồi 12 + 2% máu tối đa + 8% SMCK.',skills:[
    {key:'Q',name:'Liên Hoàn Tam Kích',label:'Tam Kích',icon:XIN_ICONS.q,detail:'Đặt lại đòn đánh; 3 đòn trúng kế tiếp trong 5s thêm 25 + 25% SMCK, giảm hồi W/E/R 1s mỗi đòn, đòn 3 hất tung 0,75s.'},
    {key:'W',name:'Phong Lôi Thương',label:'Phong Lôi',icon:XIN_ICONS.w,detail:'Quét 130px: 25 + 45% SMCK; sau 0,19s đâm 320px: 40 + 80% SMCK vật lý. Đâm trúng làm chậm 50% trong 1s và đánh dấu Thách Thức 3s.'},
    {key:'E',name:'Can Trường',label:'Can Trường',icon:XIN_ICONS.e,detail:'Lướt tới địch trong 260px (430px nếu Thách Thức), gây 40 + 40% SMPT phép trong 100px, chậm 30% trong 0,6s; tăng 40% tốc đánh 4s. Không xuyên tường/cổng.'},
    {key:'R',name:'Bán Nguyệt Thương',label:'Bán Nguyệt',icon:XIN_ICONS.r,detail:'Quét 150px gây 90 + 65% SMCK + 10% máu hiện tại; đẩy lùi mục tiêu không bị thách thức. Trong 4s miễn sát thương từ tướng ngoài vòng.'},
  ]},
  yunara:{
    accent:'#c084fc',passiveDetail:`Thệ Ước Khởi Nguyên: chí mạng gây thêm sát thương phép; đánh trúng tích 1 Linh Châu (tối đa ${YUNARA_MAX_STACKS}).`,
    skills:[
      {key:'Q',name:'Kết Linh Thành Châu',label:'Kết Linh',icon:YUNARA_ICONS.q,detail:`Đủ ${YUNARA_MAX_STACKS} Linh Châu mới kích hoạt: tăng 45% tốc đánh trong 4 giây, thêm sát thương phép và lan sát thương lên địch gần mục tiêu. R tự kích hoạt trạng thái này.`},
      {key:'W',name:'Niệm Châu Phán Quyết',label:'Phán Quyết',icon:YUNARA_ICONS.w,detail:'Bắn niệm châu xoáy về hướng nhìn, gây sát thương phép và chậm 35% trong 1,5 giây. Siêu Phàm: Hồ Quang Hủy Diệt, tia xuyên mục tiêu gây thêm sát thương.'},
      {key:'E',name:'Tịnh Hồn Vũ Ảnh',label:'Vũ Ảnh',icon:YUNARA_ICONS.e,detail:'Tăng tốc chạy 28% trong 2 giây. Siêu Phàm: Cực Tốc Di Hình, lướt 150 px không xuyên tường hoặc cổng khóa.'},
      {key:'R',name:'Phá Ngã Đăng Thần',label:'Đăng Thần',icon:YUNARA_ICONS.r,detail:'Siêu Phàm trong 15 giây, Q luôn cường hóa, W/E chuyển dạng, giảm 80% thời gian hồi W/E còn lại khi vào/ra.'},
    ],
  },
  karma: {
    accent: '#4ade80',
    passiveDetail: 'Mỗi lần tung thành công Q, W hoặc E thường cộng 1 điểm, dù không trúng địch. Khi đủ 3 điểm, chiêu Q/W/E tiếp theo được cường hóa và tiêu hết điểm. R không tính.',
    skills: [
      { key: 'Q', name: 'Nội Hỏa', label: 'Nội Hỏa', icon: KARMA_ICONS.q,
        detail: 'Ngắm vị trí hiện tại của địch trong tầm rồi phóng thẳng, không bám đuổi. Nếu không có mục tiêu hợp lệ, phóng theo hướng đang nhìn. Khi trúng, nổ và gây sát thương phép quanh điểm chạm.',
        mantraDetail: 'Lần nổ đầu mạnh và rộng hơn. Sau 0,75 giây, nổ thêm một lần ngay tại điểm chạm; địch ra khỏi vòng sẽ né được.' },
      { key: 'W', name: 'Chuyên Tâm', label: 'Chuyên Tâm', icon: KARMA_ICONS.w,
        detail: 'Nối dây với một địch trong 1,75 giây, gây sát thương phép theo nhịp. Giữ đến hết để dây nổ và làm choáng 0,75 giây. Địch vượt ra ngoài vòng sẽ đứt dây.',
        mantraDetail: 'Nối dây với mọi địch trong vùng. Dây gây sát thương ở 0,45 / 0,90 / 1,35 giây như W thường (12% Sức mạnh phép mỗi nhịp), rồi nổ 69% sau 1,75 giây và làm choáng 1,5 giây nếu còn nối. W thường gây tối đa 85%; Mantra W gây tối đa 105%. Không hồi máu.' },
      { key: 'E', name: 'Linh Giáp', label: 'Linh Giáp', icon: KARMA_ICONS.e,
        detail: 'Chỉ tự tạo khiên bằng 10% máu tối đa trong 2,25 giây.',
        mantraDetail: `Karma và đồng minh trong vùng nhận khiên bằng 15% máu tối đa trong 2,25 giây và hồi 6% máu tối đa của từng người.` },
      { key: 'R', name: 'Linh Trận', label: 'Linh Trận', icon: KARMA_ICONS.r,
        detail: `Đặt vùng cố định tại vị trí địch trong tầm ${KARMA_R_TARGET_RANGE}px. Sau ${KARMA_R_WARNING_SECONDS}s, gây ${KARMA_R_BASE_DAMAGE} + ${KARMA_R_AP_RATIO*100}% SMPT trong bán kính ${KARMA_R_RADIUS}px, kéo về tâm và choáng ${KARMA_R_STUN_SECONDS}s (boss miễn khống chế không bị kéo/choáng). Không ảnh hưởng Mantra.` },
    ],
  },
  shen: {
    accent: '#818cf8',
    passiveDetail: 'Lá Chắn Kiếm Khí: dùng kỹ năng tạo khiên bằng 25 + 5% máu tối đa trong 2 giây, hồi 10 giây. Kỹ năng tác động lên tướng giúp giảm 4 giây hồi nội tại. Đòn đánh thường không cường hóa Q gây sát thương hoàn 3 nội năng mỗi đòn.',
    skills: [
      { key: 'Q', name: 'Công Kích Hoàng Hôn', label: 'Kiếm Hồn', icon: SHEN_ICONS.q, detail: 'Kéo Kiếm Hồn về, cường hóa 3 đòn: lần lượt thêm 2,5% / 2,5% / 3% máu tối đa mục tiêu + 10% Sức mạnh phép mỗi đòn. Mục tiêu bị kiếm xuyên chịu 3,5% / 3,5% / 4% + 15% Sức mạnh phép mỗi đòn; xuyên tướng địch còn tăng tốc đánh. Kẻ địch bị kiếm xuyên chậm 90% trong 0,25 giây.' },
      { key: 'W', name: 'Bảo Hộ Linh Hồn', label: 'Bảo Hộ', icon: SHEN_ICONS.w, detail: 'Dựng vùng quanh Kiếm Hồn chặn đòn đánh thường cho Shen và đồng minh trong 1,75 giây. Vùng kích hoạt khi đồng minh vào, hoặc sau 2 giây.' },
      { key: 'E', name: 'Vô Ảnh Bộ', label: 'Vô Ảnh Bộ', icon: SHEN_ICONS.e, detail: 'Lướt thẳng theo hướng đang quay mặt, gây sát thương phép (35 + 9% phần máu tối đa vượt 700 + 15% Sức mạnh phép) và khiêu khích 1,75 giây. Đòn Q cường hóa hoặc E gây sát thương giúp hồi 10 nội năng.' },
      { key: 'R', name: 'Nhất Thống', label: 'Nhất Thống', icon: SHEN_ICONS.r, detail: 'Tạo khiên cho đồng minh trong 5 giây: 20% máu tối đa + 22% máu đã mất của đồng minh + 5% Sức mạnh phép của Shen. Vận sức 2,75 giây rồi cùng Kiếm Hồn dịch chuyển đến họ. Hồi chiêu cứu đồng minh 14 giây. Khi solo, hồi chiêu 18 giây và tạo vòm quanh người chặn đòn đánh thường trong 2,5 giây vận sức; kỹ năng gây sát thương và khống chế vẫn tác động. Vận sức xong dịch chuyển đến điểm an toàn xa nhất trên toàn bản đồ hiện tại (xa địch ít nhất 250 px, không vượt cổng khóa) rồi nhận khiên bằng 5% máu tối đa và hồi 15% máu đã mất. Không gây sát thương.' },
    ],
  },
  irelia: {
    accent: '#38bdf8',
    passiveDetail: 'Kỹ năng gây sát thương cho 1 cộng dồn mỗi lần tung, tối đa 4. Mỗi cộng dồn cho +6 Công và +5% tốc đánh trong 6 giây. Kỹ năng hoặc đòn đánh thường gây sát thương lên boss, tướng hoặc bù nhìn làm mới 6 giây.',
    skills: [
      { key: 'Q', name: 'Đâm Kiếm', label: 'Đâm Kiếm', icon: IRELIA_ICONS.q, detail: `Lao nhanh tới mục tiêu trong bán kính 300 px, có thể xuyên bậc và địa hình rắn nếu có điểm đáp an toàn; không xuyên cổng nhiệm vụ khóa. Gây sát thương vật lý. Kết liễu hồi ${Math.round(IRELIA_Q_KILL_HEAL_RATIO * 100)}% sát thương Q sau giảm trừ, tối đa ${IRELIA_Q_KILL_HEAL_CAP} máu. Trúng mục tiêu có dấu Đâm Xuyên thì tiêu dấu và đặt lại Q. Hạ gục cũng đặt lại Q; mục tiêu không dấu sống sót hoặc lao hụt vẫn tính hồi chiêu.` },
      { key: 'W', name: 'Vũ Điệu Thách Thức', label: 'Thách Thức', icon: IRELIA_ICONS.w, detail: 'Giữ tối đa 2,75 giây. Khi gồng giảm 80% sát thương vật lý và phép, 40% sát thương chuẩn; không tạo khiên. Nhát chém tăng từ 55% đến 135% Công theo thời gian giữ. Hồi 10 giây sau khi W kết thúc.' },
      { key: 'E', name: 'Bước Nhảy Hoàn Vũ', label: 'Hoàn Vũ', icon: IRELIA_ICONS.e, detail: 'Dao đầu đặt cách 200 px theo hướng đang nhìn, dao hai cách 170 px theo hướng lúc kích hoạt. Dao hai tự đặt sau 2 giây nếu không bấm lại. Đường nối hai dao gây sát thương phép, choáng 1 giây và đặt dấu Đâm Xuyên riêng lên từng mục tiêu trúng. Nếu đường nối bị Tường Gió đối phương chặn, nhát cắt bị hủy.' },
      { key: 'R', name: 'Thanh Kiếm Tiên Phong', label: 'Tiên Phong', icon: IRELIA_ICONS.r, detail: 'Phóng 4 lưỡi kiếm cùng hướng, gây sát thương phép và đặt dấu Đâm Xuyên lên mục tiêu đầu tiên trúng. Mục tiêu bị làm chậm 90% trong 0,5 giây; địch trong tường kiếm chữ U bị làm chậm 50%. Tường tồn tại 2 giây; hai mức không cộng dồn.' },
    ],
  },
};

export function getAllyChampionCooldowns(champion: PlayableIonianAlly, level: number, shenHasAllies=false): Record<CombatSkill, number> {
  const base = ALLY_CHAMPION_COOLDOWNS[champion];
  return {
    Q: getChampionQCooldown(champion, level),
    W: base.W,
    E: base.E,
    R: champion==='shen'?shenRCooldown(!shenHasAllies):base.R,
  };
}

function getEffectiveCd(ctx: GameEngineContext, baseCd: number): number {
  return ctx.dev.isDevMode && ctx.dev.noCooldown ? 0 : baseCd;
}

function findIreliaQTarget(ctx: GameEngineContext) {
  const p = ctx.player;
  const px = p.x + p.w / 2, py = p.y + p.h / 2;
  let marked: EnemyEntity | null = null, markedDist = Infinity;
  let ordinary: EnemyEntity | null = null, ordinaryDist = Infinity;
  let distantMark: EnemyEntity | null = null, distantDist = Infinity;
  let continuing: EnemyEntity | null = null, continuingDist = Infinity;
  const visual = ctx.allyChampion.ireliaQVisual;
  const resumeDirection = visual && ctx.allyChampion.actionKind === 'q' && sampleIreliaQVisual(visual, ctx.time)
    ? visual.direction : undefined;
  for (const enemy of ctx.enemies) {
    if (!isBasicTargetable(ctx, enemy)) continue;
    const dx = enemy.x + enemy.w / 2 - px, dy = enemy.y + enemy.h / 2 - py;
    const dist = Math.hypot(dx, dy);
    const hasMark = (enemy.ireliaMarkTimer ?? 0) > 0;
    if (!ireliaQInRange(p,enemy)) {
      if (hasMark && dist < distantDist) { distantMark = enemy; distantDist = dist; }
      continue;
    }
    if (hasMark) {
      if (dist < markedDist) { marked = enemy; markedDist = dist; }
    } else {
      if (resumeDirection && dx * resumeDirection > 0 && dist < continuingDist) {
        continuing = enemy; continuingDist = dist;
      }
      if (dx * p.facing >= -48 && dist < ordinaryDist) {
        ordinary = enemy; ordinaryDist = dist;
      }
    }
  }
  if (marked) return { target: marked, missAim: null };
  const focus = getLockedBasicTarget(ctx);
  if (focus) {
    const reachable = ireliaQInRange(p,focus);
    return { target: reachable ? focus : null, missAim: reachable ? null : focus };
  }
  return { target: continuing ?? ordinary, missAim: distantMark };
}

function hitEnemiesInRadius(
  ctx: GameEngineContext,
  centerX: number,
  centerY: number,
  radius: number,
  rawDamage: number,
  label: string,
  kind: 'physical' | 'magic',
  hitType: 'basic' | 'skill' = 'skill',
  opts: { heavy?: boolean; knockup?: boolean; suspendSec?: number } = {}
): EnemyEntity[] {
  const hit: EnemyEntity[] = [];
  for (const e of ctx.enemies) {
    if (e.dead) continue;
    const ex = e.x + e.w / 2;
    const ey = e.y + e.h / 2;
    if (Math.hypot(ex - centerX, ey - centerY) <= radius + Math.max(e.w, e.h) * 0.35) {
      hit.push(e);
      // Yasuo E marks belong only to Yasuo dash resolution.
      damageEnemy(ctx, e, rawDamage, false, Boolean(opts.heavy), label, hitType, kind, (dead) => handleEnemyDeath(ctx, dead));
      if (!e.dead && opts.knockup) knockupEnemy(ctx, e);
      if (!e.dead && opts.suspendSec) {
        if(opts.suspendSec>=e.suspendedTimer)e.suspendedMaxDuration=opts.suspendSec;
        e.suspendedTimer = Math.max(e.suspendedTimer, opts.suspendSec);
        e.vx = 0;
      }
    }
  }
  return hit;
}

function hitEnemiesInBox(
  ctx: GameEngineContext,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
  rawDamage: number,
  label: string,
  kind: 'physical' | 'magic',
  hitType: 'basic' | 'skill' = 'skill',
  opts: { onlyUid?: number; heavy?: boolean; knockup?: boolean; suspendSec?: number; ireliaMark?: boolean; stunSec?: number; filter?: (enemy: EnemyEntity) => boolean; fixedRatio?: boolean; ireliaPassive?: IreliaPassiveCast | 'basic'; onDamage?: (dealt: number) => void; thornStrike?:ThornStrike } = {}
): EnemyEntity[] {
  const hit: EnemyEntity[] = [];
  for (const e of ctx.enemies) {
    if (!isBasicTargetable(ctx, e) || (opts.onlyUid !== undefined && e.uid !== opts.onlyUid)) continue;
    if (e.x + e.w >= minX && e.x <= maxX && e.y + e.h >= minY && e.y <= maxY && (!opts.filter || opts.filter(e))) {
      hit.push(e);
      if (opts.ireliaMark) e.ireliaMarkTimer = IRELIA_MARK_SECONDS;
      const dealt = damageEnemy(ctx, e, rawDamage, false, Boolean(opts.heavy), label, hitType, kind, (dead) => handleEnemyDeath(ctx, dead),
        false, {ireliaPassive: opts.ireliaPassive, thornStrike:opts.thornStrike, ...(opts.fixedRatio ? {allowRandomCrit:false,applyArmorPenBonus:false} : {})});
      opts.onDamage?.(dealt);
      if (!e.dead && opts.stunSec) stunEnemy(e,opts.stunSec);
      if (!e.dead && opts.knockup) knockupEnemy(ctx, e);
      if (!e.dead && opts.suspendSec) {
        if(opts.suspendSec>=e.suspendedTimer)e.suspendedMaxDuration=opts.suspendSec;
        e.suspendedTimer = Math.max(e.suspendedTimer, opts.suspendSec);
        e.vx = 0;
      }
    }
  }
  return hit;
}

export function tryBasicAttackAllyChampion(ctx: GameEngineContext, directional = false): void {
  const champ = ctx.getChampion();
  if (!isPlayableIonianAlly(champ)) return;
  if(champ==='yunara'){fireYunaraBasic(ctx);return;}
  if(champ==='xinzhao'){fireXinBasic(ctx,directional);return;}
  const p = ctx.player;
  const state = ctx.allyChampion;
  if (p.basicAttackCooldown > 0 || p.hp <= 0 || state.ireliaWHold !== undefined || state.ireliaRLaunch !== undefined || state.shenR !== undefined) return;

  const target = selectRangedBasicTarget(champ, p, ctx.enemies, ctx.rangedBasicTargetUid, undefined, true);
  if (champ === 'karma' && !target) return;
  const onlyUid = champ !== 'karma' ? aimMeleeBasicAttack(ctx, directional) : undefined;

  const stats = computeChampionStats(ctx.save.level, champ, ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks);
  const attackSpeed = champ === 'irelia' ? ireliaPassiveAttackSpeedMultiplier(state.ireliaPassiveStacks) : champ === 'shen' ? shenQSpeed(state) : 1;
  p.basicAttackCooldown = getChampionBasicAttackTime(champ,ctx.save.level,attackSpeed,ctx.save.ioniaGear,guinsooAttackSpeed(ctx.save.ioniaGear,ctx.guinsoo,ctx.time));
  const effectiveSpeed=getChampionBasicAttackTime(champ,ctx.save.level)/p.basicAttackCooldown;
  const basicDur = Math.min(p.basicAttackCooldown,(champ === 'karma' ? 0.5 : 0.3) / effectiveSpeed);
  p.attackAnimTimer = basicDur;
  p.attackAnimKind = 'basic';
  state.actionTimer = basicDur;
  state.actionDuration = basicDur;
  state.actionKind = 'basic';

  const px = p.x + p.w / 2;
  const py = p.y + p.h * 0.44;

  if (champ === 'karma' && target) {
    p.facing = target.x + target.w / 2 < px ? -1 : 1;
    soundFX.playIonianCue(champ, 'basic', () => soundFX.playSlash());
    const {x,y} = karmaHandOrigin(p,p.facing);
    const angle = Math.atan2(target.y + target.h / 2 - y, target.x + target.w / 2 - x);
    ctx.projectiles.push({
      x, y,
      vx: Math.cos(angle) * KARMA_BASIC_BOLT_SPEED,
      vy: Math.sin(angle) * KARMA_BASIC_BOLT_SPEED,
      homing: { target: { kind: 'enemy', uid: target.uid }, turnRate: RANGED_BASIC_TURN_RATE },
      lockedTargetOnly: true,
      radius: 9,
      damage: stats.attack * 0.78,
      color: '#bbf7d0',
      glowColor: 'rgba(74, 222, 128, 0.75)',
      fromPlayer: true,
      life: KARMA_BASIC_BOLT_LIFETIME,
      karmaQVisual: 'basic',
      karmaFlight: karmaProjectileFlight(p,{x,y},target),
      style: 'orb',
      isSkill: false,
      sourceName: 'Đánh thường',
      damageKind: 'physical',
      hitIds: new Set<number>(),
    });
    spawnBurst(ctx, x, y, '#86efac', 5, 90);
    return;
  }

  if (champ === 'shen') {
    const empowered = state.shenEmpowerStacks > 0;
    state.shenBasicEmpowered = empowered;
    soundFX.playIonianCue(champ, empowered ? 'empoweredBasic' : 'basic', () => soundFX.playSlash());
    if (empowered) state.shenEmpowerStacks -= 1;
    const minX = p.facing === 1 ? px - 14 : px - 92;
    const maxX = p.facing === 1 ? px + 92 : px + 14;
    const thornStrike:ThornStrike|undefined=empowered?new Set():undefined;
    let basicDealt = false;
    const hits = hitEnemiesInBox(
      ctx, minX, maxX, p.y - 16, p.y + p.h + 10,
      stats.attack * 0.85,
      'Đánh thường',
      'physical',
      'basic',
      { heavy: empowered, onlyUid, thornStrike, onDamage: dealt => { basicDealt ||= dealt > 0; } }
    );
    ctx.slashArcs.push({
      x: px + p.facing * 24,
      y: py,
      facing: p.facing,
      angle: 0,
      radius: empowered ? 64 : 46,
      life: 0.2,
      maxLife: 0.2,
      color: empowered ? '#818cf8' : '#cbd5e1',
      kind: 'q_thrust',
    });
    if (!empowered && basicDealt) refundShenEnergy(p.resource, SHEN_BASIC_ENERGY_REFUND);
    if (empowered && hits.length > 0) {
      let dealt = false;
      for (const enemy of hits) {
        if (enemy.dead || ctx.enemies.some(guard => !guard.dead && guard.bot?.champion === 'shen' && guard.bot.ionian && shenRefugeProtects(guard.bot.ionian.visual, enemy, ctx.time, guard))) continue;
        const bonus = shenQDamage(combatTargetMaxHp(enemy), stats.magicPower, state.shenBlade?.hits.has(enemy) ?? false, state.shenEmpowerStacks);
        dealt = damageEnemy(ctx, enemy, bonus, false, false, 'Q Kiếm Hồn', 'skill', 'magic',
          dead => handleEnemyDeath(ctx, dead), false, { allowRandomCrit: false, thornStrike }) > 0 || dealt;
      }
      if (dealt) refundShenEnergy(p.resource);
      spawnBurst(ctx, px + p.facing * 56, py, '#93c5fd', 10, 140);
    }
    return;
  }

  // Irelia
  soundFX.playIonianCue(champ, 'basic', () => soundFX.playSlash());
  const minX = p.facing === 1 ? px - 16 : px - IRELIA_BASIC_REACH;
  const maxX = p.facing === 1 ? px + IRELIA_BASIC_REACH : px + 16;
  const hits = hitEnemiesInBox(
    ctx, minX, maxX, p.y - 18, p.y + p.h + 12,
    (stats.attack + ireliaPassiveAttackBonus(state.ireliaPassiveStacks)) * 0.88,
    'Đánh thường',
    'physical',
    'basic',
    { onlyUid, ireliaPassive: 'basic' }
  );
  const struck = hits.reduce<EnemyEntity | undefined>((closest, e) =>
    !closest || Math.abs(e.x + e.w / 2 - px) < Math.abs(closest.x + closest.w / 2 - px) ? e : closest, undefined);
  recordIreliaBasicVisual(state, ctx.time, p.facing,
    struck ? { x: struck.x + struck.w / 2, y: struck.y + struck.h * .45 } : { x: px + p.facing * 76, y: py },
    struck !== undefined);
}

export function tryCastAllyChampionSkill(ctx: GameEngineContext, skill: CombatSkill, holdIreliaW = false): void {
  const champ = ctx.getChampion();
  if (!isPlayableIonianAlly(champ)) return;
  if(champ==='yunara'){castYunaraSkill(ctx,skill);return;}
  if(champ==='xinzhao'){castXinSkill(ctx,skill);return;}
  const p = ctx.player;
  const state = ctx.allyChampion;
  if (p.hp <= 0 || state.ireliaWHold !== undefined || state.ireliaRLaunch !== undefined || state.shenR !== undefined) return;

  const stats = computeChampionStats(ctx.save.level, champ, ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks);
  const px = p.x + p.w / 2;
  const py = p.y + p.h * 0.44;
  const cds = getAllyChampionCooldowns(champ, ctx.save.level);

  if (skill === 'Q' && p.cdQ > 0) return;
  if (skill === 'W' && p.cdW > 0) return;
  if (skill === 'E' && (p.cdE > 0 || state.ireliaECutDelay !== undefined)) return;
  if (skill === 'R' && p.cdR > 0) return;

  const cost = championSkillCost(champ, skill, Boolean(state.ireliaEPlacement));
  if (!canSpendResource(p.resource, cost)) {
    spawnFloatingText(ctx, px, p.y - 24, champ === 'shen' ? 'THIẾU NỘI NĂNG' : 'THIẾU MANA', champ === 'shen' ? '#facc15' : '#7dd3fc', .65, false, 'status');
    return;
  }
  const spend = () => spendResource(p.resource, cost);

  // --- KARMA ---
  if (champ === 'karma') {
    if (skill === 'R') {
      const target=selectRangedBasicTarget(champ,p,ctx.enemies.filter(e=>isBasicTargetable(ctx,e)&&!(e.bot?.champion==='zed'&&(e.bot.zed?.invulnerableUntil??0)>ctx.time)),ctx.rangedBasicTargetUid,KARMA_R_TARGET_RANGE,true);
      if(!target)return;
      spend();p.cdR=getEffectiveCd(ctx,cds.R);
      state.actionTimer=state.actionDuration=.56;state.actionKind='r';
      queueKarmaR(ctx,target,stats.magicPower);
      soundFX.playIonianCue(champ,'r',()=>soundFX.playLevelUp());
      ctx.emitHud();return;
    }
    const mantra = state.karmaMantra;
    const consumeMantra = () => {advanceKarmaMantra(state);ctx.hudVitalDirty=true;};
    if (skill === 'Q') {
      const target = selectRangedBasicTarget(champ, p, ctx.enemies, ctx.rangedBasicTargetUid, KARMA_TARGET_RANGE.q, true);
      spend();
      if (target) p.facing = target.x + target.w / 2 < px ? -1 : 1;
      const {x,y} = karmaHandOrigin(p,p.facing);
      const muzzleOffset = Math.abs(x-px);
      const angle = target ? Math.atan2(target.y + target.h / 2 - y, target.x + target.w / 2 - x) : 0;
      const speed = mantra ? 580 : 620;
      const freeAimLife = (KARMA_TARGET_RANGE.q - muzzleOffset) / speed;
      consumeMantra();
      p.cdQ = getEffectiveCd(ctx, cds.Q);
      state.actionTimer = 0.6;
      state.actionDuration = 0.6;
      state.actionKind = 'q';
      soundFX.playIonianCue(champ, mantra ? 'mantraQ' : 'q', () => soundFX.playSlash());
      ctx.projectiles.push({
        x, y,
        vx: target ? Math.cos(angle) * speed : p.facing * speed,
        vy: target ? Math.sin(angle) * speed : 0,
        lockedTargetOnly: false,
        radius: mantra ? 20 : 13,
        damage: stats.magicPower * (mantra ? 2.1 : 1.3),
        color: mantra ? '#d9f99d' : '#86efac',
        glowColor: mantra ? 'rgba(74, 222, 128, 0.95)' : 'rgba(52, 211, 153, 0.8)',
        fromPlayer: true,
        life: target ? 0.9 : freeAimLife,
        style: 'orb',
        isSkill: true,
        sourceName: mantra ? 'Q Nội Hỏa (Mantra)' : 'Q Nội Hỏa',
        karmaQVisual: mantra ? 'mantra' : 'normal',
        karmaFlight: karmaProjectileFlight(p,{x,y},target),
        damageKind: 'magic',
        splashRadius: mantra ? 125 : 74,
        karmaMantraBlastDamage: mantra ? stats.magicPower * KARMA_BLAST_POWER : undefined,
        hitIds: new Set<number>(),
      });
      if (mantra) {
        addShake(ctx, 5, 0.14);
        spawnFloatingText(ctx, px, p.y - 22, 'LINH HỎA!', '#bef264', 0.95, false, 'status');
      }
      ctx.emitHud();
      return;
    }

    if (skill === 'W') {
      if (mantra) {
        const uids = getKarmaTetherTargets(ctx).map(enemy => enemy.uid);
        if (uids.length === 0) return;
        spend();
        consumeMantra();
        state.karmaMantraTether = {
          uids, remaining: KARMA_W_LINK_SECONDS, ticks: 0, magicPower: stats.magicPower,
          critical: Math.random() < getChampionCritChance(ctx.save.level,ctx.save.ioniaGear),
        };
        state.beamEffect = null;
        state.actionTimer = state.actionDuration = 0.6;
        state.actionKind = 'w';
        p.cdW = getEffectiveCd(ctx, cds.W);
        soundFX.playIonianCue(champ, 'w', () => soundFX.playBlockProjectile());
        ctx.emitHud();
        return;
      }
      const target = selectRangedBasicTarget(champ, p, ctx.enemies, ctx.rangedBasicTargetUid, KARMA_TARGET_RANGE.w, true);
      if (!target) return;
      spend();
      p.facing = target.x + target.w / 2 < px ? -1 : 1;
      consumeMantra();
      p.cdW = getEffectiveCd(ctx, cds.W);
      state.actionTimer = 0.6;
      state.actionDuration = 0.6;
      state.actionKind = 'w';
      soundFX.playIonianCue(champ, 'w', () => soundFX.playBlockProjectile());
      const endX = target.x + target.w / 2;
      const endY = target.y + target.h * 0.45;
      state.beamEffect = {
        x1: px,
        y1: py - 6,
        x2: endX,
        y2: endY,
        color: '#34d399',
        life: 0.45,
        maxLife: 0.45,
      };
      state.karmaWTether = !target.dead && (!target.bridgeSkirmish || ctx.bridgeAssist?.opened)
        ? {
            uid: target.uid, remaining: KARMA_W_LINK_SECONDS, ticks: 0, magicPower: stats.magicPower,
            critical: Math.random() < getChampionCritChance(ctx.save.level,ctx.save.ioniaGear),
          } : null;
      if (!state.karmaWTether) state.beamEffect = null;
      spawnBurst(ctx, endX, endY, '#4ade80', 9, 140);
      ctx.emitHud();
      return;
    }

    if (skill === 'E') {
      spend();
      consumeMantra();
      p.cdE = getEffectiveCd(ctx, cds.E);
      state.actionTimer = 0.52;
      state.actionDuration = 0.52;
      state.actionKind = 'e';
      const effect = mantra ? KARMA_MANTRA_E : KARMA_E;
      const shieldAmt = Math.round(p.maxHp * effect.shieldRatio);
      ctx.yone.shield = Math.max(ctx.yone.shield, shieldAmt);
      ctx.yone.shieldTimer = Math.max(ctx.yone.shieldTimer, effect.shieldSeconds);
      state.karmaEShieldVisual = makeKarmaEShieldVisual(ctx.time, ctx.yone.shieldTimer);
      state.moveBoostTimer = effect.boostSeconds;
      soundFX.playIonianCue(champ, mantra ? 'mantraE' : 'e', () => soundFX.playBlockProjectile());
      state.ringEffect = {
        x: px,
        y: py,
        radius: 20,
        maxRadius: mantra ? KARMA_MANTRA_E_RADIUS : 84,
        color: mantra ? '#bef264' : '#6ee7b7',
        life: 0.42,
        maxLife: 0.42,
      };
      spawnBurst(ctx, px, py, '#6ee7b7', mantra ? 20 : 12, 150);
      spawnFloatingText(ctx, px, p.y - 20, `KHIÊN +${shieldAmt}`, '#6ee7b7', 0.92);
      const selfHeal = healFromKarmaE(p, effect.healRatio,healingScale(p,ctx.time));
      if (selfHeal > 0) spawnFloatingText(ctx, px, p.y - 38, `+${Math.round(selfHeal)} HP`, '#4ade80', 0.85);
      // Only living bridge companions are allied to the player. Dev enemies are opponents.
      if (mantra && ctx.bridgeAssist?.opened) {
        for (const ally of Object.values(ctx.bridgeAssist.allies ?? {})) {
          if (ally.defeated || ally.hp <= 0 || Math.hypot(ally.x - px, ally.y + ally.h / 2 - (p.y + p.h / 2)) > KARMA_MANTRA_E_RADIUS) continue;
          const amount = Math.round(ally.maxHp * effect.shieldRatio);
          grantBridgeAllyShield(ally, amount, effect.shieldSeconds, ctx.time, true);
          spawnFloatingText(ctx, ally.x, ally.y - 20, `KHIÊN +${amount}`, '#a7f3d0', 0.8, false, 'status');
          const heal = healFromKarmaE(ally, effect.healRatio);
          if (heal > 0) spawnFloatingText(ctx, ally.x, ally.y - 38, `+${Math.round(heal)} HP`, '#4ade80', 0.85);
        }
      }
      ctx.emitHud();
      return;
    }
  }

  // --- SHEN ---
  if (champ === 'shen') {
    const passive = () => triggerShenPassive(state, p.maxHp, (amount, seconds) => {
      ctx.yone.shield = Math.max(ctx.yone.shield, amount);
      ctx.yone.shieldTimer = Math.max(ctx.yone.shieldTimer, seconds);
    });
    if (skill === 'Q') {
      spend();
      passive();
      p.cdQ = getEffectiveCd(ctx, cds.Q);
      beginShenQ(state, p, ctx.time);
      p.basicAttackCooldown = Math.min(p.basicAttackCooldown, 0.08);
      state.actionTimer = state.actionDuration = 0.36;
      state.actionKind = 'q';
      soundFX.playIonianCue(champ, 'q', () => soundFX.playSlash());
      spawnFloatingText(ctx, px, p.y - 22, 'KIẾM HỒN x3', '#a5b4fc', 0.9, false, 'status');
      ctx.emitHud();
      return;
    }

    if (skill === 'W') {
      spend();
      passive();
      p.cdW = getEffectiveCd(ctx, cds.W);
      const allies = shenPlayerAllies(ctx);
      beginShenW(state, p, allies.map(bridgeAllyBox));
      state.actionTimer = state.actionDuration = 0.38;
      state.actionKind = 'w';
      soundFX.playIonianCue(champ, 'w', () => soundFX.playBlockProjectile());
      ctx.emitHud();
      return;
    }

    if (skill === 'E') {
      p.cdE = getEffectiveCd(ctx, cds.E);
      state.actionTimer = state.actionDuration = 0.38;
      state.actionKind = 'e';
      spend();
      passive();
      state.shenERefunded = false;
      state.dashHitIds.clear();
      p.dashingTimer = 0.24;
      p.dashVx = p.facing * 640;
      p.vx = p.dashVx;
      p.vy = 0;
      soundFX.playIonianCue(champ, 'e', () => soundFX.playDash());
      ctx.slashArcs.push({
        x: px,
        y: py,
        facing: p.facing,
        angle: 0,
        radius: 62,
        life: 0.28,
        maxLife: 0.28,
        color: '#818cf8',
        kind: 'e_dash',
      });
      spawnBurst(ctx, px, py, '#818cf8', 12, 130);
      ctx.emitHud();
      return;
    }

    if (skill === 'R') {
      const target = shenPlayerAllies(ctx).sort((a,b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      const channelDuration = target ? SHEN_R_CHANNEL_SECONDS : SHEN_R_SOLO_CHANNEL_SECONDS;
      const until = ctx.time + channelDuration;
      if (target) {
        grantBridgeAllyShield(target, shenRShield(target,stats.magicPower), SHEN_R_SHIELD_SECONDS, ctx.time);
        state.shenR = {target:target.id,until};
      } else {
        const soloRoll = 0; // Solo R always chooses the farthest safe landing.
        if (!findShenSoloLandingFor(ctx,p,soloRoll)) {
          spawnFloatingText(ctx, px, p.y - 22, 'KHÔNG CÓ CHỖ ĐÁP AN TOÀN', '#bfdbfe', .8, false, 'status');
          return;
        }
        state.shenR = {until,soloRoll};
      }
      spend();
      p.maxCdR = shenRCooldown(!target);
      p.cdR = getEffectiveCd(ctx, p.maxCdR);
      state.actionTimer = state.actionDuration = channelDuration;
      state.actionKind = 'r';
      p.vx = 0;
      p.dashingTimer = 0;
      soundFX.playIonianCue(champ, 'r', () => soundFX.playLevelUp());
      ctx.emitHud();
      return;
    }
  }

  // --- IRELIA ---
  if (champ === 'irelia') {
    const attack = stats.attack + ireliaPassiveAttackBonus(state.ireliaPassiveStacks);
    if (skill === 'Q') {
      spend();
      let { target, missAim } = findIreliaQTarget(ctx);
      const cooldown = getEffectiveCd(ctx, cds.Q);
      const wasMarked = (target?.ireliaMarkTimer ?? 0) > 0;
      const previousDash = state.ireliaQVisual && sampleIreliaQVisual(state.ireliaQVisual, ctx.time);
      const chained = previousDash !== undefined && state.actionKind === 'q';
      const startX = px + (chained ? previousDash.offsetX : 0);
      const startFloor=p.y+p.h+(chained?previousDash.offsetY:0);
      const aim = target ?? missAim;
      const gap = aim ? aim.x + aim.w / 2 - px : 0;
      const travelFacing = gap === 0 ? p.facing : gap > 0 ? 1 : -1;
      let landingFacing=travelFacing;
      if(target){
        const plan=planIreliaQDash(ctx,p,target,travelFacing);
        p.x=plan.x;p.y=plan.y;
        p.vx=p.vy=0;p.onGround=plan.grounded;p.dropThroughTimer=0;
        if(plan.grounded)p.jumpsLeft=2;
        if(!plan.contact)target=null;
        else landingFacing=plan.landingFacing;
      }else p.x=limitSkillTravelX(ctx,p,p.x+travelFacing*IRELIA_Q_MISS_DISTANCE,30);
      state.actionTimer = 0.3;
      state.actionKind = 'q';
      soundFX.playIonianCue(champ, 'q', () => soundFX.playDash());
      state.ireliaQVisual = beginIreliaQVisual(ctx.time, startX, p.x + p.w / 2, p.y + p.h, travelFacing,
        target ? { x: target.x + target.w / 2, y: target.y + target.h / 2 } : undefined, landingFacing, chained,startFloor);
      if (!target) {
        p.facing = travelFacing;
        p.cdQ = cooldown;
        ctx.emitHud();
        return;
      }
      const dealt = damageEnemy(ctx, target, attack * IRELIA_Q_ATTACK_RATIO, wasMarked, false, 'Q Đâm Kiếm', 'skill', 'physical', (dead) => handleEnemyDeath(ctx, dead), false, {ireliaPassive:newIreliaPassiveCast()});
      const resetCd = wasMarked || target.dead;
      if (wasMarked) target.ireliaMarkTimer = 0;
      const heal = target.dead ? healIreliaQKill(p, dealt,healingScale(p,ctx.time)) : 0;
      if (heal > 0) spawnFloatingText(ctx, p.x + p.w / 2, p.y - 16, `+${heal} HP`, '#4ade80', 0.8);
      spawnBurst(ctx, target.x + target.w / 2, target.y + target.h / 2, '#7dd3fc', 12, 160);
      p.cdQ = resetCd ? 0 : cooldown;
      p.facing = landingFacing;
      ctx.emitHud();
      return;
    }

    if (skill === 'W') {
      spend();
      state.actionKind = 'w';
      state.ireliaWFinish = undefined;
      if (holdIreliaW) {
        soundFX.playIreliaWCharge();
        state.ireliaWHold = 0;
        state.ireliaWReleased = false;
        state.actionTimer = state.actionDuration = IRELIA_W_MAX_HOLD;
        p.vx = 0;
        ctx.jumpBufferTimer = 0;
        ctx.emitHud();
      } else releaseIreliaW(ctx);
      return;
    }

    if (skill === 'E') {
      spend();
      state.actionTimer = state.actionDuration = .42;
      state.actionKind = 'e';
      if (state.ireliaEPlacement) {
        placeSecondIreliaE(ctx,state.ireliaEPlacement);
      } else {
        soundFX.playIonianCue('irelia', 'eplace', () => soundFX.playDash());
        state.ireliaEPlacement = placeIreliaE(px,py,p.facing);
        ctx.emitHud();
      }
      return;
    }

    if (skill === 'R') {
      spend();
      p.cdR = getEffectiveCd(ctx, cds.R);
      state.actionTimer = state.actionDuration = .50;
      state.actionKind = 'r';
      state.ireliaRLaunch = { remaining: IRELIA_R_PLAYER_WINDUP, facing: p.facing, attack };
      spawnFloatingText(ctx, px, p.y - 26, 'THANH KIẾM TIÊN PHONG!', '#bae6fd', 0.95, false, 'status');
      ctx.emitHud();
    }
  }
}

function tickIreliaRLaunch(ctx: GameEngineContext, dt: number): void {
  const state = ctx.allyChampion, p = ctx.player, launch = state.ireliaRLaunch;
  if (!launch) return;
  if (p.hp <= 0 || ctx.duelKnockup > 0 || ctx.duelStunnedUntilLanding || (ctx.duelStunTimer ?? 0) > 0 || (ctx.duelRoot ?? 0) > 0) {
    state.ireliaRLaunch = undefined;
    if (state.actionKind === 'r') { state.actionTimer = 0; state.actionKind = 'none'; }
    return;
  }
  launch.remaining -= dt;
  if (launch.remaining > 1e-8) return;
  state.ireliaRLaunch = undefined;
  const { facing, attack } = launch;
  p.facing = facing;
  const px = p.x + p.w / 2, py = p.y + p.h * .44;
  soundFX.playIonianCue('irelia', 'r', () => soundFX.playLevelUp());
  addShake(ctx, 6, 0.16);
  const ireliaRVolleyVisual = newIreliaRVolleyVisual(facing);
  const ireliaPassiveCast = newIreliaPassiveCast();
  for (const blade of IRELIA_R_BLADE_LAYOUT) {
    ctx.projectiles.push({
      x: px + facing * (24 + blade.x),
      y: py + blade.y,
      vx: IRELIA_R_FLIGHT_SPEED * facing,
      vy: 0,
      ireliaRBladeId: blade.id,
      radius: 11,
      damage: attack * IRELIA_R_BLADE_ATTACK_RATIO,
      ireliaPassiveCast, ireliaRVolleyVisual,
      color: '#e0f2fe',
      glowColor: 'rgba(56, 189, 248, 0.9)',
      fromPlayer: true,
      life: IRELIA_R_FLIGHT_SECONDS,
      style: 'arrow',
      isSkill: true,
      sourceName: 'R Thanh Kiếm Tiên Phong',
      damageKind: 'magic',
      piercing: false,
      markOnHit: true,
      hitIds: new Set<number>(),
    });
  }
  spawnBurst(ctx, px + facing * 26, py, '#7dd3fc', 20, 190);
}


function getKarmaTetherTargets(ctx: GameEngineContext): EnemyEntity[] {
  const p = ctx.player;
  return ctx.enemies.filter(e => !e.dead && (!e.bridgeSkirmish || ctx.bridgeAssist?.opened) &&
    Math.hypot(e.x + e.w / 2 - (p.x + p.w / 2), e.y + e.h / 2 - (p.y + p.h / 2)) <= KARMA_MANTRA_W_RADIUS);
}

function stunEnemy(target: EnemyEntity, seconds: number): void {
  const duration=seconds*botCrowdControlScale(target);
  if(duration >= (target.stunTimer??0))target.stunMaxDuration=duration;
  target.stunTimer = Math.max(target.stunTimer ?? 0, duration);
  target.vx = 0;
  if (target.aiState === 'windup') { target.aiState = 'patrol'; target.aiTimer = 0; }
}

function recordIreliaWFinish(ctx: GameEngineContext, candidates?: EnemyEntity[]): void {
  const p = ctx.player, state = ctx.allyChampion;
  const px = p.x + p.w / 2, py = p.y + p.h * .50;
  const nearest = (candidates ?? ctx.enemies.filter(e => isBasicTargetable(ctx, e) &&
    (e.x + e.w / 2 - px) * p.facing >= -24 && Math.abs(e.x + e.w / 2 - px) <= 205 &&
    Math.abs(e.y + e.h / 2 - py) <= 76))
    .reduce<EnemyEntity | undefined>((best, e) => !best ||
      Math.hypot(e.x + e.w / 2 - px, e.y + e.h / 2 - py) < Math.hypot(best.x + best.w / 2 - px, best.y + best.h / 2 - py) ? e : best, undefined);
  state.ireliaWFinish = {
    at: ctx.time, facing: p.facing, origin: { x: px, y: p.y + p.h },
    aim: nearest ? {x:nearest.x + nearest.w / 2, y:nearest.y + nearest.h / 2} : {x:px + p.facing * 108, y:py},
    turns: (state.ireliaWHold ?? 0) / IRELIA_W_ORBIT_SECONDS,
  };
}

export function cancelIreliaW(ctx: GameEngineContext, showFinish = false): void {
  const state = ctx.allyChampion;
  if (state.ireliaWHold === undefined) return;
  if (showFinish) {
    recordIreliaWFinish(ctx);
    soundFX.playIonianCue('irelia', 'w', () => soundFX.playSlash());
  }
  state.ireliaWHold = undefined;
  ctx.player.cdW = getEffectiveCd(ctx, IRELIA_W_COOLDOWN);
  state.actionKind = 'none';
  state.actionTimer = 0;
  ctx.emitHud();
}

function releaseIreliaW(ctx: GameEngineContext, heldSeconds = 0): void {
  const state = ctx.allyChampion;
  const p = ctx.player;
  p.cdW = getEffectiveCd(ctx, IRELIA_W_COOLDOWN);
  state.ireliaWReleased = true;
  state.actionKind = 'w';
  state.actionDuration = state.actionTimer = IRELIA_W_RECOVERY;
  const stats = computeChampionStats(ctx.save.level, 'irelia', ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks);
  const px = p.x + p.w / 2;
  const py = p.y + p.h * .44;
  soundFX.playIonianCue('irelia', 'w', () => soundFX.playSlash());
  const minX = p.facing === 1 ? px - 24 : px - 205;
  const maxX = p.facing === 1 ? px + 205 : px + 24;
  const hits = hitEnemiesInBox(ctx, minX, maxX, p.y - 24, p.y + p.h + 16, Math.floor((stats.attack + ireliaPassiveAttackBonus(state.ireliaPassiveStacks)) * ireliaWStrikeRatio(heldSeconds)), 'W Vũ Điệu Thách Thức', 'physical', 'skill', { heavy: true, fixedRatio: true, ireliaMark: true, ireliaPassive: newIreliaPassiveCast() });
  recordIreliaWFinish(ctx, hits);
  state.ireliaWHold = undefined;
  spawnBurst(ctx, px + p.facing * 90, py, '#7dd3fc', 14, 150);
  ctx.emitHud();
}

function placeSecondIreliaE(ctx: GameEngineContext, first: IreliaEPlacement): void {
  const state = ctx.allyChampion;
  state.ireliaEPlacement = undefined;
  const p = ctx.player;
  state.ireliaECut = endIreliaE(first, p.x + p.w / 2, p.y + p.h * .44, p.facing, ctx.time + IRELIA_E_CUT_DELAY_SECONDS);
  state.ireliaECutDelay = IRELIA_E_CUT_DELAY_SECONDS;
  p.cdE = getEffectiveCd(ctx, ALLY_CHAMPION_COOLDOWNS.irelia.E);
  ctx.emitHud();
}

function tickIreliaECut(ctx: GameEngineContext, dt: number): void {
  const state = ctx.allyChampion;
  const cut = state.ireliaECut;
  if (state.ireliaECutDelay === undefined || !cut) return;
  state.ireliaECutDelay -= dt;
  if (state.ireliaECutDelay > 1e-8) return;
  state.ireliaECutDelay = undefined;
  cut.at = ctx.time;
  const {magicPower} = computeChampionStats(ctx.save.level,'irelia',ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks);
  const wall = ireliaECutBlocked(cut,ctx.windWalls,true);
  if (wall) {
    state.ireliaECut = undefined;
    if (!soundFX.playYasuoSfx('wBlock')) soundFX.playBlockProjectile();
    spawnBurst(ctx,wall.x+wall.w/2,wall.y+wall.h/2,'#5eead4',10,140);
    spawnFloatingText(ctx,wall.x+wall.w/2,wall.y-10,'CHẶN!','#5eead4',.85);
    if (ctx.dev.isDevMode) pushDevLog(ctx,{sourceName:'Irelia · E',targetName:'Tường Gió (W)',direction:'outgoing',sourceChampion:'irelia',targetChampion:'yasuo',damageKind:'magic',hpDamage:0,shieldAbsorbed:0,hitType:'skill',rawDamage:Math.round(magicPower * IRELIA_E_MAGIC_RATIO),finalDamage:0,note:'Chặn bởi Tường Gió (W)'});
    ctx.emitHud();
    return;
  }
  const {left,right,top,bottom} = ireliaELineBounds(cut);

  soundFX.playIonianCue('irelia','e',()=>soundFX.playBlockProjectile());
  hitEnemiesInBox(ctx,left,right,top,bottom,magicPower * IRELIA_E_MAGIC_RATIO,
    'E Bước Nhảy Hoàn Vũ','magic','skill',
    {heavy:true,stunSec:IRELIA_E_STUN_SECONDS,ireliaMark:true,filter: enemy => ireliaECutHits(cut, enemy),ireliaPassive:newIreliaPassiveCast()});
  ctx.emitHud();
}

export function updateAllyChampionCombat(ctx: GameEngineContext, dt: number, ireliaWHeld = false): void {
  const champ = ctx.getChampion();
  const state = ctx.allyChampion;
  if(champ==='yunara')tickYunara(ctx,dt);
  if(champ==='xinzhao')tickXinPlayer(ctx,dt);
  if (champ === 'irelia') {
    tickIreliaPassive(state,dt);
    tickIreliaRLaunch(ctx, dt);
    if (state.ireliaECutDelay !== undefined) tickIreliaECut(ctx, dt);
    else if (state.ireliaEPlacement && (state.ireliaEPlacement.remaining -= dt) <= 1e-8) {
      const first = state.ireliaEPlacement;
      const overshoot = Math.max(0, -first.remaining);
      placeSecondIreliaE(ctx, first);
      if (overshoot > 0) tickIreliaECut(ctx, overshoot);
    }
  }
  const holdingW = state.ireliaWHold !== undefined;
  if (champ === 'irelia' && holdingW) {
    if (ctx.player.hp <= 0) {
      cancelIreliaW(ctx);
    } else if (ctx.duelKnockup > 0 || ctx.duelStunnedUntilLanding || (ctx.duelStunTimer ?? 0) > 0 || (ctx.duelRoot ?? 0) > 0) {
      cancelIreliaW(ctx, true);
    } else {
      const elapsed = (state.ireliaWHold ?? 0) + dt;
      if (!ireliaWHeld) releaseIreliaW(ctx, state.ireliaWHold);
      else if (elapsed >= IRELIA_W_MAX_HOLD - 1e-8) releaseIreliaW(ctx, IRELIA_W_MAX_HOLD);
      else {
        state.ireliaWHold = elapsed;
        state.actionTimer = IRELIA_W_MAX_HOLD - elapsed;
        ctx.player.vx = 0;
      }
    }
  } else if (state.actionTimer > 0) {
    state.actionTimer = Math.max(0, state.actionTimer - dt);
    if (state.actionTimer === 0) state.actionKind = 'none';
  }
  if (state.shenLandingTimer > 0) state.shenLandingTimer = Math.max(0, state.shenLandingTimer - dt);
  if (state.hurtAnimTimer > 0) state.hurtAnimTimer = Math.max(0, state.hurtAnimTimer - dt);
  if (state.shenDomeTimer > 0) state.shenDomeTimer = Math.max(0, state.shenDomeTimer - dt);
  if (state.moveBoostTimer > 0) state.moveBoostTimer = Math.max(0, state.moveBoostTimer - dt);
  if (state.beamEffect) {
    state.beamEffect.life -= dt;
    if (state.beamEffect.life <= 0) state.beamEffect = null;
  }
  if (state.ringEffect) {
    state.ringEffect.life -= dt;
    if (state.ringEffect.life <= 0) state.ringEffect = null;
  }

  const normalTether = state.karmaWTether;
  if (champ === 'karma' && normalTether) {
    const p = ctx.player;
    const target = ctx.enemies.find(e => e.uid === normalTether.uid && !e.dead &&
      (!e.bridgeSkirmish || ctx.bridgeAssist?.opened));
    const x = p.x + p.w / 2, y = p.y + p.h / 2;
    const ex = target ? target.x + target.w / 2 : x;
    const ey = target ? target.y + target.h * .45 : y;
    if (p.hp <= 0 || !target || Math.hypot(ex - x, target.y + target.h / 2 - y) > KARMA_TARGET_RANGE.w) {
      state.karmaWTether = null;
      state.beamEffect = null;
    } else {
      const blocked = karmaWireBlocked(ctx.windWalls, {x, y:y - 6}, {x:ex, y:ey}, true);
      const due = advanceKarmaW(normalTether, dt);
      const deal = (ratio: number, phase: string) => damageEnemy(
        ctx, target, normalTether.magicPower * ratio, normalTether.critical, false,
        `W Chuyên Tâm · ${phase}`, 'skill', 'magic',
        (dead) => handleEnemyDeath(ctx, dead), false, { allowRandomCrit: false, hitAudio: false },
      );
      for (let i = 0; !blocked && i < due && !target.dead; i++) {
        deal(KARMA_W_TICK_RATIO, 'Dây');
      }
      if (target.dead) {
        state.karmaWTether = null;
        state.beamEffect = null;
      } else if (normalTether.remaining <= 1e-9) {
        state.karmaWTether = null;
        state.beamEffect = null;
        if (!blocked) {
          deal(KARMA_W_BURST_RATIO, 'Nổ');
          if (target.dead) return;
          stunEnemy(target, KARMA_W_STUN_SECONDS);
          if (!soundFX.playIonianImpact('karma', 'wHit')) soundFX.playBlockProjectile();
          ctx.hudVitalDirty = true;
        }
      } else {
        state.beamEffect = { x1: x, y1: y - 6, x2: ex, y2: ey, color: blocked ? '#708d85' : '#34d399', life: .45, maxLife: .45 };
      }
    }
  }

  const tether = state.karmaMantraTether;
  if (champ === 'karma' && tether) {
    const linked = getKarmaTetherTargets(ctx).filter(enemy => tether.uids.includes(enemy.uid));
    const p = ctx.player;
    if (!linked.length || p.hp <= 0) state.karmaMantraTether = null;
    else {
      const due = advanceKarmaW(tether, dt);
      const finished = tether.remaining <= 1e-9;
      if (finished) state.karmaMantraTether = null;
      const from = {x:p.x+p.w/2,y:p.y+p.h*.44};
      let burstHit = false;
      for (const enemy of linked) {
        if (enemy.dead) continue;
        const to = {x:enemy.x+enemy.w/2,y:enemy.y+enemy.h*.45};
        if (karmaWireBlocked(ctx.windWalls, from, to, true)) continue;
        const deal = (ratio: number, phase: string) => damageEnemy(
          ctx, enemy, tether.magicPower * ratio, tether.critical, false,
          `W Chuyên Tâm (Mantra) · ${phase}`, 'skill', 'magic',
          dead => handleEnemyDeath(ctx, dead), false, { allowRandomCrit: false, hitAudio: false },
        );
        for (let i = 0; i < due && !enemy.dead; i++) deal(KARMA_MANTRA_W_TICK_RATIO, 'Dây');
        if (finished && !enemy.dead) {
          deal(KARMA_MANTRA_W_BURST_RATIO, 'Nổ');
          if (!enemy.dead) stunEnemy(enemy, KARMA_MANTRA_W_STUN_SECONDS);
          burstHit = true;
        }
      }
      tether.uids = linked.filter(enemy => !enemy.dead).map(enemy => enemy.uid);
      if (!tether.uids.length) state.karmaMantraTether = null;
      if (burstHit && !soundFX.playIonianImpact('karma', 'wHit')) soundFX.playBlockProjectile();
    }
  }

  if (champ === 'shen') {
    const p = ctx.player;
    const allies = shenPlayerAllies(ctx);
    if(p.cdR<=0&&!state.shenR)p.maxCdR=shenRCooldown(allies.length===0);
    tickShenKit(state, p, ctx.time, dt, ctx.enemies.filter(e => isBasicTargetable(ctx,e)), enemy => {
      enemy.shenQSlowUntil = Math.max(enemy.shenQSlowUntil ?? 0, ctx.time + SHEN_Q_SLOW_SECONDS*botCrowdControlScale(enemy));
      return !!enemy.bot;
    }, allies.map(bridgeAllyBox));
    if (state.shenR) {
      const cast = state.shenR;
      const target = allies.find(a => a.id === cast.target);
      const solo = cast.soloRoll !== undefined;
      if ((!solo && !target) || p.hp <= 0 || ctx.duelKnockup > 0 || ctx.duelStunnedUntilLanding ||
          (ctx.duelStunTimer ?? 0) > 0 || (ctx.duelRoot ?? 0) > 0 ||
          (ctx.shenTaunt?.until ?? 0) > ctx.time) {
        state.shenR = undefined;
        state.actionTimer = 0;
        state.actionKind = 'none';
      } else if (ctx.time + 1e-8 >= cast.until) {
        state.shenR = undefined;
        if (solo) {
          const site = findShenSoloLandingFor(ctx,p,cast.soloRoll);
          if (!site) {
            p.cdR = 0;
            spawnFloatingText(ctx,p.x+p.w/2,p.y-22,'KHÔNG CÓ CHỖ ĐÁP AN TOÀN','#bfdbfe',.8,false,'status');
            ctx.emitHud();
          } else {
            p.x = site.x;
            p.y = site.footY - p.h;
            p.vx = p.vy = p.dashVx = p.dashingTimer = 0;
            p.dropThroughTimer = 0;
            p.onGround = true;
            state.shenBlade = { ...shenCenter(p), hits: new Set() };
            const {heal:rawHeal,shield} = shenSoloRecovery(p);
            const heal=Math.round(rawHeal*healingScale(p,ctx.time));
            p.hp = Math.min(p.maxHp,p.hp + heal);
            ctx.yone.shield = Math.max(ctx.yone.shield,shield);
            ctx.yone.shieldTimer = Math.max(ctx.yone.shieldTimer,2);
            if (heal > 0) spawnFloatingText(ctx,p.x+p.w/2,p.y-22,`+${heal} HP`,'#4ade80',.8);
            ctx.emitHud();
          }
        } else if (target) {
          Object.assign(p,safeSkillDestination(ctx,p,target.x-p.w/2-p.facing*24,target.y+target.h-p.h));
          p.vy = 0;
          p.onGround = false;
          state.shenBlade = { ...shenCenter(p), hits: new Set() };
          refreshShenPassive(state);
          triggerShenPassive(state, p.maxHp, (amount, seconds) => {
            ctx.yone.shield = Math.max(ctx.yone.shield, amount);
            ctx.yone.shieldTimer = Math.max(ctx.yone.shieldTimer, seconds);
          });
          ctx.emitHud();
        }
      }
    }
  }

  // Shen E shadow dash collision while dashing
  if (champ === 'shen' && state.actionKind === 'e' && ctx.player.dashingTimer > 0) {
    const p = ctx.player;
    const ap = computeChampionStats(ctx.save.level, 'shen', ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks).magicPower;
    for (const e of ctx.enemies) {
      if (!isBasicTargetable(ctx,e) || state.dashHitIds.has(e.uid)) continue;
      if (e.x + e.w >= p.x - 10 && e.x <= p.x + p.w + 10 && e.y + e.h >= p.y - 10 && e.y <= p.y + p.h + 10) {
        state.dashHitIds.add(e.uid);
        const dealt = damageEnemy(ctx, e, shenEDamage(p.maxHp, ap), false, true, 'E Vô Ảnh Bộ', 'skill', 'magic', (dead) => handleEnemyDeath(ctx, dead));
        if (dealt > 0 && !state.shenERefunded) { state.shenERefunded = true; refundShenEnergy(p.resource); }
        if (e.bot) refreshShenPassive(state);
        if (!e.dead && !e.isDummy) {
          e.shenTauntMaxDuration = SHEN_E_TAUNT_SECONDS*botCrowdControlScale(e);
          e.shenTauntedUntil = ctx.time + e.shenTauntMaxDuration;
          ctx.hudVitalDirty=true;
          e.facing = e.x + e.w / 2 < p.x + p.w / 2 ? 1 : -1;
          // The active taunt label is drawn once above the enemy.
        }
      }
    }
  }
}

function shenPlayerAllies(ctx: GameEngineContext) {
  if (!ctx.bridgeAssist?.opened) return [];
  return Object.values(ctx.bridgeAssist.allies ?? {}).filter(a => a.id !== 'shen' && !a.defeated && a.hp > 0);
}
function bridgeAllyBox(a: {x:number;y:number;w:number;h:number}) {
  return {...a,x:a.x-a.w/2};
}
