import type {ChampionKind,PlayerSaveData} from '../types';
import {isIoniaGearEquipped} from './ioniaGear';
export const ECLIPSE_DURATION=2,ECLIPSE_COOLDOWN=6,ECLIPSE_RATIO=.06,ECLIPSE_RANGED_RATIO=.04,ECLIPSE_WINDOW=2;
export type EclipseStrike={action:string;at:number;token?:object;castStamp?:number};
export type EclipseState={shield:number;expiresAt:number;readyAt:number;marks?:Map<number,EclipseStrike>};
type Gear=PlayerSaveData['ioniaGear'];
const equipped=(gear:Gear)=>isIoniaGearEquipped(gear,'eclipseReworked');
export function eclipseShield(gear:Gear,state:EclipseState|undefined,time:number):number {
 return equipped(gear)&&state&&time<state.expiresAt?Math.max(0,state.shield):0;
}
export function eclipseCooldown(gear:Gear,state:EclipseState|undefined,time:number):number{
 return equipped(gear)&&state?Math.max(0,state.readyAt-time):0;
}
/** Legacy item is retired; retained API for save/test compatibility, no old single-hit shield. */
export function procEclipse(_gear:Gear,_state:EclipseState|undefined,_time:number,_maxHp:number,_physicalDamage:number,_shieldScale=1):EclipseState|undefined{return undefined;}
function distinct(first:EclipseStrike,next:EclipseStrike):boolean{
 if(first.token&&first.token===next.token)return false;
 if(first.action!==next.action)return true;
 if(first.token&&next.token)return first.token!==next.token;
 // Basic hits can come twice within two seconds; separate actual attacks, not same-frame components.
 if(next.action==='A')return next.at-first.at>=.20;
 // A different cooldown stamp means another cast of the same spell.
 return first.castStamp!==undefined&&next.castStamp!==undefined&&Math.abs(first.castStamp-next.castStamp)>.12;
}
export function eclipseMarkRemaining(gear:Gear,state:EclipseState|undefined,time:number):number{
 if(!equipped(gear)||!state?.marks||eclipseCooldown(gear,state,time)>0)return 0;
 return Math.max(0,...[...state.marks.values()].map(m=>m.at+ECLIPSE_WINDOW-time));
}
/** One mark per target, two distinct landed actions. Extra damage is dispatched as a separate item hit. */
export function recordEclipseHit(gear:Gear,state:EclipseState|undefined,now:number,targetUid:number,targetMaxHp:number,strike:EclipseStrike,champion:ChampionKind|undefined,bonusAD:number,shieldScale=1):{state:EclipseState|undefined;damage:number}{
 if(!equipped(gear))return {state:undefined,damage:0};
 if(state&&eclipseCooldown(gear,state,now)>0)return {state,damage:0};
 const s=state??{shield:0,expiresAt:0,readyAt:0};
 const marks=s.marks??=new Map();
 for(const [uid,m] of marks)if(now-m.at>ECLIPSE_WINDOW)marks.delete(uid);
 const first=marks.get(targetUid);
 if(!first){marks.set(targetUid,strike);return {state:s,damage:0};}
 if(!distinct(first,strike))return {state:s,damage:0};
 const ranged=champion==='karma'||champion==='yunara';
 const shield=(ranged?60+Math.max(0,bonusAD)*.15:100+Math.max(0,bonusAD)*.30)*shieldScale;
 return {state:{shield:Math.round(shield),expiresAt:now+ECLIPSE_DURATION,readyAt:now+ECLIPSE_COOLDOWN},damage:Math.round(targetMaxHp*(ranged?ECLIPSE_RANGED_RATIO:ECLIPSE_RATIO))};
}
export function absorbEclipse(state:EclipseState|undefined,active:number,absorbed:number):number{
 const itemAbsorbed=Math.min(active,absorbed);if(state&&itemAbsorbed>0)state.shield=Math.max(0,state.shield-itemAbsorbed);return absorbed-itemAbsorbed;
}
