import type {EnemyEntity,PlayerSaveData,RegionId} from '../types';
import {isPiltoverRegion} from './piltover';

export const HEXTECH_CORE_ICON='/assets/items/hextech-core.webp';
export const HEXTECH_CORE_LIFE_SECONDS=30;
export const HEXTECH_CORE_LOOT={normal:{chance:.25,amount:1},boss:{chance:.50,amount:3}} as const;
export function cleanHextechCores(value:unknown):number{
 return typeof value==='number'&&Number.isSafeInteger(value)&&value>=0?value:0;
}
export function showHextechWallet(region:RegionId,count?:number):boolean{
 return isPiltoverRegion(region)||region==='rest_piltover'||cleanHextechCores(count)>0;
}
/** The caller also checks that the source matches a real map spawn in Campaign. */
export function rollHextechCore(region:RegionId,enemy:Pick<EnemyEntity,'isBoss'|'isDummy'|'spawnIndex'|'bot'>,random:()=>number=Math.random):number{
 if(!isPiltoverRegion(region)||enemy.isDummy||enemy.bot||enemy.spawnIndex<0)return 0;
 const loot=enemy.isBoss?HEXTECH_CORE_LOOT.boss:HEXTECH_CORE_LOOT.normal;
 return random()<loot.chance?loot.amount:0;
}
export function grantHextechCores(save:Pick<PlayerSaveData,'hextechCores'>,amount:number):void{
 if(Number.isSafeInteger(amount)&&amount>0)save.hextechCores=Math.min(Number.MAX_SAFE_INTEGER,cleanHextechCores(save.hextechCores)+amount);
}
