import {healingScale} from './grievousWounds';
import {twilightDefense} from './twilightBow';
import {getEnemyMoveSpeed} from './encounterBalance';
import {procEclipse,type EclipseState} from './eclipse';
import { armKnightsVow,tickKnightsVow,KNIGHTS_VOW_ATTACK_SECONDS } from './knightsVow';
import type {ChampionKind,EnemyEntity,PlayerSaveData} from '../types';
import {IONIA_GEAR,ioniaGearBonus,ioniaGearResistance,isIoniaGearEquipped,getEquippedMoveSpeedBonus,getOmnivampHeal,DORAN_RING_INTERVAL,DORAN_RING_RESTORE,canEquipIoniaGear,equippedGearInSlot,isStackableGear,gearCount,type IoniaGear} from './ioniaGear';
import {helmetDefense,recordHelmetHit,type DoranHelmetState} from './doranHelmet';
import {skillCooldownScale,crowdControlScale,jumpSpeedScale} from './bootEffects';
import {changeResource} from './combatResource';
import {ENEMY_TEMPLATES,getGearMoveSpeedMultiplier} from '../worldData';
export const DEV_POTION_STOCK=99;
const BUILDS:Record<ChampionKind,readonly IoniaGear[]>={
 yasuo:['doranBlade','scythe','bootsImmortal'],
 yone:['doranBlade','scythe','bootsGlutton'],
 zed:['doranBlade','scythe','bootsGlutton'],
 irelia:['doranBlade','doranHelmet','bootsImmortal'],
 karma:['doranRing','darkSeal','bootsInsight'],
 shen:['doran','doranHelmet','bootsAgility'],
};
/** Medium preserves the previous standard build. High adds level-appropriate role gear. */
export type DevBotGearPreset='none'|'medium'|'high';
const HIGH_BUILDS:Record<ChampionKind,readonly IoniaGear[]>={
 yasuo:['doranBlade','eclipse','guardianSword','knightsVow','chainVest','silverCloak','longSword','silkArmor','clothRobe'],
 yone:['doranBlade','eclipse','guardianSword','scythe','knightsVow','chainVest','silverCloak','silkArmor','clothRobe'],
 zed:['doranBlade','eclipse','guardianSword','scythe','knightsVow','chainVest','silverCloak','silkArmor','clothRobe'],
 irelia:['doranBlade','eclipse','guardianSword','knightsVow','chainVest','silverCloak','doranHelmet','silkArmor','clothRobe'],
 karma:['doranRing','mejai','demonBook','demonBook','silverCloak','darkSeal','oldBook','clothRobe'],
 shen:['doran','knightsVow','chainVest','silverCloak','demonBook','doranHelmet','silkArmor','clothRobe'],
};
export interface DevBotGearState {
 gear:NonNullable<PlayerSaveData['ioniaGear']>;
 helmet?:DoranHelmetState;
 eclipse?:EclipseState;
 slingshotReadyAt?:number;
 krakenHits?:number;
 guinsoo?:import('./guinsoo').GuinsooState;
 twilightBow?:import('./twilightBow').TwilightBowState;
 knightsVowRemaining?:number;
 knightsVowAttackRemaining?:number;
 ringRemaining?:number;
 mpPotions:number;
 mpCooldown:number;
 mpRegen:number;
 mpTick:number;
}
export function createDevBotGear(champion:ChampionKind,level:number,preset:DevBotGearPreset='medium'):DevBotGearState{
 const gear:DevBotGearState['gear']={};
 if(preset!=='none'){
   const items=preset==='high'?[...HIGH_BUILDS[champion],...BUILDS[champion].filter(id=>IONIA_GEAR[id].slot==='boots')]:BUILDS[champion];
   for(const id of items){
     if(level<IONIA_GEAR[id].minLevel||!canEquipIoniaGear(gear,id))continue;
     if(isStackableGear(id))gear[id]=gearCount(gear,id)+1;
     else if(!equippedGearInSlot(gear,IONIA_GEAR[id].slot))gear[id]=true;
   }
   if(level>=IONIA_GEAR.boots.minLevel&&!equippedGearInSlot(gear,'boots'))gear.boots=true;
 }
 return {gear,mpPotions:preset!=='none'&&(champion==='karma'||champion==='irelia')?DEV_POTION_STOCK:0,mpCooldown:0,mpRegen:0,mpTick:0};
}
export const botGear=(e:EnemyEntity)=>e.bot?.devGear?.gear;
export const botMoveSpeed=(e:EnemyEntity)=>(getEnemyMoveSpeed(e)+getEquippedMoveSpeedBonus(botGear(e)))*getGearMoveSpeedMultiplier(botGear(e));
export const botSkillCooldownScale=(e:EnemyEntity)=>skillCooldownScale(botGear(e));
export const botCrowdControlScale=(e:EnemyEntity)=>crowdControlScale(botGear(e));
export const botJumpSpeedScale=(e:EnemyEntity)=>jumpSpeedScale(botGear(e));
export function botGearDefense(e:EnemyEntity,time:number,kind:'physical'|'magic'|'true'='physical'):number{
 const s=e.bot?.devGear;if(!s)return 0;
 return ioniaGearResistance(s.gear,kind)+(kind==='true'?0:twilightDefense(s.gear,s.twilightBow,time))+helmetDefense({save:{ioniaGear:s.gear},time,doranHelmet:s.helmet});
}
export function botGearShield(e:EnemyEntity):boolean{return isIoniaGearEquipped(botGear(e),'doran');}
export function botHelmetHit(e:EnemyEntity,time:number,damage:number):void{
 const s=e.bot?.devGear;if(!s||e.hp<=0)return;
 const holder={save:{ioniaGear:s.gear},time,doranHelmet:s.helmet};recordHelmetHit(holder,damage);s.helmet=holder.doranHelmet;
 s.knightsVowRemaining=armKnightsVow(s.gear,damage,e.hp,s.knightsVowRemaining);
}
export function tickBotKnightsVow(e:EnemyEntity,dt:number,time=0):number{
 const s=e.bot?.devGear;if(!s)return 0;const result=tickKnightsVow(e,s.gear,s.knightsVowRemaining,dt,s.knightsVowAttackRemaining,healingScale(e,time));s.knightsVowRemaining=result.remaining;s.knightsVowAttackRemaining=result.attackRemaining;return result.healed;
}
export function botResolvedHit(source:EnemyEntity|undefined,damage:number,execute=false,time=0,physical=false):void{
 const s=source?.bot?.devGear;if(!s||!source||source.dead||source.hp<=0||execute||damage<=0)return;
 if(physical)s.eclipse=procEclipse(s.gear,s.eclipse,time,source.maxHp,damage);
 if(isIoniaGearEquipped(s.gear,'knightsVow'))s.knightsVowAttackRemaining=KNIGHTS_VOW_ATTACK_SECONDS;
 const heal=getOmnivampHeal(damage,source.hp,source.maxHp,ioniaGearBonus(s.gear).omnivamp*healingScale(source,time));
 source.hp=Math.min(source.maxHp,source.hp+heal);
 if(isIoniaGearEquipped(s.gear,'doranRing')&&source.resource?.kind==='mana'&&s.ringRemaining===undefined)s.ringRemaining=DORAN_RING_INTERVAL;
}
export function botSkillDamageScale(e:EnemyEntity|undefined):number{
 return e&&isIoniaGearEquipped(botGear(e),'bootsGlutton')?1.05:1;
}
/** Ring uses the exact player interval; mana potions are independent of HP potions. */
export function tickBotManaGear(e:EnemyEntity,dt:number,mayDrink:boolean):{used:boolean;restored:number}{
 const s=e.bot?.devGear,resource=e.resource;
 if(!s||resource?.kind!=='mana'||e.dead||e.hp<=0)return {used:false,restored:0};
 const before=resource.current;
 if(s.ringRemaining!==undefined){
  s.ringRemaining-=dt;if(s.ringRemaining<=1e-8){s.ringRemaining=undefined;changeResource(resource,DORAN_RING_RESTORE);}
 }
 s.mpCooldown=Math.max(0,s.mpCooldown-dt);
 if(s.mpRegen>0){
  const slice=Math.min(dt,s.mpRegen);s.mpRegen=Math.max(0,s.mpRegen-slice);s.mpTick+=slice;
  while(s.mpTick>=1-1e-6){s.mpTick-=1;changeResource(resource,resource.max*.10/6);}
  if(s.mpRegen<=1e-8)s.mpRegen=s.mpTick=0;
 }
 const used=mayDrink&&s.mpPotions>0&&s.mpCooldown<=0&&s.mpRegen<=0&&resource.current<resource.max*.45;
 if(used){s.mpPotions--;s.mpCooldown=1;s.mpRegen=6;s.mpTick=0;}
 return {used,restored:resource.current-before};
}
