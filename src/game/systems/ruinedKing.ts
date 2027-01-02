import {mercurialImmune} from './mercurialState';
import type {ChampionKind,PlayerSaveData} from '../types';
import {isIoniaGearEquipped} from './ioniaGear';
type Gear=PlayerSaveData['ioniaGear'];
type Actor={ruinedKingHits?:number;ruinedKingSlowUntil?:number};
export const RUINED_KING_SLOW_SECONDS=2,RUINED_KING_SLOW_SCALE=.75,RUINED_KING_MONSTER_CAP=200;
const equipped=(gear:Gear)=>isIoniaGearEquipped(gear,'ruinedKing');
export function ruinedKingBonus(gear:Gear,champion:ChampionKind|undefined,currentHp:number,championTarget:boolean):number{
 if(!equipped(gear)||!Number.isFinite(currentHp))return 0;
 const damage=Math.max(0,currentHp)*((champion==='karma'||champion==='yunara')?.06:.09);
 return championTarget?damage:Math.min(RUINED_KING_MONSTER_CAP,damage);
}
export function ruinedKingHits(actor:Actor,gear:Gear):number{return equipped(gear)?Math.min(2,Math.max(0,actor.ruinedKingHits??0)):0;}
export function recordRuinedKingBasic(actor:Actor,gear:Gear,target:Actor,now:number,durationScale=1):boolean{
 if(!equipped(gear))return false;
 const hits=ruinedKingHits(actor,gear)+1;
 actor.ruinedKingHits=hits%3;
 if(hits===3&&!mercurialImmune(target,now))target.ruinedKingSlowUntil=Math.max(target.ruinedKingSlowUntil??0,now+RUINED_KING_SLOW_SECONDS*durationScale);
 return true;
}
export function ruinedKingSlowScale(actor:Actor,now:number):number{return (actor.ruinedKingSlowUntil??0)>now?RUINED_KING_SLOW_SCALE:1;}
