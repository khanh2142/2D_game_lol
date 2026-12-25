import {eclipseShield,eclipseCooldown} from './eclipse';
import { equippedGearIds } from './ioniaGear';
import { getQuestAcceptedIds, getQuestCompletionOrder } from './questJournal';
import {bootOmnivamp,bootProc,skillCooldownScale,skillHaste} from './bootEffects';
import {isIoniaGearEquipped} from './ioniaGear';
import {helmetStacks,helmetDefense,HELMET_HOLD_SECONDS,HELMET_DECAY_SECONDS} from './doranHelmet';
import { MANA_POTION_BASE_HEAL_PERCENT } from './bagItems';
import { BORDER_REGION, BORDER_FINISHED, BORDER_PATROL_COUNT, cleanBorderWaveKills } from './borderSkirmish';
import { metTrialChampions } from './championTrial';
import { BRIDGE_INTEGRITY_MAX } from './bridgeBossPhases';
import { SHEN_PASSIVE_COOLDOWN, SHEN_E_TAUNT_SECONDS, SHEN_R_CHANNEL_SECONDS, SHEN_R_SOLO_CHANNEL_SECONDS, shenQSpeed } from '../champions/shenKit';
import { snapshotResource } from './combatResource';
import { isChampionTarget } from './targetKind';
import { ireliaPassiveAttackBonus, ireliaPassiveAttackSpeedMultiplier } from '../champions/ireliaPassive';
import { bridgeCleared, bridgeWaveRemaining } from './bridgeWave';
import { canCastR, getLastBreathTargets } from '../champions/yasuo';
import type { HudSnapshot } from '../types';
import { getChampionMoveSpeed, REGIONS, REGION_MIN_LEVEL, getChampionBasicAttackTime } from '../worldData';
import { computeChampionStats } from './combat';
import { YONE_EXECUTE_HP_RATIO, YONE_SPIRIT_DURATION, isYoneExecuteReady } from '../yone';
import type { GameEngineContext } from './context';
import { ATAKHAN_TRACE_HINT, ATAKHAN_TRACE_RECOVERY_HINT, hasPendingAtakhanTrace, isAtakhanOutroPlaying } from './atakhanStory';
import { getBossTravelLockReason, getNearbyInteraction } from './quests';
import type { PvpFighterHud, PvpHudState } from './pvpTypes';

