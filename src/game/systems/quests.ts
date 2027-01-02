import {clearUnequippedLifeline} from './shieldbow';
import {getQuickItemSlots,bindQuickPotion,QUICK_ITEM_CAPACITY} from './ioniaGear';
import {clearOriTransient,oriEquipped} from './arcaneItemRules';
import {rollHextechCore,HEXTECH_CORE_LIFE_SECONDS,exchangeHextechAnomaly,HEXTECH_ANOMALY_COST,HEXTECH_ANOMALY_COST_LABEL,HEXTECH_GUNBLADE_COST,cleanHextechCores} from '../campaign/piltoverHextech';
import {grantStardust,hasTargonStarGate,openTargonStarGate,rollTargonStardust,targonStarGateReason,STARDUST_LIFE_SECONDS,TARGON_STARDUST_REQUIRED} from '../campaign/targonStardust';
import {isFinalAtakhanActive,recordFinalBriefing,tryFinalAtakhanStart,finalAtakhanStartPrompt,isFinalAtakhanBoss,finalAtakhanHpFloor,finalAtakhanNpcs,beginDarkinQuest} from './finalAtakhan';
import {isWorldMapDestination} from './worldMapDestination';
import {gearShopRegion,isGearSoldAt} from './regionalShopStock';
import {isMerchantHub,restHubForRegion,isRestHub} from '../campaign/restHubs';
import {immolateItem} from './immolate';
import {refreshLegacyUnlocks,selectLegacyQuestForRegion,isMainQuestDone} from './worldRouteMigration';
import {ZAUN_REGIONS,ZAUN_START_QUEST_INDEX,ZAUN_VENT_QUEST,ZAUN_VALVES,isZaunRegion,nearbyZaunValve,cleanZaunValves} from '../campaign/zaun';
import {hasVisitedRegion} from './visitedRegions';
import {nearbyIxtalVine,startIxtalVine} from '../campaign/ixtalVines';
import {PILTOVER_REGIONS,PILTOVER_START_QUEST_INDEX,PILTOVER_POWER_QUEST,PILTOVER_NODES,isPiltoverRegion,nearbyPiltoverNode,cleanPiltoverNodes} from '../campaign/piltover';
import {IXTAL_REGIONS,IXTAL_START_QUEST_INDEX,IXTAL_AXIOM_QUEST,IXTAL_AXIOMS,IXTAL_AXIOM_HINT,isIxtalRegion,nearbyIxtalAxiom,normalizeIxtalAxiomStep} from '../campaign/ixtal';
import {isPermanentCampaignEnemy,isRecordedCampaignDefeat} from './campaignDefeats';
import {acceptKennenRace,racePrompt,tryRaceInteract,inRace,RACE_REGION} from './kennenRace';
import {acknowledgeShadowQuest,shadowPrompt,tryShadowInteract,shadowEncounterActive,SHADOW_REGION} from './shadowQuest';
import { cleanTargonSigils,nearbyTargonSigil,TARGON_SIGIL_QUEST,TARGON_SIGILS,TARGON_REGIONS,TARGON_START_QUEST_INDEX,isTargonRegion } from '../campaign/targon';
import { cleanStarterQuestIds, ownsStarterQuestItem, STARTER_QUEST_EXP, STARTER_QUEST_GOLD, starterQuestDone, starterQuestForItem, starterQuestForNpc, type StarterQuest } from './starterQuests';
import { autoQuestRegion, recordQuestAcceptance, recordQuestCompletion } from './questJournal';
import { getExpToNext } from './experienceCurve';
import {getCampaignEnemyBaseLevel} from './encounterBalance';
import {DEV_POTION_STOCK} from './devBotGear';
import {grantBootKill} from './bootEffects';
import {markShopPurchase,spendShopStock,spendShopStockPrice,removeShopSale,shopBuyPrice,shopOriginalPrice} from './shopResale';
import { BORDER_REGION, BORDER_QUEST, BORDER_PATROL_COUNT, BORDER_FINISHED, cleanBorderWaveKills } from './borderSkirmish';
import { FALLS_QUEST, nearFallsMarker, nearFallsRope, startFallsClimb } from './spiritFalls';
import { nearbyTempleBell, nextTempleBellStep, TEMPLE_GATE_X,TEMPLE_GATE_Y, WIND_TEMPLE_QUEST } from './windTemple';
import { recordCampaignChampions, TRIAL_CAPACITY } from './championTrial';
import { BAG_GROUND_LIMIT,BAG_ITEM_LABELS,getNextManaPotionUpgrade,sanitizeManaPotionPercent,MANA_POTION_SECONDS,isBagItem,isGear,type BagAction,type BagItemId } from './bagItems';
import { changeResource } from './combatResource';
import { BRIDGE_FIGHT_X } from './bridgeEncounter';
import { getNearbyDeathGold, recoverDeathGold } from './deathGold';
import { soundFX } from '../audio';
import type { EnemyEntity, Portal, RegionId, NpcId } from '../types';
import {
  PORO_POTION_BASE_HEAL_PERCENT,
  QUESTS,
  REGIONS,
  REGION_EXP_MULTIPLIER, REGION_MIN_LEVEL,
  getCampaignEnemyExperience,getCampaignQuestExperience,getCampaignEnemyGold,getCampaignQuestGold,
  getForwardLevelRequirement,
  getNextPoroPotionUpgrade,
  getStoryRespawnRegion,
} from '../worldData';
import { grantFirstPoroPotions } from '../save';
import { isIoniaGearActive, IONIA_GEAR, isStackableGear,gearCount,ownedGearCount,setStackableCount,removeStackableCopies,addStackableCopy,DEMON_BOOK_RECIPE, MEJAI_UPGRADE_COST, getGearCraftPlan, grantMejaiKill, gearPurchasePrice, isUpgradedBoots, ownsBasicBoots, canEquipIoniaGear, equipIoniaGear, isIoniaGearEquipped, scytheKillGold, grantDarkSealKill, loseDarkSealStacks, type IoniaGear } from './ioniaGear';
import { bridgeCleared, bridgeWaveRemaining } from './bridgeWave';
import { ATAKHAN_LEGACY_KIND, isAtakhanScriptedEscape, ATAKHAN_QUEST, ATAKHAN_TRACE_HINT, getAtakhanTracePosition, hasPendingAtakhanTrace, isAtakhanOutroPlaying, unlockTempleFromAtakhan } from './atakhanStory';
import { YONE_SPIRIT_TRAVEL_HINT } from '../yone';
import {claimDeathDanceHeal} from './deathDance';
import { addShake, resetPlayerCombatState, spawnBurst, spawnFloatingText } from './combat';
import { getWalkableSpanAt } from './terrainAwareness';
import type { GameEngineContext } from './context';

export function blockYoneSpiritTravel(ctx: GameEngineContext): boolean {
  if (!ctx.yone.spirit) return false;
  ctx.showBanner(YONE_SPIRIT_TRAVEL_HINT);
  return true;
}

export function useHpPotion(ctx: GameEngineContext): void {
  const p = ctx.player;
  if (ctx.save.hpPotions <= 0 || p.hp >= p.maxHp || p.hpPotionCooldown > 0) return;
  spendShopStock(ctx.save,'hp');
  ctx.save.hpPotions -= 1;
  p.hpPotionCooldown = p.maxPotionCooldown;
  p.hpPotionRegenTimer += 6;
  p.hpPotionRegenMaxDuration += 6;
  soundFX.playPotion();
  spawnBurst(ctx, p.x + p.w / 2, p.y + p.h / 2, '#4ade80', 12, 120);
  spawnFloatingText(ctx, p.x + p.w / 2, p.y - 12, 'HỒI MÁU · 6s', '#4ade80', 0.85);
  ctx.persistSave();
  ctx.emitHud();
}

const potionMerchantName=(ctx:GameEngineContext)=>REGIONS[ctx.save.currentRegion].npcs.find(n=>n.id==='merchant_arelia')?.name??'Karma';
export function buyPotion(ctx: GameEngineContext, type: 'hp'|'mp'): { ok: boolean; message: string } {
  const combatLock = getNpcCombatLockReason(ctx);
  if (combatLock) return { ok: false, message: combatLock };
  if (type==='mp') {
    if (ctx.player.resource?.kind!=='mana' && (ctx.dev.isDevMode || ctx.getChampion()!=='yasuo')) return {ok:false,message:'Dạng này không mua được bình hồi năng lượng.'};
    if (!canOpenAreliaShop(ctx)) return {ok:false,message:'Hãy đứng cạnh '+potionMerchantName(ctx)+' để mua.'};
    if(ctx.dev.isDevMode&&(ctx.save.manaPotions??0)>=DEV_POTION_STOCK)return {ok:false,message:'Dev: đã đủ 99 bình MP.'};
    if (!Number.isSafeInteger((ctx.save.manaPotions??0)+1)) return {ok:false,message:'Số lượng vượt phạm vi lưu trữ.'};
    const cost=shopBuyPrice('mp',ctx.save);
    if (ctx.save.gold<cost) return {ok:false,message:'Không đủ vàng.'};
    ctx.save.gold-=cost;
    markShopPurchase(ctx.save,'mp',cost);
    ctx.save.manaPotions=(ctx.save.manaPotions??0)+1;
    soundFX.playCoin();
    ctx.persistSave();
    ctx.emitHud();
    return {ok:true,message:'Đã mua Bình hồi năng lượng!'};
  }
  if (!ctx.save.firstPotionGranted) {
    return { ok: false, message: 'Hãy gặp Karma ở Làng Cổ Ionia để nhận bình máu đầu tiên.' };
  }
  if(isRestHub(ctx.save.currentRegion)&&!canOpenAreliaShop(ctx))return {ok:false,message:'Hãy đứng cạnh '+potionMerchantName(ctx)+' để mua.'};
  if(ctx.dev.isDevMode&&ctx.save.hpPotions>=DEV_POTION_STOCK)return {ok:false,message:'Dev: đã đủ 99 bình HP.'};
  if (!Number.isSafeInteger(ctx.save.hpPotions+1)) return {ok:false,message:'Số lượng vượt phạm vi lưu trữ.'};
  const cost = shopBuyPrice('hp',ctx.save);
  if (ctx.save.gold < cost) {
    return { ok: false, message: 'Không đủ Vàng!' };
  }
  ctx.save.gold -= cost;
  markShopPurchase(ctx.save,'hp',cost);
  ctx.save.hpPotions += 1;
  soundFX.playCoin();
  ctx.persistSave();
  ctx.emitHud();
  return {
    ok: true,
    message: 'Đã mua Bình máu Poro!',
  };
}

export function upgradeManaPotion(ctx: GameEngineContext): {ok:boolean;message:string} {
  if (!canOpenAreliaShop(ctx)) return {ok:false,message:'Hãy đứng cạnh '+potionMerchantName(ctx)+' để nâng cấp bình MP.'};
  if (ctx.player.resource?.kind!=='mana' && (ctx.dev.isDevMode || ctx.getChampion()!=='yasuo')) return {ok:false,message:'Dạng này không nâng cấp bình MP.'};
  const next=getNextManaPotionUpgrade(sanitizeManaPotionPercent(ctx.save.manaPotionHealPercent));
  if (!next) return {ok:false,message:'Bình MP đã đạt mức tối đa.'};
  if(ctx.save.gold<next.cost)return {ok:false,message:`Cần ${next.cost} vàng để nâng cấp bình MP.`};
  ctx.save.gold-=next.cost;ctx.save.manaPotionHealPercent=next.healPercent;
  soundFX.playLevelUp();ctx.persistSave();ctx.emitHud();
  return {ok:true,message:`Bình MP hồi ${next.healPercent}% trong 6 giây!`};
}

