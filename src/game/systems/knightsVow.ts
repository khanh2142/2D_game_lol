import type { ChampionKind,PlayerSaveData } from '../types';
import { isIoniaGearEquipped } from './ioniaGear';
export const KNIGHTS_VOW_DELAY_RATIO=.30;
export const KNIGHTS_VOW_TICKS=3;
export const DAMAGE_DELAY_CAP=.45;
export type DelayItem='knightsVow'|'deathDance';
export interface VowDamageSource {name:string;champion?:ChampionKind}
export interface VowDamageDebt {amount:number;nextIn:number;ticks:number;source:VowDamageSource;item?:DelayItem}
export interface VowDebtHolder {vowDebt?:VowDamageDebt[]}
type Gear=PlayerSaveData['ioniaGear'];
/** One registry for all damage-delay equipment. Future items extend this list. */
export function damageDelayProfile(gear:Gear,champion?:ChampionKind){
 const ranged=champion==='karma'||champion==='yunara';
 const ratios:{item:DelayItem;ratio:number}[]=[];
 if(isIoniaGearEquipped(gear,'knightsVow'))ratios.push({item:'knightsVow',ratio:KNIGHTS_VOW_DELAY_RATIO});
 if(isIoniaGearEquipped(gear,'deathDance'))ratios.push({item:'deathDance',ratio:ranged?.15:.25});
 const count=ratios.length,total=ratios.reduce((sum,x)=>sum+x.ratio,0);
 // Vow alone retains its legacy zero penalty. Multiple delay pieces scale +15%, +25%, ...
 const extra=count>=2?.05+.10*(count-1):isIoniaGearEquipped(gear,'deathDance')?.05:0;
 return {ratios,total,ratio:Math.min(DAMAGE_DELAY_CAP,total),extra};
}
export function vowDebtRemaining(holder:VowDebtHolder,item?:DelayItem):number{
 return (holder.vowDebt??[]).reduce((sum,e)=>sum+(!item||(e.item??'knightsVow')===item?e.amount:0),0);
}
/** Convert only actual post-shield HP damage; never an execute or previously deferred tick.
 * Combined delay is capped at 45%; split the debt proportionally for HUD and combat logs. */
export function deferVowDamage(holder:VowDebtHolder,gear:Gear,hpDamage:number,source:VowDamageSource,eligible=true,champion?:ChampionKind):{immediate:number;deferred:number}{
 if(!eligible||hpDamage<=0||!Number.isFinite(hpDamage))return {immediate:hpDamage,deferred:0};
 const profile=damageDelayProfile(gear,champion);
 if(!profile.ratios.length)return {immediate:hpDamage,deferred:0};
 const adjusted=hpDamage+Math.round(hpDamage*profile.extra);
 const deferred=Math.min(adjusted,Math.round(adjusted*profile.ratio));
 if(deferred<=0)return {immediate:adjusted,deferred:0};
 let remaining=deferred;
 for(const [index,entry] of profile.ratios.entries()){
  const amount=index===profile.ratios.length-1?remaining:Math.min(remaining,Math.round(deferred*entry.ratio/profile.total));remaining-=amount;
  if(amount>0)(holder.vowDebt??=[]).push({amount,nextIn:1,ticks:KNIGHTS_VOW_TICKS,source,...(entry.item==='deathDance'?{item:entry.item}:{})});
 }
 return {immediate:adjusted-deferred,deferred};
}
export function damageDelayNote(gear:Gear,champion:ChampionKind|undefined,original:number,immediate:number,deferred:number):string{
 const extra=immediate+deferred-original;
 if(extra<=0&&deferred<=0)return '';
 const profile=damageDelayProfile(gear,champion);
 return (extra>0?' · Chịu thêm '+Math.round(profile.extra*100)+'% damage (+'+extra+' HP)':'')+(deferred>0?' · Hoãn '+deferred+' HP qua '+(profile.ratios.length>1?'Vũ Điệu Tử Thần + Lời Thề Hiệp Sĩ':profile.ratios[0]?.item==='deathDance'?'Vũ Điệu Tử Thần':'Lời Thề Hiệp Sĩ'):'');
}
/** Use active simulation dt, preserve independent cadence for each incoming strike. */
export function tickVowDebt(holder:VowDebtHolder,dt:number):{amount:number;source:VowDamageSource;item?:DelayItem}[]{
 if(!Number.isFinite(dt)||dt<=0||!holder.vowDebt?.length)return [];
 const due:{amount:number;source:VowDamageSource;at:number;item?:DelayItem}[]=[];
 for(const debt of holder.vowDebt){
   debt.nextIn-=dt;
   while(debt.ticks>0&&debt.nextIn<=1e-9){
    const amount=debt.ticks===1?debt.amount:Math.floor(debt.amount/debt.ticks);
    if(amount>0)due.push({amount,source:debt.source,at:debt.nextIn+dt,...(debt.item?{item:debt.item}:{})});debt.amount-=amount;debt.nextIn+=1;debt.ticks--;
   }
 }
 holder.vowDebt=holder.vowDebt.filter(debt=>debt.ticks>0);
 if(!holder.vowDebt.length)holder.vowDebt=undefined;
 return due.sort((a,b)=>a.at-b.at).map(({amount,source,item})=>({amount,source,...(item?{item}:{})}));
}
