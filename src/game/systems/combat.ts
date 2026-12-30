import {xinRBlocks} from '../champions/xinzhaoCombat';
import {YUNARA_HURT_DURATION} from '../champions/yunaraVisual';
import {absorbOriShield,recordOriHit,clearOriTransient} from './arcaneItemRules';
import {hextechProcDamage,armHextech,HEXTECH_SHARED_CD} from './hextechItemRules';
import {armThornReaction} from './thornReactionVisual';
import {armAdaptiveShell,playerBonusDefense} from './adaptiveShell';
import {armDespair,tickDespair,despairDamage,despairHeal,isDespairTarget,DESPAIR_RADIUS} from './unendingDespair';
import {tickImmolate,immolateDamage,inImmolateRange,inAuraRange} from './immolate';
import {deadMansHit,consumeDeadMansPlate} from './deadMansPlate';
import {applyGrievousWounds,healingScale,thornReflection,claimThornProc,type ThornStrike,type ThornItem} from './grievousWounds';
import {guinsooEquipped,guinsooHitDamage,guinsooLanded} from './guinsoo';
import {krakenEquipped,krakenHitDamage,krakenNextCount} from './krakenSlayer';
import {twilightPhase,twilightHit,TWILIGHT_DARK_DAMAGE} from './twilightBow';
import {slingshotHitDamage,SLINGSHOT_COOLDOWN,SLINGSHOT_SLOW_SECONDS} from './slingshot';
import {crowdControlScale} from './bootEffects';
import {getEnemyOffense} from './encounterBalance';
import {revealIxtalBrush} from '../campaign/ixtalBrush';
import {beginShadowRescue,shadowSceneLocked} from './shadowQuest';
import { eclipseShield,procEclipse,absorbEclipse } from './eclipse';
import {deferVowDamage,tickVowDebt} from './knightsVow';
import {botGearDefense,botGearShield,botHelmetHit,botResolvedHit,botSkillDamageScale} from './devBotGear';
import { recordHelmetHit } from './doranHelmet';
import {isYoneBotUntargetable,isYonePlayerUntargetable} from '../yone';
import { YASUO_FLOW_SHIELD_RATIO, YASUO_FLOW_SHIELD_WINDOW } from './yasuoFlow';
import { bridgeCinematicLocked, bridgePhaseHpFloor } from './bridgeBossPhases';
import { shenRefugeProtects, shenSoloRefugeRemaining } from '../champions/shenKit';
import { isChampionTarget } from './targetKind';
import { recordIreliaPassiveHit, type IreliaPassiveCast } from '../champions/ireliaPassive';
import { ireliaWGuardMultiplier } from '../champions/ireliaWBalance';
import { ionianImpactCue, isIonianAudioChampion, type IonianAudioChampion, type IonianImpactCue } from '../ionianGameAudio';
import { yasuoImpactCue } from '../yasuoGameAudio';
import { ATAKHAN_LEGACY_KIND } from './atakhanStory';
import { SHEN_HURT_DURATION } from './shenSprites';
import { soundFX } from '../audio';
import type { ChampionKind, DamageKind, DevDamageLogEntry, EnemyEntity, PlayerSaveData, PhysicalMagicDamageSplit } from '../types';
import {
  CHAMPION_BASE_STATS,
  CHAMPION_NAMES,
  Q3_MIN_COOLDOWN,
  getChampionQCooldown,
} from '../worldData';
import {bootOmnivamp,bootSkillDamageScale} from './bootEffects';
import { ioniaGearBonus, getDoranShieldReduction, getOmnivampHeal, DORAN_RING_RESTORE, DORAN_RING_INTERVAL, isIoniaGearEquipped, loseDarkSealStacks, getEquippedBasicHitPhysicalBonus, getNashorHitDamage, getWitsEndHitDamage, getEquippedCritChanceBonus, type IoniaGear } from './ioniaGear';
import { changeResource } from './combatResource';
import {combatLogChampion,combatLogAction,combatLogHpDamage,DEV_COMBAT_LOG_LIMIT} from './devCombatLog';
import {handleEnemyDeath} from './quests';
import { resetAllyChampionState } from '../champions/ioniaAlliesCombat';
import type { GameEngineContext } from './context';

export const CRITICAL_DAMAGE_MULTIPLIER = 1.3;

export function getChampionCritChance(level: number, gear?:Partial<Record<IoniaGear,boolean|number>>): number {
  return Math.min(1, 0.05 + (Math.max(1, level) - 1) * 0.0025 + getEquippedCritChanceBonus(gear));
}

export const Q3_KNOCKUP_SPEED = 320;
export const Q3_STUN_DURATION = 0.75;
export const DAMAGE_COLORS: Record<DamageKind, string> = {
  physical: '#ffffff',
  magic: '#5ab9ff',
  crit: '#ff643c',
  true: '#e9e3ff',
};

export interface ChampionComputedStats {
  maxHp: number;
  attack: number;
  magicPower: number;
  armor: number;
  magicResist: number;
  maxCdQ: number;
  omnivamp: number;
}

export function computeChampionStats(level: number, champion: ChampionKind, gear?: PlayerSaveData['ioniaGear'], darkSealStacks=0,mejaiStacks=0): ChampionComputedStats {
  const safeLevel = Math.max(1, level);
  const delta = safeLevel - 1;
  const bonus = ioniaGearBonus(gear,darkSealStacks,mejaiStacks);
  return {
    maxHp: Math.round(CHAMPION_BASE_STATS.hp + delta * CHAMPION_BASE_STATS.hpPerLevel) + bonus.maxHp,
    attack: Math.round(CHAMPION_BASE_STATS.attack + delta * CHAMPION_BASE_STATS.attackPerLevel) + bonus.attack,
    magicPower: Math.round(CHAMPION_BASE_STATS.magicPower + delta * CHAMPION_BASE_STATS.magicPowerPerLevel) + bonus.magicPower,
    armor: computePlayerDefense(safeLevel, 'physical', champion) + bonus.defense + bonus.armor,
    magicResist: computePlayerDefense(safeLevel, 'magic', champion) + bonus.defense + bonus.magicResist,
    omnivamp: bonus.omnivamp,
    maxCdQ: Math.max(Q3_MIN_COOLDOWN, getChampionQCooldown(champion, safeLevel)),
  };
}

export function computePlayerDefense(level: number, kind: DamageKind = 'physical', champion: ChampionKind = 'yasuo'): number {
  if (kind === 'true') return 0;
  const safeLevel = Math.max(1, level);
  // Karma is the current ranged mage on the playable roster. Her range
  // trades off against both base resistance and resistance growth.
  if (champion === 'karma' || champion === 'yunara') return Math.round(16 + (safeLevel - 1) * 0.75);
  const magic = kind === 'magic';
  const base = magic ? CHAMPION_BASE_STATS.magicResist : CHAMPION_BASE_STATS.armor;
  const perLevel = magic ? CHAMPION_BASE_STATS.magicResistPerLevel : CHAMPION_BASE_STATS.armorPerLevel;
  return base + (safeLevel - 1) * perLevel;
}

export interface OutgoingDamageInput {
  rawDamage: number;
  forceCrit: boolean;
  hitType: 'basic' | 'skill' | 'echo';
  kind?: DamageKind;
  armorPenActive: boolean;
  attackerLevel?: number;
  attackerGear?:Partial<Record<IoniaGear,boolean|number>>;
  allowRandomCrit?: boolean;
  splitPhysicalMagic?: boolean;
  randomValue?: number;
  bot?: {
    champion: ChampionKind;
    level: number;
    passiveCd: number;
    shield: number;
    shieldTimer?: number;
    maxHp?: number;
    ireliaWHolding?: boolean;
    gearDefense?:number;
    doranShield?:boolean;
    currentHp?:number;
  };
  bypassShield?: boolean;
  /** Explicit target resistances for snapshotted campaign bosses. */
  targetResistance?: number;
  /** An ordinary physical basic with a separate non-critical magic on-hit. */
  bonusMagicDamage?: number;
  allowSkillMagicBonus?:boolean;
  bonusMagicResistance?: number;
  bonusPhysicalDamage?: number;
  bonusPhysicalResistance?: number;
}

export interface OutgoingDamageResult {
  finalDamage: number;
  isCrit: boolean;
  damageSplit?: PhysicalMagicDamageSplit;
  shieldAbsorbed: number;
  note: string;
}

/** Shared resistance curve. 390 resistance reaches the 75% mitigation cap. */
export const RESISTANCE_SCALE=130;
export const MAX_RESISTANCE_REDUCTION=.75;
export function resistanceDamageMultiplier(defense:number):number{
  const safe=Number.isFinite(defense)?Math.max(0,defense):0;
  return Math.max(1-MAX_RESISTANCE_REDUCTION,RESISTANCE_SCALE/(RESISTANCE_SCALE+safe));
}
export function damageAfterResistance(raw:number,defense:number):number{
  if(!Number.isFinite(raw)||raw<=0)return 0;
  return Math.max(1,Math.round(raw*resistanceDamageMultiplier(defense)));
}

function splitMixedBasicDamage(total:number,physicalShare:number):PhysicalMagicDamageSplit {
  const physical=Math.min(total,Math.max(0,Math.round(total*physicalShare)));
  return {physical,magic:total-physical};
}

/** Extra magic damage is part of ONE physical basic strike, never a second on-hit event. */
export interface MixedBasicMagic { damage:number; onResolved?:()=>void }