export function upgradeHpPotion(ctx: GameEngineContext): { ok: boolean; message: string } {
  const combatLock = getNpcCombatLockReason(ctx);
  if (combatLock) return { ok: false, message: combatLock };
  if (!isMerchantHub(ctx.save.currentRegion) || !ctx.save.firstPotionGranted) {
    return { ok: false, message: 'Hãy gặp Karma ở Làng Cổ Ionia trước.' };
  }
  if(isRestHub(ctx.save.currentRegion)&&!canOpenAreliaShop(ctx))return {ok:false,message:'Hãy đứng cạnh '+potionMerchantName(ctx)+' để nâng cấp bình máu.'};
  const next = getNextPoroPotionUpgrade(ctx.save.hpPotionHealPercent);
  if (!next) return { ok: false, message: 'Bình máu Poro đã đạt mức tối đa.' };
  if (ctx.save.gold < next.cost) {
    return { ok: false, message: `Cần ${next.cost} Vàng để nâng cấp bình máu.` };
  }
  ctx.save.gold -= next.cost;
  ctx.save.hpPotionHealPercent = next.healPercent;
  soundFX.playLevelUp();
  ctx.persistSave();
  ctx.emitHud();
  return { ok: true, message: `Bình máu hồi ${next.healPercent}% HP trong 6 giây!` };
}

function getActiveEncounter(ctx: GameEngineContext): EnemyEntity | undefined {
  if (ctx.dev.isDevMode && !ctx.dev.enemyAiActive) return undefined;
  return ctx.enemies.find(e => !e.dead && !e.isDummy &&
    (e.isBoss ? e.bossEngaged : Boolean(e.bot && e.botEngaged)));
}

export function getBossTravelLockReason(ctx: GameEngineContext): string | undefined {
  if(isFinalAtakhanActive(ctx))return 'Đang đối đầu Atakhan tại Trại Linh Sơn.';
  if(inRace(ctx))return "Đang ở đường đua. Dùng nút Rời đường đua để trở về.";
  if(shadowEncounterActive(ctx))return "Đang đối đầu Zed trong Phế Tích Hội Bóng Tối.";
  const enemy = getActiveEncounter(ctx);
  return enemy ? `Đang giao chiến với ${enemy.name}. Hạ ${enemy.isBoss ? 'boss' : 'bot tướng'} để chuyển vùng.` : undefined;
}

/** A selected live Dev champion duel starts when enemy AI is enabled. The
 * Dev panel only pauses the duel; NPCs stay hidden until it really ends. */
export function hideDevCombatNpcs(ctx: GameEngineContext): boolean {
  return Boolean(ctx.dev.practice||isFinalAtakhanActive(ctx)) || ctx.dev.isDevMode && ctx.dev.enemyAiActive && ctx.player.hp > 0 &&
    ctx.enemies.some(e => !!e.bot && !e.isDummy && !e.dead && e.hp > 0);
}

function getNpcCombatLockReason(ctx: GameEngineContext): string | undefined {
  return hideDevCombatNpcs(ctx) || getActiveEncounter(ctx) ? 'Đang giao chiến. Không thể nói chuyện hay mở cửa hàng NPC.' : undefined;
}

function completeStarterQuest(ctx:GameEngineContext,q:StarterQuest):boolean {
  const save=ctx.save;
  if(ctx.dev.isDevMode||starterQuestDone(save,q)||!cleanStarterQuestIds(save.questAcceptedIds).includes(q.id)||!ownsStarterQuestItem(save,q))return false;
  recordQuestCompletion(save,q.id);
  save.starterQuestCompletedIds=[...cleanStarterQuestIds(save.starterQuestCompletedIds),q.id];
  recordQuestAcceptance(save);
  save.gold+=STARTER_QUEST_GOLD;
  grantExp(ctx,STARTER_QUEST_EXP);
  ctx.showBanner(`Hoàn thành: ${q.title} · +${STARTER_QUEST_GOLD} vàng · +${STARTER_QUEST_EXP} EXP`);
  return true;
}

function acceptStarterQuest(ctx:GameEngineContext,npc:NpcId):void {
  if(ctx.dev.isDevMode||ctx.save.currentRegion!=='ionia_village')return;
  const q=starterQuestForNpc(npc);
  if(!q||starterQuestDone(ctx.save,q))return;
  const alreadyAccepted=cleanStarterQuestIds(ctx.save.questAcceptedIds).includes(q.id);
  if(!alreadyAccepted){
    ctx.save.questAcceptedIds=[...(ctx.save.questAcceptedIds??[]),q.id];
    recordQuestAcceptance(ctx.save);
  }
  const completed=completeStarterQuest(ctx,q);
  if(!alreadyAccepted||completed){
    ctx.persistSave();ctx.emitHud();
  }
}

export function buyIoniaGear(ctx: GameEngineContext, key: IoniaGear): { ok: boolean; message: string } {
  if(!isIoniaGearActive(key))return {ok:false,message:'Trang bị đang tạm khóa.'};
  if (!isGear(key)) return {ok:false,message:'Trang bị không còn bán.'};
  if(ctx.player.hp<=0||getNpcCombatLockReason(ctx))return {ok:false,message:'Hãy mua trang bị ngoài giao chiến.'};
  const item = IONIA_GEAR[key];
  const shopNpc=getNearbyInteraction(ctx).npcId;
  if (ctx.gameState !== 'PLAYING' || !isMerchantHub(ctx.save.currentRegion)
    || shopNpc !== item.merchant) return { ok: false, message: 'Đứng cạnh đúng cửa hàng để mua.' };
  if(!isGearSoldAt(ctx.save.currentRegion,shopNpc,key)){
    return {ok:false,message:'Trang bị này chỉ bán tại '+REGIONS[gearShopRegion(key)].name+'.'};
  }
  if (item.merchant==='merchant_arelia'&&!canOpenAreliaShop(ctx)) return {ok:false,message:'Hãy đứng gần '+potionMerchantName(ctx)+' và hoàn thành trò chuyện đầu tiên.'};
  if (ctx.save.level < item.minLevel) return { ok: false, message: `Cần cấp ${item.minLevel} để mua trang bị.` };
  if(key==='arcaneHand'||key==='arcaneOri'){
    const s=ctx.save;
    if(ctx.dev.practice)return {ok:false,message:'Không giao dịch trong Luyện tập.'};
    if(ownedGearCount(s,key))return {ok:false,message:'Chỉ sở hữu một '+item.title+'.'};
    if(!ctx.dev.isDevMode&&cleanHextechCores(s.hextechAnomalies)<1)return {ok:false,message:'Cần 1 Arcane Orb.'};
    if(!ctx.dev.isDevMode)s.hextechAnomalies=cleanHextechCores(s.hextechAnomalies)-1;
    const equipped=canEquipIoniaGear(s.ioniaGear,key,s.quickSlots);
    if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,[key]:true};
    ctx.recalcPlayerStats();soundFX.playCoin();ctx.persistSave();ctx.emitHud();
    return {ok:true,message:(ctx.dev.isDevMode?'Đã nhận thử ':'Đã đổi 1 Arcane Orb lấy ')+item.title+'.'+(equipped?' Đã trang bị.':' Đưa vào ba lô.')};
  }
  if(key==='hextechGunblade'||key==='hextechGlp'||key==='hextechRevolver'||key==='hextechProtobelt'||key==='hextechAlternator'){
    const s=ctx.save;
    if(ctx.dev.practice)return {ok:false,message:'Không giao dịch trong Luyện tập.'};
    if(ownedGearCount(s,key))return {ok:false,message:'Chỉ sở hữu một '+item.title+'.'};
    const cores=IONIA_GEAR[key].hextechCost;
    if(!ctx.dev.isDevMode&&cleanHextechCores(s.hextechCores)<cores)return {ok:false,message:'Cần đủ '+cores+' Lõi Hextech.'};
    if(!ctx.dev.isDevMode)s.hextechCores=cleanHextechCores(s.hextechCores)-cores;
    const equipped=canEquipIoniaGear(s.ioniaGear,key,s.quickSlots);
    if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,[key]:true};
    ctx.recalcPlayerStats();soundFX.playCoin();ctx.persistSave();ctx.emitHud();
    return {ok:true,message:(ctx.dev.isDevMode?'Đã nhận thử ':'Đã đổi '+cores+' Lõi lấy ')+item.title+'.'+(equipped?' Đã trang bị.':' Đưa vào ba lô.')};
  }
  if(key==='sterak'||key==='deathDance'||key==='mercurial'||key==='ruinedKing'||key==='shojin'||key==='shieldbow'||key==='collector'||key==='statikkShiv'||key==='eclipseReworked'||key==='serpentsFang'||key==='serratedDirk'||key==='bloodthirster'||key==='infinityEdge'||key==='blackCleaver'||key==='phage'||key==='mejai'||key==='knightsVow'||key==='eclipse'||key==='recurveBow'||key==='scoutSlingshot'||key==='twilightBow'||key==='nashorsTooth'||key==='krakenSlayer'||key==='witsEnd'||key==='guinsoo'||key==='brambleVest'||key==='thornmail'||key==='deadMansPlate'||key==='bamisCinder'||key==='sunfireAegis'||key==='unendingDespair'||key==='jaksho'||isStackableGear(key)){
    const s=ctx.save;
    if(!isStackableGear(key)&&ownedGearCount(s,key))return {ok:false,message:'Chỉ sở hữu một '+item.title+'.'};
    if(isStackableGear(key)&&ownedGearCount(s,key)>=Number.MAX_SAFE_INTEGER-6)return {ok:false,message:'Số lượng vượt phạm vi lưu trữ.'};
    const plan=getGearCraftPlan(key,s),cost=plan?.gold??item.cost;
    if(s.gold<cost)return {ok:false,message:'Không đủ vàng.'};
    // Only commit once the full recipe and fee can be afforded. No intermediate equip or purchase.
    if(plan){
      for(const material of Object.keys(plan.consume) as IoniaGear[]){
        if(isStackableGear(material))removeStackableCopies(s,material,plan.consume[material]??0);
        else if(material==='scythe'){
          s.ioniaGear={...s.ioniaGear,scythe:false};s.ioniaGearStored={...s.ioniaGearStored,scythe:false};ctx.scytheProc=undefined;
        }else if(material==='scoutSlingshot'){
          s.ioniaGear={...s.ioniaGear,scoutSlingshot:false};s.ioniaGearStored={...s.ioniaGearStored,scoutSlingshot:false};ctx.slingshotReadyAt=undefined;
        }else if(material==='serratedDirk'){
          s.ioniaGear={...s.ioniaGear,serratedDirk:false};s.ioniaGearStored={...s.ioniaGearStored,serratedDirk:false};
        }else if(material==='phage'){
          s.ioniaGear={...s.ioniaGear,phage:false};s.ioniaGearStored={...s.ioniaGearStored,phage:false};ctx.player.phageRageRemaining=0;
        }else if(material==='darkSeal'){
          s.ioniaGear={...s.ioniaGear,darkSeal:false};s.ioniaGearStored={...s.ioniaGearStored,darkSeal:false};
          s.darkSealStacks=0;
        }else if(material==='doranHelmet'){
          s.ioniaGear={...s.ioniaGear,doranHelmet:false};s.ioniaGearStored={...s.ioniaGearStored,doranHelmet:false};
          ctx.doranHelmet=undefined;
        }else if(material==='bamisCinder'){
          s.ioniaGear={...s.ioniaGear,bamisCinder:false};s.ioniaGearStored={...s.ioniaGearStored,bamisCinder:false};ctx.player.immolate=undefined;
        }else if(material==='brambleVest'){
          s.ioniaGear={...s.ioniaGear,brambleVest:false};s.ioniaGearStored={...s.ioniaGearStored,brambleVest:false};
        }else if(material==='recurveBow'){
          s.ioniaGear={...s.ioniaGear,recurveBow:false};s.ioniaGearStored={...s.ioniaGearStored,recurveBow:false};
        }else if(material==='guardianSword'){
          s.ioniaGear={...s.ioniaGear,guardianSword:false};s.ioniaGearStored={...s.ioniaGearStored,guardianSword:false};
        }
      }
    }
    s.gold-=cost;
    const equipped=canEquipIoniaGear(s.ioniaGear,key,s.quickSlots);
    if(key==='mejai'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,mejai:true};
      s.mejaiStacks=0;
    }else if(key==='serpentsFang'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,serpentsFang:true};
    }else if(key==='serratedDirk'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,serratedDirk:true};
    }else if(key==='bloodthirster'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,bloodthirster:true};ctx.player.bloodthirster=undefined;
    }else if(key==='infinityEdge'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,infinityEdge:true};
    }else if(key==='blackCleaver'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,blackCleaver:true};ctx.player.cleaverHasteRemaining=0;
    }else if(key==='phage'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,phage:true};ctx.player.phageRageRemaining=0;
    }else if(key==='knightsVow'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,knightsVow:true};
    }else if(key==='deathDance'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,deathDance:true};ctx.player.deathDanceMarks=undefined;
    }else if(key==='mercurial'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,mercurial:true};
    }else if(key==='ruinedKing'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,ruinedKing:true};ctx.player.ruinedKingHits=0;
    }else if(key==='shojin'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,shojin:true};ctx.player.shojin=undefined;
    }else if(key==='sterak'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,sterak:true};clearUnequippedLifeline(ctx.player,s.ioniaGear);
    }else if(key==='shieldbow'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,shieldbow:true};clearUnequippedLifeline(ctx.player,s.ioniaGear);
    }else if(key==='collector'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,collector:true};ctx.scytheProc=undefined;
    }else if(key==='statikkShiv'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,statikkShiv:true};ctx.player.energizedCharge=0;
    }else if(key==='eclipseReworked'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,eclipseReworked:true};ctx.eclipse=undefined;
    }else if(key==='eclipse'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,eclipse:true};ctx.eclipse=undefined;
    }else if(key==='jaksho'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,jaksho:true};ctx.player.adaptiveShell=undefined;
    }else if(key==='unendingDespair'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,unendingDespair:true};ctx.player.despair=undefined;ctx.player.despairPulseAt=undefined;
    }else if(key==='bamisCinder'||key==='sunfireAegis'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,[key]:true};
      if(!isIoniaGearEquipped(ctx.save.ioniaGear,'jaksho'))ctx.player.adaptiveShell=undefined;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'unendingDespair')){ctx.player.despair=undefined;ctx.player.despairPulseAt=undefined;}if(ctx.player.immolate&&immolateItem(s.ioniaGear)!==ctx.player.immolate.item)ctx.player.immolate=undefined;
    }else if(key==='deadMansPlate'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,deadMansPlate:true};ctx.player.deadMansCharge=0;ctx.player.deadMansConsumedAt=undefined;
    }else if(key==='thornmail'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,thornmail:true};
    }else if(key==='brambleVest'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,brambleVest:true};
    }else if(key==='guinsoo'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,guinsoo:true};ctx.guinsoo=undefined;
    }else if(key==='witsEnd'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,witsEnd:true};
    }else if(key==='krakenSlayer'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,krakenSlayer:true};ctx.krakenHits=0;
    }else if(key==='nashorsTooth'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,nashorsTooth:true};
    }else if(key==='twilightBow'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,twilightBow:true};ctx.twilightBow=undefined;
    }else if(key==='scoutSlingshot'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,scoutSlingshot:true};
    }else if(key==='recurveBow'){
      if(equipped)equipIoniaGear(s,key);else s.ioniaGearStored={...s.ioniaGearStored,recurveBow:true};
    }else if(isStackableGear(key))addStackableCopy(s,key,true);
    ctx.recalcPlayerStats();soundFX.playCoin();ctx.persistSave();ctx.emitHud();
    return {ok:true,message:'Đã '+(plan?'ghép ':'mua ')+item.title+' · '+cost.toLocaleString('vi-VN')+' vàng.'+(equipped?' Đã trang bị.':' Đưa vào ba lô.')};
  }
  if (ctx.save.ioniaGear?.[key] || ctx.save.ioniaGearStored?.[key]) return { ok: false, message: 'Đã sở hữu trang bị này.' };
  if(!canEquipIoniaGear(ctx.save.ioniaGear,key,ctx.save.quickSlots))return {ok:false,message:'Đã đầy 6 ô thường; hãy gỡ một món hoặc bình trước.'};
  const cost=gearPurchasePrice(key,ctx.save);
  if (ctx.save.gold < cost) return { ok: false, message: 'Không đủ vàng.' };
  ctx.save.gold -= cost;
  if(isUpgradedBoots(key)&&ownsBasicBoots(ctx.save)){
    ctx.save.ioniaGear={...ctx.save.ioniaGear,boots:false};
    ctx.save.ioniaGearStored={...ctx.save.ioniaGearStored,boots:false};
  }
  if(item.slot==='boots')ctx.bootProc=undefined;
  const previous=equipIoniaGear(ctx.save,key);
  if(key==='guardianSword')ctx.recalcPlayerStats();
  if(key==='darkSeal')ctx.save.darkSealStacks=0;
  if(item.slot==='advanced'){ctx.doranHelmet=undefined;ctx.scytheProc=undefined;ctx.recalcPlayerStats();}
  if(previous==='doranRing')ctx.doranRingRecovery=undefined;
  soundFX.playCoin();
  const starterQuest=starterQuestForItem(key);
  const completed=starterQuest ? completeStarterQuest(ctx,starterQuest) : false;
  ctx.persistSave();
  ctx.emitHud();
  const purchaseMessage=previous?`Đã trang bị ${item.title}; ${IONIA_GEAR[previous].title} về ba lô.`:`Đã trang bị ${item.title}.`;
  return { ok: true, message: completed?`${purchaseMessage} Nhận +${STARTER_QUEST_GOLD} vàng, +${STARTER_QUEST_EXP} EXP.`:purchaseMessage };
}

