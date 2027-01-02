import type { ChampionKind, PlayerSaveData, RegionId } from '../types';
import type { GameEngineContext } from './context';
import { bridgeCleared } from './bridgeWave';
import {isMerchantHub} from '../campaign/restHubs';
import {activeCampaignChampion,isActiveChampion} from '../championAvailability';

export const TRIAL_ITEM_ICON = '/assets/items/champion-trial.png';
export const TRIAL_COST = 0;
export const TRIAL_CAPACITY = 1;
// The permanent card can switch freely among all playable champions.
export const TRIAL_CHAMPIONS = ['yasuo', 'karma', 'shen', 'irelia', 'yone', 'zed', 'yunara','xinzhao','zaahen'] as const;
export type TrialChampion = typeof TRIAL_CHAMPIONS[number];
export const AVAILABLE_TRIAL_CHAMPIONS=TRIAL_CHAMPIONS.filter(isActiveChampion);

export function isTrialChampion(value: unknown): value is TrialChampion {
  return TRIAL_CHAMPIONS.some(champion => champion === value);
}

export function metTrialChampions(save: PlayerSaveData): TrialChampion[] {
  return TRIAL_CHAMPIONS.filter(champion => save.metChampions?.includes(champion) ||
    (champion === 'karma' && save.firstPotionGranted) ||
    (champion === 'yone' && save.bossesDefeated.includes('boss_yone')));
}

export function recordCampaignChampions(ctx: GameEngineContext, ...champions: TrialChampion[]): void {
  if (ctx.dev.isDevMode) return;
  const existing = ctx.save.metChampions ?? [];
  const next = [...new Set([...existing, ...champions])];
  if (next.length === existing.length) return;
  ctx.save.metChampions = next;
  ctx.persistSave();
}

export function isChampionTransformLocation(region:RegionId):boolean{return region==='ionia_atakhan_camp'||isMerchantHub(region);}

export function canSelectTrialChampion(save: PlayerSaveData, choice: ChampionKind): boolean {
  return isChampionTransformLocation(save.currentRegion) && isTrialChampion(choice) && isActiveChampion(choice) && bridgeCleared(save) && choice !== activeCampaignChampion(save.campaignChampion) && (save.trialCards??0)===1;
}

/** Unique reusable story reward, granted once even after replay or save migration. */
export function grantChampionTransformCard(save:PlayerSaveData):boolean {
  if (save.championTransformGranted || save.campaignChampion) return false;
  save.championTransformGranted=true;
  save.trialCards=1;
  if(save.shopPurchased)delete save.shopPurchased.trial;
  return true;
}

/** Restore a consumed legacy card once, keep ownership at one, and discard old trial drops. */
export function migrateChampionTransform(save:PlayerSaveData):void {
  if (!isTrialChampion(save.campaignChampion)) delete save.campaignChampion;
  if(save.campaignChampion||bridgeCleared(save)){
    save.championTransformGranted=true;save.trialCards=1;
  }else {delete save.championTransformGranted;if(save.trialCards!==undefined)save.trialCards=0;}
  if(save.shopPurchased)delete save.shopPurchased.trial;
  if(save.bagDrops?.some(d=>d.item==='trial'))save.bagDrops=save.bagDrops.filter(d=>d.item!=='trial');
}
