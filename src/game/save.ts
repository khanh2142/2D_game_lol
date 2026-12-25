import {migrateVisitedRegions} from './systems/visitedRegions';
import {PILTOVER_REGIONS,PILTOVER_START_QUEST_INDEX,PILTOVER_POWER_QUEST,cleanPiltoverNodes,PILTOVER_NODES} from './campaign/piltover';
import {IXTAL_REGIONS,IXTAL_AXIOM_QUEST,IXTAL_START_QUEST_INDEX,normalizeIxtalAxiomStep} from './campaign/ixtal';
import {restoreCompletedCampaignDefeats} from './systems/campaignDefeats';
import {sanitizeKennenRace} from './systems/kennenRaceData';
import {sanitizeShadowQuest} from './systems/shadowQuestData';
import { cleanTargonSigils,TARGON_SIGIL_QUEST,TARGON_START_QUEST_INDEX } from './campaign/targon';
import { getExpToNext, EXP_CURVE_VERSION, migrateExperience } from './systems/experienceCurve';
import { cleanStarterQuestIds } from './systems/starterQuests';
import { getQuestCompletionOrder, POTION_QUEST_ID, recordQuestCompletion, recordQuestAcceptance } from './systems/questJournal';
import { IONIA_GEAR_IDS,normalizeIoniaGearLoadout,isStackableGear,gearCount } from './systems/ioniaGear';
import {normalizePurchasedStock,normalizePurchasedPotionPrices} from './systems/shopResale';
import { migrateCampaignRoute } from './systems/campaignRoute';
import { isTrialChampion, TRIAL_CAPACITY, migrateChampionTransform } from './systems/championTrial';
import { BAG_GROUND_LIMIT, cleanBagDrops, normalizePotionCount,migrateManaPotionPercent,MANA_POTION_BASE_HEAL_PERCENT } from './systems/bagItems';
import { sanitizeDeathGoldPouch } from './systems/deathGold';
import { PlayerSaveData } from './types';
import { PORO_POTION_BASE_HEAL_PERCENT, PORO_POTION_MAX_HEAL_PERCENT, REGIONS, QUESTS, REGION_ORDER, REGION_MIN_LEVEL } from './worldData';

const SAVE_KEY = 'yasuo_runeterra_save_v1';

export function createInitialSave(): PlayerSaveData {
  return {
    level: 1,
    exp: 0,
    expToNext: getExpToNext(1),
    expCurveVersion: EXP_CURVE_VERSION,
    gold: 120,
    hpPotions: 0,
    shopPurchased:{},
    shopPurchasedPrices:{},
    manaPotionHealPercent:MANA_POTION_BASE_HEAL_PERCENT,
    manaPotionBalanceVersion:1,
    firstPotionGranted: false,
    hpPotionHealPercent: PORO_POTION_BASE_HEAL_PERCENT,
    currentRegion: 'wasteland_prologue',
    unlockedRegions: ['wasteland_prologue'],
    visitedRegions: ['wasteland_prologue'],
    questIndex: 0,
    questCompletionOrder: [],
    questAcceptedIds:['q_tutorial_wasteland'],
    starterQuestCompletedIds:[],
    shadowClues:[],shadowQuestAccepted:false,shadowQuestGuided:false,shadowQuestCompleted:false,
    kennenRaceAccepted:false,kennenRaceCompleted:false,kennenRaceWon:false,kennenRaceBestMs:undefined,
    campaignRouteVersion: 3,
    templeBellsSolved:false, spiritFallsCleared:false,
    borderQuestAccepted:false, borderSkirmishCleared:false, borderWaveKills:[],
    questKills: 0,
    totalKills: 0,
    bossesDefeated: [],
  };
}

export function grantFirstPoroPotions(save: PlayerSaveData): boolean {
  if (save.firstPotionGranted) return false;
  save.hpPotions = normalizePotionCount(save.hpPotions + 2);
  recordQuestCompletion(save, POTION_QUEST_ID);
  save.firstPotionGranted = true;
  return true;
}