function buildPvpHudState(ctx: GameEngineContext): PvpHudState | undefined {
  const pvp = ctx.pvp;
  if (!pvp) return undefined;
  const p = ctx.player;
  const p2 = ctx.enemies[0];
  const remote = pvp.config.role === 'guest' ? pvp.remoteSnapshot : undefined;
  const p1Champ = ctx.getChampion();
  const p2Champ = p2?.bot?.champion ?? pvp.config.p2.champion;
  const p1Gear = remote?.p1.gear ?? equippedGearIds(ctx.save.ioniaGear);
  const p1Eclipse = remote?.p1.eclipseShield ?? eclipseShield(ctx.save.ioniaGear, ctx.eclipse, ctx.time);
  const p1Scale = skillCooldownScale(ctx.save.ioniaGear);
  const p1Stunned = ctx.duelStunnedUntilLanding || (ctx.duelStunTimer ?? 0) > 0;

  const p1Hud: PvpFighterHud = {
    champion: p1Champ,
    hp: Math.max(0, Math.round(p.hp)),
    maxHp: Math.max(1, Math.round(p.maxHp)),
    shield: Math.round(ctx.yone.shield),
    eclipseShield: Math.round(p1Eclipse),
    resource: snapshotResource(p.resource),
    cooldowns: remote?.p1.cooldowns ?? {
      q: Math.round(p.cdQ * p1Scale * 100) / 100,
      w: Math.round(p.cdW * p1Scale * 100) / 100,
      e: Math.round(p.cdE * p1Scale * 100) / 100,
      r: Math.round(p.cdR * p1Scale * 100) / 100,
      maxQ: Math.max(0.1, p.maxCdQ * p1Scale),
      maxW: Math.max(0.1, p.maxCdW * p1Scale),
      maxE: Math.max(0.1, p.maxCdE * p1Scale),
      maxR: Math.max(0.1, p.maxCdR * p1Scale),
    },
    qStacks: p.qStacks,
    ireliaStacks: p1Champ === 'irelia' ? ctx.allyChampion.ireliaPassiveStacks : 0,
    karmaMantraStacks: p1Champ === 'karma' ? ctx.allyChampion.karmaMantraStacks : 0,
    karmaMantraActive: p1Champ === 'karma' && ctx.allyChampion.karmaMantra,
    spiritTimer: p1Champ === 'yone' ? (ctx.yone.spirit?.remaining ?? null) : null,
    stunRemaining: p1Stunned ? Math.max(0, ctx.duelStunTimer ?? 0) : 0,
    tauntRemaining: Math.max(0, (ctx.shenTaunt?.until ?? 0) - ctx.time),
    airborneRemaining: Math.max(0, ctx.duelKnockup ?? 0),
    gear: p1Gear,
  };

  const bot = p2?.bot;
  const cd = bot?.cooldowns ?? { q: 0, w: 0, e: 0, r: 0 };
  const p2Gear = remote?.p2.gear ?? (bot?.devGear ? equippedGearIds(bot.devGear.gear) : []);
  const p2Eclipse = remote?.p2.eclipseShield ?? eclipseShield(bot?.devGear?.gear, bot?.devGear?.eclipse, ctx.time);
  const p2Stunned = Boolean(p2 && ((p2.stunTimer ?? 0) > 0 || Boolean(p2.stunnedUntilLanding && p2.suspendedTimer > 0)));

  const p2Hud: PvpFighterHud = {
    champion: p2Champ,
    hp: Math.max(0, Math.round(p2?.hp ?? remote?.p2.hp ?? 0)),
    maxHp: Math.max(1, Math.round(p2?.maxHp ?? remote?.p2.maxHp ?? 1)),
    shield: Math.round(bot?.shield ?? remote?.p2.shield ?? 0),
    eclipseShield: Math.round(p2Eclipse),
    resource: snapshotResource(p2?.resource) ?? remote?.p2.resource,
    cooldowns: remote?.p2.cooldowns ?? {
      q: Math.round(cd.q * 100) / 100,
      w: Math.round(cd.w * 100) / 100,
      e: Math.round(cd.e * 100) / 100,
      r: Math.round(cd.r * 100) / 100,
      maxQ: Math.max(cd.q, 4),
      maxW: Math.max(cd.w, 8),
      maxE: Math.max(cd.e, 7),
      maxR: Math.max(cd.r, 14),
    },
    qStacks: bot?.qStacks ?? remote?.p2.qStacks ?? 0,
    ireliaStacks: p2Champ === 'irelia' ? (bot?.ionian?.visual.ireliaPassiveStacks ?? 0) : 0,
    karmaMantraStacks: p2Champ === 'karma' ? (bot?.ionian?.visual.karmaMantraStacks ?? 0) : 0,
    karmaMantraActive: p2Champ === 'karma' && Boolean(bot?.ionian?.visual.karmaMantra),
    spiritTimer: p2Champ === 'yone' ? (bot?.spirit?.remaining ?? null) : null,
    stunRemaining: p2Stunned && p2 ? Math.max(0, p2.stunTimer ?? 0, p2.stunnedUntilLanding ? p2.suspendedTimer : 0) : 0,
    tauntRemaining: p2 ? Math.max(0, (p2.shenTauntedUntil ?? 0) - ctx.time) : 0,
    airborneRemaining: p2 ? Math.max(0, p2.airborneTimer) : 0,
    gear: p2Gear,
  };

  return {
    mode: pvp.config.mode,
    role: pvp.config.role,
    format: pvp.config.format,
    round: pvp.round,
    score: [pvp.score[0], pvp.score[1]],
    roundWinner: pvp.roundWinner,
    matchWinner: pvp.matchWinner,
    countdown: pvp.countdown,
    pingMs: pvp.pingMs,
    peerConnected: pvp.peerConnected,
    roomCode: pvp.config.roomCode,
    p1: p1Hud,
    p2: p2Hud,
  };
}