export function computeOutgoingDamage(input: OutgoingDamageInput): OutgoingDamageResult {
  const {
    rawDamage,
    forceCrit,
    hitType,
    kind = 'physical',
    armorPenActive,
    attackerLevel = 1,
    allowRandomCrit = true,
    splitPhysicalMagic = false,
    randomValue,
    bot,
    targetResistance,
    bypassShield = false,
  } = input;

  const critChance = armorPenActive ? Math.min(1, 0.5+getEquippedCritChanceBonus(input.attackerGear)) : getChampionCritChance(attackerLevel,input.attackerGear);
  const critRoll = allowRandomCrit ? (randomValue ?? Math.random()) : 1;
  const isCrit = kind !== 'true' && (forceCrit || (allowRandomCrit && hitType !== 'echo' && critRoll < critChance));
  let incoming = Math.round(rawDamage * (isCrit ? CRITICAL_DAMAGE_MULTIPLIER : 1) * (armorPenActive && kind !== 'true' ? 1.2 : 1));

  if ((bot || targetResistance!==undefined) && kind !== 'true') {
    // Mixed R keeps the same one-hit magic mitigation budget as the old R.
    const resistanceKind = splitPhysicalMagic ? 'magic' : kind;
    const resistance = (targetResistance??(bot?computePlayerDefense(bot.level,resistanceKind,bot.champion):0))+(bot?.gearDefense??0);
    incoming = damageAfterResistance(incoming,resistance);
  }

  let mixedPhysicalShare:number|undefined;
  const physicalBonus=hitType==='basic'&&kind!=='true'&&(input.bonusPhysicalDamage??0)>0
    ? damageAfterResistance(input.bonusPhysicalDamage!,input.bonusPhysicalResistance??(kind==='physical'?(targetResistance??(bot?computePlayerDefense(bot.level,'physical',bot.champion):0))+(bot?.gearDefense??0):0)):0;
  if(physicalBonus>0){
    if(kind==='magic')mixedPhysicalShare=physicalBonus/(incoming+physicalBonus);
    incoming+=physicalBonus;
  }
  if((hitType==='basic'||input.allowSkillMagicBonus)&&kind!=='true'&&(input.bonusMagicDamage??0)>0){
    const magic=bot||input.bonusMagicResistance!==undefined
      ? damageAfterResistance(input.bonusMagicDamage!,input.bonusMagicResistance??(bot?computePlayerDefense(bot.level,'magic',bot.champion):0))
      : Math.round(input.bonusMagicDamage!);
    if(kind==='physical'||kind==='crit')mixedPhysicalShare=incoming+magic>0?incoming/(incoming+magic):1;
    else if(mixedPhysicalShare!==undefined)mixedPhysicalShare=incoming*mixedPhysicalShare/(incoming+magic);
    incoming+=magic;
  }

  if (bot?.champion === 'irelia' && bot.ireliaWHolding && !(hitType === 'echo' && bypassShield)) {
    incoming = Math.round(incoming * ireliaWGuardMultiplier(hitType === 'echo' ? 'true' : kind));
  }

  if(bot?.doranShield&&!(hitType==='echo'&&bypassShield))incoming=Math.max(0,incoming-getDoranShieldReduction(incoming,bot.currentHp??0,bot.maxHp??0,kind==='true'));
  const shieldAbsorbed = bypassShield ? 0 : Math.min(incoming, bot?.shield ?? 0);
  const finalDamage = incoming - shieldAbsorbed;
  // Split only after resistance, rounding and the single shield resolution.
  const damageSplit = mixedPhysicalShare!==undefined
    ? splitMixedBasicDamage(finalDamage,mixedPhysicalShare)
    : splitPhysicalMagic
      ? { physical: Math.ceil(finalDamage / 2), magic: Math.floor(finalDamage / 2) }
      : undefined;

  return {
    finalDamage,
    isCrit,
    ...(damageSplit ? { damageSplit } : {}),
    shieldAbsorbed,
    note: shieldAbsorbed > 0 ? `Khiên chặn ${shieldAbsorbed}` : isCrit ? 'Chí mạng' : 'Thường',
  };
}

export interface IncomingDamageInput {
  rawAtk: number;
  hitType: 'basic' | 'skill';
  mode?: 'normal' | 'echo' | 'execute';
  kind?: DamageKind;
  defense: number;
  champion: ChampionKind;
  passiveCd: number;
  yoneShield: number;
  shieldTimer?: number;
  maxHp?: number;
  ireliaWHolding?: boolean;
  doranShield?: boolean;
  currentHp?: number;
  bridgeShield?: number;
  bonusMagicDamage?:number;
  allowSkillMagicBonus?:boolean;
  bonusMagicDefense?:number;
  bonusPhysicalDamage?:number;
  bonusPhysicalDefense?:number;
}

export interface IncomingDamageResult {
  mitigated: number;
  finalDamage: number;
  shieldAbsorbed: number;
  note: string;
  bridgeShieldAbsorbed?: number;
  damageSplit?:PhysicalMagicDamageSplit;
}

function hitTypeIsMixedBasic(input:IncomingDamageInput):boolean{
  return (input.hitType==='basic'||!!input.allowSkillMagicBonus)&&(input.mode??'normal')==='normal'&&
    input.kind!=='true'&&(input.bonusMagicDamage??0)>0;
}

export function computeIncomingDamage(input: IncomingDamageInput): IncomingDamageResult {
  const {
    rawAtk,
    mode = 'normal',
    kind = 'physical',
    defense,
    champion,
    yoneShield,
    ireliaWHolding = false,
  } = input;

  let mitigated = mode === 'normal' && kind !== 'true'
    ? damageAfterResistance(rawAtk,defense)
    : Math.round(rawAtk);
  let mixedPhysicalShare:number|undefined;
  const physicalBonus=input.hitType==='basic'&&mode==='normal'&&kind!=='true'&&(input.bonusPhysicalDamage??0)>0
    ? damageAfterResistance(input.bonusPhysicalDamage!,input.bonusPhysicalDefense??(kind==='physical'||kind==='crit'?defense:0)):0;
  if(physicalBonus>0){
    if(kind==='magic')mixedPhysicalShare=physicalBonus/(mitigated+physicalBonus);
    mitigated+=physicalBonus;
  }
  if(hitTypeIsMixedBasic(input)){
    const magic=damageAfterResistance(input.bonusMagicDamage!,input.bonusMagicDefense??0);
    if(kind==='physical'||kind==='crit')mixedPhysicalShare=mitigated+magic>0?mitigated/(mitigated+magic):1;
    else if(mixedPhysicalShare!==undefined)mixedPhysicalShare=mitigated*mixedPhysicalShare/(mitigated+magic);
    mitigated+=magic;
  }
  if (champion === 'irelia' && ireliaWHolding && mode !== 'execute') {
    mitigated = Math.round(mitigated * ireliaWGuardMultiplier(mode === 'echo' ? 'true' : kind));
  }

  let remaining = mitigated;
  let note = mode === 'execute' ? 'Kết liễu' : kind === 'crit' ? 'Chí mạng' : 'Trúng trực tiếp';
  let shieldAbsorbed = 0;
  let bridgeShieldAbsorbed = 0;
  const doranReduction = input.doranShield && mode !== 'execute'
    ? getDoranShieldReduction(remaining,input.currentHp ?? input.maxHp ?? 0,input.maxHp ?? 0,kind==='true'||mode==='echo')
    : 0;
  if (doranReduction > 0) {
    remaining -= doranReduction;
    note = `Khiên Doran -${doranReduction}`;
  }
  if (mode !== 'execute' && (input.bridgeShield ?? 0) > 0) {
    bridgeShieldAbsorbed = Math.min(remaining,input.bridgeShield!);
    remaining -= bridgeShieldAbsorbed;
  }
  const activeShield = yoneShield;
  if (mode !== 'execute' && activeShield > 0) {
    shieldAbsorbed = Math.min(remaining, activeShield);
    remaining -= shieldAbsorbed;
    note = doranReduction ? `${note} · Khiên -${shieldAbsorbed}` : `Khiên -${shieldAbsorbed}`;
  }

  return {
    mitigated,
    finalDamage: remaining,
    shieldAbsorbed,
    note,
    ...(bridgeShieldAbsorbed>0 ? {bridgeShieldAbsorbed} : {}),
    ...(mixedPhysicalShare!==undefined ? {damageSplit:splitMixedBasicDamage(remaining,mixedPhysicalShare)} : {}),
  };
}

export function tickChampionShield(
  shield: number, shieldTimer: number, passiveCd: number, dt: number,
  yasuoCooldown: number,
  preparedYasuoMaxHp?: number
): { shield: number; shieldTimer: number; passiveCd: number } {
  if (shieldTimer > 0) {
    if (shieldTimer > dt + 1e-9) return { shield, shieldTimer: shieldTimer - dt, passiveCd };
    // An unused R shield loses only the temporary bonus, not the prepared Flow.
    if (shield > 0 && preparedYasuoMaxHp !== undefined) return { shield: Math.max(1,Math.round(preparedYasuoMaxHp*YASUO_FLOW_SHIELD_RATIO)), shieldTimer: 0, passiveCd: 0 };
    return { shield: 0, shieldTimer: 0, passiveCd: Math.max(0, yasuoCooldown - Math.max(0, dt - shieldTimer)) };
  }
  return { shield, shieldTimer, passiveCd: Math.max(0, passiveCd - dt) };
}

export function pushDevLog(ctx: GameEngineContext, entry: Omit<DevDamageLogEntry, 'id' | 'timeSec'>): void {
  if (!ctx.dev.isDevMode) return;
  const sourceChampion=entry.sourceChampion??combatLogChampion(entry.sourceName);
  ctx.dev.damageLogs.unshift({
    ...entry,
    sourceChampion,
    targetChampion:entry.targetChampion??combatLogChampion(entry.targetName),
    action:entry.action??combatLogAction(entry.sourceName,entry.hitType,sourceChampion),
    id: ctx.dev.logUid++,
    timeSec: Number(ctx.time.toFixed(1)),
  });
  if (ctx.dev.damageLogs.length > DEV_COMBAT_LOG_LIMIT) {
    ctx.dev.damageLogs.length = DEV_COMBAT_LOG_LIMIT;
  }
}

