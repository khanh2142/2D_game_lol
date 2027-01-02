import {sterakTenacity} from './shieldbow';
import type { GameEngineContext } from './context';
import type { PlayerSaveData } from '../types';
import {isIoniaGearEquipped,gearCount,QUICK_ITEM_CAPACITY,IONIA_GEAR} from './ioniaGear';
import {shojinHaste,type ShojinState} from './shojin';
type Gear=PlayerSaveData['ioniaGear'];
type HasteActor={shojin?:ShojinState};
export const BOOT_PROC_SECONDS=2.5;
/** Percentage CDR inactive; existing items grant haste points only. */
export const ENABLE_PERCENT_SKILL_CDR=false;
export const skillHaste=(gear:Gear,actor?:HasteActor)=>shojinHaste(actor,gear)+(isIoniaGearEquipped(gear,'deathDance')?IONIA_GEAR.deathDance.skillHaste:0)+(isIoniaGearEquipped(gear,'eclipseReworked')?IONIA_GEAR.eclipseReworked.skillHaste:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(gear,'caulfieldsWarhammer'))*IONIA_GEAR.caulfieldsWarhammer.skillHaste+(isIoniaGearEquipped(gear,'blackCleaver')?IONIA_GEAR.blackCleaver.skillHaste:0)+(isIoniaGearEquipped(gear,'hextechProtobelt')?10:0)+(isIoniaGearEquipped(gear,'hextechGlp')?10:0)+(isIoniaGearEquipped(gear,'unendingDespair')?IONIA_GEAR.unendingDespair.skillHaste:0)+(isIoniaGearEquipped(gear,'bamisCinder')?IONIA_GEAR.bamisCinder.skillHaste:0)+(isIoniaGearEquipped(gear,'sunfireAegis')?IONIA_GEAR.sunfireAegis.skillHaste:0)+(isIoniaGearEquipped(gear,'knightsVow')?IONIA_GEAR.knightsVow.skillHaste:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(gear,'kindlegem'))*IONIA_GEAR.kindlegem.skillHaste+(isIoniaGearEquipped(gear,'nashorsTooth')?IONIA_GEAR.nashorsTooth.skillHaste:0)+(isIoniaGearEquipped(gear,'bootsInsight')?IONIA_GEAR.bootsInsight.skillHaste:0)+Math.min(QUICK_ITEM_CAPACITY,gearCount(gear,'glowingDust'))*IONIA_GEAR.glowingDust.skillHaste+Math.min(QUICK_ITEM_CAPACITY,gearCount(gear,'demonBook'))*IONIA_GEAR.demonBook.skillHaste+(isIoniaGearEquipped(gear,'mejai')?IONIA_GEAR.mejai.skillHaste:0)+(isIoniaGearEquipped(gear,'guardianSword')?IONIA_GEAR.guardianSword.skillHaste:0)+(isIoniaGearEquipped(gear,'eclipse')?IONIA_GEAR.eclipse.skillHaste:0);
export function cooldownScaleFromStats(haste:number,percentReduction=0):number {
 const points=Number.isFinite(haste)?Math.max(0,haste):0;
 const direct=ENABLE_PERCENT_SKILL_CDR&&Number.isFinite(percentReduction)?Math.max(0,Math.min(.95,percentReduction)):0;
 return 100/(100+points)*(1-direct);
}
export const skillCooldownScale=(gear:Gear,actor?:HasteActor)=>cooldownScaleFromStats(skillHaste(gear,actor));
export const crowdControlScale=(gear:Gear,actor?:{shieldbow?:import('./shieldbow').ShieldbowState},now?:number)=>(1-sterakTenacity(actor,gear,now))*(isIoniaGearEquipped(gear,'bootsAgility')?.775:1)*(isIoniaGearEquipped(gear,'witsEnd')?1-IONIA_GEAR.witsEnd.tenacity:1);
export const jumpSpeedScale=(gear:Gear)=>isIoniaGearEquipped(gear,'bootsSilver')?Math.sqrt(1.08):1;
export const deathGoldScale=(gear:Gear)=>isIoniaGearEquipped(gear,'bootsInsight')?.95:1;
export function bootProc(ctx:GameEngineContext):number {
 const p=ctx.bootProc;
 return p&&ctx.player.hp>0&&ctx.time<p.until&&isIoniaGearEquipped(ctx.save.ioniaGear,p.id)?p.bonus:0;
}
export function grantBootKill(ctx:GameEngineContext,boss:boolean):void{
 if(ctx.player.hp<=0)return;
 if(isIoniaGearEquipped(ctx.save.ioniaGear,'bootsImmortal'))ctx.bootProc={id:'bootsImmortal',bonus:.02,until:ctx.time+BOOT_PROC_SECONDS};
 if(isIoniaGearEquipped(ctx.save.ioniaGear,'bootsGlutton'))ctx.bootProc={id:'bootsGlutton',bonus:Math.max(boss?.04:.02,bootProc(ctx)),until:ctx.time+BOOT_PROC_SECONDS};
}
export function bootOmnivamp(ctx:GameEngineContext):number{
 return isIoniaGearEquipped(ctx.save.ioniaGear,'bootsImmortal')?bootProc(ctx):0;
}
export function bootSkillDamageScale(ctx:GameEngineContext,boss:boolean):number {
 return isIoniaGearEquipped(ctx.save.ioniaGear,'bootsGlutton')?1+(boss?.06:.05)+bootProc(ctx):1;
}
