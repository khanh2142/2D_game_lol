// Keep the original curve shape, reduce each level's requirement by 10%.
// Do not multiply the already discounted previous level (which compounds).
export const EXP_CURVE_VERSION = 1 as const;
export const EXP_COST_MULTIPLIER = .90;

export function getExpToNext(level: number, transformed = false): number {
  let legacy = 100;
  const target = Number.isFinite(level) ? Math.max(1,Math.floor(level)) : 1;
  for (let n=1; n<target && legacy<Number.MAX_SAFE_INTEGER; n++) {
    legacy = Math.min(Number.MAX_SAFE_INTEGER,Math.round(legacy*1.38+40));
  }
  return Math.round(legacy*(transformed?1:EXP_COST_MULTIPLIER));
}

export function migrateExperience(save: {level:number;exp:number;expToNext:number;expCurveVersion?:1;campaignChampion?:string},version?:number):void {
  if (version===EXP_CURVE_VERSION && Number.isSafeInteger(save.expToNext) && save.expToNext>0) return;
  save.level=Number.isSafeInteger(save.level)?Math.max(1,save.level):1;
  save.exp=Number.isFinite(save.exp)?Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(save.exp))):0;
  save.expToNext=getExpToNext(save.level,Boolean(save.campaignChampion));
  // Preserve earned EXP: carry overflow into the next level without replaying any quests.
  while(save.exp>=save.expToNext && save.level<Number.MAX_SAFE_INTEGER){
    save.exp-=save.expToNext;
    save.level++;
    save.expToNext=getExpToNext(save.level,Boolean(save.campaignChampion));
  }
  save.expCurveVersion=EXP_CURVE_VERSION;
}