export function addShake(ctx: GameEngineContext, intensity: number, duration: number): void {
  ctx.shakeIntensity = Math.max(ctx.shakeIntensity, intensity);
  ctx.shakeTimer = Math.max(ctx.shakeTimer, duration);
}

export function spawnBurst(ctx: GameEngineContext, x: number, y: number, color: string, count: number, speed: number): void {
  const visualOffsetY=ctx.effectOffsetAt?.(x,y)??0;
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = speed * (0.35 + Math.random() * 0.65);
    const maxLife = 0.28 + Math.random() * 0.25;
    ctx.particles.push({
      x,
      y,
      visualOffsetY,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      size: 2.2 + Math.random() * 2.8,
      color,
      alpha: 0.9,
      life: maxLife,
      maxLife,
      gravity: 280,
    });
  }
}

export function spawnFloatingText(
  ctx: GameEngineContext,
  x: number,
  y: number,
  text: string,
  color: string,
  scale = 1,
  critical = false,
  category: 'damage' | 'status' | 'info' = 'info'
): void {
  ctx.floatingTexts.push({
    x,
    y,
    visualOffsetY:ctx.effectOffsetAt?.(x,y)??0,
    vy: -52,
    text,
    color,
    scale,
    critical,
    category,
    life: 0.85,
    maxLife: 0.85,
  });
}

export function spawnDamageText(
  ctx: GameEngineContext,
  x: number,
  y: number,
  amount: number,
  kind: DamageKind,
  taken = false,
  critical = kind === 'crit'
): void {
  const scale = Math.min(1.95, 0.78 + Math.sqrt(amount) * 0.065);
  spawnFloatingText(ctx, x, y, `${taken ? '-' : ''}${amount}`, DAMAGE_COLORS[kind], scale, critical, 'damage');
}

export function knockupEnemy(ctx: GameEngineContext, e: EnemyEntity, duration=Q3_STUN_DURATION): void {
  if (e.dead || e.suspendedTimer > 0 || isYoneBotUntargetable(e)) return;

  e.knockedUpAt = ctx.time;
  e.airborneTimer = Math.max(e.airborneTimer, duration);
  e.vx = 0;
  // On its support Atakhan's smoke tail stays anchored. The knock-up
  // window still counts for interruption and Yasuo's follow-up.
  if (e.kind === ATAKHAN_LEGACY_KIND && e.onGround) e.vy = 0;
  else {
    e.vy = -Q3_KNOCKUP_SPEED;
    e.onGround = false;
  }
  e.aiState = 'patrol';
  e.aiTimer = 0;

  if (e.isDummy) {
    e.hitFlashTimer = 0.46;
  }
}

export function knockupDuelPlayer(ctx: GameEngineContext, duration=Q3_STUN_DURATION): void {
  const p = ctx.player;
  const unstoppable = ctx.getChampion() === 'yone' && (ctx.yone.action?.kind === 'r' || ctx.yone.action?.kind === 'eBack');
  if (p.hp <= 0 || unstoppable) return;
  ctx.yone.action = null;
  p.dashingTimer = p.attackAnimTimer = p.wAnimTimer = 0;
  p.onGround = false;
  p.vx = 0;
  p.vy = -Q3_KNOCKUP_SPEED;
  ctx.duelKnockup = Math.max(ctx.duelKnockup, duration);
  spawnFloatingText(ctx, p.x + p.w / 2, p.y - 44, 'HẤT TUNG!', '#a5f3fc', 0.92, false, 'status');
}

/** Percentage-health skills must use the finite practice HP pool, not the dummy's immortal sentinel. */
export function combatTargetMaxHp(target: Pick<EnemyEntity,'isDummy'|'maxHp'|'dummyHealth'>): number {
  const hp = target.isDummy ? target.dummyHealth?.maxHp ?? target.maxHp : target.maxHp;
  return Number.isFinite(hp) ? Math.max(0,hp) : 0;
}