/** Only merchants in the village can buy back possessions. */
export function sellShopItem(ctx:GameEngineContext,item:BagItemId,quantity:number):{ok:boolean;message:string} {
  const npcId=getNearbyInteraction(ctx).npcId;
  if(ctx.gameState!=='PLAYING'||ctx.player.hp<=0||!isMerchantHub(ctx.save.currentRegion)||getNpcCombatLockReason(ctx)||
    !['merchant_hayun','merchant_arelia','merchant_shen','merchant_irelia'].includes(npcId??'')||
    (npcId==='merchant_arelia'&&!ctx.save.firstPotionGranted&&!ctx.dev.isDevMode))return {ok:false,message:'Hãy mở cửa hàng khi đứng cạnh NPC và ngoài giao chiến.'};
  if(!isBagItem(item))return {ok:false,message:'Vật phẩm không hợp lệ.'};
  const gold=removeShopSale(ctx.save,item,quantity);
  if(gold===undefined)return {ok:false,message:'Không có đủ vật phẩm mua từ cửa hàng để bán.'};
  if(isGear(item)){if(IONIA_GEAR[item].slot==='boots')ctx.bootProc=undefined;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'deathDance'))ctx.player.deathDanceMarks=undefined;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'mercurial')&&ctx.player.mercurial){ctx.player.mercurial.immuneUntil=ctx.player.mercurial.untargetableUntil=0;}if(!isIoniaGearEquipped(ctx.save.ioniaGear,'ruinedKing'))ctx.player.ruinedKingHits=0;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'shojin'))ctx.player.shojin=undefined;clearUnequippedLifeline(ctx.player,ctx.save.ioniaGear);if(!isIoniaGearEquipped(ctx.save.ioniaGear,'statikkShiv'))ctx.player.energizedCharge=0;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'bloodthirster'))ctx.player.bloodthirster=undefined;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'blackCleaver'))ctx.player.cleaverHasteRemaining=0;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'phage'))ctx.player.phageRageRemaining=0;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'doranRing'))ctx.doranRingRecovery=undefined;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'eclipseReworked'))ctx.eclipse=undefined;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'twilightBow'))ctx.twilightBow=undefined;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'jaksho'))ctx.player.adaptiveShell=undefined;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'unendingDespair')){ctx.player.despair=undefined;ctx.player.despairPulseAt=undefined;}if(ctx.player.immolate&&immolateItem(ctx.save.ioniaGear)!==ctx.player.immolate.item)ctx.player.immolate=undefined;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'deadMansPlate')){ctx.player.deadMansCharge=0;ctx.player.deadMansConsumedAt=undefined;}if(!isIoniaGearEquipped(ctx.save.ioniaGear,'krakenSlayer'))ctx.krakenHits=0;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'guinsoo'))ctx.guinsoo=undefined;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'doranHelmet'))ctx.doranHelmet=undefined;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'scythe'))ctx.scytheProc=undefined;ctx.scytheProc=undefined;ctx.recalcPlayerStats();}
  soundFX.playCoin();ctx.persistSave();ctx.emitHud();
  return {ok:true,message:`Đã bán ${quantity} × ${BAG_ITEM_LABELS[item]} · +${gold} vàng.`};
}

export function canOpenIreliaShop(ctx: GameEngineContext): boolean {
  return ctx.gameState === 'PLAYING' && getNearbyInteraction(ctx).npcId === 'merchant_irelia';
}

export function canOpenShenShop(ctx: GameEngineContext): boolean {
  return ctx.gameState === 'PLAYING' && getNearbyInteraction(ctx).npcId === 'merchant_shen';
}

export function canOpenHayunShop(ctx: GameEngineContext): boolean {
  return ctx.gameState === 'PLAYING' && isMerchantHub(ctx.save.currentRegion) &&
    getNearbyInteraction(ctx).npcId === 'merchant_hayun';
}

export function buyTrialCard(_ctx: GameEngineContext): { ok: boolean; message: string } {
  return {ok:false,message:'Thẻ Biến Đổi Champion chỉ nhận khi thắng Atakhan.'};
}

export function canOpenAreliaShop(ctx: GameEngineContext): boolean {
  if (ctx.gameState !== 'PLAYING' || !isMerchantHub(ctx.save.currentRegion) ||
      (!ctx.save.firstPotionGranted && !ctx.dev.isDevMode) || getNpcCombatLockReason(ctx)) return false;
  const p=ctx.player;
  return REGIONS[ctx.save.currentRegion].npcs.some(npc=>npc.id==='merchant_arelia' &&
    Math.hypot(npc.x-p.x-p.w/2,npc.y-p.y-p.h)<=95);
}

export function tradeHextechAnomaly(ctx:GameEngineContext):{ok:boolean;message:string}{
 if(ctx.dev.isDevMode||ctx.dev.practice||ctx.save.currentRegion!=='rest_zaun'||ctx.player.hp<=0||!canOpenAreliaShop(ctx))
  return {ok:false,message:'Hãy gặp Viktor tại Trạm An Toàn Zaun trong Campaign.'};
 if(cleanHextechCores(ctx.save.hextechCores)<HEXTECH_ANOMALY_COST)return {ok:false,message:`Cần đủ ${HEXTECH_ANOMALY_COST_LABEL} Lõi Hextech.`};
 if(!exchangeHextechAnomaly(ctx.save))return {ok:false,message:'Không thể đổi thêm Arcane Orb.'};
 ctx.persistSave();ctx.emitHud();
 return {ok:true,message:`Đã đổi ${HEXTECH_ANOMALY_COST_LABEL} Lõi Hextech lấy 1 Arcane Orb.`};
}

