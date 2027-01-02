import {getChampionQCooldown} from '../championData';
import {finalAtakhanHint} from './finalAtakhan';
import {zaahenBonusAD} from '../champions/zaahenCombat';
import {getQuickItemSlots,getEquippedLethality}  from './ioniaGear';
import {oriRemaining,oriShieldRemaining,oriShieldCooldown,handRemaining,oriEquipped} from './arcaneItemRules';
import {hextechRemaining} from './hextechItemRules';
import {cleaverHasteRemaining,cleaverStacks,cleaverShredRemaining,cleaverReducedArmor} from './blackCleaver';
import {phageRemaining,phageBonusSpeed} from './phage';
import {deadMansDisplayCharge} from './deadMansPlate';
import {adaptiveShellActive,adaptiveShellCharge,playerBonusDefense} from './adaptiveShell';
import {vowDebtRemaining} from './knightsVow';
import {baseHealthRegen} from './healthRegen';
import {healingScale} from './grievousWounds';
import {grievousRemaining,grievousSource} from './grievousWounds';
import {atakhanRendStacks,atakhanRendRemaining,atakhanRendDefense} from './atakhanRend';
import {buildOpponentInspection} from './opponentInspection';
import {guinsooAttackSpeed,guinsooActive} from './guinsoo';
import {twilightRemaining,twilightPhase} from './twilightBow';
import {slingshotCooldown} from './slingshot';
import {mercurialCooldown,mercurialRemaining} from './mercurialState';
import {ruinedKingHits} from './ruinedKing';
import {shojinRemaining,shojinDamageRemaining,shojinStacks} from './shojin';
import {shieldbowShield,shieldbowCooldown,shieldbowRemaining,sterakRemaining} from './shieldbow';
import {energizedCharge} from './energized';
import {shieldReaverRemaining,shieldReaverReduction} from './shieldReaver';
import {bloodthirsterShield,bloodthirsterBuff,bloodthirsterCooldown,effectiveLifesteal} from './bloodthirster';
import {eclipseShield,eclipseCooldown,eclipseMarkRemaining} from './eclipse';
import { equippedGearIds } from './ioniaGear';
import { getQuestAcceptedIds, getQuestCompletionOrder } from './questJournal';
import {bootOmnivamp,bootProc,skillCooldownScale,skillHaste} from './bootEffects';
import {isIoniaGearEquipped} from './ioniaGear';
import {helmetStacks,HELMET_HOLD_SECONDS,HELMET_DECAY_SECONDS} from './doranHelmet';
import { MANA_POTION_BASE_HEAL_PERCENT } from './bagItems';
import { BORDER_REGION, BORDER_FINISHED, BORDER_PATROL_COUNT, cleanBorderWaveKills } from './borderSkirmish';
import { metTrialChampions } from './championTrial';
import { BRIDGE_INTEGRITY_MAX } from './bridgeBossPhases';
import { SHEN_PASSIVE_COOLDOWN, SHEN_E_TAUNT_SECONDS, SHEN_R_CHANNEL_SECONDS, SHEN_R_SOLO_CHANNEL_SECONDS, shenQSpeed } from '../champions/shenKit';
import { snapshotResource } from './combatResource';
import { isChampionTarget } from './targetKind';
import { getLockedBasicTarget } from './meleeTargeting';
import { ireliaPassiveAttackBonus, ireliaPassiveAttackSpeedMultiplier } from '../champions/ireliaPassive';
import { bridgeCleared, bridgeWaveRemaining } from './bridgeWave';
import { canCastR, getLastBreathTargets } from '../champions/yasuo';
import type { HudSnapshot } from '../types';
import { getChampionMoveSpeed, REGIONS, REGION_MIN_LEVEL, getChampionBasicAttackTime } from '../worldData';
import { computeChampionStats,computePlayerDefense } from './combat';
import { YONE_EXECUTE_HP_RATIO, YONE_SPIRIT_DURATION, isYoneExecuteReady } from '../yone';
import type { GameEngineContext } from './context';
import { ATAKHAN_TRACE_HINT, ATAKHAN_TRACE_RECOVERY_HINT, hasPendingAtakhanTrace, isAtakhanOutroPlaying } from './atakhanStory';
import { getBossTravelLockReason, getNearbyInteraction } from './quests';