export function damageEnemy(
  ctx: GameEngineContext,
  e: EnemyEntity,
  rawDamage: number,
  forceCrit: boolean,
  heavyImpact: boolean,
  skillLabel = 'Đánh',
  hitType: 'basic' | 'skill' | 'echo' = 'skill',
  kind: DamageKind = 'physical',
  onDeath?: (enemy: EnemyEntity) => void,
  bypassShield = false,
  { allowRandomCrit = true, splitPhysicalMagic = false, hitAudio = true, applyArmorPenBonus = true, ireliaPassive, mixedBasicMagic, reflected=false, aura=false, thornStrike,itemActive=false,onLanded }:
    { allowRandomCrit?: boolean; splitPhysicalMagic?: boolean; hitAudio?: boolean; applyArmorPenBonus?: boolean; ireliaPassive?: IreliaPassiveCast | 'basic'; mixedBasicMagic?:MixedBasicMagic; reflected?:boolean; aura?:boolean; thornStrike?:ThornStrike;itemActive?:boolean;onLanded?:()=>void } = {}
): number {
  if(ctx.dev.practice&&(ctx.dev.practiceEnding||ctx.player.hp<=0))return 0;
  // Reject invalid damage rather than contaminating stats, health, or damage text.
  if (!Number.isFinite(rawDamage) || isYoneBotUntargetable(e) || (e.bot?.champion==='zed'&&(e.bot.zed?.invulnerableUntil??0)>ctx.time)) return 0;
  if (shadowSceneLocked(ctx)) return 0;
  if(!reflected&&!aura&&e.bot?.champion==='xinzhao'&&xinRBlocks(e,ctx.player,e.bot.ionian?.visual.xin?.rRemaining)){spawnFloatingText(ctx,e.x+e.w/2,e.y-24,'BÁN NGUYỆT · CHẶN','#fde68a',.65);pushDevLog(ctx,{sourceName:CHAMPION_NAMES[ctx.getChampion()]+' ('+skillLabel+')',targetName:e.name,sourceChampion:ctx.getChampion(),targetChampion:'xinzhao',direction:'outgoing',hitType:hitType==='basic'?'basic':'skill',damageKind:kind,hpDamage:0,shieldAbsorbed:0,rawDamage:Math.round(rawDamage),finalDamage:0,note:'Chặn bởi Bán Nguyệt Thương (ngoài vòng)'});return 0;}
  let bonusPhysicalDamage=hitType==='basic'&&kind!=='true'?getEquippedBasicHitPhysicalBonus(ctx.save.ioniaGear):0;
  revealIxtalBrush(ctx);
  if (e.bridgeSkirmish && (!ctx.bridgeAssist?.opened || bridgeCinematicLocked(ctx.bridgeAssist))) return 0;
  if (hitType === 'basic' && !!e.bot && ctx.enemies.some(guard => !guard.dead && guard.bot?.champion === 'shen' &&
      guard.bot.ionian && shenRefugeProtects(guard.bot.ionian.visual,e,ctx.time,guard))) {
    if (!soundFX.playIonianImpact('shen', 'wHit')) soundFX.playBlockProjectile();
    spawnFloatingText(ctx, e.x + e.w / 2, e.y - 14, 'BẢO HỘ · CHẶN', '#93c5fd', .75);
    pushDevLog(ctx,{sourceName:CHAMPION_NAMES[ctx.getChampion()]+' ('+skillLabel+')',targetName:e.name,sourceChampion:ctx.getChampion(),targetChampion:e.bot?.champion,direction:'outgoing',hitType:'basic',damageKind:kind,hpDamage:0,shieldAbsorbed:0,rawDamage:Math.round(rawDamage+bonusPhysicalDamage+(mixedBasicMagic?.damage??0)),finalDamage:0,note:e.bot?.champion==='shen'&&e.bot.ionian&&shenSoloRefugeRemaining(e.bot.ionian.visual,ctx.time)>0?'Chặn hoàn toàn bởi Nhất Thống (R solo)':'Chặn hoàn toàn bởi Bảo Hộ (W)'});
    return 0;
  }
  const deadMansBonus=hitType==='basic'&&kind!=='true'&&rawDamage>0?deadMansHit(ctx.player,ctx.save.ioniaGear,playerBonusDefense(ctx,'physical')):0;
  bonusPhysicalDamage+=deadMansBonus;
  const krakenAttack=hitType==='basic'&&kind!=='true'&&rawDamage>0&&krakenEquipped(ctx.save.ioniaGear);
  if(krakenAttack)bonusPhysicalDamage+=krakenHitDamage(ctx.save.ioniaGear,ctx.krakenHits,e.dummyHealth?.hp??e.hp,e.dummyHealth?.maxHp??e.maxHp,!e.isBoss&&isChampionTarget(e));
  const twilightAttack=hitType==='basic'&&kind!=='true'&&rawDamage>0?twilightPhase(ctx.save.ioniaGear,ctx.twilightBow):undefined;
  const twilightMagic=twilightAttack==='dark'?TWILIGHT_DARK_DAMAGE:0;
  const guinsooAttack=hitType==='basic'&&kind!=='true'&&rawDamage>0&&guinsooEquipped(ctx.save.ioniaGear);
  const guinsooMagic=guinsooAttack?guinsooHitDamage(ctx.save.ioniaGear,ctx.guinsoo,ctx.time):0;
  const witsMagic=hitType==='basic'&&kind!=='true'&&rawDamage>0?getWitsEndHitDamage(ctx.save.ioniaGear,computeChampionStats(ctx.save.level,ctx.getChampion(),ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks).magicPower):0;
  const nashorMagic=hitType==='basic'&&kind!=='true'&&rawDamage>0?getNashorHitDamage(ctx.save.ioniaGear,computeChampionStats(ctx.save.level,ctx.getChampion(),ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks).magicPower):0;
  const slingshotMagic=hitType==='basic'&&kind!=='true'&&rawDamage>0?slingshotHitDamage(ctx.save.ioniaGear,ctx.slingshotReadyAt,ctx.time,computeChampionStats(ctx.save.level,ctx.getChampion(),ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks).magicPower):0;
  const revolverMagic=!reflected&&!aura&&!itemActive&&kind!=='true'&&rawDamage>0?hextechProcDamage(ctx.save.ioniaGear,ctx.player,ctx.save.level,ctx.time,hitType):0;
  const itemShield=eclipseShield(e.bot?.devGear?.gear,e.bot?.devGear?.eclipse,ctx.time);
  const result = computeOutgoingDamage({
    rawDamage:hitType==='skill'&&!reflected&&!aura&&!itemActive?rawDamage*bootSkillDamageScale(ctx,e.isBoss):rawDamage,
    forceCrit,
    hitType,
    kind,
    armorPenActive: applyArmorPenBonus && ctx.player.armorPenTimer > 0,
    attackerLevel: ctx.save.level,
    attackerGear:ctx.save.ioniaGear,
    allowRandomCrit,
    splitPhysicalMagic,
    targetResistance:splitPhysicalMagic||kind==='magic'?e.magicResist:e.armor,
    bonusPhysicalDamage,
    bonusPhysicalResistance:e.bot?(e.armor??computePlayerDefense(e.bot.level,'physical',e.bot.champion))+botGearDefense(e,ctx.time,'physical'):e.armor,
    allowSkillMagicBonus:revolverMagic>0,
    bonusMagicDamage:(mixedBasicMagic?.damage??0)+slingshotMagic+revolverMagic+twilightMagic+nashorMagic+witsMagic+guinsooMagic,
    bonusMagicResistance:(mixedBasicMagic||slingshotMagic||revolverMagic||twilightMagic||nashorMagic||witsMagic||guinsooMagic)&&e.bot
      ? (e.magicResist??computePlayerDefense(e.bot.level,'magic',e.bot.champion))+botGearDefense(e,ctx.time,'magic')
      : e.magicResist,
    bot: e.bot ? { ...e.bot, shield:e.bot.shield+itemShield,maxHp: e.maxHp,currentHp:e.hp,gearDefense:botGearDefense(e,ctx.time,splitPhysicalMagic?'magic':kind==='crit'?'physical':kind),doranShield:botGearShield(e), ireliaWHolding: e.bot.ionian?.visual.ireliaWHold !== undefined &&
      !(e.airborneTimer > 0 || e.suspendedTimer > 0 || e.stunnedUntilLanding || (e.stunTimer ?? 0) > 0) } : undefined,
    bypassShield,
  });

  if (!Number.isFinite(result.finalDamage) || !Number.isFinite(result.shieldAbsorbed)) return 0;
  let thornProc:ThornItem|undefined;
  if(result.finalDamage+result.shieldAbsorbed>0){if(!reflected&&!aura){if(!e.isDummy&&!e.dead&&e.hp>0){const shellP=armAdaptiveShell(ctx.player,ctx.save.ioniaGear,ctx.time),shellE=armAdaptiveShell(e,e.bot?.devGear?.gear,ctx.time);if(shellP||shellE)ctx.hudVitalDirty=true;}if(isDespairTarget(e)){const pDespair=armDespair(ctx.player,ctx.save.ioniaGear,ctx.time),eDespair=armDespair(e,e.bot?.devGear?.gear,ctx.time);if(pDespair||eDespair)ctx.hudVitalDirty=true;}}if(!reflected&&!aura&&!e.dead&&e.hp>0&&(thornProc=claimThornProc(e.bot?.devGear?.gear,e,thornStrike))){applyGrievousWounds(e.bot?.devGear?.gear,ctx.player,ctx.time,true);armThornReaction(e,e.bot?.devGear?.gear,ctx.time);ctx.hudVitalDirty=true;}
    mixedBasicMagic?.onResolved?.();onLanded?.();if(revolverMagic){armHextech(ctx.player,ctx.time,ctx.dev.isDevMode&&!ctx.dev.practice&&ctx.dev.noCooldown?0:HEXTECH_SHARED_CD);ctx.hudVitalDirty=true;}if(deadMansBonus){consumeDeadMansPlate(ctx.player,ctx.time);ctx.hudVitalDirty=true;}if(guinsooAttack){ctx.guinsoo=guinsooLanded(ctx.save.ioniaGear,ctx.guinsoo,ctx.time);ctx.hudVitalDirty=true;}if(krakenAttack){ctx.krakenHits=krakenNextCount(ctx.krakenHits);ctx.hudVitalDirty=true;}if(twilightAttack){ctx.twilightBow=twilightHit(ctx.save.ioniaGear,ctx.twilightBow,ctx.time);ctx.hudVitalDirty=true;}if(slingshotMagic){ctx.slingshotReadyAt=ctx.time+SLINGSHOT_COOLDOWN;e.slingshotSlowUntil=Math.max(e.slingshotSlowUntil??0,ctx.time+SLINGSHOT_SLOW_SECONDS*crowdControlScale(e.bot?.devGear?.gear));ctx.hudVitalDirty=true;}}
  if (e.bot) {
    const champAbsorbed=absorbEclipse(e.bot.devGear?.eclipse,itemShield,result.shieldAbsorbed);
    if (e.bot.champion === 'yasuo' && champAbsorbed > 0) {
      if (e.resource?.kind==='rage') e.resource.current=0;
      if (e.bot.shieldTimer <= 0) e.bot.shieldTimer = YASUO_FLOW_SHIELD_WINDOW;
    }
    e.bot.shield -= champAbsorbed;
  }
  if(!bypassShield&&e.bot&&!e.dead&&e.hp>0){
    const oldShieldUntil=e.arcaneOri?.shieldUntil;
    const absorbed=absorbOriShield(e,e.bot.devGear?.gear,ctx.time,e.maxHp,result.finalDamage,true,false,result.finalDamage+result.shieldAbsorbed);
    if(e.arcaneOri?.shieldUntil!==oldShieldUntil&&e.arcaneOri?.shieldUntil!>ctx.time){ctx.hudVitalDirty=true;spawnFloatingText(ctx,e.x+e.w/2,e.y-34,`ORI +${Math.round(e.maxHp*.08)} KHIÊN`,'#67e8f9',.85,false,'status');}
    if(absorbed>0){result.finalDamage-=absorbed;result.shieldAbsorbed+=absorbed;result.note+=' · Cầu Ori -'+absorbed;ctx.hudVitalDirty=true;if(result.damageSplit)result.damageSplit=splitMixedBasicDamage(result.finalDamage,(result.damageSplit.physical)/(Math.max(1,result.finalDamage+absorbed)));}
  }
  const hpFloor = e.bridgeSkirmish && ctx.bridgeAssist?.enemy === e ? bridgePhaseHpFloor(ctx.bridgeAssist) : 0;
  const postShieldDamage = hpFloor > 0 ? Math.min(result.finalDamage, Math.max(0,e.hp-hpFloor)) : result.finalDamage;
  const vow=deferVowDamage(e,e.bot?.devGear?.gear,postShieldDamage,{name:CHAMPION_NAMES[ctx.getChampion()]+' ('+skillLabel+')',champion:ctx.getChampion()},!(hitType==='echo'&&bypassShield)&&!e.isDummy);
  const dmg=vow.immediate;
  if(e.bot&&!e.dead&&!bypassShield)recordOriHit(e,e.bot.devGear?.gear,ctx.time,Math.min(dmg,e.hp));
  if((vow.deferred>0||mixedBasicMagic||slingshotMagic||revolverMagic||twilightMagic||nashorMagic||witsMagic||guinsooMagic||bonusPhysicalDamage)&&result.damageSplit&&dmg!==result.finalDamage){
    result.damageSplit=splitMixedBasicDamage(dmg,result.finalDamage>0?result.damageSplit.physical/result.finalDamage:1);
  }
  if (dmg > 0 && ireliaPassive && ctx.getChampion() === 'irelia' && ctx.allyChampion) {
    recordIreliaPassiveHit(ctx.allyChampion,ireliaPassive,e.isBoss || isChampionTarget(e));
  }
  if (!e.isDummy && !e.dead && (dmg > 0 || result.shieldAbsorbed > 0) &&
      (!ctx.dev.isDevMode || ctx.dev.enemyAiActive)) {
    if (e.isBoss) e.bossEngaged = true;
    if (e.bot) e.botEngaged = true;
  }
  // Shield absorption was applied once above.
  if (!reflected&&!aura&&ctx.getChampion() === 'zed' && e.zedMark && dmg > 0) e.zedMark.recordedDamage += e.isDummy ? dmg : Math.min(dmg, e.hp);
  if (e.isBoss && !ctx.dev.isDevMode && (dmg > 0 || result.shieldAbsorbed > 0)) e.bossEngaged = true;
  if (!e.isDummy && (dmg > 0 || result.shieldAbsorbed > 0)) ctx.hudVitalDirty = true;
  if (!reflected&&!aura&&ctx.yone.spirit) {
    const dealt = e.isDummy ? dmg : Math.min(dmg, e.hp);
    const totals = ctx.yone.spirit.damage;
    if (dealt > 0 && !totals.has(e)) soundFX.playYoneGameSfx('eMark');
    totals.set(e, (totals.get(e) ?? 0) + dealt);
  }

  if (ctx.dev.isDevMode) {
    ctx.dev.lastDamageDealt = dmg;
    ctx.dev.totalDamageDealt += dmg;
    pushDevLog(ctx, {
      sourceName: `${CHAMPION_NAMES[ctx.getChampion()]} (${skillLabel})`,
      targetName: e.name,
      sourceChampion:ctx.getChampion(),targetChampion:e.bot?.champion, direction:'outgoing',damageKind:kind,
      hpDamage:combatLogHpDamage(dmg,e.isDummy?(e.dummyHealth?.hp??Infinity):e.hp,ctx.dev.godMode&&e.bot&&!e.isDummy?1:0),shieldAbsorbed:result.shieldAbsorbed,
      hitType: hitType === 'basic' ? 'basic' : 'skill',
      rawDamage: Math.round(rawDamage+bonusPhysicalDamage+(mixedBasicMagic?.damage??0)+slingshotMagic+revolverMagic+twilightMagic+nashorMagic+witsMagic+guinsooMagic),
      finalDamage: dmg,
      ...(result.damageSplit ? { damageSplit: result.damageSplit } : {}),
      note: (result.damageSplit
        ? `${result.isCrit ? 'Chí mạng' : 'Thường'} · ${result.damageSplit.physical} vật lý + ${result.damageSplit.magic} phép` +
          (result.shieldAbsorbed > 0 ? ` · ${result.note}` : '')
        : result.note)+(vow.deferred>0?' · Hoãn '+vow.deferred+' HP qua Lời Thề Hiệp Sĩ':''),
    });
  }

  e.hitFlashTimer = e.isDummy ? 0.46 : 0.12;
  if(dmg>0&&e.bot?.champion==='xinzhao'&&e.bot.ionian)e.bot.ionian.visual.hurtAnimTimer=.36;
  if(dmg>0&&e.bot?.champion==='yunara'&&e.bot.ionian)e.bot.ionian.visual.hurtAnimTimer=YUNARA_HURT_DURATION;
  if (hitAudio) {
    const cue = ctx.getChampion() === 'yasuo' ? yasuoImpactCue(skillLabel, hitType, result.isCrit,
      e.kind === 'sand_sentinel' ? 'stone' : e.kind === 'noxus_trooper' ? 'metal' : 'flesh') : undefined;
    const champion = ctx.getChampion();
    const impact = isIonianAudioChampion(champion) && hitType !== 'echo'
      ? ionianImpactCue(skillLabel, hitType === 'basic') : undefined;
    if (!(impact && isIonianAudioChampion(champion) && soundFX.playIonianImpact(champion, impact)) &&
        (!cue || !soundFX.playYasuoSfx(cue))) soundFX.playHit(heavyImpact || result.isCrit);
  }

  if (dmg > 0) {
    const x = e.x + e.w / 2 + (Math.random() - 0.5) * 20;
    if (result.damageSplit) {
      const { physical, magic } = result.damageSplit;
      if(physical>0)spawnDamageText(ctx, magic > 0 ? x - 22 : x, e.y - 6, physical, hitType==='basic'&&kind!=='magic'&&result.isCrit?'crit':'physical', false, (hitType!=='basic'||kind!=='magic')&&result.isCrit);
      if (magic > 0) spawnDamageText(ctx, x + 22, e.y - 16, magic, 'magic', false, (hitType!=='basic'||kind==='magic')&&result.isCrit);
    } else {
      spawnDamageText(ctx, x, e.y - 6, dmg, result.isCrit && kind !== 'magic' ? 'crit' : kind, false, result.isCrit);
    }
  }
  spawnBurst(ctx, e.x + e.w / 2, e.y + e.h * 0.45, result.isCrit ? '#5eead4' : '#e2e8f0', result.isCrit ? 10 : 6, 150);

  // Omnivamp uses the full post-mitigation strike before the target's shield.
  // A training dummy, absorbed damage and overkill still count; instant executes do not.
  if (!reflected&&!aura&&!e.dead && !(hitType==='echo' && bypassShield)) {
    if (result.finalDamage+result.shieldAbsorbed>0) {
      if((!e.isDummy||ctx.dev.isDevMode)&&ctx.player.hp>0&&hitType!=='echo'&&(kind==='physical'||kind==='crit'||splitPhysicalMagic||bonusPhysicalDamage>0)){
        ctx.eclipse=procEclipse(ctx.save.ioniaGear,ctx.eclipse,ctx.time,ctx.player.maxHp,result.finalDamage+result.shieldAbsorbed);ctx.hudVitalDirty=true;
      }
      armDoranRing(ctx);
    }
    const heal=getOmnivampHeal(dmg+result.shieldAbsorbed,ctx.player.hp,ctx.player.maxHp,(ioniaGearBonus(ctx.save.ioniaGear).omnivamp+bootOmnivamp(ctx))*healingScale(ctx.player,ctx.time));
    if (heal>0) {ctx.player.hp=Math.min(ctx.player.maxHp,ctx.player.hp+heal);ctx.hudVitalDirty=true;}
  }
  const reflectAfterHit=()=>{if(thornProc!=='thornmail'||e.dead||e.hp<=0||ctx.player.hp<=0||dmg+result.shieldAbsorbed<=0)return;const raw=thornReflection(e.bot?.devGear?.gear,botGearDefense(e,ctx.time,'physical'));if(raw>0)damagePlayer(ctx,raw,'skill',e.name+' · Giáp Gai','normal','magic',false,true,undefined,true,e,undefined,true);};
  if (e.isDummy) {
    if (e.dummyHealth && dmg > 0) {
      e.dummyHealth.hp = Math.max(0, e.dummyHealth.hp - dmg);
      e.dummyHealth.recoveryTimer = 1;
    }
    return dmg;
  }

  if (ctx.dev.isDevMode && ctx.dev.godMode && e.bot) {
    const before=e.hp;
    e.hp = Math.max(1, e.hp - dmg);
    if(!aura)botHelmetHit(e,ctx.time,before-e.hp);
    reflectAfterHit();
    return dmg;
  }

  if (e.bridgeSkirmish && dmg > 0 && ctx.bridgeAssist) ctx.bridgeAssist.contributed = true;
  if(ctx.shadowEncounter?.enemy===e){
    e.hp=Math.max(1,e.hp-dmg);
    if(e.hp<=e.maxHp*.12)beginShadowRescue(ctx);else reflectAfterHit();
    return dmg;
  }
  e.hp -= dmg;
  if(!aura)botHelmetHit(e,ctx.time,dmg);
  if (heavyImpact) {
    ctx.hitstopTimer = Math.max(ctx.hitstopTimer, 0.042);
    addShake(ctx, 5.5, 0.15);
  }

  if ((e.hp <= 0 || (e.bridgeSkirmish && e.hp <= 100)) && onDeath) {
    onDeath(e);
  }else reflectAfterHit();
  return dmg;
}

