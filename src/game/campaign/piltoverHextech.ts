import type {EnemyEntity,PlayerSaveData,RegionId} from '../types';
import {isPiltoverRegion} from './piltover';

export const HEXTECH_CORE_ICON='/assets/items/hextech-core.webp';
export const HEXTECH_ANOMALY_ICON='/assets/items/hextech-anomaly.svg';
export const HEXTECH_ANOMALY_COST=500;
export const HEXTECH_GUNBLADE_COST=300;
export const HEXTECH_ANOMALY_COST_LABEL=HEXTECH_ANOMALY_COST.toLocaleString('vi-VN');
export const HEXTECH_CORE_LIFE_SECONDS=30;
export const HEXTECH_CORE_LOOT={normal:{chance:.60,min:4,max:6},boss:{chance:.80,min:15,max:25}} as const;
export function cleanHextechCores(value:unknown):number{
 return typeof value==='number'&&Number.isSafeInteger(value)&&value>=0?value:0;
}
export function showHextechWallet(region:RegionId,count?:number):boolean{
 return isPiltoverRegion(region)||region==='rest_piltover'||region==='rest_zaun'||cleanHextechCores(count)>0;
}
/** The caller also checks that the source matches a real map spawn in Campaign. */
export function rollHextechCore(region:RegionId,enemy:Pick<EnemyEntity,'isBoss'|'isDummy'|'spawnIndex'|'bot'>,random:()=>number=Math.random,chanceScale=1):number{
 if(!isPiltoverRegion(region)||enemy.isDummy||enemy.bot||enemy.spawnIndex<0)return 0;
 const loot=enemy.isBoss?HEXTECH_CORE_LOOT.boss:HEXTECH_CORE_LOOT.normal;
 if(random()>=Math.min(1,loot.chance*chanceScale))return 0;
 return loot.min+Math.min(loot.max-loot.min,Math.floor(random()*(loot.max-loot.min+1)));
}
export function grantHextechCores(save:Pick<PlayerSaveData,'hextechCores'>,amount:number):void{
 if(Number.isSafeInteger(amount)&&amount>0)save.hextechCores=Math.min(Number.MAX_SAFE_INTEGER,cleanHextechCores(save.hextechCores)+amount);
}

/** Atomic, repeatable exchange; the engine enforces Viktor's location first. */
export function exchangeHextechAnomaly(save:Pick<PlayerSaveData,'hextechCores'|'hextechAnomalies'>):boolean{
 const cores=cleanHextechCores(save.hextechCores),anomalies=cleanHextechCores(save.hextechAnomalies);
 if(cores<HEXTECH_ANOMALY_COST||anomalies>=Number.MAX_SAFE_INTEGER)return false;
 save.hextechCores=cores-HEXTECH_ANOMALY_COST;
 save.hextechAnomalies=anomalies+1;
 return true;
}
