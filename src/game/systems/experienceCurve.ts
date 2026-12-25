// Opening curve unchanged through level 10. Quadratic continuation instead
// of exponential growth makes region-tier level gaps playable, including Lv100+.
export const EXP_CURVE_VERSION = 2 as const;
export const EXP_COST_MULTIPLIER = .90;
export type ExpCurveVersion = 1 | 2;

export function getExpToNext(level: number, transformed = false): number {
  let legacy = 100;
  const target = Number.isFinite(level) ? Math.max(1,Math.floor(level)) : 1;
  for (let n=1;n<Math.min(10,target);n++) legacy=Math.round(legacy*1.38+40);
  const scaled=legacy*Math.max(1,(target/10)**2)*(transformed?1:EXP_COST_MULTIPLIER);
  return Math.max(1,Math.min(Number.MAX_SAFE_INTEGER,Math.round(scaled)));
}

export function migrateExperience(save: {level:number;exp:number;expToNext:number;expCurveVersion?:ExpCurveVersion;campaignChampion?:string},version?:number):void {
  if (version===EXP_CURVE_VERSION && Number.isSafeInteger(save.expToNext) && save.expToNext>0) return;
  save.level=Number.isSafeInteger(save.level)?Math.max(1,save.level):1;
  save.exp=Number.isFinite(save.exp)?Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(save.exp))):0;
  const oldRequired=save.expToNext;
  save.expToNext=getExpToNext(save.level,Boolean(save.campaignChampion));
  // Old high-level EXP numbers were exponential. Preserve the earned fraction
  // rather than incorrectly converting old millions into dozens of free levels.
  if(save.level>10&&Number.isSafeInteger(oldRequired)&&oldRequired>0)
    save.exp=Math.floor(Math.min(1,save.exp/oldRequired)*save.expToNext);
  while(save.exp>=save.expToNext && save.level<Number.MAX_SAFE_INTEGER){
    save.exp-=save.expToNext;
    save.level++;
    save.expToNext=getExpToNext(save.level,Boolean(save.campaignChampion));
  }
  save.expCurveVersion=EXP_CURVE_VERSION;
}