/** A hit starts one non-refreshing 5s recovery interval. */
export function armDoranRing(ctx:GameEngineContext):void {
  const resource=ctx.player.resource;
  if(!isIoniaGearEquipped(ctx.save.ioniaGear,'doranRing')||ctx.player.hp<=0||!resource||
     resource.kind!=='mana'||ctx.doranRingRecovery)return;
  ctx.doranRingRecovery={remaining:DORAN_RING_INTERVAL,kind:resource.kind};
}

export function tickDoranRing(ctx:GameEngineContext,dt:number):void {
  const pending=ctx.doranRingRecovery,resource=ctx.player.resource;
  if(!pending)return;
  if(!isIoniaGearEquipped(ctx.save.ioniaGear,'doranRing')||ctx.player.hp<=0||!resource||resource.kind!==pending.kind){
    ctx.doranRingRecovery=undefined;return;
  }
  pending.remaining-=Math.max(0,dt);
  if(pending.remaining>1e-8)return;
  ctx.doranRingRecovery=undefined;
  const before=resource.current;
  changeResource(resource,DORAN_RING_RESTORE);
  if(resource.current>before)ctx.hudVitalDirty=true;
}

// Debt ticks directly subtract true HP loss without rerunning damage or item procs.
export function tickPlayerVowDebt(ctx:GameEngineContext,dt:number):void{
 const p=ctx.player;if(ctx.gameState!=='PLAYING'||ctx.dev.practiceEnding||p.hp<=0)return;
 for(const tick of tickVowDebt(p,dt)){
   const lost=Math.min(tick.amount,Math.max(0,p.hp-(ctx.dev.isDevMode&&ctx.dev.godMode?1:0)));
   if(lost<=0)continue;
   p.hp-=lost;ctx.hudVitalDirty=true;
   spawnDamageText(ctx,p.x+p.w/2,p.y-14,lost,'true',true,false);
   if(ctx.dev.isDevMode){ctx.dev.lastDamageTaken=lost;ctx.dev.totalDamageTaken+=lost;}
   pushDevLog(ctx,{sourceName:tick.source.name+' · Hy Sinh Xứng Đáng',targetName:CHAMPION_NAMES[ctx.getChampion()],sourceChampion:tick.source.champion,targetChampion:ctx.getChampion(),direction:'incoming',hitType:'skill',damageKind:'true',hpDamage:lost,shieldAbsorbed:0,rawDamage:0,finalDamage:lost,note:'Sát thương đã hoãn · Lời Thề Hiệp Sĩ'});
   if(ctx.shadowEncounter?.phase==='fight'&&p.hp<=p.maxHp*.15){beginShadowRescue(ctx);break;}
   if(p.hp<=0){p.hp=0;p.vowDebt=undefined;break;}
 }
}
export function tickEnemyVowDebt(ctx:GameEngineContext,e:EnemyEntity,dt:number):void{
 if(ctx.gameState!=='PLAYING'||ctx.dev.practiceEnding||e.dead||e.hp<=0)return;
 for(const tick of tickVowDebt(e,dt)){
  const lost=Math.min(tick.amount,Math.max(0,e.hp-(ctx.dev.isDevMode&&ctx.dev.godMode&&e.bot?1:0)));
  if(lost<=0)continue;
  e.hp-=lost;ctx.hudVitalDirty=true;
  spawnDamageText(ctx,e.x+e.w/2,e.y-14,lost,'true',false,false);
  if(ctx.dev.isDevMode){ctx.dev.lastDamageDealt=lost;ctx.dev.totalDamageDealt+=lost;}
  pushDevLog(ctx,{sourceName:tick.source.name+' · Hy Sinh Xứng Đáng',targetName:e.name,sourceChampion:tick.source.champion,targetChampion:e.bot?.champion,direction:'outgoing',hitType:'skill',damageKind:'true',hpDamage:lost,shieldAbsorbed:0,rawDamage:0,finalDamage:lost,note:'Sát thương đã hoãn · Lời Thề Hiệp Sĩ'});
  if(e.hp<=0){e.hp=0;e.vowDebt=undefined;handleEnemyDeath(ctx,e);break;}
 }
}
export function resetPlayerCombatState(
  ctx: GameEngineContext,
  { keepVy = false, keepDefeatTimer = false }: { keepVy?: boolean; keepDefeatTimer?: boolean } = {}
): void {
  const p = ctx.player;
  ctx.doranRingRecovery=undefined;

  ctx.eclipse=undefined;ctx.slingshotReadyAt=undefined;ctx.twilightBow=undefined;ctx.krakenHits=0;ctx.guinsoo=undefined;ctx.player.grievousUntil=undefined;ctx.player.grievousThornmailUntil=undefined;ctx.player.hpRegenTickTimer=0;ctx.player.vowDebt=undefined;ctx.player.deadMansCharge=0;ctx.player.deadMansConsumedAt=undefined;ctx.player.immolate=undefined;ctx.player.despair=undefined;ctx.player.despairPulseAt=undefined;ctx.player.adaptiveShell=undefined;ctx.slingshotSlowUntil=undefined;
  ctx.bootProc=undefined;
  clearOriTransient(p);p.arcaneHandFlight=undefined;if(!keepDefeatTimer){p.arcaneOri=undefined;p.arcaneHandReadyAt=undefined;}
  p.hextechVolley=undefined;p.hextechSlow=undefined;if(!keepDefeatTimer){p.hextechReadyAt=undefined;p.hextechCooldownMax=undefined;}
  p.vx = 0;
  if (!keepVy) p.vy = 0;
  p.dashingTimer = 0;
  p.dashVx = 0;
  p.wAnimTimer = 0;
  p.attackAnimTimer = 0;
  p.basicAttackCooldown = 0;
  p.ultTimer = 0;
  p.ultSlashStep = 0;
  p.ultTargets = [];
  p.armorPenTimer = 0;
  p.qStacks = 0;
  p.qStackTimer = 0;
  p.q3ReadyFadeTimer = 0;
  p.cdQ = 0;
  p.cdW = 0;
  p.cdE = 0;
  p.cdR = 0;
  p.passiveCd = 0;
  p.hpPotionCooldown = 0;
  p.manaPotionRegen = 0;
  p.manaPotionCooldown=p.manaPotionRegenTickTimer=p.manaPotionRegenMaxDuration=0;
  p.hpPotionRegenTimer = 0;
  p.hpPotionRegenMaxDuration = 0;
  p.hpPotionRegenTickTimer = 0;
  p.hitFlashTimer = 0;
  p.invulnTimer = 0;
  p.dropThroughTimer = 0;
  p.afterimages = [];
  if (!keepDefeatTimer) p.defeatTimer = 0;

  ctx.yone.action = null;
  ctx.yone.spirit = null;
  ctx.yone.shield = 0;
  ctx.yone.shieldTimer = 0;
  if (p.resource?.kind==='rage') p.resource.current=0;
  ctx.yone.nextSlashRight = false;
  ctx.yone.q3Recovery = 0;
  resetAllyChampionState(ctx.allyChampion);

  ctx.duelKnockup = 0;
  ctx.dariusSlowUntil=0;
  ctx.duelStunTimer = 0;
  ctx.duelStunnedUntilLanding = false;
  ctx.coyoteTimer = 0;
  ctx.jumpBufferTimer = 0;

  if (ctx.tornadoes.length > 0) {
    ctx.tornadoes = ctx.tornadoes.filter((t) => Boolean(t.owner));
  }
  if (ctx.windWalls.length > 0) {
    ctx.windWalls = ctx.windWalls.filter((w) => Boolean(w.owner));
  }
  if (ctx.projectiles.length > 0) {
    ctx.projectiles = ctx.projectiles.filter((proj) => !proj.fromPlayer);
  }
  if (ctx.slashArcs.length > 0) {
    ctx.slashArcs = [];
  }
  if (ctx.bridgeAssist) {
    ctx.bridgeAssist.guardUntil = 0;
    ctx.bridgeAssist.guardHp = 0;
  }
}

