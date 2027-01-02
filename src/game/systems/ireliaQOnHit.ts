import type {PlayerSaveData} from '../types';
import {IRELIA_Q_ON_HIT_SCALE} from '../champions/ireliaSkillBalance';
import {getEquippedBasicHitPhysicalBonus,getWitsEndHitDamage,getNashorHitDamage} from './ioniaGear';
import {ruinedKingBonus} from './ruinedKing';
import {guinsooEquipped,GUINSOO_ON_HIT} from './guinsoo';

/** Q is still one skill hit, not a basic attack. Copy only persistent payloads;
 * never advance/duplicate attack counters, proc charged attacks or add slow. */
export function ireliaQOnHitDamage(gear:PlayerSaveData['ioniaGear'],ap:number,targetHp:number,championTarget:boolean){
 return {
  physical:IRELIA_Q_ON_HIT_SCALE*(getEquippedBasicHitPhysicalBonus(gear)+ruinedKingBonus(gear,'irelia',targetHp,championTarget)),
  magic:IRELIA_Q_ON_HIT_SCALE*(getWitsEndHitDamage(gear,ap)+getNashorHitDamage(gear,ap)+(guinsooEquipped(gear)?GUINSOO_ON_HIT:0)),
 };
}
