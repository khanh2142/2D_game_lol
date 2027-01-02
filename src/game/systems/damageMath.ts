import {sterakBonusAttack} from './shieldbow';
// Numerical combat rules. No engine state, UI, audio or side effects.
import type { ChampionKind, DamageKind, PlayerSaveData, PhysicalMagicDamageSplit } from '../types';
import { CHAMPION_BASE_STATS, Q3_MIN_COOLDOWN, getChampionQCooldown } from '../championData';
import { ioniaGearBonus, getDoranShieldReduction, getEquippedCritChanceBonus,getEquippedLethality, type IoniaGear } from './ioniaGear';
import {infinityEdgeCritBonus} from './infinityEdge';
import { ireliaWGuardMultiplier } from '../champions/ireliaWBalance';

export const CRITICAL_DAMAGE_MULTIPLIER = 1.3;

export function getChampionCritChance(level: number, gear?:Partial<Record<IoniaGear,boolean|number>>): number {
  return Math.min(1, 0.05 + (Math.max(1, level) - 1) * 0.0025 + getEquippedCritChanceBonus(gear));
}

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
  const baseAttack=Math.round(CHAMPION_BASE_STATS.attack+delta*CHAMPION_BASE_STATS.attackPerLevel);
  return {
    maxHp: Math.round(CHAMPION_BASE_STATS.hp + delta * CHAMPION_BASE_STATS.hpPerLevel) + bonus.maxHp,
    attack: baseAttack + bonus.attack + sterakBonusAttack(gear,baseAttack),
    magicPower: Math.round(CHAMPION_BASE_STATS.magicPower + delta * CHAMPION_BASE_STATS.magicPowerPerLevel) + bonus.magicPower,
    armor: computePlayerDefense(safeLevel, 'physical', champion) + bonus.defense + bonus.armor,
    magicResist: computePlayerDefense(safeLevel, 'magic', champion) + bonus.defense + bonus.magicResist,
    omnivamp: bonus.omnivamp,
    maxCdQ: champion==='yasuo'?getChampionQCooldown(champion,safeLevel,gear):Math.max(Q3_MIN_COOLDOWN,getChampionQCooldown(champion,safeLevel)),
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
  attackerAttack?: number;
  /** Indirect/reflected damage does not receive on-crit item effects. */
  suppressCritItem?: boolean;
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
  physicalArmorFactor?:number;
  /** An ordinary physical basic with a separate non-critical magic on-hit. */
  bonusMagicDamage?: number;
  allowSkillMagicBonus?:boolean;
  bonusMagicResistance?: number;
  bonusPhysicalDamage?: number;
  allowSkillPhysicalBonus?:boolean;
  bonusPhysicalResistance?: number;
}

export interface OutgoingDamageResult {
  finalDamage: number;
  isCrit: boolean;
  critItemRawDamage?:number;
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
export function armorAfterLethality(armor:number,lethality:number):number {return Math.max(0,armor-Math.max(0,lethality));}

export function damageAfterResistance(raw:number,defense:number):number{
  if(!Number.isFinite(raw)||raw<=0)return 0;
  return Math.max(1,Math.round(raw*resistanceDamageMultiplier(defense)));
}

export function splitMixedBasicDamage(total:number,physicalShare:number):PhysicalMagicDamageSplit {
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

  const lethality=getEquippedLethality(input.attackerGear);
  if ((bot || targetResistance!==undefined) && kind !== 'true') {
    // Mixed R keeps the same one-hit magic mitigation budget as the old R.
    const resistanceKind = splitPhysicalMagic ? 'magic' : kind;
    const resistance = (targetResistance??(bot?computePlayerDefense(bot.level,resistanceKind,bot.champion):0))+(bot?.gearDefense??0);
    incoming = damageAfterResistance(incoming,resistanceKind==='physical'||resistanceKind==='crit'?armorAfterLethality(resistance*(input.physicalArmorFactor??1),lethality):resistance);
  }

  let mixedPhysicalShare:number|undefined;
  const ieBonus=isCrit&&rawDamage>0&&hitType!=='echo'&&!input.suppressCritItem&&input.attackerGear?.infinityEdge===true?infinityEdgeCritBonus(input.attackerGear,input.attackerAttack??computeChampionStats(attackerLevel,'yasuo',input.attackerGear).attack):0;
  const rawPhysicalBonus=((hitType==='basic'||input.allowSkillPhysicalBonus)&&kind!=='true'?Math.max(0,input.bonusPhysicalDamage??0):0)+ieBonus;
  const physicalBonus=rawPhysicalBonus>0
    ? damageAfterResistance(rawPhysicalBonus,armorAfterLethality((input.bonusPhysicalResistance??((kind==='physical'||kind==='crit')&&!splitPhysicalMagic?(targetResistance??(bot?computePlayerDefense(bot.level,'physical',bot.champion):0))+(bot?.gearDefense??0):0))*(input.physicalArmorFactor??1),lethality)):0;
  if(physicalBonus>0){
    if(splitPhysicalMagic)mixedPhysicalShare=(Math.ceil(incoming/2)+physicalBonus)/(incoming+physicalBonus);
    else if(kind==='magic')mixedPhysicalShare=physicalBonus/(incoming+physicalBonus);
    incoming+=physicalBonus;
  }
  if((hitType==='basic'||input.allowSkillMagicBonus)&&kind!=='true'&&(input.bonusMagicDamage??0)>0){
    const magic=bot||input.bonusMagicResistance!==undefined
      ? damageAfterResistance(input.bonusMagicDamage!,input.bonusMagicResistance??(bot?computePlayerDefense(bot.level,'magic',bot.champion):0))
      : Math.round(input.bonusMagicDamage!);
    if(mixedPhysicalShare!==undefined)mixedPhysicalShare=incoming*mixedPhysicalShare/(incoming+magic);
    else if(kind==='physical'||kind==='crit')mixedPhysicalShare=incoming+magic>0?incoming/(incoming+magic):1;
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
    ...(ieBonus>0?{critItemRawDamage:ieBonus}:{}),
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
  allowSkillPhysicalBonus?:boolean;
  bonusPhysicalDefense?:number;
  criticalPhysicalDamage?:number;
  lethality?:number;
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
    ? damageAfterResistance(rawAtk,kind==='physical'||kind==='crit'?armorAfterLethality(defense,input.lethality??0):defense)
    : Math.round(rawAtk);
  let mixedPhysicalShare:number|undefined;
  const rawPhysicalBonus=mode==='normal'&&kind!=='true'?(((input.hitType==='basic'||input.allowSkillPhysicalBonus)?Math.max(0,input.bonusPhysicalDamage??0):0)+Math.max(0,input.criticalPhysicalDamage??0)):0;
  const physicalBonus=rawPhysicalBonus>0?damageAfterResistance(rawPhysicalBonus,armorAfterLethality(input.bonusPhysicalDefense??(kind==='physical'||kind==='crit'?defense:0),input.lethality??0)):0;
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