export function damageDevBotPlayer(ctx:GameEngineContext,source:EnemyEntity,...args: [
 rawAtk:number,hitType?:'basic'|'skill',sourceName?:string,mode?:'normal'|'echo'|'execute',kind?:DamageKind,
 critical?:boolean,sameStrike?:boolean,ionianAudio?:{champion:IonianAudioChampion;impact:IonianImpactCue},periodic?:boolean,mixedBasicMagic?:MixedBasicMagic,thornStrike?:ThornStrike
]):number|null{
 return damagePlayer(ctx,args[0],args[1],args[2],args[3],args[4],args[5],args[6],args[7],args[8],source,args[9],false,false,args[10]);
}
export function damagePlayer(
  ctx: GameEngineContext,
  rawAtk: number,
  hitType: 'basic' | 'skill' = 'basic',
  sourceName = 'Kẻ địch',
  mode: 'normal' | 'echo' | 'execute' = 'normal',
  kind: DamageKind = 'physical',
  critical = kind === 'crit',
  sameStrike = false,
  ionianAudio?: { champion: IonianAudioChampion; impact: IonianImpactCue },
  periodic = false,
  source?:EnemyEntity,
  mixedBasicMagic?:MixedBasicMagic,
  reflected=false,
  aura=false,
  thornStrike?:ThornStrike,
  itemActive=false,
  onLanded?:()=>void,
): number | null {
  const p = ctx.player;
  const champ = ctx.getChampion();
  if (shadowSceneLocked(ctx)||bridgeCinematicLocked(ctx.bridgeAssist)) return null;
  if(isYonePlayerUntargetable(champ,ctx.yone.action)) return null;
  if(champ==='xinzhao'&&source?.bot&&mode!=='execute'&&!reflected&&!aura&&xinRBlocks(p,source,ctx.allyChampion.xin?.rRemaining)){spawnFloatingText(ctx,p.x+p.w/2,p.y-24,'BÁN NGUYỆT · CHẶN','#fde68a',.65);pushDevLog(ctx,{sourceName,targetName:CHAMPION_NAMES[champ],sourceChampion:source.bot.champion,targetChampion:champ,direction:'incoming',hitType,damageKind:kind,hpDamage:0,shieldAbsorbed:0,rawDamage:Math.round(rawAtk),finalDamage:0,note:'Chặn bởi Bán Nguyệt Thương (ngoài vòng)'});return null;}
  const unstoppable = champ === 'yone' && (ctx.yone.action?.kind === 'r' || ctx.yone.action?.kind === 'eBack');
  if (ctx.dev.practiceEnding || p.hp <= 0 || (p.invulnTimer > 0 && !unstoppable && !sameStrike) || ctx.gameState !== 'PLAYING') return null;

  let bonusPhysicalDamage=hitType==='basic'&&mode==='normal'&&kind!=='true'?getEquippedBasicHitPhysicalBonus(source?.bot?.devGear?.gear):0;
  const assist = ctx.bridgeAssist;
  const shenAlly=assist?.opened?assist.allies?.shen:undefined;
  if (((champ === 'shen' && shenRefugeProtects(ctx.allyChampion,p,ctx.time,p)) || (shenAlly&&!shenAlly.defeated&&shenAlly.brain&&shenRefugeProtects(shenAlly.brain.visual,p))) && hitType === 'basic' && mode === 'normal') {
    if (!soundFX.playIonianImpact('shen', 'wHit')) soundFX.playBlockProjectile();
    spawnFloatingText(ctx, p.x + p.w / 2, p.y - 22, 'BẢO HỘ · CHẶN', '#93c5fd', 0.85);
    pushDevLog(ctx,{sourceName,targetName:CHAMPION_NAMES[champ],sourceChampion:source?.bot?.champion??ionianAudio?.champion,targetChampion:champ,direction:'incoming',hitType:'basic',damageKind:kind,hpDamage:0,shieldAbsorbed:0,rawDamage:Math.round(rawAtk+bonusPhysicalDamage+(mixedBasicMagic?.damage??0)),finalDamage:0,note:champ==='shen'&&shenSoloRefugeRemaining(ctx.allyChampion,ctx.time)>0?'Chặn hoàn toàn bởi Nhất Thống (R solo)':'Chặn hoàn toàn bởi Bảo Hộ (W)'});
    return 0;
  }
  const doranShield = isIoniaGearEquipped(ctx.save.ioniaGear,'doran') && ctx.save.level >= 3;
  const guarded = assist && !assist.enemy.dead && sourceName===assist.enemy.name && ctx.time<assist.guardUntil && assist.guardHp>0;
  // Preserve legacy guard behavior for players without Doran; with it, resolve
  // the structural guard after the passive reduction just like the champion shield.
  if (guarded && (!doranShield || mode==='execute')) {
    const blocked = Math.min(rawAtk, assist.guardHp);
    assist.guardHp -= blocked;
    rawAtk -= blocked;
    spawnFloatingText(ctx, p.x + p.w / 2, p.y - 22, (assist.guardSource==='karma'?'KARMA':'SHEN')+' · CHẶN ĐÒN', '#93c5fd', .7);
    if (rawAtk <= 0) return 0;
  }
  if(!reflected&&!aura&&!itemActive&&hitType==='skill'&&mode==='normal')rawAtk*=botSkillDamageScale(source);
  const resistanceKind = kind === 'crit' ? 'physical' : kind;
  const guardingIrelia=champ === 'irelia' && ctx.allyChampion?.ireliaWHold !== undefined &&
    !(ctx.duelKnockup > 0 || ctx.duelStunnedUntilLanding || (ctx.duelStunTimer ?? 0) > 0 || (ctx.duelRoot ?? 0) > 0);
  const slingshotState=source?.bot?.devGear;
  const deadMansBonus=hitType==='basic'&&mode==='normal'&&kind!=='true'&&rawAtk>0&&source?deadMansHit(source,slingshotState?.gear,botGearDefense(source,ctx.time,'physical')):0;
  bonusPhysicalDamage+=deadMansBonus;
  const krakenAttack=hitType==='basic'&&mode==='normal'&&kind!=='true'&&rawAtk>0&&krakenEquipped(slingshotState?.gear);
  if(krakenAttack)bonusPhysicalDamage+=krakenHitDamage(slingshotState?.gear,slingshotState?.krakenHits,p.hp,p.maxHp,true);
  const twilightAttack=hitType==='basic'&&mode==='normal'&&kind!=='true'&&rawAtk>0?twilightPhase(slingshotState?.gear,slingshotState?.twilightBow):undefined;
  const twilightMagic=twilightAttack==='dark'?TWILIGHT_DARK_DAMAGE:0;
  const guinsooAttack=hitType==='basic'&&mode==='normal'&&kind!=='true'&&rawAtk>0&&guinsooEquipped(slingshotState?.gear);
  const guinsooMagic=guinsooAttack?guinsooHitDamage(slingshotState?.gear,slingshotState?.guinsoo,ctx.time):0;
  const witsMagic=hitType==='basic'&&mode==='normal'&&kind!=='true'&&rawAtk>0&&source?getWitsEndHitDamage(slingshotState?.gear,getEnemyOffense(source,'magic')):0;
  const nashorMagic=hitType==='basic'&&mode==='normal'&&kind!=='true'&&rawAtk>0&&source?getNashorHitDamage(slingshotState?.gear,getEnemyOffense(source,'magic')):0;
  const slingshotMagic=hitType==='basic'&&mode==='normal'&&kind!=='true'&&rawAtk>0&&source?slingshotHitDamage(slingshotState?.gear,slingshotState?.slingshotReadyAt,ctx.time,getEnemyOffense(source,'magic')):0;
  const revolverMagic=!reflected&&!aura&&!itemActive&&mode==='normal'&&kind!=='true'&&rawAtk>0&&source?hextechProcDamage(slingshotState?.gear,source,source.bot?.level??1,ctx.time,hitType):0;
  const playerItemShield=eclipseShield(ctx.save.ioniaGear,ctx.eclipse,ctx.time);
  const result = computeIncomingDamage({
    rawAtk,
    hitType,
    mode,
    kind,
    defense: computePlayerDefense(ctx.save.level, resistanceKind, champ) + playerBonusDefense(ctx,resistanceKind),
    champion: champ,
    passiveCd: p.passiveCd,
    yoneShield: ctx.yone.shield+playerItemShield,
    shieldTimer: ctx.yone.shieldTimer,
    maxHp: p.maxHp,
    ireliaWHolding: guardingIrelia,
    doranShield,currentHp:p.hp,
    bridgeShield: guarded && doranShield && mode !== 'execute' ? assist.guardHp : undefined,
    bonusPhysicalDamage,
    bonusPhysicalDefense:computePlayerDefense(ctx.save.level,'physical',champ)+playerBonusDefense(ctx,'physical'),
    allowSkillMagicBonus:revolverMagic>0,
    bonusMagicDamage:(mixedBasicMagic?.damage??0)+slingshotMagic+revolverMagic+twilightMagic+nashorMagic+witsMagic+guinsooMagic,
    bonusMagicDefense:computePlayerDefense(ctx.save.level,'magic',champ)+playerBonusDefense(ctx,'magic'),
  });
  if (assist && (result.bridgeShieldAbsorbed ?? 0)>0) {
    assist.guardHp -= result.bridgeShieldAbsorbed!;
    spawnFloatingText(ctx, p.x + p.w / 2, p.y - 22, (assist.guardSource==='karma'?'KARMA':'SHEN')+' · CHẶN ĐÒN', '#93c5fd', .7);
  }

  if (result.shieldAbsorbed > 0) {
    const champAbsorbed=absorbEclipse(ctx.eclipse,playerItemShield,result.shieldAbsorbed);
    if (champ === 'yasuo' && champAbsorbed>0) {
      if (p.resource?.kind==='rage') p.resource.current=0;
      if (ctx.yone.shieldTimer <= 0) ctx.yone.shieldTimer = YASUO_FLOW_SHIELD_WINDOW;
    }
    ctx.yone.shield -= champAbsorbed;
    ctx.hudVitalDirty = true;
  }

  if(mode!=='execute'){
    const oldShieldUntil=p.arcaneOri?.shieldUntil;
    const absorbed=absorbOriShield(p,ctx.save.ioniaGear,ctx.time,p.maxHp,result.finalDamage,true,ctx.dev.isDevMode&&!ctx.dev.practice&&ctx.dev.noCooldown,result.finalDamage+result.shieldAbsorbed);
    if(p.arcaneOri?.shieldUntil!==oldShieldUntil&&p.arcaneOri?.shieldUntil!>ctx.time){ctx.hudVitalDirty=true;spawnFloatingText(ctx,p.x+p.w/2,p.y-34,`ORI +${Math.round(p.maxHp*.08)} KHIÊN`,'#67e8f9',.85,false,'status');}
    if(absorbed>0){result.finalDamage-=absorbed;result.shieldAbsorbed+=absorbed;result.note+=' · Cầu Ori -'+absorbed;ctx.hudVitalDirty=true;if(result.damageSplit)result.damageSplit=splitMixedBasicDamage(result.finalDamage,result.damageSplit.physical/Math.max(1,result.finalDamage+absorbed));}
  }
  const vow=deferVowDamage(p,ctx.save.ioniaGear,result.finalDamage,{name:sourceName,champion:source?.bot?.champion??ionianAudio?.champion},mode!=='execute');
  const remaining=vow.immediate;
  if(mode!=='execute')recordOriHit(p,ctx.save.ioniaGear,ctx.time,Math.min(remaining,p.hp));
  let thornProc:ThornItem|undefined;
  if(vow.deferred>0&&result.damageSplit)result.damageSplit=splitMixedBasicDamage(remaining,result.finalDamage>0?result.damageSplit.physical/result.finalDamage:1);
  if(remaining+result.shieldAbsorbed+(result.bridgeShieldAbsorbed??0)>0){if(!reflected&&!aura){if(source&&!source.isDummy&&!source.dead&&source.hp>0){const shellP=armAdaptiveShell(p,ctx.save.ioniaGear,ctx.time),shellE=armAdaptiveShell(source,source.bot?.devGear?.gear,ctx.time);if(shellP||shellE)ctx.hudVitalDirty=true;}if(isDespairTarget(source)){const pDespair=armDespair(p,ctx.save.ioniaGear,ctx.time),eDespair=armDespair(source,source.bot?.devGear?.gear,ctx.time);if(pDespair||eDespair)ctx.hudVitalDirty=true;}}if(!reflected&&!aura&&source&&!source.dead&&source.hp>0&&remaining+result.shieldAbsorbed>0){if((thornProc=claimThornProc(ctx.save.ioniaGear,p,thornStrike))){applyGrievousWounds(ctx.save.ioniaGear,source,ctx.time,source.isBoss||Boolean(source.bot));armThornReaction(p,ctx.save.ioniaGear,ctx.time);ctx.hudVitalDirty=true;}}mixedBasicMagic?.onResolved?.();onLanded?.();if(revolverMagic&&source){armHextech(source,ctx.time,HEXTECH_SHARED_CD);ctx.hudVitalDirty=true;}if(deadMansBonus&&source){consumeDeadMansPlate(source,ctx.time);ctx.hudVitalDirty=true;}if(guinsooAttack&&slingshotState){slingshotState.guinsoo=guinsooLanded(slingshotState.gear,slingshotState.guinsoo,ctx.time);ctx.hudVitalDirty=true;}if(krakenAttack&&slingshotState){slingshotState.krakenHits=krakenNextCount(slingshotState.krakenHits);ctx.hudVitalDirty=true;}if(twilightAttack&&slingshotState){slingshotState.twilightBow=twilightHit(slingshotState.gear,slingshotState.twilightBow,ctx.time);ctx.hudVitalDirty=true;}if(slingshotMagic&&slingshotState){slingshotState.slingshotReadyAt=ctx.time+SLINGSHOT_COOLDOWN;ctx.slingshotSlowUntil=Math.max(ctx.slingshotSlowUntil??0,ctx.time+SLINGSHOT_SLOW_SECONDS*crowdControlScale(ctx.save.ioniaGear));ctx.hudVitalDirty=true;}}
  // Death Mark records actual HP damage dealt by this Zed, not shield absorption or overkill.
  if(!reflected&&!aura&&source?.bot?.champion==='zed'&&source.bot.zed?.mark&&remaining>0&&mode!=='execute')source.bot.zed.mark.recordedDamage+=Math.min(remaining,p.hp);
  if(!reflected&&!aura)botResolvedHit(source,remaining+result.shieldAbsorbed,mode==='execute',ctx.time,mode==='normal'&&(kind==='physical'||kind==='crit'||bonusPhysicalDamage>0));
  if(source?.bot?.devGear)ctx.hudVitalDirty=true;
  if (ctx.dev.isDevMode) {
    ctx.dev.lastDamageTaken = remaining;
    ctx.dev.totalDamageTaken += remaining;
    pushDevLog(ctx, {
      sourceName,
      targetName: CHAMPION_NAMES[champ],
      sourceChampion: source?.bot?.champion??ionianAudio?.champion,targetChampion:champ,direction:'incoming',damageKind:mode==='echo'||mode==='execute'?'true':kind,
      hpDamage:combatLogHpDamage(remaining,p.hp,ctx.dev.godMode?1:0),shieldAbsorbed:result.shieldAbsorbed,
      hitType,
      rawDamage: Math.round(rawAtk+bonusPhysicalDamage+(mixedBasicMagic?.damage??0)+slingshotMagic+revolverMagic+twilightMagic+nashorMagic+witsMagic+guinsooMagic),
      finalDamage: remaining,
      ...(result.damageSplit?{damageSplit:result.damageSplit}:{}),
      note: `${critical && kind === 'magic' ? 'Chí mạng phép · ' : ''}${result.note} (Sau ${kind === 'magic' ? 'kháng phép' : 'giáp'}: ${result.mitigated})${vow.deferred>0?' · Hoãn '+vow.deferred+' HP qua Lời Thề Hiệp Sĩ':''}`,
    });
  }

  if (remaining > 0) {
    p.hp -= remaining;
    if(ctx.shadowEncounter?.phase==="fight"&&p.hp<=p.maxHp*.15){beginShadowRescue(ctx);return remaining;}
    if(p.hp>0&&!aura)recordHelmetHit(ctx,remaining);
    ctx.hudVitalDirty = true;
    p.hitFlashTimer = 0.16;
    if(champ==='yunara')ctx.allyChampion.hurtAnimTimer=YUNARA_HURT_DURATION;
    if(champ==='xinzhao')ctx.allyChampion.hurtAnimTimer=.36;
    if (champ === 'karma') ctx.allyChampion.hurtAnimTimer = 0.48;
    if (champ === 'shen') ctx.allyChampion.hurtAnimTimer = SHEN_HURT_DURATION;
    if (!periodic) {
      if (!unstoppable) p.invulnTimer = 0.55;
      if (!ionianAudio || !soundFX.playIonianImpact(ionianAudio.champion, ionianAudio.impact)) soundFX.playHurt();
      addShake(ctx, guardingIrelia?1.5:6, guardingIrelia?.08:.18);
    }
    if(result.damageSplit){
      const {physical,magic}=result.damageSplit;
      if(physical>0)spawnDamageText(ctx,p.x+p.w/2-10,p.y-10,physical,critical&&(hitType!=='basic'||kind!=='magic')?'crit':'physical',true,critical&&(hitType!=='basic'||kind!=='magic'));
      if(magic>0)spawnDamageText(ctx,p.x+p.w/2+14,p.y-22,magic,'magic',true,hitType==='basic'&&critical&&kind==='magic');
    }else spawnDamageText(ctx, p.x + p.w / 2, p.y - 10, remaining, kind, true, critical);
    spawnBurst(ctx, p.x + p.w / 2, p.y + p.h / 2, guardingIrelia?'#a5b4fc':'#ef4444', guardingIrelia?3:8,130);
  }

  const reflectAfterHit=()=>{if(thornProc!=='thornmail'||!source||source.dead||source.hp<=0||p.hp<=0||remaining+result.shieldAbsorbed<=0)return;const raw=thornReflection(ctx.save.ioniaGear,playerBonusDefense(ctx,'physical'));if(raw>0)damageEnemy(ctx,source,raw,false,false,'Giáp Gai','skill','magic',dead=>handleEnemyDeath(ctx,dead),false,{allowRandomCrit:false,hitAudio:false,applyArmorPenBonus:false,reflected:true});};
  if (ctx.dev.isDevMode && ctx.dev.godMode && p.hp <= 0) {
    p.hp = 1;
    reflectAfterHit();
    ctx.emitHud();
    return remaining;
  }

  if (p.hp <= 0) {
    p.hp = 0;
    ctx.doranHelmet=undefined;
    if(loseDarkSealStacks(ctx.save))ctx.persistSave();
    resetPlayerCombatState(ctx, { keepVy: true });
    ctx.emitHud();
  }else reflectAfterHit();
  return remaining;
}