export function finishAreliaIntro(ctx: GameEngineContext): boolean {
  if (getNpcCombatLockReason(ctx) || ctx.dev.isDevMode || ctx.gameState !== 'PLAYING' || ctx.save.currentRegion !== 'ionia_village') return false;
  if (!grantFirstPoroPotions(ctx.save)) return false;
  soundFX.playPotion();
  ctx.showBanner('Karma đã tặng bạn 2 Bình máu Poro!');
  ctx.persistSave();
  ctx.emitHud();
  return true;
}

export function getPortalLockReason(ctx: GameEngineContext, portal: Portal): string | undefined {
  const bossLock = getBossTravelLockReason(ctx);
  if (bossLock) return bossLock;
  if(!ctx.dev.isDevMode&&portal.targetRegion==='targon_summit'){
    const dustLock=targonStarGateReason(ctx.save);if(dustLock)return dustLock;
  }
  if(!ctx.dev.isDevMode && portal.targetRegion==='ionia_atakhan_camp'&&!ctx.save.borderSkirmishCleared)
    return 'Hoàn thành phòng tuyến Cổng Biên Ionia trước';
  if(!ctx.dev.isDevMode&&ctx.save.legacyRouteAccess){
    const level=REGION_MIN_LEVEL[portal.targetRegion];
    if(ctx.save.level<level)return `Cần cấp ${level} (hiện cấp ${ctx.save.level})`;
    return undefined;
  }
  const minimum = ctx.dev.isDevMode ? undefined
    : getForwardLevelRequirement(ctx.save.currentRegion, portal.targetRegion, ctx.save.level);
  if (minimum !== undefined) return `Cần cấp ${minimum} (hiện cấp ${ctx.save.level})`;
  if (!ctx.dev.isDevMode && portal.targetRegion === 'ionia_wind_temple' &&
      !ctx.save.bossesDefeated.some(kind=>kind==='boss_yone'||kind===ATAKHAN_LEGACY_KIND))
    return 'Thắng Yone để mở đường vào đền';
  if (!ctx.dev.isDevMode && portal.targetRegion==='ionia_spirit_falls' && !ctx.save.templeBellsSolved)
    return 'Giải phong ấn ba chuông trước';
  if (!ctx.dev.isDevMode && portal.targetRegion===BORDER_REGION && !ctx.save.spiritFallsCleared)
    return 'Tìm mốc đường ở Thác Linh Thủy trước';
  if (!ctx.dev.isDevMode && (portal.targetRegion==='noxus_bastion'||portal.targetRegion==='shurima_ruins') && !ctx.save.borderSkirmishCleared)
    return 'Gặp Irelia và hoàn thành phòng tuyến Cổng Biên Ionia';
  const hub=restHubForRegion(ctx.save.currentRegion);
  if(!ctx.dev.isDevMode&&hub&&portal.targetRegion===hub.next&&!(ctx.save.restBriefings??[]).includes(hub.id))
    return 'Gặp người dẫn đường để nhận nhiệm vụ';
  // Sandbox quests do not advance. Dev must walk through the actual portal
  // to discover camps, but cannot be trapped by a Campaign-only quest index.
  if (!ctx.dev.isDevMode && portal.requiredQuestIndex !== undefined && ctx.save.questIndex < portal.requiredQuestIndex) {
    return 'Chưa hoàn thành nhiệm vụ';
  }
  if (!ctx.dev.isDevMode && portal.targetRegion === 'ionia_village' && ctx.save.currentRegion === 'ionia_bridge' && !bridgeCleared(ctx.save)) {
    const left = bridgeWaveRemaining(ctx.save);
    if (left > 0) return `Dọn quái trên cầu (còn ${left})`;
    return isAtakhanOutroPlaying(ctx) ? 'Atakhan đang rút lui' : 'Cùng đồng minh đẩy lùi Atakhan';
  }
  if (!ctx.dev.isDevMode && portal.targetRegion === 'ionia_forest' && !ctx.save.firstPotionGranted) {
    return 'Hãy gặp Karma để nhận Bình máu Poro';
  }
  return undefined;
}

export function travelToRegion(ctx: GameEngineContext, regionId: RegionId): boolean {
  if(ctx.dev.practice||regionId===SHADOW_REGION||ctx.save.currentRegion===SHADOW_REGION||regionId===RACE_REGION||inRace(ctx))return false;
  if (blockYoneSpiritTravel(ctx) || !ctx.save.unlockedRegions.includes(regionId)) return false;
  if(!isWorldMapDestination(regionId)){
    ctx.showBanner('Chỉ dịch chuyển tới khu an toàn. Hãy đi qua cổng để vào '+REGIONS[regionId].name+'.');
    return false;
  }
  if(!ctx.dev.isDevMode&&!hasVisitedRegion(ctx.save,regionId)){ctx.showBanner('Đi qua cổng lần đầu để mở dịch chuyển tới '+REGIONS[regionId].name+'.');return false;}
  const current = ctx.save.currentRegion;
  const bossLock = getBossTravelLockReason(ctx);
  if (bossLock) {
    ctx.showBanner(bossLock);
    return false;
  }
  if (!ctx.dev.isDevMode && !ctx.save.legacyRouteAccess && (current === 'wasteland_prologue' || current === 'ionia_bridge') && current !== regionId) {
    ctx.showBanner('Đi theo lối ra và qua Cầu Gió để tới Làng Ionia.');
    return false;
  }
  const minimum = ctx.dev.isDevMode ? undefined : ctx.save.legacyRouteAccess ? (REGION_MIN_LEVEL[regionId]>ctx.save.level?REGION_MIN_LEVEL[regionId]:undefined) : getForwardLevelRequirement(current, regionId, ctx.save.level);
  if (minimum !== undefined) {
    ctx.showBanner(`Cần cấp ${minimum} để tới ${REGIONS[regionId].name}.`);
    return false;
  }
  if (!ctx.dev.isDevMode && !ctx.save.legacyRouteAccess && regionId==='ionia_spirit_falls' && !ctx.save.templeBellsSolved) {
    ctx.showBanner('Giải phong ấn ba chuông trước.');
    return false;
  }
  if (!ctx.dev.isDevMode && !ctx.save.legacyRouteAccess && regionId===BORDER_REGION && !ctx.save.spiritFallsCleared) {
    ctx.showBanner('Tìm mốc đường ở Thác Linh Thủy trước.');
    return false;
  }
  if (!ctx.dev.isDevMode && !ctx.save.legacyRouteAccess && (regionId==='noxus_bastion'||regionId==='shurima_ruins') && !ctx.save.borderSkirmishCleared) {
    ctx.showBanner('Gặp Irelia và hoàn thành phòng tuyến Cổng Biên Ionia.');
    return false;
  }
  if (!ctx.dev.isDevMode && !ctx.save.legacyRouteAccess && regionId === 'ionia_forest' && !ctx.save.firstPotionGranted) {
    ctx.showBanner('Hãy gặp Karma ở Làng Cổ Ionia trước khi vào Rừng Linh Hồn.');
    return false;
  }
  soundFX.playPortal();
  ctx.loadRegion(regionId);
  // World-map teleport only; walking through portals calls loadRegion directly.
  if (regionId === 'ionia_village' && current !== regionId && ctx.player.hp > 0) {
    const p = ctx.player;
    p.hp = p.maxHp;
    if (p.resource?.kind === 'mana' || p.resource?.kind === 'energy') p.resource.current = p.resource.max;
    ctx.emitHud();
  }
  ctx.showBanner(
    regionId === 'ionia_village' && !ctx.save.firstPotionGranted
      ? 'Làng Cổ Ionia · Gặp Karma để nhận Bình máu Poro đầu tiên'
      : REGIONS[regionId].name
  );
  return true;
}

export function useManaPotion(ctx:GameEngineContext):boolean {
  const p=ctx.player;
  if (ctx.gameState!=='PLAYING' || p.hp<=0 || p.resource?.kind!=='mana' || p.resource.current>=p.resource.max ||
      (ctx.save.manaPotions??0)<=0 || (p.manaPotionCooldown??0)>0) return false;
  spendShopStock(ctx.save,'mp');
  ctx.save.manaPotions=(ctx.save.manaPotions??0)-1;
  p.manaPotionCooldown=p.maxPotionCooldown;
  p.manaPotionRegen=(p.manaPotionRegen??0)+MANA_POTION_SECONDS;
  p.manaPotionRegenMaxDuration=(p.manaPotionRegenMaxDuration??0)+MANA_POTION_SECONDS;
  soundFX.playPotion();
  spawnFloatingText(ctx,p.x+p.w/2,p.y-16,'HỒI NĂNG LƯỢNG · 6s','#38bdf8',.78);
  ctx.persistSave();ctx.emitHud();
  return true;
}

export function tickManaPotion(ctx:GameEngineContext,dt:number):void {
  const p=ctx.player;
  p.manaPotionCooldown=Math.max(0,(p.manaPotionCooldown??0)-dt);
  if(p.resource?.kind!=='mana'){p.manaPotionRegen=p.manaPotionRegenTickTimer=p.manaPotionRegenMaxDuration=0;return;}
  const slice=Math.min(dt,p.manaPotionRegen??0);
  if(slice<=0)return;
  p.manaPotionRegen=Math.max(0,(p.manaPotionRegen??0)-slice);
  p.manaPotionRegenTickTimer=(p.manaPotionRegenTickTimer??0)+slice;
  while(p.manaPotionRegenTickTimer>=1-1e-6){
    p.manaPotionRegenTickTimer=Math.max(0,p.manaPotionRegenTickTimer-1);
    const before=p.resource.current;
    changeResource(p.resource,p.resource.max*sanitizeManaPotionPercent(ctx.save.manaPotionHealPercent)/100/MANA_POTION_SECONDS);
    const restored=p.resource.current-before;
    if(restored>0)spawnFloatingText(ctx,p.x+p.w/2,p.y-12,`+${Math.round(restored)} MP`,'#38bdf8',.78);
  }
  if((p.manaPotionRegen??0)<=1e-8)p.manaPotionRegen=p.manaPotionRegenTickTimer=p.manaPotionRegenMaxDuration=0;
}

