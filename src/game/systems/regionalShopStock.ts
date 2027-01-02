import type {NpcId,RegionId} from '../types';
import {IONIA_GEAR,IONIA_GEAR_IDS,UPGRADED_BOOTS,isIoniaGearActive,type IoniaGear,type GearShopRegion} from './ioniaGear';

// Preserve the existing shop display order. New gear automatically appears in
// its explicitly declared shopRegion and merchant role, after these legacy items.
const SHOP_DISPLAY_ORDER:readonly IoniaGear[]=[
 'boots',...UPGRADED_BOOTS,
 'doranRing','darkSeal','oldBook','glowingDust','blastingWand','demonBook','nashorsTooth','mejai','aetherWisp',
 'doran','doranHelmet','rubyCrystal','rejuvenationBead','kindlegem','swiftBelt','silkArmor','clothRobe','chainVest','brambleVest','thornmail','deadMansPlate','bamisCinder','sunfireAegis','unendingDespair','giantsBelt','jaksho','silverCloak','knightsVow','steelSigil',
 'doranBlade','scythe','dagger','critCloak','recurveBow','scoutSlingshot','twilightBow','krakenSlayer','witsEnd','guinsoo','songSwords','agileAxe','tailFeather','pickaxe','bfSword','longSword','guardianSword','blackCleaver','phage','infinityEdge','vampiricScepter','bloodthirster','serratedDirk','serpentsFang','caulfieldsWarhammer','eclipseReworked','statikkShiv','collector','noonquiver','shieldbow','tunneler','shojin','mercurial','deathDance','sterak',
];
const orderedGear=[...new Set([...SHOP_DISPLAY_ORDER,...IONIA_GEAR_IDS])];

export function gearShopRegion(id:IoniaGear):GearShopRegion{
 return IONIA_GEAR[id].shopRegion;
}
export function isGearSoldAt(region:RegionId,npc:NpcId|undefined,id:IoniaGear):boolean{
 return isIoniaGearActive(id)&&gearShopRegion(id)===region&&IONIA_GEAR[id].merchant===npc;
}
export function regionalShopGear(region:RegionId,npc:NpcId):IoniaGear[]{
 return orderedGear.filter(id=>isGearSoldAt(region,npc,id));
}