// Immolate is an independent magic damage event: preserve mitigation/shields/deaths,
// but never trigger offensive procs, marks or reflect.
export function tickPlayerImmolate(ctx:GameEngineContext,dt:number):void {
 const p=ctx.player,gear=ctx.save.ioniaGear,old=p.immolate?.item;
 if(ctx.gameState!=='PLAYING'||ctx.dev.practiceEnding||p.hp<=0)return;
 const ticks=tickImmolate(p,gear,dt,ctx.time);
 if(old!==p.immolate?.item)ctx.hudVitalDirty=true;
 for(let i=0;i<ticks&&p.hp>0&&!ctx.dev.practiceEnding;i++){
  for(const enemy of [...ctx.enemies]) {
   if(enemy.dead||enemy.hp<=0||!inImmolateRange(p,enemy,p.immolate?.item)||ctx.dev.practiceEnding||p.hp<=0)continue;
   damageEnemy(ctx,enemy,immolateDamage(gear),false,false,'Hiến Tế','skill','magic',dead=>handleEnemyDeath(ctx,dead),false,{allowRandomCrit:false,hitAudio:false,applyArmorPenBonus:false,aura:true});
  }
 }
}
export function tickEnemyImmolate(ctx:GameEngineContext,e:EnemyEntity,dt:number):void {
 if(ctx.gameState!=='PLAYING'||ctx.dev.practiceEnding||e.dead||e.hp<=0)return;
 const gear=e.bot?.devGear?.gear,old=e.immolate?.item,ticks=tickImmolate(e,gear,dt,ctx.time);
 if(old!==e.immolate?.item)ctx.hudVitalDirty=true;
 for(let i=0;i<ticks&&ctx.player.hp>0&&e.hp>0&&!ctx.dev.practiceEnding;i++){
  if(inImmolateRange(e,ctx.player,e.immolate?.item))damagePlayer(ctx,immolateDamage(gear),'skill',e.name+' · Hiến Tế','normal','magic',false,true,undefined,true,e,undefined,false,true);
 }
}