export function actOnBagItem(ctx:GameEngineContext,item:BagItemId,action:BagAction,index?:number):{ok:boolean;message:string} {
  if(ctx.dev.practice)return {ok:false,message:'Trang bị Luyện tập được chọn trước trận.'};
  if (!isBagItem(item)||ctx.gameState!=='PLAYING'||ctx.player.hp<=0) return {ok:false,message:'Chưa thể thao tác.'};
  if (action==='use' && item==='mp') return useManaPotion(ctx)?{ok:true,message:'Đang hồi năng lượng.'}:{ok:false,message:'Không thể dùng bình lúc này.'};
  if (action==='use' && item==='hp') {
    const before=ctx.save.hpPotions;useHpPotion(ctx);
    return ctx.save.hpPotions<before ? {ok:true,message:'Đang hồi máu.'}:{ok:false,message:'Không thể dùng bình lúc này.'};
  }
  const locked=getNpcCombatLockReason(ctx);
  if (locked) return {ok:false,message:'Không thể đổi hoặc thả đồ khi đang giao chiến.'};
  if((item==='hp'||item==='mp')&&(action==='equip'||action==='unequip')){
    if(action==='equip'&&(item==='hp'?ctx.save.hpPotions:ctx.save.manaPotions??0)<=0)return {ok:false,message:'Không có bình để gắn.'};
    if(!bindQuickPotion(ctx.save,item,action==='equip',index))return {ok:false,message:'Ô nhanh không phù hợp hoặc đã đầy.'};
    ctx.persistSave();ctx.emitHud();return {ok:true,message:action==='equip'?'Đã gắn bình vào ô nhanh.':'Đã gỡ bình khỏi ô nhanh.'};
  }
  if ((action==='equip'||action==='unequip') && isGear(item)) {
    const equip=action==='equip';
    if(equip&&!isIoniaGearActive(item))return {ok:false,message:'Trang bị đang tạm khóa.'};
    if (equip && ctx.save.level < IONIA_GEAR[item].minLevel) return {ok:false,message:`Cần cấp ${IONIA_GEAR[item].minLevel} để trang bị.`};
    if (equip ? !ctx.save.ioniaGearStored?.[item] : !ctx.save.ioniaGear?.[item]) return {ok:false,message:'Không có trang bị phù hợp.'};
    if(equip&&!canEquipIoniaGear(ctx.save.ioniaGear,item,ctx.save.quickSlots))return {ok:false,message:'Đã đầy 6 ô thường; hãy gỡ một món hoặc bình trước.'};
    const quick=getQuickItemSlots(ctx.save);
    if(equip&&index!==undefined&&IONIA_GEAR[item].slot!=='boots'){
      if(!Number.isInteger(index)||index<0||index>=QUICK_ITEM_CAPACITY)return {ok:false,message:'Ô nhanh không hợp lệ.'};
      const existing=quick[index];
      if(existing&&(!isGear(existing)||isStackableGear(item)||IONIA_GEAR[existing].slot!==IONIA_GEAR[item].slot))return {ok:false,message:'Hãy chọn ô trống hoặc ô cùng nhóm.'};
    }
    const previous=equip?equipIoniaGear(ctx.save,item,index):undefined;
    if(!equip&&isStackableGear(item)){
      setStackableCount(ctx.save,item,'ioniaGear',gearCount(ctx.save.ioniaGear,item)-1);
      setStackableCount(ctx.save,item,'ioniaGearStored',gearCount(ctx.save.ioniaGearStored,item)+1);
    }else if(!equip){
      ctx.save.ioniaGear={...ctx.save.ioniaGear,[item]:false};
      ctx.save.ioniaGearStored={...ctx.save.ioniaGearStored,[item]:true};
    }
    if(!equip&&IONIA_GEAR[item].slot!=='boots'){const slot=index!==undefined&&quick[index]===item?index:quick.lastIndexOf(item);if(slot>=0)quick[slot]=null;ctx.save.quickSlots=getQuickItemSlots({...ctx.save,quickSlots:quick});}
    if(!isIoniaGearEquipped(ctx.save.ioniaGear,'deathDance'))ctx.player.deathDanceMarks=undefined;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'mercurial')&&ctx.player.mercurial){ctx.player.mercurial.immuneUntil=ctx.player.mercurial.untargetableUntil=0;}if(!isIoniaGearEquipped(ctx.save.ioniaGear,'ruinedKing'))ctx.player.ruinedKingHits=0;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'shojin'))ctx.player.shojin=undefined;clearUnequippedLifeline(ctx.player,ctx.save.ioniaGear);if(!isIoniaGearEquipped(ctx.save.ioniaGear,'statikkShiv'))ctx.player.energizedCharge=0;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'bloodthirster'))ctx.player.bloodthirster=undefined;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'blackCleaver'))ctx.player.cleaverHasteRemaining=0;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'phage'))ctx.player.phageRageRemaining=0;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'doranRing'))ctx.doranRingRecovery=undefined;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'eclipseReworked'))ctx.eclipse=undefined;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'twilightBow'))ctx.twilightBow=undefined;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'jaksho'))ctx.player.adaptiveShell=undefined;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'unendingDespair')){ctx.player.despair=undefined;ctx.player.despairPulseAt=undefined;}if(ctx.player.immolate&&immolateItem(ctx.save.ioniaGear)!==ctx.player.immolate.item)ctx.player.immolate=undefined;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'deadMansPlate')){ctx.player.deadMansCharge=0;ctx.player.deadMansConsumedAt=undefined;}if(!isIoniaGearEquipped(ctx.save.ioniaGear,'krakenSlayer'))ctx.krakenHits=0;if(!isIoniaGearEquipped(ctx.save.ioniaGear,'guinsoo'))ctx.guinsoo=undefined;
    if(!oriEquipped(ctx.save.ioniaGear))clearOriTransient(ctx.player);
    if(IONIA_GEAR[item].slot==='boots')ctx.bootProc=undefined;
    if(IONIA_GEAR[item].slot==='advanced'){ctx.doranHelmet=undefined;ctx.scytheProc=undefined;}
    ctx.recalcPlayerStats();
    ctx.persistSave();ctx.emitHud();
    return {ok:true,message:equip?(previous?`Đã đổi trang bị; ${IONIA_GEAR[previous].title} về ba lô.`:'Đã trang bị.'):'Đã gỡ vào ba lô.'};
  }
  if (action==='drop') {
    if(item==='trial')return {ok:false,message:'Không thể vứt Thẻ Biến Đổi Champion.'};
    const p=ctx.player,region=REGIONS[ctx.save.currentRegion], x=p.x+p.w/2;
    const span=getWalkableSpanAt(region,x,p.y+p.h,p.w);
    if (!p.onGround||!span) return {ok:false,message:'Hãy đứng trên sàn rồi thả vật phẩm.'};
    if ((ctx.save.bagDrops?.length??0)>=BAG_GROUND_LIMIT) return {ok:false,message:'Đã có quá nhiều vật phẩm dưới đất.'};
    let shopPurchased=false;let shopPrice:number|undefined;
    if (isGear(item)) {
      if (!isStackableGear(item)&&ctx.save.ioniaGear?.[item]) return {ok:false,message:'Gỡ trang bị trước khi thả.'};
      if (!ctx.save.ioniaGearStored?.[item]) return {ok:false,message:'Không có vật phẩm.'};
      if(isStackableGear(item))setStackableCount(ctx.save,item,'ioniaGearStored',gearCount(ctx.save.ioniaGearStored,item)-1);
      else ctx.save.ioniaGearStored={...ctx.save.ioniaGearStored,[item]:false};
      if(item==='darkSeal')loseDarkSealStacks(ctx.save);
      if(item==='mejai')ctx.save.mejaiStacks=0;
    } else if (item==='hp' && ctx.save.hpPotions>0) {shopPrice=spendShopStockPrice(ctx.save,item);shopPurchased=shopPrice!==undefined;ctx.save.hpPotions--;}
    else if (item==='mp' && (ctx.save.manaPotions??0)>0) {shopPrice=spendShopStockPrice(ctx.save,item);shopPurchased=shopPrice!==undefined;ctx.save.manaPotions=(ctx.save.manaPotions??0)-1;}
    else return {ok:false,message:'Không có vật phẩm.'};
    const at=Math.max(span.minCenter,Math.min(span.maxCenter,x+p.facing*25));
    ctx.player.arcaneBagPauseUntil=ctx.time+3;
    (ctx.save.bagDrops??=[]).push({item,regionId:region.id,x:at,y:span.y,shopPurchased,...(shopPrice!==undefined?{shopPrice}:{})});
    ctx.persistSave();ctx.emitHud();
    return {ok:true,message:`Đã thả ${BAG_ITEM_LABELS[item]}. Đến gần và bấm F để nhặt.`};
  }
  return {ok:false,message:'Vật phẩm không hỗ trợ thao tác này.'};
}

export function nearbyBagDrop(ctx:GameEngineContext):number {
  const p=ctx.player;
  return ctx.save.bagDrops?.findIndex(d=>d.regionId===ctx.save.currentRegion &&
    Math.hypot(d.x-p.x-p.w/2,d.y-p.y-p.h)<=64) ?? -1;
}

export function pickUpBagDrop(ctx:GameEngineContext,index=nearbyBagDrop(ctx)):boolean {
  const d=ctx.save.bagDrops?.[index];
  if (!d) return false;
  const item=d.item;
  if (item==='mp') {
    if((ctx.player.resource?.kind!=='mana' && (ctx.dev.isDevMode || ctx.getChampion()!=='yasuo'))) return false;
    if(ctx.dev.isDevMode&&(ctx.save.manaPotions??0)>=DEV_POTION_STOCK)return false;
    if(!Number.isSafeInteger((ctx.save.manaPotions??0)+1))return false;
    if(d.shopPurchased)markShopPurchase(ctx.save,item,d.shopPrice??shopOriginalPrice(item));
    ctx.save.manaPotions=(ctx.save.manaPotions??0)+1;
  } else if(item==='hp') {
    if(ctx.dev.isDevMode&&ctx.save.hpPotions>=DEV_POTION_STOCK)return false;
    if(!Number.isSafeInteger(ctx.save.hpPotions+1))return false;
    if(d.shopPurchased)markShopPurchase(ctx.save,item,d.shopPrice??shopOriginalPrice(item));
    ctx.save.hpPotions++;
  } else if (item==='trial') {
    if (ctx.save.campaignChampion || (ctx.save.trialCards??0)>=TRIAL_CAPACITY) return false;
    if(d.shopPurchased)markShopPurchase(ctx.save,item,d.shopPrice??shopOriginalPrice(item));
    ctx.save.trialCards=(ctx.save.trialCards??0)+1;
  } else {
    if(isStackableGear(item)){if(!addStackableCopy(ctx.save,item,false))return false;}else{
      if(ctx.save.ioniaGear?.[item]||ctx.save.ioniaGearStored?.[item]) return false;
      ctx.save.ioniaGearStored={...ctx.save.ioniaGearStored,[item]:true};
    }
  }
  ctx.save.bagDrops!.splice(index,1);
  soundFX.playCoin();ctx.showBanner(`Đã nhặt ${BAG_ITEM_LABELS[item]}.`);ctx.persistSave();ctx.emitHud();
  return true;
}

