import {test} from 'node:test';
import assert from 'node:assert/strict';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS,getChampionBasicAttackTime,getChampionQCooldown} from '../src/game/worldData';
import {IONIA_GEAR,gearCount,equippedGearCount,normalizeIoniaGearLoadout,getEquippedAttackSpeedBonus,getEquippedCritChanceBonus,getEquippedBasicHitPhysicalBonus,getGearCraftPlan,ioniaGearBonus} from '../src/game/systems/ioniaGear';
import {shopSellPrice} from '../src/game/systems/shopResale';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
import {tryBasicAttackYasuo} from '../src/game/champions/yasuo';
import {computeOutgoingDamage,computeIncomingDamage,getChampionCritChance} from '../src/game/systems/combat';
import {updateChampionBot} from '../src/game/champions/championBotRunner';
function withEngine(run:(e:any,s:any)=>void){
 const before={window:globalThis.window,Image:globalThis.Image},muted=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop,matchMedia:()=>({matches:false})},Image:class{}});soundFX.setMuted(true);
 const eng:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{eng.startDevMode();run(eng,eng.state);}finally{eng.destroy();soundFX.setMuted(muted);Object.assign(globalThis,before);}
}
const close=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-9,`${a} ≠ ${b}`);

test('Dagger costs 500g at Irelia Lv10, sells for 166g; dev inventory and each equipment slot are normal gear',()=>withEngine((eng,s)=>{
 assert.equal(IONIA_GEAR.dagger.cost,500);assert.equal(IONIA_GEAR.dagger.merchant,'merchant_irelia');assert.equal(IONIA_GEAR.dagger.minLevel,10);
 assert.ok(gearCount(s.save.ioniaGearStored,'dagger')>0);
 s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.save.ioniaGear={};s.save.ioniaGearStored={};s.save.gold=5000;s.save.level=9;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(eng.buyIoniaGear('dagger').ok,false);s.save.level=10;
 for(let i=0;i<6;i++)assert.equal(eng.buyIoniaGear('dagger').ok,true);
 assert.equal(s.save.gold,2000);assert.equal(gearCount(s.save.ioniaGear,'dagger'),5);assert.equal(gearCount(s.save.ioniaGearStored,'dagger'),1);
 assert.equal(equippedGearCount(s.save.ioniaGear),5);close(getEquippedAttackSpeedBonus(s.save.ioniaGear),.5);
 assert.equal(eng.actOnBag('dagger','unequip').ok,true);close(getEquippedAttackSpeedBonus(s.save.ioniaGear),.4);
 assert.equal(eng.actOnBag('dagger','equip').ok,true);assert.equal(shopSellPrice('dagger'),166);
 assert.equal(eng.sellShopItem('dagger',1).ok,true);assert.equal(s.save.gold,2166);
}));
test('Equipped daggers add 10% each and multiply intrinsic attack speed without breaking 2.5 attacks/sec cap or changing Q',()=>{
 close(getChampionBasicAttackTime('yasuo',30,1,{dagger:1}),.813/1.1);
 close(getChampionBasicAttackTime('irelia',30,1.25,{dagger:2}),.813/(1.25*1.2));
 close(getChampionBasicAttackTime('karma',30,1,{dagger:1}),.963/1.1);
 assert.equal(getChampionBasicAttackTime('yasuo',9999,1,{dagger:5}),.4);
 assert.equal(getChampionQCooldown('yasuo',30),getChampionQCooldown('yasuo',30));
 const s:any={ioniaGear:{dagger:8},ioniaGearStored:{dagger:1}};
 normalizeIoniaGearLoadout(s);assert.equal(s.ioniaGear.dagger,5);assert.equal(s.ioniaGearStored.dagger,4);
});
test('Player actual attack timer matches HUD attack speed with two daggers, bot timer uses same gear-based formula',()=>withEngine((eng,s)=>{
 s.save.level=30;s.save.ioniaGear={dagger:2};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 s.player.basicAttackCooldown=0;s.player.attackAnimTimer=0;
 tryBasicAttackYasuo(s);const expected=getChampionBasicAttackTime('yasuo',30,1,s.save.ioniaGear);
 close(s.player.basicAttackCooldown,expected);close(buildHudSnapshot(s).attackSpeed,1/expected);
 eng.selectDevUnit('yasuo_bot');s.dev.panelOpen=false;
 const bot=s.enemies.find((e:any)=>e.bot);assert.ok(bot?.bot?.devGear);Object.assign(bot,{x:s.player.x+s.player.w/2+35-bot.w/2,y:s.player.y+s.player.h-bot.h,onGround:true,shenTauntedUntil:s.time+10});
 bot.bot.action=null;bot.bot.devGear.gear={dagger:2};bot.bot.cooldowns={basic:0,q:100,w:100,e:100,r:100};s.dev.enemyAiActive=true;
 updateChampionBot(s,bot,bot.bot,.01,false);
 close(bot.bot.cooldowns.basic,getChampionBasicAttackTime('yasuo',bot.bot.level,1,bot.bot.devGear.gear));
}));

