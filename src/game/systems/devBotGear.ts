import {healingScale} from './grievousWounds';
import {adaptiveBonusDefense} from './adaptiveShell';
import {twilightDefense} from './twilightBow';
import {applyLifesteal} from './bloodthirster';
import {phageBonusSpeed} from './phage';
import {getEnemyMoveSpeed} from './encounterBalance';
import {procEclipse,type EclipseState} from './eclipse';
import type {ChampionKind,EnemyEntity,PlayerSaveData} from '../types';
import {IONIA_GEAR,ioniaGearBonus,ioniaGearResistance,isIoniaGearEquipped,getEquippedMoveSpeedBonus,getOmnivampHeal,DORAN_RING_INTERVAL,DORAN_RING_RESTORE,canEquipIoniaGear,equippedGearIds,equippedGearInSlot,isStackableGear,gearCount,QUICK_ITEM_CAPACITY,type IoniaGear} from './ioniaGear';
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
 yunara:['doranBlade','scythe','bootsImmortal'],
 xinzhao:['doranBlade','doranHelmet','bootsImmortal'],
 zaahen:['doranBlade','doranHelmet','bootsImmortal'],
 karma:['doranRing','darkSeal','bootsInsight'],
 shen:['doran','doranHelmet','bootsAgility'],
};
/** Medium preserves the previous standard build. High adds level-appropriate role gear. */
export type DevBotGearPreset='none'|'medium'|'high';
/** Full-build priorities are role-specific; low-level fallbacks only fill
 * empty slots. The first six legal non-boot entries at level 20+ are the
 * intended completed builds (Lv20+, 4000 gold+), not starter/farming,
 * low-tier ingredients or disabled gear. Special currency items stay manual. */
const HIGH_BUILDS:Record<ChampionKind,readonly IoniaGear[]>={
 // Attack-speed duelist, completed on-hit items with sustain plus mixed defenses.
 yasuo:['krakenSlayer','twilightBow','guinsoo','unendingDespair','jaksho','witsEnd','songSwords','guardianSword','doranBlade','critCloak','critCloak','dagger','longSword'],
 // Hybrid attack-speed swordsman with HP/haste for repeated skill combos.
 yone:['krakenSlayer','guinsoo','twilightBow','witsEnd','jaksho','unendingDespair','guardianSword','agileAxe','recurveBow','songSwords','doranBlade','longSword','dagger'],
 // Ability-led physical damage plus a durability/haste slot; no farm item.
 zed:['krakenSlayer','twilightBow','guinsoo','jaksho','deadMansPlate','unendingDespair','guardianSword','pickaxe','kindlegem','longSword','doranBlade','glowingDust','silkArmor'],
 // On-hit fighter with enough resistance and self-heal to stay on targets.
 xinzhao:['krakenSlayer','twilightBow','guinsoo','jaksho','unendingDespair','deadMansPlate','guardianSword','agileAxe','doranBlade','doranHelmet','dagger'],
 zaahen:['krakenSlayer','twilightBow','guinsoo','jaksho','unendingDespair','deadMansPlate','guardianSword','agileAxe','doranBlade','dagger'],
 yunara:['krakenSlayer','guinsoo','twilightBow','nashorsTooth','witsEnd','mejai','songSwords','guardianSword','doranBlade','critCloak','dagger'],
 irelia:['krakenSlayer','guinsoo','witsEnd','jaksho','unendingDespair','twilightBow','agileAxe','recurveBow','scoutSlingshot','guardianSword','doranBlade','doranHelmet','dagger'],
 // AP/haste, Nashor ranged basics and one hybrid resistance slot.
 karma:['mejai','nashorsTooth','guinsoo','witsEnd','jaksho','twilightBow','blastingWand','demonBook','doranRing','darkSeal','oldBook','demonBook','silverCloak','glowingDust'],
 // Tanking, magic/resistance scaling, grievous wounds, aura and sustain.
 shen:['jaksho','thornmail','sunfireAegis','unendingDespair','knightsVow','deadMansPlate','brambleVest','bamisCinder','kindlegem','chainVest','silverCloak','doran','doranHelmet','rubyCrystal','silkArmor','clothRobe'],
};
export interface DevBotGearState {
 gear:NonNullable<PlayerSaveData['ioniaGear']>;
 helmet?:DoranHelmetState;
 eclipse?:EclipseState;
 slingshotReadyAt?:number;
 krakenHits?:number;
 guinsoo?:import('./guinsoo').GuinsooState;
 twilightBow?:import('./twilightBow').TwilightBowState;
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
     // Use all six regular slots; footwear is independent.
     if(IONIA_GEAR[id].slot!=='boots'&&equippedGearIds(gear).filter(item=>IONIA_GEAR[item].slot!=='boots').length>=QUICK_ITEM_CAPACITY)continue;
     if(isStackableGear(id))gear[id]=gearCount(gear,id)+1;
     else if(!equippedGearInSlot(gear,IONIA_GEAR[id].slot))gear[id]=true;
   }
   if(level>=IONIA_GEAR.boots.minLevel&&!equippedGearInSlot(gear,'boots'))gear.boots=true;
 }
 return {gear,mpPotions:preset!=='none'&&(champion==='karma'||champion==='irelia'||champion==='yunara'||champion==='xinzhao'||champion==='zaahen')?DEV_POTION_STOCK:0,mpCooldown:0,mpRegen:0,mpTick:0};
}
export const botGear=(e:EnemyEntity)=>e.bot?.devGear?.gear;
export const botMoveSpeed=(e:EnemyEntity)=>(getEnemyMoveSpeed(e)+getEquippedMoveSpeedBonus(botGear(e)))*getGearMoveSpeedMultiplier(botGear(e))+phageBonusSpeed(e,botGear(e),e.bot?.champion);
export const botSkillCooldownScale=(e:EnemyEntity)=>skillCooldownScale(botGear(e));
export const botCrowdControlScale=(e:EnemyEntity)=>crowdControlScale(botGear(e));
export const botJumpSpeedScale=(e:EnemyEntity)=>jumpSpeedScale(botGear(e));
export function botGearDefense(e:EnemyEntity,time:number,kind:'physical'|'magic'|'true'='physical'):number{
 const s=e.bot?.devGear;if(!s||kind==='true')return 0;
 return adaptiveBonusDefense(s.gear,e.adaptiveShell,ioniaGearResistance(s.gear,kind)+twilightDefense(s.gear,s.twilightBow,time)+helmetDefense({save:{ioniaGear:s.gear},time,doranHelmet:s.helmet}));
}
export function botGearShield(e:EnemyEntity):boolean{return isIoniaGearEquipped(botGear(e),'doran');}
export function botHelmetHit(e:EnemyEntity,time:number,damage:number):void{
 const s=e.bot?.devGear;if(!s||e.hp<=0)return;
 const holder={save:{ioniaGear:s.gear},time,doranHelmet:s.helmet};recordHelmetHit(holder,damage);s.helmet=holder.doranHelmet;
}
export function botResolvedHit(source:EnemyEntity|undefined,damage:number,execute=false,time=0,physical=false,basic=false):void{
 const s=source?.bot?.devGear;if(!s||!source||source.dead||source.hp<=0||execute||damage<=0)return;
 if(physical)s.eclipse=procEclipse(s.gear,s.eclipse,time,source.maxHp,damage);
 const heal=getOmnivampHeal(damage,source.hp,source.maxHp,ioniaGearBonus(s.gear).omnivamp*healingScale(source,time));
 source.hp=Math.min(source.maxHp,source.hp+heal);
 if(basic)applyLifesteal(source,s.gear,time,damage,healingScale(source,time));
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
