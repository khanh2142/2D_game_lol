import {cleanHextechCores} from './campaign/piltoverHextech';
import {cleanStardust} from './campaign/targonStardust';
import {REST_HUBS,isRestHub} from './campaign/restHubs';
import {migrateWorldRoute,isMainQuestDone,refreshLegacyUnlocks} from './systems/worldRouteMigration';
import {ZAUN_REGIONS,ZAUN_START_QUEST_INDEX,ZAUN_VENT_QUEST,ZAUN_VALVES,cleanZaunValves} from './campaign/zaun';
import {migrateVisitedRegions} from './systems/visitedRegions';
import {PILTOVER_REGIONS,PILTOVER_START_QUEST_INDEX,PILTOVER_POWER_QUEST,cleanPiltoverNodes,PILTOVER_NODES} from './campaign/piltover';
import {IXTAL_REGIONS,IXTAL_AXIOM_QUEST,IXTAL_START_QUEST_INDEX,normalizeIxtalAxiomStep} from './campaign/ixtal';
import {restoreCompletedCampaignDefeats} from './systems/campaignDefeats';
import {sanitizeKennenRace} from './systems/kennenRaceData';
import {sanitizeShadowQuest} from './systems/shadowQuestData';
import { cleanTargonSigils,TARGON_SIGIL_QUEST,TARGON_START_QUEST_INDEX,TARGON_SIGILS } from './campaign/targon';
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
    scytheGoldEarned:0,
    stardust:0,
    hextechCores:0,
    hextechAnomalies:0,
    targonStarGateOpened:false,
    hpPotions: 0,
    quickSlots: [null,null,null,null,null,null],
    shopPurchased:{},
    shopPurchasedPrices:{},
    manaPotionHealPercent:MANA_POTION_BASE_HEAL_PERCENT,
    manaPotionBalanceVersion:1,
    firstPotionGranted: false,
    hpPotionHealPercent: PORO_POTION_BASE_HEAL_PERCENT,
    currentRegion: 'wasteland_prologue',
    unlockedRegions: ['wasteland_prologue'],
    visitedRegions: ['wasteland_prologue'],
    restBriefings:[],
    questIndex: 0,
    questCompletionOrder: [],
    questAcceptedIds:['q_tutorial_wasteland'],
    starterQuestCompletedIds:[],
    shadowClues:[],shadowQuestAccepted:false,shadowQuestGuided:false,shadowQuestCompleted:false,
    kennenRaceAccepted:false,kennenRaceCompleted:false,kennenRaceWon:false,kennenRaceBestMs:undefined,
    campaignRouteVersion: 3,
    worldRouteVersion:1,
    templeBellsSolved:false, spiritFallsCleared:false,
    borderQuestAccepted:false, borderSkirmishCleared:false, borderWaveKills:[], finalAtakhanCleared:false, darkinQuestStarted:false,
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
    if(parsed.worldRouteVersion!==1){try{const key=SAVE_KEY+'_pre_world_route_v1';if(!localStorage.getItem(key))localStorage.setItem(key,raw);}catch{/* Storage unavailable: migration remains in memory until normal save. */}}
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
      finalAtakhanCleared:parsed.finalAtakhanCleared===true,
      darkinQuestStarted:parsed.finalAtakhanCleared===true&&parsed.darkinQuestStarted===true,
      scytheGoldEarned:normalizePotionCount(parsed.scytheGoldEarned),
      stardust:cleanStardust(parsed.stardust),
      hextechCores:cleanHextechCores(parsed.hextechCores),
      hextechAnomalies:cleanHextechCores(parsed.hextechAnomalies),
      targonStarGateOpened:parsed.targonStarGateOpened===true || (parsed.targonStarGateOpened===undefined && (parsed.currentRegion==='targon_summit'||(Array.isArray(parsed.visitedRegions)&&parsed.visitedRegions.includes('targon_summit')))),
      ...(parsed.worldRouteVersion===1&&parsed.legacyRouteAccess?{
        // Legacy active quest can be out of sequence. Never infer Ionia flags
        // from a relocated numeric index on subsequent reloads.
        campaignRouteVersion:3 as const,
        questIndex:parsed.questIndex??0,questKills:parsed.questKills??0,
        unlockedRegions:Array.isArray(parsed.unlockedRegions)?parsed.unlockedRegions:base.unlockedRegions,
        templeBellsSolved:parsed.templeBellsSolved===true,spiritFallsCleared:parsed.spiritFallsCleared===true,
        borderQuestAccepted:parsed.borderQuestAccepted===true,borderSkirmishCleared:parsed.borderSkirmishCleared===true,
      }:migrateCampaignRoute(parsed,base)),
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
    migrateWorldRoute(save,parsed);
    restoreCompletedCampaignDefeats(save);
    if(save.zaunValves!==undefined||QUESTS[save.questIndex]?.id===ZAUN_VENT_QUEST||isMainQuestDone(save,ZAUN_START_QUEST_INDEX+2)){
      save.zaunValves=isMainQuestDone(save,ZAUN_START_QUEST_INDEX+2)?ZAUN_VALVES.map(v=>v.id):cleanZaunValves(save.zaunValves);
      if(QUESTS[save.questIndex]?.id===ZAUN_VENT_QUEST)save.questKills=save.zaunValves.length;
    }
    if(save.piltoverPowerNodes!==undefined||QUESTS[save.questIndex]?.id===PILTOVER_POWER_QUEST||isMainQuestDone(save,PILTOVER_START_QUEST_INDEX+2)){
      save.piltoverPowerNodes=isMainQuestDone(save,PILTOVER_START_QUEST_INDEX+2)?PILTOVER_NODES.map(n=>n.id):cleanPiltoverNodes(save.piltoverPowerNodes);
      if(QUESTS[save.questIndex]?.id===PILTOVER_POWER_QUEST)save.questKills=save.piltoverPowerNodes.length;
    }
    if(save.ixtalAxiomStep!==undefined||QUESTS[save.questIndex]?.id===IXTAL_AXIOM_QUEST||isMainQuestDone(save,IXTAL_START_QUEST_INDEX+2)){
      save.ixtalAxiomStep=isMainQuestDone(save,IXTAL_START_QUEST_INDEX+2)?3:normalizeIxtalAxiomStep(save.ixtalAxiomStep);
      if(QUESTS[save.questIndex]?.id===IXTAL_AXIOM_QUEST)save.questKills=save.ixtalAxiomStep;
    }
    if(save.targonSigils!==undefined || QUESTS[save.questIndex]?.id===TARGON_SIGIL_QUEST||isMainQuestDone(save,TARGON_START_QUEST_INDEX+2)){
      save.targonSigils=isMainQuestDone(save,TARGON_START_QUEST_INDEX+2)?TARGON_SIGILS.map(s=>s.id):cleanTargonSigils(save.targonSigils);
      if(QUESTS[save.questIndex]?.id===TARGON_SIGIL_QUEST)save.questKills=save.targonSigils.length;
    }
    migrateChampionTransform(save);
    migrateExperience(save,parsed.expCurveVersion);
    refreshLegacyUnlocks(save);
    // No old boss/level/progression is reset. Grandfather only paths already
    // unlocked in a save that predates rest camps; never mark new camps visited.
    const originalUnlocks=Array.isArray(parsed.unlockedRegions)?parsed.unlockedRegions:[];
    save.restBriefings=Array.isArray(parsed.restBriefings)
      ? [...new Set(parsed.restBriefings.filter(isRestHub))]
      : REST_HUBS.filter(h=>originalUnlocks.includes(h.next)).map(h=>h.id);
    for(const h of REST_HUBS){
      if(save.legacyRouteAccess)continue; // already level-gated by refreshLegacyUnlocks
      const portal=REGIONS[h.id].portals.find(p=>p.targetRegion===h.next);
      const index=portal?.requiredQuestIndex??0;
      if((index>0&&isMainQuestDone(save,index-1))||originalUnlocks.includes(h.next)||save.currentRegion===h.id)
        if(!save.unlockedRegions.includes(h.id))save.unlockedRegions.push(h.id);
    }
    // Existing border veterans can visit the new branch without replaying
    // any objective. Discovery / fast travel still requires actual entry.
    if(!save.legacyRouteAccess&&save.borderSkirmishCleared&&!save.unlockedRegions.includes('ionia_atakhan_camp'))
      save.unlockedRegions.push('ionia_atakhan_camp');
    sanitizeShadowQuest(save);
    sanitizeKennenRace(save);
    if(!save.legacyRouteAccess)save.visitedRegions=migrateVisitedRegions(save,parsed.visitedRegions);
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