export function getOpeningHint(ctx: GameEngineContext): string | undefined {
  if (ctx.dev.isDevMode) return undefined;
  const id = ctx.save.currentRegion;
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
  const hasControl = (e: (typeof ctx.enemies)[number]) => isStunned(e) || e.airborneTimer > 0 || (e.shenTauntedUntil??0)>ctx.time;
  const activeBossEntity =
    nearbyEnemies.find(e => e.uid === ctx.rangedBasicTargetUid && hasControl(e)) ??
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
    resource: snapshotResource(p.resource),
    maxHp: p.maxHp,
    passiveCd: Number((champion === 'shen' ? ctx.allyChampion.shenPassiveCd ?? 0 : p.passiveCd).toFixed(1)),
    passiveMaxCd: champion === 'shen' ? SHEN_PASSIVE_COOLDOWN : p.passiveMaxCd,
    yasuoShieldWindow: ctx.getChampion() === 'yasuo' ? ctx.yone.shieldTimer : 0,
    level: ctx.save.level,
    attackDamage: computedStats.attack + ireliaPassiveAttackBonus(ireliaStacks),
    omnivamp:computedStats.omnivamp+bootOmnivamp(ctx),
    magicPower: computedStats.magicPower,
    armor: computedStats.armor+helmetDefense(ctx),
    magicResist: computedStats.magicResist+helmetDefense(ctx),
    attackSpeed: 1/getChampionBasicAttackTime(champion,ctx.save.level,champion==='shen'?shenQSpeed(ctx.allyChampion):ireliaPassiveAttackSpeedMultiplier(ireliaStacks)),
    moveSpeed: getChampionMoveSpeed(champion,ctx.save.ioniaGear),
    exp: ctx.save.exp,
    expToNext: ctx.save.expToNext,
    gold: ctx.save.gold,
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
    darkSealStacks:ctx.save.darkSealStacks,
    mejaiStacks:ctx.save.mejaiStacks,
    bootBuff:bootProc(ctx)>0&&ctx.bootProc?{id:ctx.bootProc.id,bonus:ctx.bootProc.bonus,remaining:ctx.bootProc.until-ctx.time}:undefined,
    knightsVowRemaining:Math.min(ctx.knightsVowRemaining??0,ctx.knightsVowAttackRemaining??0),
    doranHelmetStacks:helmetStacks(ctx),
    doranHelmetRemaining:helmetStacks(ctx)>0&&ctx.doranHelmet?Math.max(0,ctx.doranHelmet.lastHitAt+HELMET_HOLD_SECONDS+HELMET_DECAY_SECONDS-ctx.time):undefined,
    scytheProcRemaining:ctx.scytheProc&&ctx.player.hp>0&&ctx.time<ctx.scytheProc.until&&isIoniaGearEquipped(ctx.save.ioniaGear,'scythe')?ctx.scytheProc.until-ctx.time:undefined,
    scytheProcGold:ctx.scytheProc&&ctx.player.hp>0&&ctx.time<ctx.scytheProc.until&&isIoniaGearEquipped(ctx.save.ioniaGear,'scythe')?ctx.scytheProc.gold:undefined,
    firstPotionGranted: ctx.save.firstPotionGranted,
    hpPotionHealPercent: ctx.save.hpPotionHealPercent,
    hpPotionCooldown: p.hpPotionCooldown,
    hpPotionRegenTimer: p.hpPotionRegenTimer,
    hpPotionRegenMaxDuration: p.hpPotionRegenMaxDuration,
    maxPotionCooldown: p.maxPotionCooldown,
    qStacks: p.qStacks,
    qStackTimer: p.qStackTimer,
    skillHaste:skillHaste(ctx.save.ioniaGear),
    yoneEchoPreview:activeBossEntity?ctx.yone.spirit?.damage.get(activeBossEntity):undefined,
    zedMarkPreview:activeBossEntity?.zedMark?.recordedDamage,
    cdQ: p.cdQ*skillCooldownScale(ctx.save.ioniaGear),
    maxCdQ: p.maxCdQ*skillCooldownScale(ctx.save.ioniaGear),
    cdW: p.cdW*skillCooldownScale(ctx.save.ioniaGear),
    maxCdW: p.maxCdW*skillCooldownScale(ctx.save.ioniaGear),
    cdE: p.cdE*skillCooldownScale(ctx.save.ioniaGear),
    maxCdE: p.maxCdE*skillCooldownScale(ctx.save.ioniaGear),
    cdR: p.cdR*skillCooldownScale(ctx.save.ioniaGear),
    maxCdR: p.maxCdR*skillCooldownScale(ctx.save.ioniaGear),
    rReadyAirborne,
    regionId: region.id,
    regionName: region.name,
    regionSubtitle: region.subtitle,
    questIndex: ctx.save.questIndex,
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
          resource: snapshotResource(activeBossEntity.resource),
          name: activeBossEntity.name,
          isDummy: activeBossEntity.isDummy,
          hp: Math.max(0, activeBossEntity.dummyHealth?.hp ?? activeBossEntity.hp),
          maxHp: activeBossEntity.dummyHealth?.maxHp ?? activeBossEntity.maxHp,
          shield: activeBossEntity.bot?.shield ?? 0,
          eclipseShield:eclipseShield(activeBossEntity.bot?.devGear?.gear,activeBossEntity.bot?.devGear?.eclipse,ctx.time),
          eclipseCooldown:eclipseCooldown(activeBossEntity.bot?.devGear?.gear,activeBossEntity.bot?.devGear?.eclipse,ctx.time),
          champion: activeBossEntity.bot?.champion,
          level: activeBossEntity.bot?.level ?? activeBossEntity.level,
          dariusBloodrage:(activeBossEntity.darius?.bleedStacks??0)>=5,
          karmaMantraStacks:activeBossEntity.bot?.ionian?.visual.karmaMantraStacks,
          passiveCd: (activeBossEntity.bot?.champion === 'shen' ? activeBossEntity.bot.ionian?.visual.shenPassiveCd : activeBossEntity.bot?.passiveCd) ?? 0,
          hpPotionRegenTimer: activeBossEntity.bot?.hpPotionRegenTimer ?? 0,
          hpPotionRegenMaxDuration: activeBossEntity.bot?.hpPotionRegenMaxDuration ?? 0,
          devGear:activeBossEntity.bot?.devGear?equippedGearIds(activeBossEntity.bot.devGear.gear):undefined,
          hpPotions:activeBossEntity.bot?.devGear?activeBossEntity.bot.hpPotions:undefined,
          mpPotions:activeBossEntity.bot?.devGear?.mpPotions,
          mpPotionRegen:activeBossEntity.bot?.devGear?.mpRegen,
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
    bannerMessage: ctx.bannerMessage,
    tutorialFlags: { ...ctx.tutorialFlags },
    champion,
    yoneShield: ctx.yone.shield,
    eclipseShield:eclipseShield(ctx.save.ioniaGear,ctx.eclipse,ctx.time),
    eclipseCooldown:eclipseCooldown(ctx.save.ioniaGear,ctx.eclipse,ctx.time),
    yoneWShieldTimer: ctx.getChampion() === 'yone' && ctx.yone.shield > 0 ? ctx.yone.shieldTimer : 0,
    yoneSpiritTimer: ctx.yone.spirit?.remaining ?? null,
    yoneRecallTimer: ctx.yone.action?.kind === 'eBack' ? ctx.yone.action.duration - ctx.yone.action.elapsed : null,
    allyChampion: {
      karmaMantra: ctx.allyChampion.karmaMantra,
      karmaMantraStacks: ctx.allyChampion.karmaMantraStacks,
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
    pvp: buildPvpHudState(ctx),
  };
}