export function loadSaveData(): PlayerSaveData | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PlayerSaveData>;
    if (typeof parsed.level !== 'number' || typeof parsed.gold !== 'number') {
      return null;
    }
    const base = createInitialSave();
    // legacyBladeMigrationV021: refund retired shop gear once, no free upgrade.
    const legacyEquipped = parsed.ioniaGear as Record<string,unknown>|undefined;
    const legacyStored = parsed.ioniaGearStored as Record<string,unknown>|undefined;
    const retiredGear=['blade','guard'];
    const legacyDrops = Array.isArray(parsed.bagDrops) ? parsed.bagDrops.slice(0,BAG_GROUND_LIMIT)
      .filter(d=>d && retiredGear.includes(d.item as string)) : [];
    const validLegacyDrops=cleanBagDrops(legacyDrops.map(d=>({...d,item:'doran'})))?.length??0;
    const legacyCount=retiredGear.filter(id=>legacyEquipped?.[id]===true||legacyStored?.[id]===true).length+validLegacyDrops;
    const legacyChanged=retiredGear.some(id=>(legacyEquipped&&Object.hasOwn(legacyEquipped,id))||(legacyStored&&Object.hasOwn(legacyStored,id)))||legacyDrops.length>0;
    if(legacyChanged){
      for(const id of retiredGear){if(legacyEquipped)delete legacyEquipped[id];if(legacyStored)delete legacyStored[id];}
      if(Array.isArray(parsed.bagDrops))parsed.bagDrops=parsed.bagDrops.filter(d=>!d||!retiredGear.includes(d.item as string));
      if(typeof parsed.gold==='number'&&Number.isSafeInteger(parsed.gold+legacyCount*180))parsed.gold+=legacyCount*180;
      // Persist only the legacy item/refund migration; keep original loadSaveData returns untouched.
      try { localStorage.setItem(SAVE_KEY,JSON.stringify(parsed)); } catch { /* Save storage unavailable. */ }
    }
    normalizeIoniaGearLoadout(parsed);
    const healPercent = typeof parsed.hpPotionHealPercent === 'number' && Number.isFinite(parsed.hpPotionHealPercent)
      ? Math.max(PORO_POTION_BASE_HEAL_PERCENT, Math.min(PORO_POTION_MAX_HEAL_PERCENT, Math.floor(parsed.hpPotionHealPercent)))
      : PORO_POTION_BASE_HEAL_PERCENT;
    const { bridgeWaveKills, deathGoldPouch, manaPotions, manaPotionHealPercent, trialCards, metChampions, bagDrops, ioniaGearStored, ...stored } = parsed;
    const safePouch = sanitizeDeathGoldPouch(deathGoldPouch);
    const bagGround = cleanBagDrops(bagDrops);
    const gearStored = Object.fromEntries(IONIA_GEAR_IDS.map(id=>[id,isStackableGear(id)?gearCount(ioniaGearStored,id):ioniaGearStored?.[id] === true && parsed.ioniaGear?.[id] !== true]));
    const save: PlayerSaveData = {
      ...base,
      ...stored,
      ...migrateCampaignRoute(parsed,base),
      ...(safePouch ? { deathGoldPouch: safePouch } : {}),
      firstPotionGranted: typeof parsed.firstPotionGranted === 'boolean'
        ? parsed.firstPotionGranted
        : (typeof parsed.questIndex === 'number' && parsed.questIndex > 0) ||
          (typeof parsed.totalKills === 'number' && parsed.totalKills > 0) ||
          (Array.isArray(parsed.unlockedRegions) && parsed.unlockedRegions.includes('ionia_forest')),
      hpPotionHealPercent: healPercent,
      manaPotionHealPercent:migrateManaPotionPercent(manaPotionHealPercent,parsed.manaPotionBalanceVersion),
      manaPotionBalanceVersion:1,
      ...(typeof manaPotions==='number' && Number.isFinite(manaPotions) ?
        {manaPotions:normalizePotionCount(manaPotions)} : {}),
      ...(typeof trialCards === 'number' && Number.isFinite(trialCards) ? { trialCards: Math.max(0, Math.min(TRIAL_CAPACITY, Math.floor(trialCards))) } : {}),
      ...(Array.isArray(metChampions) ? { metChampions: [...new Set(metChampions.filter(isTrialChampion))] } : {}),
      ...(bagGround ? {bagDrops:bagGround} : {}),
      ...(Object.values(gearStored).some(Boolean) ? {ioniaGearStored:gearStored} : {}),
      hpPotions: typeof parsed.hpPotions === 'number' && Number.isFinite(parsed.hpPotions)
        ? normalizePotionCount(parsed.hpPotions)
        : base.hpPotions,
      shopPurchased:normalizePurchasedStock({
        hpPotions:normalizePotionCount(parsed.hpPotions),manaPotions:normalizePotionCount(parsed.manaPotions),
        trialCards:Math.min(TRIAL_CAPACITY,normalizePotionCount(parsed.trialCards)),
        firstPotionGranted:parsed.firstPotionGranted!==false,
        shopPurchased:parsed.shopPurchased,
      },true),
      shopPurchasedPrices:normalizePurchasedPotionPrices({
        hpPotions:normalizePotionCount(parsed.hpPotions),manaPotions:normalizePotionCount(parsed.manaPotions),
        trialCards:Math.min(TRIAL_CAPACITY,normalizePotionCount(parsed.trialCards)),
        firstPotionGranted:parsed.firstPotionGranted!==false,
        shopPurchased:parsed.shopPurchased,shopPurchasedPrices:parsed.shopPurchasedPrices,
      },true),
      bossesDefeated: Array.isArray(parsed.bossesDefeated) ? parsed.bossesDefeated : [],
      ...(Array.isArray(bridgeWaveKills) ? {
        bridgeWaveKills: [...new Set(bridgeWaveKills.filter((i) => Number.isInteger(i) && i >= 0 && i < REGIONS.ionia_bridge.spawns.length))],
      } : {}),
    };
    if(save.bridgeAtakhanCleared||!Number.isFinite(save.bridgeAtakhanPendingRewardLevel)||save.bridgeAtakhanPendingRewardLevel!<1)delete save.bridgeAtakhanPendingRewardLevel;
    restoreCompletedCampaignDefeats(save);
    if(save.questIndex>=TARGON_START_QUEST_INDEX && save.bossesDefeated.includes('boss_azir')&&!save.unlockedRegions.includes('targon_rakkor'))save.unlockedRegions.push('targon_rakkor');
    if(save.questIndex>=IXTAL_START_QUEST_INDEX&&save.bossesDefeated.includes('boss_targon_guardian')){
      for(let i=0;i<IXTAL_REGIONS.length&&save.questIndex>=IXTAL_START_QUEST_INDEX+i;i++){
        if(!save.unlockedRegions.includes(IXTAL_REGIONS[i]))save.unlockedRegions.push(IXTAL_REGIONS[i]);
      }
    }
    if(save.questIndex>=PILTOVER_START_QUEST_INDEX&&save.bossesDefeated.includes('boss_ixtal_axiarch')){
      for(let i=0;i<PILTOVER_REGIONS.length&&save.questIndex>=PILTOVER_START_QUEST_INDEX+i;i++){
        if(!save.unlockedRegions.includes(PILTOVER_REGIONS[i]))save.unlockedRegions.push(PILTOVER_REGIONS[i]);
      }
    }
    if(save.piltoverPowerNodes!==undefined||QUESTS[save.questIndex]?.id===PILTOVER_POWER_QUEST||save.questIndex>PILTOVER_START_QUEST_INDEX+2){
      save.piltoverPowerNodes=save.questIndex>PILTOVER_START_QUEST_INDEX+2?PILTOVER_NODES.map(n=>n.id):cleanPiltoverNodes(save.piltoverPowerNodes);
      if(QUESTS[save.questIndex]?.id===PILTOVER_POWER_QUEST)save.questKills=save.piltoverPowerNodes.length;
    }
    if(save.ixtalAxiomStep!==undefined||QUESTS[save.questIndex]?.id===IXTAL_AXIOM_QUEST){
      save.ixtalAxiomStep=save.questIndex>IXTAL_START_QUEST_INDEX+2?3:normalizeIxtalAxiomStep(save.ixtalAxiomStep);
      if(QUESTS[save.questIndex]?.id===IXTAL_AXIOM_QUEST)save.questKills=save.ixtalAxiomStep;
    }
    if(save.targonSigils!==undefined || QUESTS[save.questIndex]?.id===TARGON_SIGIL_QUEST){
      save.targonSigils=cleanTargonSigils(save.targonSigils);
      if(QUESTS[save.questIndex]?.id===TARGON_SIGIL_QUEST)save.questKills=save.targonSigils.length;
    }
    migrateChampionTransform(save);
    migrateExperience(save,parsed.expCurveVersion);
    // Do not lock established saves out of chapters they already unlocked.
    // Once only on the EXP-curve migration; keep level and in-level progress.
    if(parsed.expCurveVersion!==EXP_CURVE_VERSION){
      const floor=Math.max(1,...REGION_ORDER.filter(id=>save.unlockedRegions.includes(id)).map(id=>REGION_MIN_LEVEL[id]));
      if(save.level<floor){
        const fraction=save.exp/save.expToNext;
        save.level=floor;
        save.expToNext=getExpToNext(floor,Boolean(save.campaignChampion));
        save.exp=Math.floor(Math.min(fraction,1-1e-9)*save.expToNext);
      }
    }
    sanitizeShadowQuest(save);
    sanitizeKennenRace(save);
    save.visitedRegions=migrateVisitedRegions(save,parsed.visitedRegions);
    save.starterQuestCompletedIds = cleanStarterQuestIds(save.starterQuestCompletedIds);
    save.questCompletionOrder = getQuestCompletionOrder(save);
    recordQuestAcceptance(save);
    return save;
  } catch {
    return null;
  }
}

export function writeSaveData(data: PlayerSaveData): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function clearSaveData(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore
  }
}