export function getOpeningHint(ctx: GameEngineContext): string | undefined {
  const id = ctx.save.currentRegion;
  if (id === 'ionia_atakhan_camp'&&!ctx.dev.practice) return finalAtakhanHint(ctx);
  if (ctx.dev.isDevMode) return undefined;
  const p = ctx.player;
  if (id === 'ionia_bridge') {
    const villageLevel = REGION_MIN_LEVEL.ionia_village;
    if (bridgeCleared(ctx.save)) return 'Màn 2 · Đi về phía đông để vào Làng Ionia.';
    const left = bridgeWaveRemaining(ctx.save);
    if (left > 0) return `Màn 2 · Dọn quái trên cầu lấy vàng và EXP. Còn ${left} con trước khi gặp Atakhan.`;
    return ctx.save.level < villageLevel
      ? `Màn 2 · Đã dọn sạch cầu. Đạt cấp ${villageLevel} để đi tiếp.`
      : 'Màn 2 · Đã dọn sạch cầu. Đi về phía đông gặp Irelia, Shen và Karma.';
  }
  if (id === 'ionia_forest' && hasPendingAtakhanTrace(ctx.save)) return isAtakhanOutroPlaying(ctx) ? ATAKHAN_TRACE_HINT : ATAKHAN_TRACE_RECOVERY_HINT;
  if (id==='ionia_wind_temple') return ctx.save.templeBellsSolved || ctx.templeBellStep===3
    ? 'Phong ấn đã mở. Đi qua cửa đá tới Thác Linh Thủy.'
    : !ctx.save.templeQuestAccepted && !ctx.dev.isDevMode ? 'Nhiệm vụ chính · Gặp Shen trước phù điêu.'
    : `Giải phong ấn · ${ctx.templeBellStep??0}/3 chuông. Theo ký hiệu trên phù điêu.`;
  if (id==='ionia_spirit_falls') return ctx.save.spiritFallsCleared ? 'Đã tìm thấy mốc đường Ionia. Đi tới cổng phía đông.' : 'Bám dây lên đỉnh hoặc men theo hồ xuống hang. Tìm mốc đường bên kia thác.';
  if (id===BORDER_REGION) return ctx.save.borderSkirmishCleared ? BORDER_FINISHED
    : !ctx.save.borderQuestAccepted ? 'Nhiệm vụ chính · Gặp Irelia ở đầu cổng.'
    : `Giữ phòng tuyến · ${cleanBorderWaveKills(ctx.save.borderWaveKills).length}/${BORDER_PATROL_COUNT} tên Noxus.`;
  if (id !== 'wasteland_prologue') return undefined;
  if (p.y + p.h > 535) {
    if (!ctx.tutorialFlags.moved) return 'Màn 1 · Dùng mũi tên hoặc nút ◀ ▶ để tiến đến chân vách.';
    return ctx.save.questIndex === 0
      ? `Giữ tiến và bấm Space / Nhảy để leo. Hạ kẻ truy sát dọc đường: ${ctx.save.questKills}/3.`
      : 'Giữ tiến và bấm Space / Nhảy. Leo lên đỉnh để sang Cầu Gió.';
  }
  if (!ctx.tutorialFlags.windWall && ctx.enemies.some((e) => !e.dead && e.kind === 'shadow_archer')) {
    return 'Hai xạ thủ bắn tên bám đuổi. Bấm W / Tường Gió để chặn tên.';
  }
  if (ctx.save.questIndex === 0) {
    return `Đánh thường bằng A hoặc nút Đánh. Dùng Q hai lần trúng địch để tích lốc. Hạ kẻ truy sát: ${ctx.save.questKills}/3.`;
  }
  return 'Đến cổng trên đỉnh đèo. Bấm F hoặc chạm nút tương tác để sang Cầu Gió.';
}