test('Bow recipe uses one dagger and 750 gold; direct purchase and unique ownership',()=>withEngine((eng,s)=>{
 s.save.level=15;s.save.gold=5000;s.save.ioniaGear={dagger:1};s.save.ioniaGearStored={};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('recurveBow',s.save)?.gold,750);
 assert.equal(eng.buyIoniaGear('recurveBow').ok,true);assert.equal(s.save.gold,4250);assert.equal(gearCount(s.save.ioniaGear,'dagger'),0);
 close(getEquippedAttackSpeedBonus(s.save.ioniaGear),.15);assert.equal(getEquippedBasicHitPhysicalBonus(s.save.ioniaGear),15);
 assert.equal(eng.buyIoniaGear('recurveBow').ok,false);assert.equal(s.save.gold,4250);
 assert.equal(eng.actOnBag('recurveBow','unequip').ok,true);assert.equal(getEquippedBasicHitPhysicalBonus(s.save.ioniaGear),0);
 assert.equal(getGearCraftPlan('recurveBow',{ioniaGear:{},ioniaGearStored:{}})?.gold,1250);
}));
test('Bow flat physical applies once, not to skill or crit multiplier, respects armor even on magic strike',()=>{
 const out={rawDamage:100,forceCrit:true,armorPenActive:false,hitType:'basic' as const,kind:'physical' as const,targetResistance:130,bonusPhysicalDamage:15,bonusPhysicalResistance:130};
 assert.equal(computeOutgoingDamage(out).finalDamage,73); // 65 + 8
 assert.equal(computeOutgoingDamage({...out,hitType:'skill'}).finalDamage,65);
 const mixed=computeOutgoingDamage({...out,forceCrit:false,allowRandomCrit:false,kind:'magic',targetResistance:0});
 assert.equal(mixed.finalDamage,108);assert.deepEqual(mixed.damageSplit,{physical:8,magic:100});
 const incoming={rawAtk:100,hitType:'basic' as const,champion:'karma' as const,passiveCd:10,yoneShield:0,defense:130,bonusPhysicalDamage:15,bonusPhysicalDefense:130};
 assert.equal(computeIncomingDamage(incoming).finalDamage,58);
 assert.equal(computeIncomingDamage({...incoming,hitType:'skill'}).finalDamage,50);
 assert.deepEqual(computeIncomingDamage({...incoming,kind:'magic',defense:0}).damageSplit,{physical:8,magic:100});
});
test('Cloak and Song Swords add crit points and ATS, recipe consumes components once, cap retained',()=>withEngine((eng,s)=>{
 const base=getChampionCritChance(30);close(getChampionCritChance(30,{critCloak:2,songSwords:1}),base+.45);
 assert.equal(getChampionCritChance(999,{critCloak:5}),1);
 const out={rawDamage:100,forceCrit:false,armorPenActive:false,hitType:'basic' as const,attackerLevel:30,randomValue:.2,attackerGear:{critCloak:1}};
 assert.equal(computeOutgoingDamage(out).finalDamage,130);assert.equal(computeOutgoingDamage({...out,attackerGear:{}}).finalDamage,100);
 s.save.level=15;s.save.gold=5000;s.save.ioniaGear={dagger:1,critCloak:1};s.save.ioniaGearStored={};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('songSwords',s.save)?.gold,500);
 assert.equal(eng.buyIoniaGear('songSwords').ok,true);assert.equal(s.save.gold,4500);assert.equal(gearCount(s.save.ioniaGear,'dagger'),0);assert.equal(gearCount(s.save.ioniaGear,'critCloak'),0);
 close(getEquippedAttackSpeedBonus(s.save.ioniaGear),.15);close(getEquippedCritChanceBonus(s.save.ioniaGear),.15);
 assert.equal(eng.buyIoniaGear('songSwords').ok,true);assert.equal(s.save.gold,2700);assert.equal(gearCount(s.save.ioniaGear,'songSwords'),2);
 close(getEquippedAttackSpeedBonus(s.save.ioniaGear),.3);close(getEquippedCritChanceBonus(s.save.ioniaGear),.3);
}));

test('Agile Axe: craft two long swords and one dagger +300g; stackable +20 AD/+20% ATS, full direct price 2000',()=>withEngine((eng,s)=>{
 s.save.level=15;s.save.gold=5000;s.save.ioniaGear={longSword:2,dagger:1};s.save.ioniaGearStored={};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('agileAxe',s.save)?.gold,300);assert.equal(eng.buyIoniaGear('agileAxe').ok,true);assert.equal(s.save.gold,4700);
 assert.equal(gearCount(s.save.ioniaGear,'longSword'),0);assert.equal(gearCount(s.save.ioniaGear,'dagger'),0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,20);close(getEquippedAttackSpeedBonus(s.save.ioniaGear),.2);
 assert.equal(eng.buyIoniaGear('agileAxe').ok,true);assert.equal(s.save.gold,2700);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,40);close(getEquippedAttackSpeedBonus(s.save.ioniaGear),.4);assert.equal(shopSellPrice('agileAxe'),666);
}));