// Đau Đớn uses actual HP loss (not raw, absorbed shield, overkill or deferred debt).
// Each pulse is a genuine mitigated magic hit, independent of champion hit effects.
export function tickPlayerDespair(ctx:GameEngineContext,dt:number):void{
 const p=ctx.player,gear=ctx.save.ioniaGear,old=p.despair?.next??0;
 if(ctx.gameState!=='PLAYING'||ctx.dev.practiceEnding||p.hp<=0)return;
 const pulses=tickDespair(p,gear,dt,ctx.time);
 if(old!==(p.despair?.next??0))ctx.hudVitalDirty=true;
 for(let i=0;i<pulses&&p.hp>0&&!ctx.dev.practiceEnding;i++){
  let total=0;
  for(const e of [...ctx.enemies]){
   if(!isDespairTarget(e)||!inAuraRange(p,e,DESPAIR_RADIUS)||p.hp<=0||ctx.dev.practiceEnding)continue;
   const before=e.hp;
   damageEnemy(ctx,e,despairDamage(gear),false,false,'Đau Đớn','skill','magic',dead=>handleEnemyDeath(ctx,dead),false,{allowRandomCrit:false,hitAudio:false,applyArmorPenBonus:false,aura:true});
   total+=despairHeal(before,e.hp);
  }
  if(p.hp>0&&total>0){const heal=Math.min(p.maxHp-p.hp,total*healingScale(p,ctx.time));if(heal>0){p.hp+=heal;ctx.hudVitalDirty=true;spawnFloatingText(ctx,p.x+p.w/2,p.y-22,`+${Math.round(heal)} HP · Đau Đớn`,'#4ade80',.8);}}
 }
}
export function tickEnemyDespair(ctx:GameEngineContext,e:EnemyEntity,dt:number):void{
 if(ctx.gameState!=='PLAYING'||ctx.dev.practiceEnding||!isDespairTarget(e)||!e.bot)return;
 const gear=e.bot?.devGear?.gear,old=e.despair?.next??0,pulses=tickDespair(e,gear,dt,ctx.time);
 if(old!==(e.despair?.next??0))ctx.hudVitalDirty=true;
 for(let i=0;i<pulses&&ctx.player.hp>0&&e.hp>0&&!ctx.dev.practiceEnding;i++){
  if(!inAuraRange(e,ctx.player,DESPAIR_RADIUS))continue;
  const before=ctx.player.hp;
  damagePlayer(ctx,despairDamage(gear),'skill',e.name+' · Đau Đớn','normal','magic',false,true,undefined,true,e,undefined,false,true);
  const heal=Math.min(e.maxHp-e.hp,despairHeal(before,ctx.player.hp)*healingScale(e,ctx.time));
  if(e.hp>0&&heal>0){e.hp+=heal;ctx.hudVitalDirty=true;spawnFloatingText(ctx,e.x+e.w/2,e.y-22,`+${Math.round(heal)} HP · Đau Đớn`,'#4ade80',.8);}
 }
}