export function buildHudSnapshot(ctx: GameEngineContext): HudSnapshot {
  const region = REGIONS[ctx.save.currentRegion];
  const p = ctx.player;
  const px = p.x + p.w / 2;
  const py = p.y + p.h / 2;

  const champion = ctx.getChampion();
  const rReadyAirborne = champion === 'yasuo' && canCastR(ctx) && getLastBreathTargets(ctx).length > 0;

  const isStunned = (e: (typeof ctx.enemies)[number]) => e.stunnedUntilLanding || (e.stunTimer ?? 0) > 0;
  const nearbyEnemies = ctx.enemies.filter(
    (e) => !e.dead &&
      Math.hypot(e.x + e.w / 2 - px, e.y + e.h / 2 - py) <= 720
  );
  const nearbyHudTargets = nearbyEnemies.filter(e => e.isBoss || isChampionTarget(e));
  const byDistance = (a: (typeof nearbyEnemies)[number], b: (typeof nearbyEnemies)[number]) =>
    Math.abs(a.x + a.w / 2 - px) - Math.abs(b.x + b.w / 2 - px);
  const hasControl = (e: (typeof ctx.enemies)[number]) => isStunned(e) || e.airborneTimer > 0 || (e.shenTauntedUntil??0)>ctx.time||grievousRemaining(e,ctx.time)>0;
  const activeBossEntity =
    // Manual lock and HUD must refer to the same visible, targetable entity.
    // Preserve the nearby boss/CC preview only when there is no valid lock.
    getLockedBasicTarget(ctx) ??
    nearbyHudTargets.find(e => !e.isDummy) ??
    nearbyEnemies.filter(hasControl).sort(byDistance)[0] ??
    nearbyHudTargets.sort(byDistance)[0];

  const nearby = getNearbyInteraction(ctx);
  const computedStats = computeChampionStats(ctx.save.level, champion, ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks);
  const ireliaStacks = champion === 'irelia' ? ctx.allyChampion?.ireliaPassiveStacks ?? 0 : 0;

  const playerTaunt=ctx.shenTaunt;
  const tauntRemaining=p.hp>0&&playerTaunt&&ctx.enemies.some(e=>e.uid===playerTaunt.uid&&!e.dead&&e.hp>0)?Math.max(0,playerTaunt.until-ctx.time):0;
  return {
    tauntRemaining,
    tauntMaxDuration:playerTaunt?.maxDuration??SHEN_E_TAUNT_SECONDS,
    hp: Math.ceil(p.hp),
    healthRegen:baseHealthRegen(ctx.save.ioniaGear)*healingScale(p,ctx.time),
    grievousRemaining:grievousRemaining(p,ctx.time),
    atakhanRendStacks:atakhanRendStacks(p,ctx.time),atakhanRendRemaining:atakhanRendRemaining(p,ctx.time),
    grievousSource:grievousSource(p,ctx.time),
    resource: snapshotResource(p.resource),
    maxHp: p.maxHp,
    passiveCd: Number((champion === 'shen' ? ctx.allyChampion.shenPassiveCd ?? 0 : p.passiveCd).toFixed(1)),
    passiveMaxCd: champion === 'shen' ? SHEN_PASSIVE_COOLDOWN : p.passiveMaxCd,
    yasuoShieldWindow: ctx.getChampion() === 'yasuo' ? ctx.yone.shieldTimer : 0,
    level: ctx.save.level,
    attackDamage: computedStats.attack + ireliaPassiveAttackBonus(ireliaStacks) + (champion==='zaahen'?zaahenBonusAD(ctx.allyChampion.zaahen):0),
    omnivamp:computedStats.omnivamp+bootOmnivamp(ctx),
    lifesteal:effectiveLifesteal(ctx.player,ctx.save.ioniaGear,ctx.time),
    lethality:getEquippedLethality(ctx.save.ioniaGear),
    magicPower: computedStats.magicPower,
    armor: cleaverReducedArmor(atakhanRendDefense(computePlayerDefense(ctx.save.level,'physical',champion)+playerBonusDefense(ctx,'physical'),p,ctx.time),p,ctx.time),
    magicResist: atakhanRendDefense(computePlayerDefense(ctx.save.level,'magic',champion)+playerBonusDefense(ctx,'magic'),p,ctx.time),
    attackSpeed: 1/getChampionBasicAttackTime(champion,ctx.save.level,champion==='shen'?shenQSpeed(ctx.allyChampion):champion==='xinzhao'&&(ctx.allyChampion.xin?.eSpeedRemaining??0)>0?1.4:ireliaPassiveAttackSpeedMultiplier(ireliaStacks),ctx.save.ioniaGear,guinsooAttackSpeed(ctx.save.ioniaGear,ctx.guinsoo,ctx.time)),
    moveSpeed: getChampionMoveSpeed(champion,ctx.save.ioniaGear)+phageBonusSpeed(ctx.player,ctx.save.ioniaGear,champion),
    exp: ctx.save.exp,
    expToNext: ctx.save.expToNext,
    gold: ctx.save.gold,
    scytheGoldEarned:ctx.dev.isDevMode?0:ctx.save.scytheGoldEarned??0,
    stardust:ctx.dev.isDevMode?0:ctx.save.stardust??0,
    hextechCores:ctx.dev.isDevMode||ctx.dev.practice?0:ctx.save.hextechCores??0,
    hextechAnomalies:ctx.dev.isDevMode||ctx.dev.practice?0:ctx.save.hextechAnomalies??0,
    targonStarGateOpened:ctx.save.targonStarGateOpened,
    deathGoldAmount: ctx.dev.isDevMode ? undefined : ctx.save.deathGoldPouch?.amount,
    hpPotions: ctx.save.hpPotions,
    manaPotions:ctx.save.manaPotions ?? 0,
    manaPotionHealPercent:ctx.save.manaPotionHealPercent??MANA_POTION_BASE_HEAL_PERCENT,
    trialCards:ctx.save.trialCards ?? 0,
    shopPurchased:ctx.save.shopPurchased,
    shopPurchasedPrices:ctx.save.shopPurchasedPrices,
    templeBellProgress:region.id==='ionia_wind_temple' ? ctx.templeBellStep??0 : undefined,
    metChampions:metTrialChampions(ctx.save),
    trialRemaining:ctx.trialRemaining,
    manaPotionRegen:p.manaPotionRegen ?? 0,
    manaPotionCooldown:p.manaPotionCooldown??0,
    manaPotionRegenMaxDuration:p.manaPotionRegenMaxDuration??0,
    ioniaGearStored:ctx.save.ioniaGearStored,
    quickSlots:getQuickItemSlots(ctx.save),
    darkSealStacks:ctx.save.darkSealStacks,
    mejaiStacks:ctx.save.mejaiStacks,
    bootBuff:bootProc(ctx)>0&&ctx.bootProc?{id:ctx.bootProc.id,bonus:ctx.bootProc.bonus,remaining:ctx.bootProc.until-ctx.time}:undefined,
    vowDebtRemaining:vowDebtRemaining(p,'knightsVow'),deathDanceDebtRemaining:vowDebtRemaining(p,'deathDance'),
    doranHelmetStacks:helmetStacks(ctx),
    doranHelmetRemaining:helmetStacks(ctx)>0&&ctx.doranHelmet?Math.max(0,ctx.doranHelmet.lastHitAt+HELMET_HOLD_SECONDS+HELMET_DECAY_SECONDS-ctx.time):undefined,
    scytheProcRemaining:ctx.scytheProc&&ctx.player.hp>0&&ctx.time<ctx.scytheProc.until&&(isIoniaGearEquipped(ctx.save.ioniaGear,'scythe')||isIoniaGearEquipped(ctx.save.ioniaGear,'collector'))?ctx.scytheProc.until-ctx.time:undefined,
    scytheProcGold:ctx.scytheProc&&ctx.player.hp>0&&ctx.time<ctx.scytheProc.until&&(isIoniaGearEquipped(ctx.save.ioniaGear,'scythe')||isIoniaGearEquipped(ctx.save.ioniaGear,'collector'))?ctx.scytheProc.gold:undefined,
    firstPotionGranted: ctx.save.firstPotionGranted,
    hpPotionHealPercent: ctx.save.hpPotionHealPercent,
    hpPotionCooldown: p.hpPotionCooldown,
    hpPotionRegenTimer: p.hpPotionRegenTimer,
    hpPotionRegenMaxDuration: p.hpPotionRegenMaxDuration,
    maxPotionCooldown: p.maxPotionCooldown,
    qStacks: p.qStacks,
    yasuoArmorPenRemaining:champion==="yasuo"?p.armorPenTimer:0,
    qStackTimer: p.qStackTimer,
    skillHaste:skillHaste(ctx.save.ioniaGear,p),
    yoneEchoPreview:activeBossEntity?ctx.yone.spirit?.damage.get(activeBossEntity):undefined,
    zedMarkPreview:activeBossEntity?.zedMark?.recordedDamage,
    cdQ:p.cdQ*(champion==='yasuo'&&p.yasuoQAttackSpeedCooldown?1:skillCooldownScale(ctx.save.ioniaGear,p)),
    maxCdQ:champion==='yasuo'?getChampionQCooldown(champion,ctx.save.level,ctx.save.ioniaGear,guinsooAttackSpeed(ctx.save.ioniaGear,ctx.guinsoo,ctx.time)):p.maxCdQ*skillCooldownScale(ctx.save.ioniaGear,p),
    qCooldownMax:champion==='yasuo'&&p.cdQ>0&&p.yasuoQCooldownMax!==undefined?p.yasuoQCooldownMax*(p.yasuoQAttackSpeedCooldown?1:skillCooldownScale(ctx.save.ioniaGear,p)):undefined,
    cdW: p.cdW*skillCooldownScale(ctx.save.ioniaGear,p),
    maxCdW: p.maxCdW*skillCooldownScale(ctx.save.ioniaGear,p),
    cdE: p.cdE*skillCooldownScale(ctx.save.ioniaGear,p),
    maxCdE: p.maxCdE*skillCooldownScale(ctx.save.ioniaGear,p),
    cdR: p.cdR*skillCooldownScale(ctx.save.ioniaGear,p),
    maxCdR: p.maxCdR*skillCooldownScale(ctx.save.ioniaGear,p),
    rReadyAirborne,
    regionId: region.id,
    regionName: region.name,
    regionSubtitle: region.subtitle,
    questIndex: ctx.save.questIndex,
    legacyRouteAccess:ctx.save.legacyRouteAccess,legacyMainQuestDone:ctx.save.legacyMainQuestDone,
    questCompletionOrder: getQuestCompletionOrder(ctx.save),
    questAcceptedIds:getQuestAcceptedIds(ctx.save),
    starterQuestCompletedIds:[...(ctx.save.starterQuestCompletedIds??[])],
    kennenRaceAccepted:!ctx.dev.isDevMode&&ctx.save.kennenRaceAccepted,kennenRaceCompleted:!ctx.dev.isDevMode&&ctx.save.kennenRaceCompleted,kennenRaceWon:!ctx.dev.isDevMode&&ctx.save.kennenRaceWon,kennenRaceBestMs:ctx.dev.isDevMode?undefined:ctx.save.kennenRaceBestMs,
    kennenRace:ctx.kennenRace,
    shadowClues:ctx.dev.isDevMode?undefined:ctx.save.shadowClues,shadowQuestAccepted:!ctx.dev.isDevMode&&ctx.save.shadowQuestAccepted,shadowQuestGuided:!ctx.dev.isDevMode&&ctx.save.shadowQuestGuided,shadowQuestCompleted:!ctx.dev.isDevMode&&ctx.save.shadowQuestCompleted,
    templeQuestAccepted:ctx.save.templeQuestAccepted,
    borderQuestAccepted:ctx.save.borderQuestAccepted,
    questKills: ctx.save.questKills,
    unlockedRegions: [...ctx.save.unlockedRegions],
    visitedRegions: [...(ctx.save.visitedRegions??[])],
    totalKills: ctx.save.totalKills,
    bossesDefeated: [...ctx.save.bossesDefeated],
    nearbyPrompt: nearby.prompt,
    bossTravelLockReason: getBossTravelLockReason(ctx),
    atakhanTracePending: !ctx.dev.isDevMode && hasPendingAtakhanTrace(ctx.save),
    openingHint: getOpeningHint(ctx),
    nearbyNpcId: nearby.npcId,
    ioniaGear: ctx.save.ioniaGear,
    bridgeEncounter: ctx.bridgeAssist?.bridgeIntegrity !== undefined && !ctx.bridgeAssist.enemy.dead
      ? { integrity:Math.ceil(ctx.bridgeAssist.bridgeIntegrity),maxIntegrity:BRIDGE_INTEGRITY_MAX,
          phase:ctx.bridgeAssist.phase ?? 1,collapsing:!!ctx.bridgeAssist.collapse } : undefined,
    bridgeCollapsed:!!ctx.bridgeAssist?.collapse,
    bridgeRetryAvailable:!!ctx.bridgeAssist?.phase && !ctx.bridgeAssist.enemy.dead,
    dariusBleedStacks:Math.max(0,...ctx.enemies.filter(e=>!e.dead).map(e=>e.darius?.bleedStacks??0)),
    dariusBleedRemaining:Math.max(0,...ctx.enemies.filter(e=>!e.dead).map(e=>e.darius?.bleedRemaining??0)),
    activeBoss: activeBossEntity
      ? {
          uid: activeBossEntity.uid,
          vowDebtRemaining:vowDebtRemaining(activeBossEntity,'knightsVow'),deathDanceDebtRemaining:vowDebtRemaining(activeBossEntity,'deathDance'),
          grievousRemaining:grievousRemaining(activeBossEntity,ctx.time),
          grievousSource:grievousSource(activeBossEntity,ctx.time),
          inspection:buildOpponentInspection(activeBossEntity,ctx.time),
          resource: snapshotResource(activeBossEntity.resource),
          name: activeBossEntity.name,
          isDummy: activeBossEntity.isDummy,
          hp: Math.max(0, activeBossEntity.dummyHealth?.hp ?? activeBossEntity.hp),
          maxHp: activeBossEntity.dummyHealth?.maxHp ?? activeBossEntity.maxHp,
          shield: activeBossEntity.bot?.shield ?? 0,
          eclipseShield:eclipseShield(activeBossEntity.bot?.devGear?.gear,activeBossEntity.bot?.devGear?.eclipse,ctx.time),
          eclipseMarkRemaining:eclipseMarkRemaining(activeBossEntity.bot?.devGear?.gear,activeBossEntity.bot?.devGear?.eclipse,ctx.time),
          mercurialCooldown:mercurialCooldown(activeBossEntity,ctx.time),mercurialRemaining:mercurialRemaining(activeBossEntity,ctx.time),
          ruinedKingHits:ruinedKingHits(activeBossEntity,activeBossEntity.bot?.devGear?.gear),
          shojinRemaining:shojinRemaining(activeBossEntity,activeBossEntity.bot?.devGear?.gear),shojinDamageRemaining:shojinDamageRemaining(activeBossEntity,activeBossEntity.bot?.devGear?.gear),shojinStacks:shojinStacks(activeBossEntity,activeBossEntity.bot?.devGear?.gear),
          shieldbowShield:shieldbowShield(activeBossEntity,activeBossEntity.bot?.devGear?.gear,ctx.time),shieldbowRemaining:shieldbowRemaining(activeBossEntity,activeBossEntity.bot?.devGear?.gear,ctx.time,'shieldbow'),shieldbowCooldown:shieldbowCooldown(activeBossEntity,activeBossEntity.bot?.devGear?.gear,ctx.time,'shieldbow'),sterakRemaining:sterakRemaining(activeBossEntity,activeBossEntity.bot?.devGear?.gear,ctx.time),sterakCooldown:shieldbowCooldown(activeBossEntity,activeBossEntity.bot?.devGear?.gear,ctx.time,'sterak'),
          energizedCharge:Math.floor(energizedCharge(activeBossEntity,activeBossEntity.bot?.devGear?.gear)),
          shieldReaverRemaining:shieldReaverRemaining(activeBossEntity,ctx.time),shieldReaverReduction:shieldReaverReduction(activeBossEntity,ctx.time),
          bloodthirsterShield:bloodthirsterShield(activeBossEntity,activeBossEntity.bot?.devGear?.gear,ctx.time),bloodthirsterBuff:bloodthirsterBuff(activeBossEntity,activeBossEntity.bot?.devGear?.gear,ctx.time),bloodthirsterCooldown:bloodthirsterCooldown(activeBossEntity,activeBossEntity.bot?.devGear?.gear,ctx.time),
          guinsoo:guinsooActive(activeBossEntity.bot?.devGear?.gear,activeBossEntity.bot?.devGear?.guinsoo,ctx.time),
          adaptiveShellActive:adaptiveShellActive(activeBossEntity.bot?.devGear?.gear,activeBossEntity.adaptiveShell),
          adaptiveShellRemaining:adaptiveShellCharge(activeBossEntity.bot?.devGear?.gear,activeBossEntity.adaptiveShell),
          despairNext:activeBossEntity.despair?.next??0,
          phageRageRemaining:phageRemaining(activeBossEntity,activeBossEntity.bot?.devGear?.gear),
          cleaverHasteRemaining:cleaverHasteRemaining(activeBossEntity,activeBossEntity.bot?.devGear?.gear),cleaverShredStacks:cleaverStacks(activeBossEntity,ctx.time),cleaverShredRemaining:cleaverShredRemaining(activeBossEntity,ctx.time),
          deadMansCharge:deadMansDisplayCharge(activeBossEntity),
          krakenHits:activeBossEntity.bot?.devGear?.krakenHits??0,
          twilightRemaining:twilightRemaining(activeBossEntity.bot?.devGear?.gear,activeBossEntity.bot?.devGear?.twilightBow,ctx.time),
          twilightNext:twilightPhase(activeBossEntity.bot?.devGear?.gear,activeBossEntity.bot?.devGear?.twilightBow),
          slingshotCooldown:slingshotCooldown(activeBossEntity.bot?.devGear?.gear,activeBossEntity.bot?.devGear?.slingshotReadyAt,ctx.time),
          hextechCooldown:hextechRemaining(activeBossEntity,ctx.time),
          oriCooldown:oriRemaining(activeBossEntity,ctx.time),oriShieldCooldown:oriShieldCooldown(activeBossEntity,ctx.time),oriShield:oriEquipped(activeBossEntity.bot?.devGear?.gear)?oriShieldRemaining(activeBossEntity,ctx.time):0,
          arcaneHandCooldown:handRemaining(activeBossEntity,ctx.time),
          hextechCooldownMax:activeBossEntity.hextechCooldownMax,
          eclipseCooldown:eclipseCooldown(activeBossEntity.bot?.devGear?.gear,activeBossEntity.bot?.devGear?.eclipse,ctx.time),
          champion: activeBossEntity.bot?.champion,
          level: activeBossEntity.bot?.level ?? activeBossEntity.level,
          dariusBloodrage:(activeBossEntity.darius?.bleedStacks??0)>=5,
          karmaMantraStacks:activeBossEntity.bot?.ionian?.visual.karmaMantraStacks,
          zaahenStacks:activeBossEntity.bot?.ionian?.visual.zaahen?.stacks,zaahenStackRemaining:activeBossEntity.bot?.ionian?.visual.zaahen?.stackTime,zaahenReviveCd:activeBossEntity.bot?.ionian?.visual.zaahen?.reviveCd,zaahenQPhase:activeBossEntity.bot?.ionian?.visual.zaahen?.qPhase,zaahenQRemaining:activeBossEntity.bot?.ionian?.visual.zaahen?.qRemaining,yunaraStacks:activeBossEntity.bot?.ionian?.visual.yunaraStacks,yunaraESpeedRemaining:activeBossEntity.bot?.champion==='yunara'?activeBossEntity.bot.ionian?.visual.moveBoostTimer:undefined,xinPassive:activeBossEntity.bot?.ionian?.visual.xin?.passive,xinQStacks:activeBossEntity.bot?.ionian?.visual.xin?.qStacks,xinRRemaining:activeBossEntity.bot?.ionian?.visual.xin?.rRemaining,
          passiveCd: (activeBossEntity.bot?.champion === 'shen' ? activeBossEntity.bot.ionian?.visual.shenPassiveCd : activeBossEntity.bot?.passiveCd) ?? 0,
          hpPotionRegenTimer: activeBossEntity.bot?.hpPotionRegenTimer ?? 0,
          hpPotionRegenMaxDuration: activeBossEntity.bot?.hpPotionRegenMaxDuration ?? 0,
          devGear:activeBossEntity.bot?.devGear?equippedGearIds(activeBossEntity.bot.devGear.gear):undefined,
          hpPotions:activeBossEntity.bot?.devGear?activeBossEntity.bot.hpPotions:undefined,
          mpPotions:activeBossEntity.bot?.devGear?.mpPotions,
          mpPotionRegen:activeBossEntity.bot?.devGear?.mpRegen,
          yasuoArmorPenRemaining:activeBossEntity.bot?.champion==="yasuo"?activeBossEntity.bot.armorPenTimer:0,
          yoneShieldTimer: activeBossEntity.bot?.shieldTimer ?? 0,
          yoneSpiritTimer: activeBossEntity.bot?.spirit?.remaining ?? null,
          yoneSpiritMaxDuration: YONE_SPIRIT_DURATION,
          markedByETimer: activeBossEntity.markedByETimer,
          tauntRemaining:Math.max(0,(activeBossEntity.shenTauntedUntil??0)-ctx.time),
          tauntMaxDuration:activeBossEntity.shenTauntMaxDuration??SHEN_E_TAUNT_SECONDS,
          shenRMaxDuration: activeBossEntity.bot?.ionian?.visual.shenRBot?.soloRoll !== undefined ? SHEN_R_SOLO_CHANNEL_SECONDS : SHEN_R_CHANNEL_SECONDS,
          shenRRemaining: activeBossEntity.bot?.champion === 'shen' && activeBossEntity.bot.ionian?.visual.shenRBot ? Math.max(0,activeBossEntity.bot.ionian.visual.shenRBot.until-ctx.time) : undefined,
          stunRemaining: isStunned(activeBossEntity) ? Math.max(0, activeBossEntity.stunTimer ?? 0,
            activeBossEntity.stunnedUntilLanding ? activeBossEntity.suspendedTimer : 0) : 0,
          stunMaxDuration: Math.max(activeBossEntity.stunMaxDuration??0,activeBossEntity.stunTimer??0,activeBossEntity.stunnedUntilLanding?activeBossEntity.suspendedMaxDuration??activeBossEntity.suspendedTimer:0),
          suspendedRemaining: Math.max(0,activeBossEntity.suspendedTimer),
          suspendedMaxDuration: Math.max(activeBossEntity.suspendedMaxDuration??0,activeBossEntity.suspendedTimer),
          airborneRemaining: Math.max(0, activeBossEntity.airborneTimer),
          crowdControl: isStunned(activeBossEntity)
            ? 'stunned'
            : activeBossEntity.airborneTimer > 0
            ? 'airborne'
            : activeBossEntity.suspendedTimer > 0
            ? 'suspended'
            : null,
          yoneExecuteReady: isYoneExecuteReady(activeBossEntity, ctx.yone.spirit),
        }
      : null,
    bannerMessage:ctx.finalAtakhan?.phase==='reveal'?null:ctx.bannerMessage,
    finalCutscene:ctx.finalAtakhan?.phase==='reveal',
    tutorialFlags: { ...ctx.tutorialFlags },
    champion,
    yoneShield: ctx.yone.shield,
    eclipseShield:eclipseShield(ctx.save.ioniaGear,ctx.eclipse,ctx.time),
    eclipseMarkRemaining:eclipseMarkRemaining(ctx.save.ioniaGear,ctx.eclipse,ctx.time),
    mercurialCooldown:mercurialCooldown(ctx.player,ctx.time),mercurialRemaining:mercurialRemaining(ctx.player,ctx.time),
    ruinedKingHits:ruinedKingHits(ctx.player,ctx.save.ioniaGear),
    shojinRemaining:shojinRemaining(ctx.player,ctx.save.ioniaGear),shojinDamageRemaining:shojinDamageRemaining(ctx.player,ctx.save.ioniaGear),shojinStacks:shojinStacks(ctx.player,ctx.save.ioniaGear),
    shieldbowShield:shieldbowShield(ctx.player,ctx.save.ioniaGear,ctx.time),shieldbowRemaining:shieldbowRemaining(ctx.player,ctx.save.ioniaGear,ctx.time,'shieldbow'),shieldbowCooldown:shieldbowCooldown(ctx.player,ctx.save.ioniaGear,ctx.time,'shieldbow'),sterakRemaining:sterakRemaining(ctx.player,ctx.save.ioniaGear,ctx.time),sterakCooldown:shieldbowCooldown(ctx.player,ctx.save.ioniaGear,ctx.time,'sterak'),
    energizedCharge:Math.floor(energizedCharge(ctx.player,ctx.save.ioniaGear)),
    shieldReaverRemaining:shieldReaverRemaining(ctx.player,ctx.time),shieldReaverReduction:shieldReaverReduction(ctx.player,ctx.time),
    bloodthirsterShield:bloodthirsterShield(ctx.player,ctx.save.ioniaGear,ctx.time),bloodthirsterBuff:bloodthirsterBuff(ctx.player,ctx.save.ioniaGear,ctx.time),bloodthirsterCooldown:bloodthirsterCooldown(ctx.player,ctx.save.ioniaGear,ctx.time),
    guinsoo:guinsooActive(ctx.save.ioniaGear,ctx.guinsoo,ctx.time),
    adaptiveShellActive:adaptiveShellActive(ctx.save.ioniaGear,ctx.player.adaptiveShell),
    adaptiveShellRemaining:adaptiveShellCharge(ctx.save.ioniaGear,ctx.player.adaptiveShell),
    despairNext:ctx.player.despair?.next??0,
    phageRageRemaining:phageRemaining(ctx.player,ctx.save.ioniaGear),
    cleaverHasteRemaining:cleaverHasteRemaining(ctx.player,ctx.save.ioniaGear),cleaverShredStacks:cleaverStacks(ctx.player,ctx.time),cleaverShredRemaining:cleaverShredRemaining(ctx.player,ctx.time),
    deadMansCharge:deadMansDisplayCharge(ctx.player),
    krakenHits:ctx.krakenHits??0,
    twilightRemaining:twilightRemaining(ctx.save.ioniaGear,ctx.twilightBow,ctx.time),
    twilightNext:twilightPhase(ctx.save.ioniaGear,ctx.twilightBow),
    slingshotCooldown:slingshotCooldown(ctx.save.ioniaGear,ctx.slingshotReadyAt,ctx.time),
    hextechCooldown:hextechRemaining(ctx.player,ctx.time),
    oriCooldown:oriRemaining(ctx.player,ctx.time),oriShieldCooldown:oriShieldCooldown(ctx.player,ctx.time),oriShield:oriEquipped(ctx.save.ioniaGear)?oriShieldRemaining(ctx.player,ctx.time):0,
    arcaneHandCooldown:handRemaining(ctx.player,ctx.time),
    hextechCooldownMax:ctx.player.hextechCooldownMax,
    eclipseCooldown:eclipseCooldown(ctx.save.ioniaGear,ctx.eclipse,ctx.time),
    yoneWShieldTimer: ctx.getChampion() === 'yone' && ctx.yone.shield > 0 ? ctx.yone.shieldTimer : 0,
    yoneSpiritTimer: ctx.yone.spirit?.remaining ?? null,
    yoneRecallTimer: ctx.yone.action?.kind === 'eBack' ? ctx.yone.action.duration - ctx.yone.action.elapsed : null,
    allyChampion: {
      karmaMantra: ctx.allyChampion.karmaMantra,
      karmaMantraStacks: ctx.allyChampion.karmaMantraStacks,
      xinPassive:ctx.allyChampion.xin?.passive,xinQStacks:ctx.allyChampion.xin?.qStacks,xinQRemaining:ctx.allyChampion.xin?.qRemaining,xinESpeedRemaining:ctx.allyChampion.xin?.eSpeedRemaining,xinRRemaining:ctx.allyChampion.xin?.rRemaining,
      zaahenStacks:ctx.allyChampion.zaahen?.stacks,zaahenStackRemaining:ctx.allyChampion.zaahen?.stackTime,zaahenReviveCd:ctx.allyChampion.zaahen?.reviveCd,zaahenQPhase:ctx.allyChampion.zaahen?.qPhase,zaahenQRemaining:ctx.allyChampion.zaahen?.qRemaining,yunaraStacks:ctx.allyChampion.yunaraStacks,yunaraQRemaining:ctx.allyChampion.yunaraQRemaining,yunaraRRemaining:ctx.allyChampion.yunaraRRemaining,
      ireliaERecastRemaining: champion === 'irelia' ? ctx.allyChampion.ireliaEPlacement?.remaining : undefined,
      ireliaPassiveStacks: ireliaStacks,
      ireliaPassiveRemaining: ireliaStacks > 0 ? ctx.allyChampion.ireliaPassiveRemaining : undefined,
      ireliaWHoldRemaining: champion === 'irelia' && ctx.allyChampion.ireliaWHold !== undefined ? ctx.allyChampion.actionTimer : undefined,
      shenEmpowerStacks: ctx.allyChampion.shenEmpowerStacks,
      shenRMaxDuration: ctx.allyChampion.shenR?.soloRoll !== undefined ? SHEN_R_SOLO_CHANNEL_SECONDS : SHEN_R_CHANNEL_SECONDS,
      shenRRemaining: champion === 'shen' && ctx.allyChampion.shenR ? Math.max(0,ctx.allyChampion.shenR.until-ctx.time) : undefined,
      shenDomeTimer: ctx.allyChampion.shenDomeTimer,
      moveBoostTimer: ctx.allyChampion.moveBoostTimer,
      actionTimer: ctx.allyChampion.actionTimer,
    },
    isDevMode: ctx.dev.isDevMode,
    isPracticeMode: Boolean(ctx.dev.practice),
    practiceOpponent: ctx.dev.practice?.opponent.champion,
    devDuel: ctx.dev.isDevMode && ctx.enemies.some((enemy) => enemy.bot),
    devBossScenarioId:ctx.dev.isDevMode?ctx.dev.bossScenarioId:undefined,
    devBossScenarioCompleted:ctx.dev.isDevMode?ctx.dev.bossScenarioCompleted:undefined,
    duelPlayerExecuteReady: p.hp <= p.maxHp * YONE_EXECUTE_HP_RATIO &&
      ctx.enemies.some((enemy) => !enemy.dead && (enemy.bot?.spirit?.damage ?? 0) > 0),
    devSelectedUnit: ctx.dev.selectedUnit,
    devTimeScale: ctx.dev.timeScale,
    devGodMode: ctx.dev.godMode,
    devNoCooldown: ctx.dev.noCooldown,
    devEnemyAiActive: ctx.dev.enemyAiActive,
    devBotGearPreset:ctx.dev.botGearPreset,
    devAnimationOverride: ctx.dev.animationOverride,
    devActiveEnemiesCount: ctx.enemies.filter((e) => !e.dead).length,
    devLastDamageDealt: ctx.dev.lastDamageDealt,
    devTotalDamageDealt: ctx.dev.totalDamageDealt,
    devLastDamageTaken: ctx.dev.lastDamageTaken,
    devTotalDamageTaken: ctx.dev.totalDamageTaken,
    devDamageLogs: [...ctx.dev.damageLogs],
  };
}