export function tryInteract(ctx: GameEngineContext): void {
  if(ctx.dev.practice||isFinalAtakhanActive(ctx))return;
  if(tryFinalAtakhanStart(ctx))return;
  if(inRace(ctx)){tryRaceInteract(ctx);return;}
  const region = REGIONS[ctx.save.currentRegion];
  const px = ctx.player.x + ctx.player.w / 2;
  const py = ctx.player.y + ctx.player.h;
  const trace = getAtakhanTracePosition(region, ctx.save, ctx.dev.isDevMode);
  if (trace && !isAtakhanOutroPlaying(ctx) && Math.hypot(trace.x - px, trace.y - py) <= 95) {
    unlockTempleFromAtakhan(ctx);
    return;
  }

  if (ctx.fallsClimb) return;
  if (recoverDeathGold(ctx) || pickUpBagDrop(ctx)) return;
  if (!getNpcCombatLockReason(ctx) && (tryRaceInteract(ctx)||tryShadowInteract(ctx))) return;
  const valve=nearbyZaunValve(region.id,px,py);
  if(valve){
    if(ctx.dev.isDevMode){ctx.showBanner(valve.label+' · Chợ Đen Chìm');return;}
    if(QUESTS[ctx.save.questIndex]?.id!==ZAUN_VENT_QUEST)return;
    const active=cleanZaunValves(ctx.save.zaunValves);
    if(active.includes(valve.id)){ctx.showBanner(valve.label+' đã đóng.');return;}
    ctx.save.zaunValves=[...active,valve.id];ctx.save.questKills=ctx.save.zaunValves.length;
    soundFX.playUiClick();
    if(ctx.save.questKills===ZAUN_VALVES.length)completeCurrentQuest(ctx);
    else ctx.showBanner(valve.label+' · '+ctx.save.questKills+'/3');
    ctx.persistSave();ctx.emitHud();return;
  }
  const node=nearbyPiltoverNode(region.id,px,py);
  if(node){
    if(ctx.dev.isDevMode){ctx.showBanner(node.label+' · Xưởng Hextech');return;}
    if(QUESTS[ctx.save.questIndex]?.id!==PILTOVER_POWER_QUEST)return;
    const active=cleanPiltoverNodes(ctx.save.piltoverPowerNodes);
    if(active.includes(node.id)){ctx.showBanner(node.label+' đã hoạt động.');return;}
    ctx.save.piltoverPowerNodes=[...active,node.id];ctx.save.questKills=ctx.save.piltoverPowerNodes.length;
    soundFX.playUiClick();
    if(ctx.save.questKills===PILTOVER_NODES.length)completeCurrentQuest(ctx);
    else ctx.showBanner(node.label+' · '+ctx.save.questKills+'/3');
    ctx.persistSave();ctx.emitHud();return;
  }
  const axiom=nearbyIxtalAxiom(region.id,px,py);
  if(axiom){
    if(ctx.dev.isDevMode){ctx.showBanner('Trụ '+axiom.label+' · '+IXTAL_AXIOM_HINT);return;}
    if(QUESTS[ctx.save.questIndex]?.id!==IXTAL_AXIOM_QUEST)return;
    const step=normalizeIxtalAxiomStep(ctx.save.ixtalAxiomStep);
    if(IXTAL_AXIOMS.slice(0,step).some(a=>a.id===axiom.id)){
      ctx.showBanner('Trụ '+axiom.label+' đã sáng.');return;
    }
    const correct=IXTAL_AXIOMS[step]?.id===axiom.id;
    ctx.save.ixtalAxiomStep=correct?step+1:0;
    ctx.save.questKills=ctx.save.ixtalAxiomStep;
    soundFX.playUiClick();
    if(ctx.save.questKills===3)completeCurrentQuest(ctx);
    else ctx.showBanner(correct?'Trụ '+axiom.label+' · '+ctx.save.questKills+'/3':'Sai thứ tự! '+IXTAL_AXIOM_HINT);
    ctx.persistSave();ctx.emitHud();return;
  }
  const sigil=nearbyTargonSigil(region.id,px,py);
  if(sigil){
    if(ctx.dev.isDevMode){ctx.showBanner(sigil.label+' · Thử nghiệm Dev');return;}
    if(QUESTS[ctx.save.questIndex]?.id!==TARGON_SIGIL_QUEST)return;
    const ids=cleanTargonSigils(ctx.save.targonSigils);
    if(ids.includes(sigil.id)){ctx.showBanner(sigil.label+' đã sáng.');return;}
    ctx.save.targonSigils=[...ids,sigil.id];
    ctx.save.questKills=ctx.save.targonSigils.length;
    soundFX.playUiClick();
    if(ctx.save.questKills===TARGON_SIGILS.length)completeCurrentQuest(ctx);
    else ctx.showBanner(sigil.label+' · '+ctx.save.questKills+'/3');
    ctx.persistSave();ctx.emitHud();return;
  }
  const vine=nearbyIxtalVine(ctx);
  if(vine&&startIxtalVine(ctx,vine)){soundFX.playUiClick();ctx.emitHud();return;}
  const rope=nearFallsRope(ctx);
  if (rope) {
    if (startFallsClimb(ctx,rope)) {soundFX.playUiClick();ctx.emitHud();}
    return;
  }
  if (nearFallsMarker(ctx)) {
    if (ctx.dev.isDevMode || ctx.save.spiritFallsCleared) {
      ctx.showBanner('Mốc đường Ionia · Đi theo cổng phía đông tới Cổng Biên Ionia.');
    } else if (QUESTS[ctx.save.questIndex]?.id===FALLS_QUEST) {
      ctx.save.spiritFallsCleared=true;
      completeCurrentQuest(ctx);
      ctx.emitHud();
    }
    return;
  }

  const bell=nearbyTempleBell(ctx);
  if (bell) {
    if (ctx.save.templeBellsSolved || ctx.templeBellStep===3) return;
    if (!ctx.save.templeQuestAccepted && !ctx.dev.isDevMode) {
      ctx.showBanner('Gặp Shen ở cửa đền để tìm hiểu phong ấn.');
      return;
    }
    const step=nextTempleBellStep(ctx.templeBellStep??0,bell.id);
    ctx.templeBellStep=step;
    (ctx.templeBellRings??={})[bell.id]=ctx.time;
    soundFX.playTempleBell(bell.note,step>0);
    if (step===3) {
      if (!ctx.dev.isDevMode) ctx.save.templeBellsSolved=true;
      if (!ctx.dev.isDevMode && QUESTS[ctx.save.questIndex]?.id===WIND_TEMPLE_QUEST) {
        ctx.save.questKills=step;
        completeCurrentQuest(ctx);
      } else ctx.showBanner('Ba chuông hòa nhịp. Phong ấn đã mở!');
    } else {
      if (QUESTS[ctx.save.questIndex]?.id===WIND_TEMPLE_QUEST) ctx.save.questKills=step;
      ctx.showBanner(step ? `Tiếng chuông hòa nhịp · ${step}/3` : 'Sai nhịp. Ba chuông trở lại ban đầu.');
    }
    ctx.persistSave();ctx.emitHud();
    return;
  }

  if (region.id==='ionia_wind_temple' && !ctx.save.templeBellsSolved && ctx.templeBellStep!==3 && Math.abs(TEMPLE_GATE_X-px)<82 && Math.abs(TEMPLE_GATE_Y-py)<62) {
    ctx.showBanner(ctx.save.templeBellsSolved || ctx.templeBellStep===3
      ? 'Phong ấn đã mở. Đi qua cửa đá tới Thác Linh Thủy.'
      : 'Cửa đá vẫn bị phong ấn. Hãy tìm ba chiếc chuông.');
    return;
  }

  for (const npc of finalAtakhanNpcs(ctx,region)) {
    if (Math.hypot(npc.x - px, npc.y - py) <= 95) {
      const combatLock = getNpcCombatLockReason(ctx);
      if (combatLock) return; // Hide NPC interaction during combat; no obstructive banner.
      recordFinalBriefing(ctx,npc.id);
      if(npc.id==='atakhan_yunara'||npc.id==='atakhan_xinzhao')ctx.emitHud();
      if(npc.id==='rest_guide'){
        const hub=restHubForRegion(region.id);
        if(hub&&!ctx.dev.isDevMode){
          const nextPortal=region.portals.find(p=>p.targetRegion===hub.next);
          const index=nextPortal?.requiredQuestIndex??0;
          if(ctx.save.legacyRouteAccess){
            selectLegacyQuestForRegion(ctx.save,hub.next);
          }else if(ctx.save.questIndex<index){
            ctx.showBanner('Hoàn thành nhiệm vụ vùng trước.');return;
          }
          if(!(ctx.save.restBriefings??[]).includes(hub.id))(ctx.save.restBriefings??=[]).push(hub.id);
          if((!ctx.save.legacyRouteAccess||ctx.save.level>=REGION_MIN_LEVEL[hub.next])&&!ctx.save.unlockedRegions.includes(hub.next))ctx.save.unlockedRegions.push(hub.next);
          const current=QUESTS[ctx.save.questIndex];
          if(current&&ctx.save.questIndex===index&&!isMainQuestDone(ctx.save,index)){
            if(!(ctx.save.questAcceptedIds??[]).includes(current.id))(ctx.save.questAcceptedIds??=[]).push(current.id);
            recordQuestAcceptance(ctx.save);
            ctx.showBanner('Đã nhận nhiệm vụ: '+current.title);
          }
          ctx.persistSave();ctx.emitHud();
        }
        soundFX.playUiClick();ctx.callbacks.onOpenNpc(npc.id,false);return;
      }
      if (!isRestHub(region.id)&&(npc.id === 'merchant_shen' || npc.id === 'temple_shen')) recordCampaignChampions(ctx, 'shen');
      if (npc.id === 'temple_shen' && !ctx.dev.isDevMode && !ctx.save.templeQuestAccepted) {
        ctx.save.templeQuestAccepted=true;
        recordQuestAcceptance(ctx.save);
        ctx.persistSave();
        ctx.emitHud();
      }
      if (!isRestHub(region.id)&&(npc.id === 'merchant_irelia' || npc.id==='border_irelia')) recordCampaignChampions(ctx, 'irelia');
      if (npc.id==='border_irelia' && !ctx.dev.isDevMode && QUESTS[ctx.save.questIndex]?.id===BORDER_QUEST) {
        ctx.save.borderQuestAccepted=true;
        recordQuestAcceptance(ctx.save);
        ctx.save.questKills=cleanBorderWaveKills(ctx.save.borderWaveKills).length;
        if (ctx.save.questKills>=BORDER_PATROL_COUNT) completeCurrentQuest(ctx);
        ctx.persistSave();ctx.emitHud();
      }
      if (!isRestHub(region.id)&&npc.id === 'merchant_arelia') recordCampaignChampions(ctx, 'karma');
      acceptStarterQuest(ctx,npc.id);
      if(!isRestHub(region.id)){acknowledgeShadowQuest(ctx,npc.id);acceptKennenRace(ctx,npc.id);}
      soundFX.playUiClick();
      const needsIntro = region.id==='ionia_village'&&npc.id === 'merchant_arelia' && !ctx.dev.isDevMode && !ctx.save.firstPotionGranted;
      ctx.callbacks.onOpenNpc(npc.id, needsIntro);
      beginDarkinQuest(ctx,npc.id);
      return;
    }
  }

  for (const portal of region.portals) {
    if (Math.hypot(portal.x - px, portal.y - py) <= 95) {
      if (blockYoneSpiritTravel(ctx)) return;
      const lockReason = getPortalLockReason(ctx, portal);
      if (lockReason) {
        ctx.showBanner(`${portal.label} · ${lockReason}`);
        return;
      }
      if(!ctx.dev.isDevMode&&portal.targetRegion==='targon_summit'&&!openTargonStarGate(ctx.save))return;
      soundFX.playPortal();
      ctx.loadRegion(portal.targetRegion, { x: portal.targetX, y: portal.targetY });
      ctx.showBanner(
        portal.targetRegion === 'ionia_village' && !ctx.save.firstPotionGranted
          ? 'Làng Cổ Ionia · Gặp Karma để nhận Bình máu Poro đầu tiên'
          : REGIONS[portal.targetRegion].name
      );
      return;
    }
  }
}

