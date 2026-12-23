import type { ChampionKind, PlayerSaveData } from '../types';
import type { GameEngineContext } from './context';
import { bridgeCleared } from './bridgeWave';

export const TRIAL_ITEM_ICON = '/assets/items/champion-trial.png';
export const TRIAL_COST = 0;
export const TRIAL_CAPACITY = 1;
// Yasuo remains the default without spending the card. Every other playable champion is selectable.
export const TRIAL_CHAMPIONS = ['karma', 'shen', 'irelia', 'yone', 'zed'] as const;
export type TrialChampion = typeof TRIAL_CHAMPIONS[number];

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

export function canSelectTrialChampion(save: PlayerSaveData, choice: ChampionKind): boolean {
  return isTrialChampion(choice) && bridgeCleared(save) && !save.campaignChampion && (save.trialCards??0)===1;
}

/** Unique story reward, granted once even after replay or save migration. */
export function grantChampionTransformCard(save:PlayerSaveData):boolean {
  if (save.championTransformGranted || save.campaignChampion) return false;
  save.championTransformGranted=true;
  save.trialCards=1;
  if(save.shopPurchased)delete save.shopPurchased.trial;
  return true;
}

/** Retire the old purchasable/temporary card and recover one for existing bridge-cleared saves. */
export function migrateChampionTransform(save:PlayerSaveData):void {
  if (!isTrialChampion(save.campaignChampion)) delete save.campaignChampion;
  if(save.campaignChampion){save.championTransformGranted=true;save.trialCards=0;}
  else if(bridgeCleared(save)){
    if(!save.championTransformGranted)grantChampionTransformCard(save);
    else save.trialCards=Math.min(1,Math.max(0,Math.floor(save.trialCards??0)));
  }else {delete save.championTransformGranted;if(save.trialCards!==undefined)save.trialCards=0;}
  if(save.shopPurchased)delete save.shopPurchased.trial;
  if(save.bagDrops?.some(d=>d.item==='trial'))save.bagDrops=save.bagDrops.filter(d=>d.item!=='trial');
}
