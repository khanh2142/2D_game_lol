import type {EnemyEntity,PlayerSaveData,RegionId} from '../types';
import {isTargonRegion,TARGON_FINAL_BOSS} from './targon';

export const STARDUST_ICON='/assets/icons/stardust.svg';
export const TARGON_STARDUST_REQUIRED=75;
export const STARDUST_LOOT={normal:{chance:.20,min:5,max:10},boss:{chance:.40,min:15,max:25}} as const;
export const STARDUST_LIFE_SECONDS=30;

type DustSave=Pick<PlayerSaveData,'stardust'|'targonStarGateOpened'|'bossesDefeated'>;
export function cleanStardust(value:unknown):number{
 return typeof value==='number'&&Number.isSafeInteger(value)&&value>=0?value:0;
}
/** Independent roll once per real authored campaign kill, not test targets. */
export function rollTargonStardust(region:RegionId,enemy:Pick<EnemyEntity,'isBoss'|'isDummy'|'spawnIndex'|'bot'>,random:()=>number=Math.random,chanceScale=1):number{
 if(!isTargonRegion(region)||enemy.isDummy||enemy.bot||enemy.spawnIndex<0)return 0;
 const loot=enemy.isBoss?STARDUST_LOOT.boss:STARDUST_LOOT.normal;
 if(random()>=Math.min(1,loot.chance*chanceScale))return 0;
 return loot.min+Math.min(loot.max-loot.min,Math.floor(random()*(loot.max-loot.min+1)));
}
export function hasTargonStarGate(save:DustSave):boolean{
 return save.targonStarGateOpened===true||save.bossesDefeated.includes(TARGON_FINAL_BOSS);
}
export function targonStarGateReason(save:DustSave):string|undefined{
 const n=cleanStardust(save.stardust);
 if(!hasTargonStarGate(save)&&n<TARGON_STARDUST_REQUIRED)return `Bụi Sao ${n}/${TARGON_STARDUST_REQUIRED}`;
}
/** Called only on a real, otherwise-authorized portal crossing. */
export function openTargonStarGate(save:DustSave):boolean{
 if(hasTargonStarGate(save))return true;
 const n=cleanStardust(save.stardust);if(n<TARGON_STARDUST_REQUIRED)return false;
 save.stardust=n-TARGON_STARDUST_REQUIRED;save.targonStarGateOpened=true;return true;
}
export function grantStardust(save:Pick<PlayerSaveData,'stardust'>,amount:number):void{
 if(Number.isSafeInteger(amount)&&amount>0)
 save.stardust=Math.min(Number.MAX_SAFE_INTEGER,cleanStardust(save.stardust)+amount);
}