export function getNearbyInteraction(
  ctx: GameEngineContext
): { prompt: string | null; npcId: NpcId | null } {
  if(ctx.dev.practice||isFinalAtakhanActive(ctx))return {prompt:null,npcId:null};
  const finalPrompt=finalAtakhanStartPrompt(ctx);if(finalPrompt)return {prompt:finalPrompt,npcId:null};
  if(inRace(ctx))return {prompt:racePrompt(ctx)??null,npcId:null};
  const region = REGIONS[ctx.save.currentRegion];
  const px = ctx.player.x + ctx.player.w / 2;
  const py = ctx.player.y + ctx.player.h;
  const trace = getAtakhanTracePosition(region, ctx.save, ctx.dev.isDevMode);
  if (trace && !isAtakhanOutroPlaying(ctx) && Math.hypot(trace.x - px, trace.y - py) <= 95) {
    return { prompt: '[F] Điều tra dấu Hoa Hồng Đen', npcId: null };
  }

  const pouch = getNearbyDeathGold(ctx);
  if (pouch) return { prompt: `[F] Nhặt lại ${pouch.amount} vàng`, npcId: null };
  const bagDrop=ctx.save.bagDrops?.[nearbyBagDrop(ctx)];
  if (bagDrop) return {prompt:`[F] Nhặt ${BAG_ITEM_LABELS[bagDrop.item]}`,npcId:null};

  if (ctx.fallsClimb) return {prompt:null,npcId:null};
  const secretPrompt=racePrompt(ctx)??shadowPrompt(ctx);
  if(secretPrompt&&!getNpcCombatLockReason(ctx))return {prompt:secretPrompt,npcId:null};
  const valve=nearbyZaunValve(region.id,px,py);
  if(valve&&(ctx.dev.isDevMode||QUESTS[ctx.save.questIndex]?.id===ZAUN_VENT_QUEST))
    return {prompt:'[F] '+valve.label+(cleanZaunValves(ctx.save.zaunValves).includes(valve.id)?' · Đã đóng':' · Đóng van'),npcId:null};
  const node=nearbyPiltoverNode(region.id,px,py);
  if(node&&(ctx.dev.isDevMode||QUESTS[ctx.save.questIndex]?.id===PILTOVER_POWER_QUEST))
    return {prompt:'[F] '+node.label+(cleanPiltoverNodes(ctx.save.piltoverPowerNodes).includes(node.id)?' · Đã bật':' · Khởi động'),npcId:null};
  const axiom=nearbyIxtalAxiom(region.id,px,py);
  if(axiom&&(ctx.dev.isDevMode||QUESTS[ctx.save.questIndex]?.id===IXTAL_AXIOM_QUEST))
    return {prompt:'[F] Trụ '+axiom.label+' · '+IXTAL_AXIOM_HINT,npcId:null};
  const sigil=nearbyTargonSigil(region.id,px,py);
  if(sigil&&(ctx.dev.isDevMode||QUESTS[ctx.save.questIndex]?.id===TARGON_SIGIL_QUEST)&&!cleanTargonSigils(ctx.save.targonSigils).includes(sigil.id))return {prompt:'[F] Đánh thức '+sigil.label,npcId:null};
  const vine=nearbyIxtalVine(ctx);
  if(vine)return {prompt:'[F] Đu dây leo',npcId:null};
  const rope=nearFallsRope(ctx);
  if(rope&&region.id==='piltover_academy')return {prompt:rope==='up'?'[F] Thang nâng lên mái':'[F] Thang nâng xuống phố',npcId:null};
  if (rope) return {prompt:rope==='up'?'[F] Bám dây lên đỉnh thác':'[F] Bám dây xuống chân thác',npcId:null};
  if (nearFallsMarker(ctx)) return {prompt:'[F] Kiểm tra mốc đường bên kia thác',npcId:null};
  const bell=nearbyTempleBell(ctx);
  if (bell && !ctx.save.templeBellsSolved && ctx.templeBellStep!==3)
    return {prompt: `[F] Rung Chuông ${bell.label}`,npcId:null};
  if (region.id==='ionia_wind_temple' && !ctx.save.templeBellsSolved && ctx.templeBellStep!==3 && Math.abs(TEMPLE_GATE_X-px)<82 && Math.abs(TEMPLE_GATE_Y-py)<62)
    return {prompt:ctx.save.templeBellsSolved || ctx.templeBellStep===3 ? 'Phong ấn đã mở' : 'Cửa đá đang bị phong ấn',npcId:null};

  for (const npc of finalAtakhanNpcs(ctx,region)) {
    if (Math.hypot(npc.x - px, npc.y - py) <= 95) {
      const combatLock = getNpcCombatLockReason(ctx);
      if (combatLock) return { prompt: null, npcId: null };
      return { prompt: `[F] Nói chuyện với ${npc.name}`, npcId: npc.id };
    }
  }

  for (const portal of region.portals) {
    if (Math.hypot(portal.x - px, portal.y - py) <= 95) {
      if (ctx.yone.spirit) return { prompt: YONE_SPIRIT_TRAVEL_HINT, npcId: null };
      const lockReason = getPortalLockReason(ctx, portal);
      return {
        prompt: lockReason
          ? `${portal.label} · ${lockReason}`
          : !ctx.dev.isDevMode&&portal.targetRegion==='targon_summit'&&!hasTargonStarGate(ctx.save)?`[F] Dâng ${TARGON_STARDUST_REQUIRED} Bụi Sao · Mở ${portal.label}`:`[F] Vào cổng tới ${portal.label}`,
        npcId: null,
      };
    }
  }

  return { prompt: null, npcId: null };
}

export function grantExp(ctx: GameEngineContext, amount: number): void {
  if (amount <= 0) return;
  ctx.save.exp += amount;
  spawnFloatingText(ctx, ctx.player.x + ctx.player.w / 2, ctx.player.y - 24, `+${amount} EXP`, '#c084fc', 0.9);

  while (ctx.save.exp >= ctx.save.expToNext) {
    ctx.save.exp -= ctx.save.expToNext;
    ctx.save.level += 1;
    refreshLegacyUnlocks(ctx.save);
    ctx.save.expToNext = getExpToNext(ctx.save.level,Boolean(ctx.save.campaignChampion));
    ctx.recalcPlayerStats();
    soundFX.playLevelUp();
    spawnFloatingText(ctx, ctx.player.x + ctx.player.w / 2, ctx.player.y - 42, `LÊN CẤP ${ctx.save.level}!`, '#fde047', 1.35);
    spawnBurst(ctx, ctx.player.x + ctx.player.w / 2, ctx.player.y + ctx.player.h / 2, '#fde047', 24, 220);
  }
}

export function completeCurrentQuest(ctx: GameEngineContext): void {
  const q = QUESTS[ctx.save.questIndex];
  if (!q || isMainQuestDone(ctx.save,ctx.save.questIndex)) return;

  const isRavineQuest = q.id === 'q_tutorial_wasteland';
  const rewardRegion=q.targetRegion??autoQuestRegion[q.id]??ctx.save.currentRegion;
  const rewardGold=getCampaignQuestGold(q,rewardRegion);
  if (!isRavineQuest || !ctx.save.ravineQuestRewardClaimed) {
    ctx.save.gold += rewardGold;
    grantExp(ctx,getCampaignQuestExperience(q,rewardRegion));
    if (isRavineQuest) ctx.save.ravineQuestRewardClaimed = true;
  }

  if (q.unlocksRegion && !ctx.save.unlockedRegions.includes(q.unlocksRegion)) {
    ctx.save.unlockedRegions.push(q.unlocksRegion);
  }

  if (q.id===BORDER_QUEST) {
    ctx.save.borderSkirmishCleared=true;
    ctx.save.borderQuestAccepted=true;
    if(!ctx.save.unlockedRegions.includes('ionia_atakhan_camp'))ctx.save.unlockedRegions.push('ionia_atakhan_camp');
  }
  recordQuestCompletion(ctx.save, q.id);
  if(ctx.save.legacyRouteAccess){delete ctx.save.legacyQuestProgress?.[q.id];refreshLegacyUnlocks(ctx.save);selectLegacyQuestForRegion(ctx.save,ctx.save.currentRegion,false);}
  else {ctx.save.questIndex += 1;ctx.save.questKills = 0;}
  recordQuestAcceptance(ctx.save);
  soundFX.playLevelUp();

  if (q.id === ATAKHAN_QUEST) {
    ctx.showBanner('Yone: Vệt bóng còn vương ở Đền Ba Chuông Gió. Hãy tìm nó trong đền.');
  } else if (q.id === BORDER_QUEST) {
    ctx.showBanner(BORDER_FINISHED);
  } else if (q.id === 'q_tutorial_wasteland') {
    ctx.showBanner('Đã dọn lối! Hãy dùng cổng trên đỉnh đèo để ra Cầu Gió Ionia.');
  } else {
    const needsLevel = q.unlocksRegion
      ? getForwardLevelRequirement(ctx.save.currentRegion, q.unlocksRegion, ctx.save.level)
      : undefined;
    const unlockedMsg = q.unlocksRegion
      ? needsLevel === undefined
        ? ` · Mở khóa ${REGIONS[q.unlocksRegion].name}!`
        : ` · Còn cần cấp ${needsLevel} để vào ${REGIONS[q.unlocksRegion].name}`
      : '';
    ctx.showBanner(`Hoàn thành: ${q.title} (+${rewardGold} Vàng)${unlockedMsg}`);
  }

  // A boss killed before its objective was accepted must count once when
  // the preceding quest finishes (or when its own map is revisited).
  if(completeRecordedCampaignQuest(ctx))return;

  if (QUESTS[ctx.save.questIndex]?.id===WIND_TEMPLE_QUEST && ctx.save.templeBellsSolved) {
    completeCurrentQuest(ctx);
    return;
  }

  if (ctx.save.questIndex >= QUESTS.length && !ctx.victoryShownOnce) {
    ctx.victoryShownOnce = true;
    ctx.persistSave();
    ctx.setGameState('VICTORY');
    return;
  }

  ctx.persistSave();
}

/** Reward a previously defeated boss once, in its authored region. */
export function completeRecordedCampaignQuest(ctx:GameEngineContext):boolean{
  const q=QUESTS[ctx.save.questIndex],region=REGIONS[ctx.save.currentRegion];
  if(ctx.dev?.isDevMode||ctx.dev?.practice||!q?.targetEnemyKind||!ctx.save.bossesDefeated.includes(q.targetEnemyKind))return false;
  if(q.targetRegion&&q.targetRegion!==region.id)return false;
  if(!region.spawns.some((sp,i)=>sp.kind===q.targetEnemyKind&&isPermanentCampaignEnemy(region.id,i,sp.kind)))return false;
  completeCurrentQuest(ctx);
  return true;
}

