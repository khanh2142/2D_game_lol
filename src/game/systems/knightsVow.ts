import type { ChampionKind,PlayerSaveData } from '../types';
import { isIoniaGearEquipped } from './ioniaGear';
export const KNIGHTS_VOW_DELAY_RATIO=.30;
export const KNIGHTS_VOW_TICKS=3;
export interface VowDamageSource {name:string;champion?:ChampionKind}
export interface VowDamageDebt {amount:number;nextIn:number;ticks:number;source:VowDamageSource}
export interface VowDebtHolder {vowDebt?:VowDamageDebt[]}
type Gear=PlayerSaveData['ioniaGear'];
export function vowDebtRemaining(holder:VowDebtHolder):number{
 return (holder.vowDebt??[]).reduce((sum,e)=>sum+e.amount,0);
}
/** Convert only actual post-shield HP damage; never an execute or previously deferred tick. */
export function deferVowDamage(holder:VowDebtHolder,gear:Gear,hpDamage:number,source:VowDamageSource,eligible=true):{immediate:number;deferred:number}{
 if(!eligible||hpDamage<=0||!Number.isFinite(hpDamage)||!isIoniaGearEquipped(gear,'knightsVow'))return {immediate:hpDamage,deferred:0};
 const deferred=Math.min(hpDamage,Math.round(hpDamage*KNIGHTS_VOW_DELAY_RATIO));
 if(deferred<=0)return {immediate:hpDamage,deferred:0};
 (holder.vowDebt??=[]).push({amount:deferred,nextIn:1,ticks:KNIGHTS_VOW_TICKS,source});
 return {immediate:hpDamage-deferred,deferred};
}
/** Use active simulation dt, preserve independent cadence for each incoming strike. */
export function tickVowDebt(holder:VowDebtHolder,dt:number):{amount:number;source:VowDamageSource}[]{
 if(!Number.isFinite(dt)||dt<=0||!holder.vowDebt?.length)return [];
 const due:{amount:number;source:VowDamageSource;at:number}[]=[];
 for(const debt of holder.vowDebt){
   debt.nextIn-=dt;
   while(debt.ticks>0&&debt.nextIn<=1e-9){
    const amount=debt.ticks===1?debt.amount:Math.floor(debt.amount/debt.ticks);
    if(amount>0)due.push({amount,source:debt.source,at:debt.nextIn+dt});debt.amount-=amount;debt.nextIn+=1;debt.ticks--;
   }
 }
 holder.vowDebt=holder.vowDebt.filter(debt=>debt.ticks>0);
 if(!holder.vowDebt.length)holder.vowDebt=undefined;
 return due.sort((a,b)=>a.at-b.at).map(({amount,source})=>({amount,source}));
}