export function handleEnemyDeath(ctx: GameEngineContext, e: EnemyEntity): void {
  if(isFinalAtakhanBoss(ctx,e)){e.hp=Math.max(e.hp,finalAtakhanHpFloor(e));e.dead=false;return;}
  if (e.dead) return;
  e.dead = true;e.deathDanceMarks=undefined;e.mercurial=undefined;e.ruinedKingHits=0;e.ruinedKingSlowUntil=undefined;e.shojin=undefined;e.shieldbow=undefined;e.energizedCharge=0;e.shieldReaver=undefined;e.bloodthirster=undefined;e.cleaverHasteRemaining=0;e.cleaverShred=undefined;e.phageRageRemaining=0;e.grievousUntil=undefined;e.grievousThornmailUntil=undefined;e.hpRegenTickTimer=0;e.vowDebt=undefined;e.deadMansCharge=0;e.deadMansConsumedAt=undefined;e.immolate=undefined;e.despair=undefined;e.despairPulseAt=undefined;e.adaptiveShell=undefined;
  if(!ctx.dev.isDevMode&&!ctx.dev.practice&&isRecordedCampaignDefeat(ctx.save,ctx.save.currentRegion,e.spawnIndex,e.kind)){
    // A stale duplicate cannot grant a second boss kill or item proc.
    completeRecordedCampaignQuest(ctx);
    ctx.emitHud();return;
  }
  if (e.bot?.champion === 'xinzhao') soundFX.playXinVoice('death','bot');
  if(e.bot?.champion==='zaahen')soundFX.playIonianCue('zaahen','death',()=>soundFX.playHurt(),'bot');
  if (e.bot?.champion === 'zed' && ctx.dev.isDevMode) soundFX.playZedVoice('death','bot');
  if (ctx.getChampion() === 'yone' && !e.isDummy) soundFX.playYoneGameVoice('kill');
  if (e.kind === ATAKHAN_LEGACY_KIND) {
    e.retreatTime = ctx.time;
    if(!isAtakhanScriptedEscape(e,ctx.save.currentRegion,ctx.dev.isDevMode)){soundFX.playAtakhanDefeat();soundFX.playAtakhanVoice('death');}
  }
  if (e.bridgeSkirmish) {
    if(!ctx.dev.isDevMode&&!ctx.dev.practice&&!bridgeCleared(ctx.save)){
      ctx.save.bridgeAtakhanPendingRewardLevel=e.level??getCampaignEnemyBaseLevel('ionia_bridge',e.kind);
      ctx.persistSave();
    }
    e.vx = e.vy = 0;
    ctx.showBanner('Atakhan rút lui khỏi Cầu Gió…');
    ctx.emitHud();
    return;
  }

  if(!e.isDummy&&!(e.kind===ATAKHAN_LEGACY_KIND&&isAtakhanScriptedEscape(e,ctx.save.currentRegion,ctx.dev.isDevMode))){
    const healed=claimDeathDanceHeal(ctx.player,ctx.save.ioniaGear,e.uid,ctx.time,e.isBoss||!!e.bot);
    if(healed>0){spawnFloatingText(ctx,ctx.player.x+ctx.player.w/2,ctx.player.y-20,'+'+Math.round(healed)+' HP · Vũ Điệu','#4ade80',.85);ctx.hudVitalDirty=true;}
  }
  if(ctx.dev.practice&&e.bot){
    e.hp=0;e.vx=e.vy=0;e.practiceDefeatedAt=ctx.time;
    if(!ctx.dev.practiceEnding)ctx.dev.practiceEnding={result:ctx.player.hp>0?'VICTORY':'GAME_OVER',elapsed:0};
    ctx.emitHud();return;
  }
  if(!e.isDummy)grantBootKill(ctx,e.isBoss);
  const mejaiBonus=!e.isDummy&&(ctx.dev.isDevMode||e.isBoss||!e.bot)?grantMejaiKill(ctx.save,e.level??(ctx.dev.isDevMode?ctx.save.level:getCampaignEnemyBaseLevel(ctx.save.currentRegion,e.kind))):0;
  if(mejaiBonus>0)spawnFloatingText(ctx,e.x+e.w/2,e.y-40,"+3 SMPT · Vinh quang","#e879f9",.8);
  const sealBonus=!e.isDummy&&(ctx.dev.isDevMode||e.isBoss||!e.bot)?grantDarkSealKill(ctx.save,e.isBoss):0;
  if(sealBonus>0)spawnFloatingText(ctx,e.x+e.w/2,e.y-30,`+${sealBonus.toLocaleString('vi-VN')} SMPT`,'#c084fc',.8);

  if (ctx.dev.isDevMode) {
    spawnBurst(ctx, e.x + e.w / 2, e.y + e.h / 2, e.isBoss ? '#fbbf24' : '#5eead4', e.isBoss ? 24 : 12, 210);
    if (e.bot) ctx.showBanner(`Đã hạ ${e.name}`);
    ctx.emitHud();
    return;
  }

  const region = REGIONS[ctx.save.currentRegion];
  const spawnDef = region.spawns[e.spawnIndex];
  const permanent=isPermanentCampaignEnemy(region.id,e.spawnIndex,e.kind);
  if (spawnDef && !permanent) {
    if (region.id===BORDER_REGION && (spawnDef.kind==='noxus_trooper'||spawnDef.kind==='noxus_cannoneer')) {
      ctx.save.borderWaveKills=cleanBorderWaveKills([...(ctx.save.borderWaveKills??[]),e.spawnIndex]);
    } else if (region.id === 'ionia_bridge' && !bridgeCleared(ctx.save)) {
      const killed = ctx.save.bridgeWaveKills ??= [];
      if (!killed.includes(e.spawnIndex)) killed.push(e.spawnIndex);
    } else {
      ctx.respawnTimers.push({ spawnIndex: e.spawnIndex, timer: spawnDef.respawnSec });
    }
  }

  // Extra gold is paid once, directly, rather than rounded across coin drops.
  const scytheBonus = !e.isDummy && (e.isBoss || !e.bot) ? scytheKillGold(ctx.save.ioniaGear,e.isBoss,ctx.save.level,Math.min(e.level??Infinity,getCampaignEnemyBaseLevel(region.id,e.kind))) : 0;
  if(scytheBonus>0){
    ctx.save.gold+=scytheBonus;
    ctx.save.scytheGoldEarned=Math.min(Number.MAX_SAFE_INTEGER,(ctx.save.scytheGoldEarned??0)+scytheBonus);
    ctx.scytheProc={gold:scytheBonus,until:ctx.time+1.5};
    spawnFloatingText(ctx,e.x+e.w/2,e.y-16,`+${scytheBonus} vàng · ${isIoniaGearEquipped(ctx.save.ioniaGear,'collector')?'Lợi Tức':'Lưỡi hái'}`,'#facc15',.8);
  }
  ctx.save.totalKills += 1;
  grantExp(ctx,getCampaignEnemyExperience(region.id,e.kind,e.expReward));

  const magnet=isIoniaGearEquipped(ctx.save.ioniaGear,'arcaneHand');
  const goldReward=Math.round(getCampaignEnemyGold(region.id,e.kind,e.goldReward)*(magnet?1.2:1));
  const coinCount = Math.min(goldReward,e.isBoss ? 8 : 3);
  const goldPerCoin = coinCount>0?Math.floor(goldReward/coinCount):0;
  const goldRemainder=coinCount>0?goldReward%coinCount:0;
  const dropCenterX = e.x + e.w / 2;
  const enemyFootY = e.y + e.h;
  const span = getWalkableSpanAt(region, dropCenterX, enemyFootY, 16);
  const belowPlats = region.platforms.filter(
    (plat) => dropCenterX >= plat.x && dropCenterX <= plat.x + plat.w && plat.y >= enemyFootY - 12
  );
  const supportFloor = span
    ? span.y
    : belowPlats.length > 0
      ? Math.min(...belowPlats.map((plat) => plat.y))
      : undefined;
  const dropMinX = span ? Math.max(16, span.minX + 14) : 16;
  const dropMaxX = span ? Math.min(region.width - 16, span.maxX - 14) : region.width - 16;
  const clampedStartX = Math.max(dropMinX, Math.min(dropMaxX, dropCenterX));
  const startY = supportFloor !== undefined
    ? Math.min(supportFloor - 14, e.y + e.h * 0.5)
    : e.y + e.h * 0.5;
  for (let i = 0; i < coinCount; i++) {
    ctx.drops.push({
      x: clampedStartX,
      y: startY,
      vx: (Math.random() - 0.5) * (span && !span.isFullWidth ? 150 : 210),
      vy: -220 - Math.random() * 140,
      kind: 'gold',
      amount: goldPerCoin+(i<goldRemainder?1:0),
      life: 16,
      floorY: supportFloor,
      minX: span ? dropMinX : undefined,
      maxX: span ? dropMaxX : undefined,
    });
  }

  const dust=spawnDef?.kind===e.kind&&!ctx.dev.practice?rollTargonStardust(region.id,e,Math.random,magnet?1.25:1):0;
  if(dust>0){
    // Final victory stops world simulation. Credit the rolled boss reward
    // directly so the unique kill never loses loot behind the victory modal.
    if(e.kind==='boss_targon_guardian'){
      grantStardust(ctx.save,dust);
      spawnFloatingText(ctx,dropCenterX,startY,`+${dust} Bụi Sao`,'#c4b5fd',1);
    }else ctx.drops.push({x:clampedStartX,y:startY,vx:0,vy:-230,kind:'stardust',amount:dust,
      life:STARDUST_LIFE_SECONDS,floorY:supportFloor,minX:span?dropMinX:undefined,maxX:span?dropMaxX:undefined});
  }

  const cores=spawnDef?.kind===e.kind&&!ctx.dev.practice?rollHextechCore(region.id,e,Math.random,magnet?1.25:1):0;
  if(cores>0)ctx.drops.push({x:clampedStartX,y:startY,vx:0,vy:-230,kind:'hextechCore',amount:cores,
    life:HEXTECH_CORE_LIFE_SECONDS,floorY:supportFloor,minX:span?dropMinX:undefined,maxX:span?dropMaxX:undefined});

  spawnBurst(ctx, e.x + e.w / 2, e.y + e.h / 2, e.isBoss ? '#fbbf24' : '#5eead4', e.isBoss ? 32 : 14, 240);

  if (e.isBoss || permanent) {
    ctx.hitstopTimer = 0.07;
    addShake(ctx, 12, 0.35);
    if (!ctx.save.bossesDefeated.includes(e.kind)) {
      ctx.save.bossesDefeated.push(e.kind);
      if (e.kind==='boss_yone' && !ctx.save.unlockedRegions.includes('ionia_wind_temple')) ctx.save.unlockedRegions.push('ionia_wind_temple');
    }
    ctx.showBanner(`Đã hạ gục ${e.name}!`);
  }

  const activeQuest = QUESTS[ctx.save.questIndex];
  const matchesPrologue =
    ctx.save.questIndex === 0 &&
    (e.kind === 'wasteland_stalker' || e.kind === 'wasteland_scout');
  if (activeQuest?.id===BORDER_QUEST && region.id===BORDER_REGION && ctx.save.borderQuestAccepted) {
    ctx.save.questKills=cleanBorderWaveKills(ctx.save.borderWaveKills).length;
    if (ctx.save.questKills>=BORDER_PATROL_COUNT) completeCurrentQuest(ctx);
  } else if (activeQuest && (activeQuest.targetEnemyKind === e.kind || matchesPrologue) &&
      (activeQuest.id!=='q_noxus_troopers'||region.id==='noxus_bastion') && (!activeQuest.targetRegion||activeQuest.targetRegion===region.id)) {
    ctx.save.questKills += 1;
    if (ctx.save.questKills >= activeQuest.targetCount) {
      completeCurrentQuest(ctx);
    }
  }

  ctx.persistSave();
  ctx.emitHud();
}

export function respawnInVillage(ctx: GameEngineContext, onStartDevDuel: (kind: EnemyEntity['kind']) => void): void {
  const duel = ctx.dev.isDevMode ? ctx.enemies.find((enemy) => enemy.bot) : undefined;
  if (duel) {
    onStartDevDuel(duel.kind);
    ctx.emitHud();
    return;
  }
  const retryAtakhan = !ctx.dev.isDevMode && ctx.save.currentRegion === 'ionia_bridge' &&
    !!ctx.bridgeAssist?.phase && !ctx.bridgeAssist.enemy.dead && !bridgeCleared(ctx.save);
  soundFX.playPortal();
  resetPlayerCombatState(ctx);
  ctx.recalcPlayerStats(true);
  const retryRavine = !ctx.dev.isDevMode && ctx.save.currentRegion === 'wasteland_prologue';
  const targetRegion = retryAtakhan ? 'ionia_bridge' : retryRavine ? 'wasteland_prologue' : getStoryRespawnRegion(ctx.save.unlockedRegions);
  const checkpoint = retryAtakhan ? {x:BRIDGE_FIGHT_X-ctx.player.w/2-55,y:REGIONS.ionia_bridge.groundY} : undefined;
  ctx.loadRegion(targetRegion,checkpoint);
  ctx.setGameState('PLAYING');
  ctx.showBanner(
    retryAtakhan ? 'Cầu Gió · Thử lại trận Atakhan'
      : retryRavine ? 'Đèo Gió · Thử lại từ đầu, giữ nguyên cấp và kinh nghiệm'
      : targetRegion === 'ionia_village' ? 'Hồi sinh tại Làng Cổ Ionia'
      : 'Hồi sinh tại Đèo Gió Hoang Vắng'
  );
}

export { PORO_POTION_BASE_HEAL_PERCENT };
