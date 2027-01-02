import { itemVfxEnabled } from '../src/game/systems/itemVfx';
import {sampleVowRain} from '../src/game/systems/knightsVowVisual';
import {chargeDeadMansPlate} from '../src/game/systems/deadMansPlate';
import {updateYoneCombat} from '../src/game/champions/yoneCombat';
import {createInitialAllyChampionState,tryBasicAttackAllyChampion} from '../src/game/champions/ioniaAlliesCombat';
import {updateProjectiles} from '../src/game/systems/projectiles';
import {armAdaptiveShell,tickAdaptiveShell,adaptiveShellActive,playerBonusDefense} from '../src/game/systems/adaptiveShell';
import {armDespair,despairDamage,DESPAIR_RADIUS} from '../src/game/systems/unendingDespair';
import {tickPlayerDespair,tickEnemyDespair} from '../src/game/systems/combat';
import {immolateDamage} from '../src/game/systems/immolate';
import {tickPlayerImmolate,tickEnemyImmolate} from '../src/game/systems/combat';
import {baseHealthRegen,tickBaseHealthRegen} from '../src/game/systems/healthRegen';
import {healingScale,grievousRemaining,thornReflection} from '../src/game/systems/grievousWounds';
import {healIreliaQKill} from '../src/game/champions/ireliaQ';
import {healFromKarmaE} from '../src/game/champions/karmaShield';
import {deferVowDamage,vowDebtRemaining} from '../src/game/systems/knightsVow';
import {tickPlayerVowDebt,tickEnemyVowDebt} from '../src/game/systems/combat';
import {guinsooAttackSpeed,guinsooActive} from '../src/game/systems/guinsoo';
import {crowdControlScale} from '../src/game/systems/bootEffects';
import {krakenHitDamage} from '../src/game/systems/krakenSlayer';
import {twilightDefense,twilightPhase} from '../src/game/systems/twilightBow';
import {botGearDefense} from '../src/game/systems/devBotGear';
import {spawnEnemyFromTemplate,updateEnemies} from '../src/game/systems/enemies';
import {slingshotHitDamage} from '../src/game/systems/slingshot';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS,getChampionBasicAttackTime,getChampionQCooldown,getChampionMoveSpeed} from '../src/game/worldData';
import {IONIA_GEAR,gearCount,equippedGearCount,normalizeIoniaGearLoadout,getEquippedAttackSpeedBonus,getEquippedCritChanceBonus,getEquippedBasicHitPhysicalBonus,getGearCraftPlan,ioniaGearBonus} from '../src/game/systems/ioniaGear';
import {shopSellPrice} from '../src/game/systems/shopResale';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
import {tryBasicAttackYasuo} from '../src/game/champions/yasuo';
import {computeOutgoingDamage,computeIncomingDamage,getChampionCritChance,computeChampionStats,damageEnemy,damagePlayer} from '../src/game/systems/combat';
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
 for(let i=0;i<7;i++)assert.equal(eng.buyIoniaGear('dagger').ok,true);
 assert.equal(s.save.gold,1500);assert.equal(gearCount(s.save.ioniaGear,'dagger'),6);assert.equal(gearCount(s.save.ioniaGearStored,'dagger'),1);
 assert.equal(equippedGearCount(s.save.ioniaGear),6);close(getEquippedAttackSpeedBonus(s.save.ioniaGear),.6);
 assert.equal(eng.actOnBag('dagger','unequip').ok,true);close(getEquippedAttackSpeedBonus(s.save.ioniaGear),.5);
 assert.equal(eng.actOnBag('dagger','equip').ok,true);assert.equal(shopSellPrice('dagger'),166);
 assert.equal(eng.sellShopItem('dagger',1).ok,true);assert.equal(s.save.gold,1666);
}));
test('Equipped daggers add 10% each and multiply intrinsic attack speed without breaking 2.5 attacks/sec cap; Yasuo Q follows actual attack speed',()=>{
 close(getChampionBasicAttackTime('yasuo',30,1,{dagger:1}),.842/1.1);
 close(getChampionBasicAttackTime('irelia',30,1.25,{dagger:2}),.813/(1.25*1.2));
 close(getChampionBasicAttackTime('karma',30,1,{dagger:1}),.963/1.1);
 assert.equal(getChampionBasicAttackTime('yasuo',9999,1,{dagger:5}),.4);
 close(getChampionQCooldown('yasuo',30),1.25*.842/.9);
 assert.ok(getChampionQCooldown('yasuo',30,{dagger:1})<getChampionQCooldown('yasuo',30));
 const s:any={ioniaGear:{dagger:8},ioniaGearStored:{dagger:1}};
 normalizeIoniaGearLoadout(s);assert.equal(s.ioniaGear.dagger,6);assert.equal(s.ioniaGearStored.dagger,3);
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

test('Scout Slingshot: 2 daggers +500g, one item, +20% attack speed, proc noncritical magic on hit',()=>withEngine((eng,s)=>{
 s.save.level=15;s.save.gold=5000;s.save.ioniaGear={dagger:2};s.save.ioniaGearStored={};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('scoutSlingshot',s.save)?.gold,500);assert.equal(eng.buyIoniaGear('scoutSlingshot').ok,true);assert.equal(s.save.gold,4500);
 assert.equal(gearCount(s.save.ioniaGear,'dagger'),0);close(getEquippedAttackSpeedBonus(s.save.ioniaGear),.2);assert.equal(eng.buyIoniaGear('scoutSlingshot').ok,false);
 assert.equal(getGearCraftPlan('scoutSlingshot',{ioniaGear:{},ioniaGearStored:{}})?.gold,1500);
 spawnEnemyFromTemplate(s,-1,'dummy',300,REGIONS.ionia_village.groundY,200,400);const e=s.enemies.at(-1);e.armor=e.magicResist=0;s.time=10;
 const hit=(type:'basic'|'skill',kind:'magic'|'physical'='physical')=>damageEnemy(s,e,100,false,false,'test',type,kind,undefined,false,{allowRandomCrit:false,hitAudio:false});
 assert.equal(hit('skill'),100);assert.equal(s.slingshotReadyAt,undefined);
 const bonus=Math.round(15+.1*computeChampionStats(15,'yasuo',s.save.ioniaGear).magicPower);
 assert.equal(hit('basic'),100+bonus);assert.equal(s.slingshotReadyAt,16);assert.equal(e.slingshotSlowUntil,10.5);
 assert.equal(buildHudSnapshot(s).slingshotCooldown,6);assert.equal(hit('basic'),100);
 s.time=15.99;assert.equal(hit('basic'),100);s.time=16;assert.equal(hit('basic','magic'),100+bonus);
 assert.equal(slingshotHitDamage({},s.slingshotReadyAt,s.time,100),0);
}));
test('Scout Slingshot bot actual damage applies bonus and slow, does not reproc during cooldown',()=>withEngine((eng,s)=>{
 s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.save.ioniaGear={};s.time=10;
 eng.selectDevUnit('yasuo_bot');const e=s.enemies.find((v:any)=>v.bot);assert.ok(e?.bot?.devGear);
 e.bot.devGear.gear={scoutSlingshot:true};e.magicPower=100;
 const hit=(kind:'basic'|'skill')=>{s.player.invulnTimer=0;return damagePlayer(s,100,kind,'bot test','normal','physical',false,false,undefined,false,e);};
 assert.ok(hit('basic')!>0);assert.equal(e.bot.devGear.slingshotReadyAt,16);assert.equal(s.slingshotSlowUntil,10.5);
 const cdHit=hit('basic');assert.ok(cdHit!>0);assert.equal(e.bot.devGear.slingshotReadyAt,16);
 s.time=16;hit('skill');assert.equal(e.bot.devGear.slingshotReadyAt,16);
 const procHit=hit('basic');assert.ok(procHit!>cdHit!);
}));

test('Twilight Bow recipe consumes equipped/stored bow and axe; missing components price 4000 and only one owned',()=>withEngine((eng,s)=>{
 s.save.level=20;s.save.gold=5000;s.save.ioniaGear={agileAxe:1};s.save.ioniaGearStored={recurveBow:true};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('twilightBow',s.save)?.gold,750);assert.equal(eng.buyIoniaGear('twilightBow').ok,true);assert.equal(s.save.gold,4250);
 assert.equal(gearCount(s.save.ioniaGear,'agileAxe'),0);assert.equal(gearCount(s.save.ioniaGearStored,'recurveBow'),0);assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,30);close(getEquippedAttackSpeedBonus(s.save.ioniaGear),.35);
 assert.equal(eng.buyIoniaGear('twilightBow').ok,false);assert.equal(getGearCraftPlan('twilightBow',{ioniaGear:{},ioniaGearStored:{}})?.gold,4000);
 s.save.ioniaGear={};s.save.ioniaGearStored={};assert.equal(eng.buyIoniaGear('twilightBow').ok,true);assert.equal(s.save.gold,250);
}));
test('Twilight Bow actual player hit sequence advances only on basic; HUD defense expires and re-equipping resets',()=>withEngine((eng,s)=>{
 s.save.level=20;s.save.ioniaGear={twilightBow:true};s.save.ioniaGearStored={};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 spawnEnemyFromTemplate(s,-1,'dummy',300,REGIONS.ionia_village.groundY,200,400);const e=s.enemies.at(-1);e.armor=e.magicResist=0;s.time=10;
 const hit=(type:'basic'|'skill')=>damageEnemy(s,e,100,false,false,'test',type,'physical',undefined,false,{allowRandomCrit:false,hitAudio:false});
 const armor=buildHudSnapshot(s).armor;assert.equal(hit('skill'),100);assert.equal(twilightPhase(s.save.ioniaGear,s.twilightBow),'dark');
 assert.equal(hit('basic'),130);assert.equal(twilightPhase(s.save.ioniaGear,s.twilightBow),'light');assert.equal(twilightDefense(s.save.ioniaGear,s.twilightBow,s.time),0);
 assert.equal(hit('basic'),100);assert.equal(buildHudSnapshot(s).armor,armor+15);assert.equal(buildHudSnapshot(s).twilightRemaining,3.5);
 s.time=11;assert.equal(hit('basic'),130);assert.equal(hit('basic'),100);assert.equal(buildHudSnapshot(s).armor,armor+15);
 s.time=14.5;assert.equal(buildHudSnapshot(s).armor,armor);
 assert.equal(eng.actOnBag('twilightBow','unequip').ok,true);assert.equal(s.twilightBow,undefined);assert.equal(eng.actOnBag('twilightBow','equip').ok,true);assert.equal(twilightPhase(s.save.ioniaGear,s.twilightBow),'dark');
}));
test('Twilight Bow bot real hits alternate damage and defense for 3.5 seconds',()=>withEngine((eng,s)=>{
 s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.save.ioniaGear={};s.time=10;
 eng.selectDevUnit('yasuo_bot');const e=s.enemies.find((v:any)=>v.bot);assert.ok(e?.bot?.devGear);
 e.bot.devGear.gear={twilightBow:true};const baseDefense=botGearDefense(e,s.time);
 const hit=(kind:'basic'|'skill')=>{s.player.invulnTimer=0;return damagePlayer(s,100,kind,'bot test','normal','physical',false,false,undefined,false,e);};
 const dark=hit('basic');assert.equal(e.bot.devGear.twilightBow.next,'light');assert.equal(botGearDefense(e,s.time),baseDefense);
 const light=hit('basic');assert.ok(dark!>light!);assert.equal(e.bot.devGear.twilightBow.next,'dark');assert.equal(botGearDefense(e,s.time),baseDefense+15);
 s.time=13.5;assert.equal(botGearDefense(e,s.time),baseDefense);hit('skill');assert.equal(e.bot.devGear.twilightBow.next,'dark');
}));
test('Blasting Wand at Karma Lv15: 1400g/45 AP, no passive/recipe, normal free equipment slots',()=>withEngine((eng,s)=>{
 s.save.level=14;s.save.gold=10000;s.save.ioniaGear={};s.save.ioniaGearStored={};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_arelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(eng.buyIoniaGear('blastingWand').ok,false);s.save.level=15;
 assert.equal(getGearCraftPlan('blastingWand',s.save),undefined);
 for(let i=0;i<7;i++)assert.equal(eng.buyIoniaGear('blastingWand').ok,true);
 assert.equal(s.save.gold,200);assert.equal(gearCount(s.save.ioniaGear,'blastingWand'),6);assert.equal(gearCount(s.save.ioniaGearStored,'blastingWand'),1);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).magicPower,270);assert.equal(shopSellPrice('blastingWand'),466);
 assert.equal(eng.actOnBag('blastingWand','unequip').ok,true);assert.equal(ioniaGearBonus(s.save.ioniaGear).magicPower,225);
}));

test('Glowing Dust costs 400g and stacks +5 haste; Demon Book mixed recipe and Mejai total unchanged',()=>withEngine((eng,s)=>{
 s.save.level=10;s.save.gold=5000;s.save.ioniaGear={};s.save.ioniaGearStored={};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_arelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(eng.buyIoniaGear('glowingDust').ok,true);assert.equal(eng.buyIoniaGear('glowingDust').ok,true);
 assert.equal(s.save.gold,4200);assert.equal(buildHudSnapshot(s).skillHaste,10);assert.equal(shopSellPrice('glowingDust'),133);
 assert.equal(getGearCraftPlan('demonBook',s.save)?.gold,1000);
 assert.equal(eng.buyIoniaGear('demonBook').ok,true);assert.equal(s.save.gold,3200);assert.equal(gearCount(s.save.ioniaGear,'glowingDust'),1);assert.equal(buildHudSnapshot(s).skillHaste,15);
 assert.equal(getGearCraftPlan('mejai',{ioniaGear:{},ioniaGearStored:{}})?.gold,6000);
}));
test('Nashor recipe consumes mixed stored/equipped components for 950g, direct price 5000g, unique +80 AP/+50 ATS/+15 AH',()=>withEngine((eng,s)=>{
 s.save.level=20;s.save.gold=10000;s.save.ioniaGear={recurveBow:true,blastingWand:1};s.save.ioniaGearStored={demonBook:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_arelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('nashorsTooth',s.save)?.gold,950);assert.equal(eng.buyIoniaGear('nashorsTooth').ok,true);assert.equal(s.save.gold,9050);
 assert.equal(gearCount(s.save.ioniaGear,'recurveBow'),0);assert.equal(gearCount(s.save.ioniaGear,'blastingWand'),0);assert.equal(gearCount(s.save.ioniaGearStored,'demonBook'),0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).magicPower,80);close(getEquippedAttackSpeedBonus(s.save.ioniaGear),.5);assert.equal(buildHudSnapshot(s).skillHaste,15);
 assert.equal(eng.buyIoniaGear('nashorsTooth').ok,false);assert.equal(getGearCraftPlan('nashorsTooth',{ioniaGear:{},ioniaGearStored:{}})?.gold,5000);
 assert.equal(eng.actOnBag('nashorsTooth','unequip').ok,true);assert.equal(ioniaGearBonus(s.save.ioniaGear).magicPower,0);assert.equal(eng.actOnBag('nashorsTooth','equip').ok,true);
 s.save.ioniaGear={};s.save.ioniaGearStored={};assert.equal(eng.buyIoniaGear('nashorsTooth').ok,true);assert.equal(s.save.gold,4050);
}));
test('Nashor every landed player basic adds independent noncritical AP magic, not skill; bot on hit likewise',()=>withEngine((eng,s)=>{
 s.save.level=20;s.save.ioniaGear={nashorsTooth:true};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 spawnEnemyFromTemplate(s,-1,'dummy',300,REGIONS.ionia_village.groundY,200,400);const e=s.enemies.at(-1);e.armor=e.magicResist=0;
 const ap=computeChampionStats(20,'yasuo',s.save.ioniaGear).magicPower;
 const bonus=Math.round(15+.15*ap);
 const hit=(type:'basic'|'skill',kind:'magic'|'physical'='physical',crit=false)=>damageEnemy(s,e,100,crit,false,'test',type,kind,undefined,false,{allowRandomCrit:false,hitAudio:false});
 assert.equal(hit('skill'),100);assert.equal(hit('basic'),100+bonus);assert.equal(hit('basic'),100+bonus);assert.equal(hit('basic','physical',true),130+bonus);assert.equal(hit('basic','magic'),100+bonus);
 s.save.ioniaGear={};eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);
 bot.bot.devGear.gear={nashorsTooth:true};bot.magicPower=100;
 const incoming=(kind:'basic'|'skill')=>{s.player.invulnTimer=0;return damagePlayer(s,100,kind,'bot test','normal','physical',false,false,undefined,false,bot);};
 const first=incoming('basic');assert.ok(first!>incoming('skill')!);assert.equal(incoming('basic'),first);
}));

test('Tail Feather: one Long Sword +400g, stacked AD and movement percent, normal slot',()=>withEngine((eng,s)=>{
 s.save.level=15;s.save.gold=5000;s.save.ioniaGear={longSword:1};s.save.ioniaGearStored={};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('tailFeather',s.save)?.gold,400);assert.equal(eng.buyIoniaGear('tailFeather').ok,true);assert.equal(s.save.gold,4600);
 assert.equal(gearCount(s.save.ioniaGear,'longSword'),0);assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,15);
 const base=getChampionMoveSpeed('yasuo',{});close(getChampionMoveSpeed('yasuo',s.save.ioniaGear),base*1.04);
 assert.equal(eng.buyIoniaGear('tailFeather').ok,true);assert.equal(s.save.gold,3600);assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,30);
 close(getChampionMoveSpeed('yasuo',s.save.ioniaGear),base*1.08);assert.equal(shopSellPrice('tailFeather'),333);
}));

test('Kraken recipe: tail feather + axe + bow +750, direct 5000, unique and correct stats',()=>withEngine((eng,s)=>{
 s.save.level=20;s.save.gold=10000;s.save.ioniaGear={tailFeather:1,agileAxe:1};s.save.ioniaGearStored={recurveBow:true};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('krakenSlayer',s.save)?.gold,750);assert.equal(eng.buyIoniaGear('krakenSlayer').ok,true);assert.equal(s.save.gold,9250);
 assert.equal(gearCount(s.save.ioniaGear,'tailFeather'),0);assert.equal(gearCount(s.save.ioniaGear,'agileAxe'),0);assert.equal(gearCount(s.save.ioniaGearStored,'recurveBow'),0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,45);close(getEquippedAttackSpeedBonus(s.save.ioniaGear),.4);close(getChampionMoveSpeed('yasuo',s.save.ioniaGear),getChampionMoveSpeed('yasuo',{})*1.04);
 assert.equal(eng.buyIoniaGear('krakenSlayer').ok,false);assert.equal(getGearCraftPlan('krakenSlayer',{ioniaGear:{},ioniaGearStored:{}})?.gold,5000);
}));
test('Kraken third successful player basic: target-specific missing HP, monster cap, no skill, no crit, equip reset',()=>withEngine((eng,s)=>{
 s.save.level=20;s.save.ioniaGear={krakenSlayer:true};s.save.ioniaGearStored={};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 assert.equal(krakenHitDamage(s.save.ioniaGear,2,100,1000,true),70);assert.equal(krakenHitDamage(s.save.ioniaGear,2,100,10000,false),100);
 assert.equal(krakenHitDamage(s.save.ioniaGear,2,100,1000,false),43);assert.equal(krakenHitDamage(s.save.ioniaGear,1,100,1000,false),0);
 spawnEnemyFromTemplate(s,-1,'dummy',300,REGIONS.ionia_village.groundY,200,400);const e=s.enemies.at(-1);e.armor=e.magicResist=0;e.dummyHealth={hp:1000,maxHp:2000,recoveryTimer:0};
 const hit=(type:'basic'|'skill',crit=false)=>damageEnemy(s,e,100,crit,false,'test',type,'physical',undefined,false,{allowRandomCrit:false,hitAudio:false});
 assert.equal(hit('basic'),100);assert.equal(s.krakenHits,1);assert.equal(hit('skill'),100);assert.equal(s.krakenHits,1);
 assert.equal(hit('basic'),100);assert.equal(s.krakenHits,2);assert.equal(buildHudSnapshot(s).krakenHits,2);
 const bonus=Math.round(25+.05*(e.dummyHealth.maxHp-e.dummyHealth.hp));assert.equal(hit('basic',true),130+bonus);assert.equal(s.krakenHits,0);
 hit('basic');assert.equal(eng.actOnBag('krakenSlayer','unequip').ok,true);assert.equal(s.krakenHits,0);
}));
test('Kraken bot third accepted hit procs and rejected invulnerable hit does not increment',()=>withEngine((eng,s)=>{
 s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.save.ioniaGear={};s.time=10;
 eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);
 bot.bot.devGear.gear={krakenSlayer:true};const hit=(kind:'basic'|'skill')=>damagePlayer(s,100,kind,'bot test','normal','physical',false,false,undefined,false,bot);
 s.player.invulnTimer=0;const first=hit('basic');assert.equal(bot.bot.devGear.krakenHits,1);
 assert.equal(hit('basic'),null);assert.equal(bot.bot.devGear.krakenHits,1);
 s.player.invulnTimer=0;hit('skill');assert.equal(bot.bot.devGear.krakenHits,1);
 s.player.invulnTimer=0;assert.equal(hit('basic'),first);assert.equal(bot.bot.devGear.krakenHits,2);
 s.player.invulnTimer=0;assert.ok(hit('basic')!>first!);assert.equal(bot.bot.devGear.krakenHits,0);
}));

test('Wits End recipe accounts for two unique Cung Gỗ, buys absent second without duplication; +45 MR +50 AS and tenacity',()=>withEngine((eng,s)=>{
 s.save.level=20;s.save.gold=10000;s.save.ioniaGear={recurveBow:true};s.save.ioniaGearStored={silverCloak:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 const plan=getGearCraftPlan('witsEnd',s.save)!;assert.equal(plan.gold,2350);assert.deepEqual(plan.consume,{recurveBow:1,silverCloak:1});
 assert.equal(eng.buyIoniaGear('recurveBow').ok,false,'Cung Gỗ remains unique');
 assert.equal(eng.buyIoniaGear('witsEnd').ok,true);assert.equal(s.save.gold,7650);
 assert.equal(gearCount(s.save.ioniaGear,'recurveBow'),0);assert.equal(gearCount(s.save.ioniaGearStored,'silverCloak'),0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).magicResist,45);close(getEquippedAttackSpeedBonus(s.save.ioniaGear),.5);
 close(crowdControlScale(s.save.ioniaGear),.8);close(crowdControlScale({witsEnd:true,bootsAgility:true}),.62);
 assert.equal(eng.buyIoniaGear('witsEnd').ok,false);assert.equal(getGearCraftPlan('witsEnd',{ioniaGear:{},ioniaGearStored:{}})?.gold,5000);
}));
test('Wits End Xé Toạc every landed basic as a separate noncrit magic on-hit, player and bot',()=>withEngine((eng,s)=>{
 s.save.level=20;s.save.ioniaGear={witsEnd:true};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 spawnEnemyFromTemplate(s,-1,'dummy',300,REGIONS.ionia_village.groundY,200,400);const e=s.enemies.at(-1);e.armor=e.magicResist=0;
 const ap=computeChampionStats(20,'yasuo',s.save.ioniaGear).magicPower;const bonus=Math.round(30+.1*ap);
 const hit=(type:'basic'|'skill',kind:'magic'|'physical'='physical',crit=false)=>damageEnemy(s,e,100,crit,false,'test',type,kind,undefined,false,{allowRandomCrit:false,hitAudio:false});
 assert.equal(hit('skill'),100);assert.equal(hit('basic'),100+bonus);assert.equal(hit('basic'),100+bonus);assert.equal(hit('basic','physical',true),130+bonus);assert.equal(hit('basic','magic'),100+bonus);
 s.save.ioniaGear={};eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);
 bot.bot.devGear.gear={witsEnd:true};bot.magicPower=100;assert.equal(botGearDefense(bot,s.time,'magic'),45);
 const incoming=(kind:'basic'|'skill')=>{s.player.invulnTimer=0;return damagePlayer(s,100,kind,'bot test','normal','physical',false,false,undefined,false,bot);};
 const first=incoming('basic');assert.ok(first!>incoming('skill')!);assert.equal(incoming('basic'),first);
}));

test('B.F. Sword costs 1600g at Irelia Lv15; stacks +40 AD only in equipped slots',()=>withEngine((eng,s)=>{
 s.save.level=14;s.save.gold=12000;s.save.ioniaGear={};s.save.ioniaGearStored={};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(eng.buyIoniaGear('bfSword').ok,false);s.save.level=15;
 assert.equal(getGearCraftPlan('bfSword',s.save),undefined);
 for(let i=0;i<7;i++)assert.equal(eng.buyIoniaGear('bfSword').ok,true);
 assert.equal(s.save.gold,800);assert.equal(gearCount(s.save.ioniaGear,'bfSword'),6);assert.equal(gearCount(s.save.ioniaGearStored,'bfSword'),1);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,240);assert.equal(shopSellPrice('bfSword'),533);
 assert.equal(eng.actOnBag('bfSword','unequip').ok,true);assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,200);
 normalizeIoniaGearLoadout(s.save);assert.equal(gearCount(s.save.ioniaGear,'bfSword'),5);assert.equal(gearCount(s.save.ioniaGearStored,'bfSword'),2);
}));
test('Pickaxe costs 1000g at Irelia Lv15, +25 AD, stackable, no recipe',()=>withEngine((eng,s)=>{
 s.save.level=14;s.save.gold=8000;s.save.ioniaGear={};s.save.ioniaGearStored={};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(eng.buyIoniaGear('pickaxe').ok,false);s.save.level=15;
 assert.equal(getGearCraftPlan('pickaxe',s.save),undefined);
 for(let i=0;i<7;i++)assert.equal(eng.buyIoniaGear('pickaxe').ok,true);
 assert.equal(s.save.gold,1000);assert.equal(gearCount(s.save.ioniaGear,'pickaxe'),6);assert.equal(gearCount(s.save.ioniaGearStored,'pickaxe'),1);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,150);assert.equal(shopSellPrice('pickaxe'),333);
 assert.equal(eng.actOnBag('pickaxe','unequip').ok,true);assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,125);
}));

test('Guinsoo recipe consumes Sách Cũ, Cuốc Chim, Cung Gỗ +1650g; +30AD/+30AP/+25AS unique',()=>withEngine((eng,s)=>{
 s.save.level=20;s.save.gold=10000;s.save.ioniaGear={oldBook:1,pickaxe:1};s.save.ioniaGearStored={recurveBow:true};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('guinsoo',s.save)?.gold,1650);assert.equal(eng.buyIoniaGear('guinsoo').ok,true);assert.equal(s.save.gold,8350);
 assert.equal(gearCount(s.save.ioniaGear,'oldBook'),0);assert.equal(gearCount(s.save.ioniaGear,'pickaxe'),0);assert.equal(gearCount(s.save.ioniaGearStored,'recurveBow'),0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).magicPower,30);assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,30);close(getEquippedAttackSpeedBonus(s.save.ioniaGear),.25);
 assert.equal(eng.buyIoniaGear('guinsoo').ok,false);assert.equal(getGearCraftPlan('guinsoo',{ioniaGear:{},ioniaGearStored:{}})?.gold,4500);
}));
test('Guinsoo player on-hit stack/expiry and 3rd after full doubles Guinsoo only, speed affects HUD and true attack interval',()=>withEngine((eng,s)=>{
 s.save.level=20;s.save.ioniaGear={guinsoo:true,witsEnd:true};s.save.ioniaGearStored={};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.time=10;
 spawnEnemyFromTemplate(s,-1,'dummy',300,REGIONS.ionia_village.groundY,200,400);const e=s.enemies.at(-1);e.armor=e.magicResist=0;
 const wits=30+.1*computeChampionStats(20,'yasuo',s.save.ioniaGear).magicPower;
 const hit=(type:'basic'|'skill',crit=false)=>damageEnemy(s,e,100,crit,false,'test',type,'physical',undefined,false,{allowRandomCrit:false,hitAudio:false});
 assert.equal(hit('skill'),100);assert.equal(s.guinsoo,undefined);
 for(let i=1;i<=4;i++){assert.equal(hit('basic'),100+Math.round(30+wits));assert.equal(s.guinsoo.stacks,i);s.time+=.2}
 close(guinsooAttackSpeed(s.save.ioniaGear,s.guinsoo,s.time),.32);
 assert.equal(hit('basic'),100+Math.round(30+wits));assert.equal(hit('basic'),100+Math.round(30+wits));assert.equal(hit('basic',true),130+Math.round(60+wits));
 close(buildHudSnapshot(s).attackSpeed,1/getChampionBasicAttackTime('yasuo',20,1,s.save.ioniaGear,.32));
 s.enemies=[];s.player.basicAttackCooldown=0;s.player.attackAnimTimer=0;tryBasicAttackYasuo(s);close(s.player.basicAttackCooldown,getChampionBasicAttackTime('yasuo',20,1,s.save.ioniaGear,.32));
 s.time+=3;assert.equal(guinsooActive(s.save.ioniaGear,s.guinsoo,s.time),undefined);
 assert.equal(hit('basic'),100+Math.round(30+wits));assert.equal(s.guinsoo.stacks,1);
 assert.equal(eng.actOnBag('guinsoo','unequip').ok,true);assert.equal(s.guinsoo,undefined);
}));
test('Guinsoo bot landed hits stack and third at full doubles only own onhit; blocked hit never increments',()=>withEngine((eng,s)=>{
 s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.save.ioniaGear={};s.time=10;
 eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);
 bot.bot.devGear.gear={guinsoo:true};
 const hit=()=>{s.player.invulnTimer=0;return damagePlayer(s,100,'basic','bot test','normal','physical',false,false,undefined,false,bot);};
 const first=hit();assert.equal(bot.bot.devGear.guinsoo.stacks,1);assert.equal(damagePlayer(s,100,'basic','bot test','normal','physical',false,false,undefined,false,bot),null);assert.equal(bot.bot.devGear.guinsoo.stacks,1);
 for(let i=0;i<5;i++)assert.equal(hit(),first);
 assert.ok(hit()!>first!);assert.equal(bot.bot.devGear.guinsoo.stacks,4);
 s.time+=3;assert.equal(hit(),first);assert.equal(bot.bot.devGear.guinsoo.stacks,1);
}));

test('Ruby and thorn gear recipes, stats, unique armor and correct nested prices',()=>withEngine((eng,s)=>{
 s.save.level=20;s.save.gold=10000;s.save.ioniaGear={silkArmor:2};s.save.ioniaGearStored={};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_shen')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('brambleVest',s.save)?.gold,400);assert.equal(eng.buyIoniaGear('brambleVest').ok,true);assert.equal(ioniaGearBonus(s.save.ioniaGear).armor,30);
 assert.equal(eng.buyIoniaGear('brambleVest').ok,false);assert.equal(eng.buyIoniaGear('rubyCrystal').ok,true);assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,150);
 assert.equal(eng.buyIoniaGear('rubyCrystal').ok,true);assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,300);
 assert.equal(eng.buyIoniaGear('chainVest').ok,true);assert.equal(getGearCraftPlan('thornmail',s.save)?.gold,1500);
 assert.equal(eng.buyIoniaGear('thornmail').ok,true);assert.equal(ioniaGearBonus(s.save.ioniaGear).armor,85);assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,350);
 assert.equal(gearCount(s.save.ioniaGear,'brambleVest'),0);assert.equal(gearCount(s.save.ioniaGear,'chainVest'),0);assert.equal(gearCount(s.save.ioniaGear,'rubyCrystal'),1);
 assert.equal(getGearCraftPlan('thornmail',{ioniaGear:{},ioniaGearStored:{}})?.gold,5000);assert.equal(eng.buyIoniaGear('thornmail').ok,false);
}));
test('Bramble applies to actual source, refresh/no stack, 3s champion/1.5s monster; no environmental effect',()=>withEngine((eng,s)=>{
 s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.save.ioniaGear={brambleVest:true};s.time=10;s.enemies=[];
 spawnEnemyFromTemplate(s,-1,'spirit_wisp',300,REGIONS.ionia_village.groundY,200,400);const monster=s.enemies.at(-1);
 const hit=(source:any)=>{s.player.invulnTimer=0;return damagePlayer(s,100,'skill','hit','normal','physical',false,false,undefined,false,source);};
 hit(monster);close(grievousRemaining(monster,10),1.5);assert.equal(healingScale(monster,10),.6);s.time=11;hit(monster);close(grievousRemaining(monster,11),1.5);
 hit(undefined);assert.equal(s.player.grievousUntil,undefined);
 eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);s.save.ioniaGear={brambleVest:true};hit(bot);close(grievousRemaining(bot,s.time),3);
 s.save.ioniaGear={};bot.bot.devGear.gear={brambleVest:true};
 const before=s.player.hp;damageEnemy(s,bot,100,false,false,'test','basic','physical',undefined,false,{allowRandomCrit:false});assert.equal(s.player.hp,before);close(grievousRemaining(s.player,s.time),3);
 assert.equal(buildHudSnapshot(s).grievousRemaining,3);
}));
test('Wounds reduce actual healing including capped Irelia Q, Karma heal, Knight Vow and potion, expire cleanly',()=>withEngine((eng,s)=>{
 const vital={hp:500,maxHp:1000,grievousUntil:13};const scale=healingScale(vital,10);assert.equal(scale,.6);
 assert.equal(healIreliaQKill(vital,500,scale),21);assert.equal(healFromKarmaE(vital,.06,scale),36);

 assert.equal(healingScale(vital,13),1);
 s.time=10;s.player.hp=100;s.player.grievousUntil=13;s.player.hpPotionRegenTimer=6;s.save.hpPotionHealPercent=10;const max=s.player.maxHp;
 eng.updateCooldowns(1);close(s.player.hp,100+max*.10/6*.6+.6);
}));
test('Thornmail actual retaliation mitigated by magic resistance, no reflection chain or lifesteal',()=>withEngine((eng,s)=>{
 s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.time=10;eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);
 s.save.ioniaGear={thornmail:true,doranBlade:true};bot.bot.devGear.gear={thornmail:true};bot.magicResist=130;bot.bot.shield=0;
 const hp=s.player.hp,enemyHp=bot.hp;
 // Enemy hit reflects one magic strike on enemy; its own thornmail does not retaliate again.
 const primary=damagePlayer(s,100,'basic','bot test','normal','physical',false,false,undefined,false,bot)!;
 assert.equal(s.player.hp,hp-primary);assert.equal(bot.hp,enemyHp-Math.round(Math.round(thornReflection(s.save.ioniaGear,85))*.5));
 close(grievousRemaining(bot,s.time),3);assert.equal(s.player.grievousUntil,undefined);
 // Player's successful outgoing basic triggers one enemy reflection and wound, no loop.
 s.save.ioniaGear={thornmail:true};s.player.invulnTimer=0;
 const pBefore=s.player.hp, eBefore=bot.hp;const outgoing=damageEnemy(s,bot,100,false,false,'test','basic','physical',undefined,false,{allowRandomCrit:false});
 assert.equal(bot.hp,eBefore-outgoing);assert.ok(s.player.hp<pBefore);assert.ok(s.player.hp>pBefore-40);close(grievousRemaining(s.player,s.time),3);
}));

test('Lethal original hit does not trigger retaliation on dead wearer with both thornmail',()=>withEngine((eng,s)=>{
 s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.dev.godMode=false;s.time=10;eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);
 s.save.ioniaGear={thornmail:true};bot.bot.devGear.gear={thornmail:true};bot.bot.shield=0;bot.hp=1;
 const pBefore=s.player.hp;damageEnemy(s,bot,100,false,false,'lethal','basic','physical',undefined,false,{allowRandomCrit:false});assert.equal(s.player.hp,pBefore);assert.ok(bot.hp<=0);
 eng.selectDevUnit('yasuo_bot');const next=s.enemies.find((v:any)=>v.bot);assert.ok(next);next.bot.devGear.gear={thornmail:true};s.save.ioniaGear={thornmail:true};s.player.hp=1;s.player.invulnTimer=0;
 const before=next.hp;damagePlayer(s,100,'skill','lethal','normal','magic',false,false,undefined,false,next);assert.equal(s.player.hp,0);assert.equal(next.hp,before);
}));

test('Kindlegem crafted Ruby Crystal and Glowing Dust +400g, stackable HP and AH',()=>withEngine((eng,s)=>{
 s.save.level=15;s.save.gold=5000;s.save.ioniaGear={rubyCrystal:1};s.save.ioniaGearStored={glowingDust:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_shen')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('kindlegem',s.save)?.gold,400);assert.equal(eng.buyIoniaGear('kindlegem').ok,true);assert.equal(s.save.gold,4600);
 assert.equal(gearCount(s.save.ioniaGear,'rubyCrystal'),0);assert.equal(gearCount(s.save.ioniaGearStored,'glowingDust'),0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,200);assert.equal(buildHudSnapshot(s).skillHaste,10);
 assert.equal(eng.buyIoniaGear('kindlegem').ok,true);assert.equal(s.save.gold,3300);assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,400);assert.equal(buildHudSnapshot(s).skillHaste,20);
}));

test('Rejuvenation Bead stackable at Shen Lv10, +100% base HP regen each, player 1s ticks with wound',()=>withEngine((eng,s)=>{
 s.save.level=9;s.save.gold=5000;s.save.ioniaGear={};s.save.ioniaGearStored={};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_shen')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(eng.buyIoniaGear('rejuvenationBead').ok,false);s.save.level=10;
 assert.equal(eng.buyIoniaGear('rejuvenationBead').ok,true);assert.equal(eng.buyIoniaGear('rejuvenationBead').ok,true);assert.equal(s.save.gold,4000);
 assert.equal(baseHealthRegen(s.save.ioniaGear),3);assert.equal(shopSellPrice('rejuvenationBead'),166);assert.equal(buildHudSnapshot(s).healthRegen,3);
 s.player.hp=100;s.player.hpRegenTickTimer=0;
 eng.updateCooldowns(.4);assert.equal(s.player.hp,100);eng.updateCooldowns(.6);assert.equal(s.player.hp,103);
 s.time=10;s.player.grievousUntil=13;eng.updateCooldowns(.5);assert.equal(s.player.hp,103);eng.updateCooldowns(.5);close(s.player.hp,104.8);
 s.time=13;eng.updateCooldowns(1);close(s.player.hp,107.8);
 eng.setGameState('PAUSED');eng.updateCooldowns(1);close(s.player.hp,107.8);
}));
test('Base HP regen bots and player ticks only in active gameplay; no boss regeneration, no base MP',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('karma_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);s.dev.panelOpen=true;s.dev.enemyAiActive=false;
 bot.bot.devGear.gear={rejuvenationBead:2};bot.hp=100;bot.hpRegenTickTimer=0;bot.resource.current=100;const mana=bot.resource.current;
 updateChampionBot(s,bot,bot.bot,.25,false);assert.equal(bot.hp,100);updateChampionBot(s,bot,bot.bot,.75,false);assert.equal(bot.hp,103);assert.equal(bot.resource.current,mana);
 bot.grievousUntil=s.time+3;updateChampionBot(s,bot,bot.bot,1,false);close(bot.hp,104.8);
 bot.isBoss=true;updateChampionBot(s,bot,bot.bot,1,false);close(bot.hp,104.8);
 const hp=s.player.hp=100;s.save.ioniaGear={};s.player.hpRegenTickTimer=0;eng.updateCooldowns(.5);assert.equal(s.player.hp,hp);eng.updateCooldowns(.5);assert.equal(s.player.hp,hp+1);
}));

test('Vow actual player HP debt, shield, item unequip/map transition, execute bypass',()=>withEngine((eng,s)=>{
 s.save.level=20;s.save.ioniaGear={knightsVow:true};s.save.ioniaGearStored={};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.player.hp=500;s.yone.shield=20;s.yone.shieldTimer=2;s.player.invulnTimer=0;
 const d=damagePlayer(s,120,'skill','attacker','normal','true',false);
 assert.equal(d,70);assert.equal(s.player.hp,430);assert.equal(s.yone.shield,0);assert.equal(vowDebtRemaining(s.player),30);
 assert.equal(buildHudSnapshot(s).vowDebtRemaining,30);assert.ok(sampleVowRain(s.player,s.time));
 eng.actOnBag('knightsVow','unequip');assert.equal(vowDebtRemaining(s.player),30);assert.ok(sampleVowRain(s.player,s.time));
 eng.loadRegion('ionia_village');assert.equal(vowDebtRemaining(s.player),30);
 tickPlayerVowDebt(s,.9);assert.equal(s.player.hp,430);tickPlayerVowDebt(s,.1);assert.equal(s.player.hp,420);
 s.yone.shield=200;tickPlayerVowDebt(s,2);assert.equal(s.player.hp,400);assert.equal(s.yone.shield,200);assert.equal(vowDebtRemaining(s.player),0);assert.equal(sampleVowRain(s.player,s.time),null);
 assert.equal(s.dev.damageLogs.filter((l:any)=>l.sourceName.includes('Hy Sinh Xứng Đáng')).reduce((n:number,l:any)=>n+l.rawDamage,0),0);
 s.save.ioniaGear={knightsVow:true};s.yone.shield=0;s.player.invulnTimer=0;assert.equal(damagePlayer(s,100,'skill','execute','execute','true'),100);assert.equal(vowDebtRemaining(s.player),0);
}));
test('Vow bot debt lethal resolves once and bypasses shield, actual log does not double raw',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((e:any)=>e.bot);assert.ok(bot);s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.dev.godMode=false;s.save.ioniaGear={};
 bot.bot.devGear.gear={knightsVow:true};bot.hp=80;bot.bot.shield=0;
 const d=damageEnemy(s,bot,100,false,false,'test','skill','true',undefined,false,{allowRandomCrit:false});assert.equal(d,70);assert.equal(bot.hp,10);assert.equal(vowDebtRemaining(bot),30);
 assert.ok(sampleVowRain(bot,s.time));bot.bot.shield=500;tickEnemyVowDebt(s,bot,1);assert.equal(sampleVowRain(bot,s.time),null);assert.equal(bot.dead,true);assert.equal(bot.hp,0);assert.equal(bot.bot.shield,500);
 const logs=s.dev.damageLogs.filter((l:any)=>l.sourceName.includes('Hy Sinh Xứng Đáng'));assert.equal(logs.length,1);assert.equal(logs[0].hpDamage,10);assert.equal(logs[0].rawDamage,0);tickEnemyVowDebt(s,bot,5);assert.equal(s.dev.damageLogs.filter((l:any)=>l.sourceName.includes('Hy Sinh Xứng Đáng')).length,1);
}));
test('Vow player lethal debt bypasses new shield, no second damage effects',()=>withEngine((eng,s)=>{
 s.dev.godMode=false;s.save.ioniaGear={knightsVow:true};s.player.hp=75;s.player.invulnTimer=0;s.yone.shield=0;damagePlayer(s,100,'skill','test','normal','true');assert.equal(s.player.hp,5);s.yone.shield=100;
 tickPlayerVowDebt(s,1);assert.equal(s.player.hp,0);assert.equal(s.yone.shield,100);assert.equal(vowDebtRemaining(s.player),0);
}));
test('Swift Belt Shen craft Ruby +500g; stacked HP and 4% movement',()=>withEngine((eng,s)=>{
 s.save.level=15;s.save.gold=5000;s.save.ioniaGear={rubyCrystal:1};s.save.ioniaGearStored={};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_shen')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('swiftBelt',s.save)?.gold,500);assert.equal(eng.buyIoniaGear('swiftBelt').ok,true);assert.equal(s.save.gold,4500);assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,200);
 assert.equal(eng.buyIoniaGear('swiftBelt').ok,true);assert.equal(s.save.gold,3500);assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,400);close(getChampionMoveSpeed('yasuo',s.save.ioniaGear),getChampionMoveSpeed('yasuo',{})*1.08);
}));

test('Dead Mans Plate recipe charges actual walk only and applies slow resistance',()=>withEngine((eng,s)=>{
 s.save.level=20;s.save.gold=5000;s.save.ioniaGear={swiftBelt:1,rubyCrystal:1};s.save.ioniaGearStored={chainVest:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_shen')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('deadMansPlate',s.save)?.gold,1600);assert.equal(eng.buyIoniaGear('deadMansPlate').ok,true);assert.equal(s.save.gold,3400);assert.equal(eng.buyIoniaGear('deadMansPlate').ok,false);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,350);assert.equal(ioniaGearBonus(s.save.ioniaGear).armor,55);
 close(getChampionMoveSpeed('yasuo',s.save.ioniaGear),getChampionMoveSpeed('yasuo',{})*1.04);
 const p=s.player;s.shenQSlowUntil=s.time+1;eng.setTouchKey('ArrowRight',true);const x=p.x;eng.update(1/60);
 close(p.vx,getChampionMoveSpeed('yasuo',s.save.ioniaGear)*.235);close(p.deadMansCharge,(p.x-x)/6);
 const dust=s.particles.filter((v:any)=>v.kind==='deadMansDust');assert.equal(dust.length,itemVfxEnabled('deadMansPlate')?1:0);if(dust.length)assert.equal(dust[0].facing,1);
 eng.setTouchKey('ArrowRight',false);const before=p.deadMansCharge;eng.update(1/60);close(p.deadMansCharge,before);
 p.dashingTimer=.2;p.dashVx=500;eng.setTouchKey('ArrowRight',true);eng.update(1/60);close(p.deadMansCharge,before);eng.setTouchKey('ArrowRight',false);
 assert.equal(s.particles.filter((v:any)=>v.kind==='deadMansDust').length,itemVfxEnabled('deadMansPlate')?1:0);
 eng.actOnBag('deadMansPlate','unequip');assert.equal(p.deadMansCharge,0);
}));
test('Dead Mans Plate player and bot consume only successful basic hit; HUD reports charge',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);
 s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.dev.godMode=false;s.save.ioniaGear={deadMansPlate:true};s.player.deadMansCharge=100;bot.bot.devGear.gear={deadMansPlate:true};bot.deadMansCharge=100;bot.bot.shield=0;
 assert.equal(buildHudSnapshot(s).deadMansCharge,100);
 damageEnemy(s,bot,50,false,false,'test','skill','physical',undefined,false,{allowRandomCrit:false});assert.equal(s.player.deadMansCharge,100);
 const hp=bot.hp;const hit=damageEnemy(s,bot,50,false,false,'test','basic','physical',undefined,false,{allowRandomCrit:false});assert.equal(bot.hp,hp-hit);assert.equal(s.player.deadMansCharge,0);
 const ordinary=damageEnemy(s,bot,50,false,false,'test','basic','physical',undefined,false,{allowRandomCrit:false});assert.ok(hit>ordinary);
 s.player.invulnTimer=1;damagePlayer(s,50,'basic','enemy','normal','physical',false,false,undefined,false,bot);assert.equal(bot.deadMansCharge,100);
 s.player.invulnTimer=0;damagePlayer(s,50,'basic','enemy','normal','physical',false,false,undefined,false,bot);assert.equal(bot.deadMansCharge,0);
}));

test('Dead Mans Plate bot intentional walk charges, stunned bot cannot charge',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);
 s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;bot.bot.devGear.gear={deadMansPlate:true};bot.deadMansCharge=0;
 const region=REGIONS[s.save.currentRegion as keyof typeof REGIONS],floor=region.platforms.find((p:any)=>!p.oneWay&&p.w>550)!;assert.ok(floor);
 Object.assign(bot,{x:floor.x+130,y:floor.y-bot.h,onGround:true,vx:0,vy:0});
 Object.assign(s.player,{x:floor.x+450,y:floor.y-s.player.h,onGround:true,vx:0,vy:0});
 Object.assign(bot.bot.cooldowns,{q:10,w:10,e:10,r:10,basic:10});bot.bot.action=null;bot.bot.jumpCooldown=10;bot.bot.thinkDelay=0;
 const start=bot.x;updateEnemies(s,1/60);assert.ok(bot.x>start);close(bot.deadMansCharge,(bot.x-start)/6);
 assert.equal(s.particles.filter((v:any)=>v.kind==='deadMansDust').length,itemVfxEnabled('deadMansPlate')?1:0);if(itemVfxEnabled('deadMansPlate'))assert.equal(s.particles.find((v:any)=>v.kind==='deadMansDust').facing,1);
 const before=bot.deadMansCharge;bot.stunTimer=1;updateEnemies(s,1/60);close(bot.deadMansCharge,before);assert.equal(s.particles.filter((v:any)=>v.kind==='deadMansDust').length,itemVfxEnabled('deadMansPlate')?1:0);
}));

test('Bami and Sunfire recipes use owned unique Bami and stronger shared aura',()=>withEngine((eng,s)=>{
 s.save.level=20;s.save.gold=10000;s.save.ioniaGear={rubyCrystal:2};s.save.ioniaGearStored={glowingDust:1,chainVest:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_shen')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('bamisCinder',s.save)?.gold,400);assert.equal(eng.buyIoniaGear('bamisCinder').ok,true);assert.equal(s.save.gold,9600);assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,300);
 assert.equal(eng.buyIoniaGear('bamisCinder').ok,false);
 assert.equal(getGearCraftPlan('sunfireAegis',s.save)?.gold,1800);assert.equal(eng.buyIoniaGear('sunfireAegis').ok,true);assert.equal(s.save.gold,7800);
 assert.equal(gearCount(s.save.ioniaGear,'bamisCinder'),0);assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,350);assert.equal(ioniaGearBonus(s.save.ioniaGear).armor,50);assert.equal(buildHudSnapshot(s).skillHaste,10);
 assert.equal(eng.buyIoniaGear('sunfireAegis').ok,false);
 assert.equal(eng.buyIoniaGear('bamisCinder').ok,true);assert.equal(s.save.gold,6500);assert.equal(immolateDamage(s.save.ioniaGear),30);assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,500);
}));

test('Immolate automatically ticks each second without hits, strongest aura only, no cascade, range and no expiration',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);
 s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.dev.godMode=false;s.save.ioniaGear={sunfireAegis:true,bamisCinder:true,deadMansPlate:true,doranBlade:true,doranRing:true};s.player.deadMansCharge=100;bot.bot.devGear.gear={bamisCinder:true,thornmail:true};bot.bot.shield=0;bot.magicResist=0;
 s.player.hp=500;s.player.x=bot.x;s.player.y=bot.y;s.time=10;
 const initial=bot.hp,pHP=s.player.hp;
 s.time+=.5;tickPlayerImmolate(s,.5);assert.equal(bot.hp,initial);assert.equal(s.player.immolate.item,'sunfireAegis');
 s.time+=.5;tickPlayerImmolate(s,.5);const first=initial-bot.hp;
 assert.ok(first>0);assert.equal(bot.immolate,undefined);assert.equal(s.player.hp,pHP);assert.equal(s.player.deadMansCharge,100);
 assert.equal(s.dev.damageLogs.filter((l:any)=>l.sourceName.includes('Hiến Tế')).length,1);
 bot.x=s.player.x+300;s.time+=1;tickPlayerImmolate(s,1);assert.equal(bot.hp,initial-first);
 bot.x=s.player.x;s.time+=1;tickPlayerImmolate(s,1);assert.equal(bot.hp,initial-2*first);
 s.time+=1;tickPlayerImmolate(s,1);assert.equal(bot.hp,initial-3*first);assert.equal(s.player.immolate.item,'sunfireAegis');
 eng.actOnBag('sunfireAegis','unequip');assert.equal(s.player.immolate,undefined);
 s.time+=1;tickPlayerImmolate(s,1);assert.equal(s.player.immolate.item,'bamisCinder');assert.ok(initial-3*first-bot.hp<first);
}));

test('Immolate incoming bot aura ticks without combat, respects range and stops on removal',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);
 s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.dev.godMode=false;s.save.ioniaGear={bamisCinder:true,thornmail:true};bot.bot.devGear.gear={sunfireAegis:true};bot.bot.shield=0;s.player.x=bot.x;s.player.y=bot.y;s.time=10;
 const pHP=s.player.hp,eHP=bot.hp;s.player.x=bot.x+300;s.time+=1;tickEnemyImmolate(s,bot,1);assert.equal(s.player.hp,pHP);assert.equal(bot.immolate.item,'sunfireAegis');
 s.player.x=bot.x;s.time+=1;tickEnemyImmolate(s,bot,1);assert.ok(s.player.hp<pHP);assert.equal(bot.hp,eHP);assert.equal(s.player.immolate,undefined);
 tickPlayerImmolate(s,.5);assert.equal(s.player.immolate.item,'bamisCinder');
 eng.actOnBag('bamisCinder','unequip');assert.equal(s.player.immolate,undefined);
 bot.bot.devGear.gear={};const after=s.player.hp;s.time+=2;tickEnemyImmolate(s,bot,2);assert.equal(bot.immolate,undefined);assert.equal(s.player.hp,after);
}));

test('Immolate actual engine updates start aura automatically for player and bot',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);
 s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.dev.godMode=false;s.save.ioniaGear={bamisCinder:true};bot.bot.devGear.gear={sunfireAegis:true};bot.bot.shield=0;
 s.player.x=bot.x;s.player.y=bot.y;
 for(let i=0;i<70;i++)eng.update(1/60);
 assert.equal(s.player.immolate?.item,'bamisCinder');assert.equal(bot.immolate?.item,'sunfireAegis');
 assert.equal(s.dev.damageLogs.filter((l:any)=>l.sourceName.includes('Hiến Tế')).length,2);
}));

test('Immolate actual combat respects different ring boundaries for player and bot',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);
 s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.dev.godMode=false;s.save.ioniaGear={bamisCinder:true};bot.bot.devGear.gear={sunfireAegis:true};bot.bot.shield=0;bot.magicResist=0;
 const p=s.player;p.y=bot.y+(bot.h-p.h)/2;const setDistance=(dist:number)=>p.x=bot.x+(bot.w-p.w)/2+dist;
 const tick=()=>{s.time+=1;tickPlayerImmolate(s,1);tickEnemyImmolate(s,bot,1);};
 setDistance(77);let ph=p.hp,eh=bot.hp;tick();assert.equal(p.hp,ph);assert.equal(bot.hp,eh);
 setDistance(76);tick();assert.ok(p.hp<ph);assert.equal(bot.hp,eh);ph=p.hp;
 setDistance(59);tick();assert.ok(p.hp<ph);assert.equal(bot.hp,eh);ph=p.hp;
 setDistance(58);tick();assert.ok(p.hp<ph);assert.ok(bot.hp<eh);
 // Swapping tiers also swaps the actual reach, not just the artwork.
 s.save.ioniaGear={sunfireAegis:true,bamisCinder:true};bot.bot.devGear.gear={bamisCinder:true};setDistance(70);
 ph=p.hp;eh=bot.hp;tick();assert.equal(p.hp,ph);assert.ok(bot.hp<eh);
}));

test('Unending Despair radius matches the visual: player and bot pulse at 85px, miss at 86px',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);
 s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.dev.godMode=false;s.save.ioniaGear={unendingDespair:true};bot.bot.devGear.gear={unendingDespair:true};bot.bot.shield=0;s.yone.shield=0;
 const p=s.player;
 assert.equal(DESPAIR_RADIUS,85);
 for(const distance of [86,85]){
  p.x=bot.x+(bot.w-p.w)/2+distance;p.y=bot.y+(bot.h-p.h)/2;
  for(const side of ['player','bot']){
   p.despair=undefined;bot.despair=undefined;p.despairPulseAt=undefined;bot.despairPulseAt=undefined;
   s.time+=1;armDespair(p,s.save.ioniaGear,s.time);armDespair(bot,bot.bot.devGear.gear,s.time);
   const target=side==='player'?bot:p,before=target.hp;
   s.time+=4;p.invulnTimer=0;
   if(side==='player'){tickPlayerDespair(s,4);assert.equal(p.despairPulseAt,s.time);}
   else{tickEnemyDespair(s,bot,4);assert.equal(bot.despairPulseAt,s.time);}
   assert.equal(target.hp<before,distance===85,side+' distance '+distance);
  }
 }
}));

test('Unending Despair Áo Choàng Diệt Vong recipe and unique stats in Shen shop',()=>withEngine((eng,s)=>{
 s.save.level=20;s.save.gold=6000;s.save.ioniaGear={kindlegem:1,rubyCrystal:1};s.save.ioniaGearStored={chainVest:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_shen')!;Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('unendingDespair',s.save)?.gold,1800);assert.equal(eng.buyIoniaGear('unendingDespair').ok,true);assert.equal(s.save.gold,4200);assert.equal(eng.buyIoniaGear('unendingDespair').ok,false);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,400);assert.equal(ioniaGearBonus(s.save.ioniaGear).armor,50);assert.equal(buildHudSnapshot(s).skillHaste,15);assert.equal(despairDamage(s.save.ioniaGear),38);
}));

test('Unending Despair 4s cadence, real HP loss and no shield heal or aura refresh; dummy excluded',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.dev.godMode=false;
 s.save.ioniaGear={unendingDespair:true};bot.bot.devGear.gear={unendingDespair:true,knightsVow:true};bot.bot.shield=0;
 s.player.x=bot.x;s.player.y=bot.y;s.player.hp=300;s.time=10;bot.isDummy=true;
 damageEnemy(s,bot,50,false,false,'test','basic','physical',undefined,false,{allowRandomCrit:false});assert.equal(s.player.despair,undefined);assert.equal(bot.despair,undefined);
 bot.isDummy=false;damageEnemy(s,bot,50,false,false,'test','basic','physical',undefined,false,{allowRandomCrit:false});assert.equal(s.player.despair.next,4);assert.equal(bot.despair.next,4);
 s.time+=3;tickPlayerDespair(s,3);assert.equal(s.player.despair.next,1);armDespair(s.player,s.save.ioniaGear,s.time);
 bot.bot.shield=100;const hp=s.player.hp;s.time+=1;tickPlayerDespair(s,1);assert.equal(s.player.hp,hp);assert.equal(s.player.despair.next,4);assert.equal(s.player.despair.remaining,4);
 bot.bot.shield=0;s.player.grievousUntil=s.time+10;const enemyHP=bot.hp;
 s.time+=4;tickPlayerDespair(s,4);const lost=enemyHP-bot.hp;assert.ok(lost>0);close(s.player.hp,hp+lost*2.5*.6);assert.equal(s.player.despair,undefined);assert.equal(bot.despair.remaining,5);
 // An ordinary champion hit outside radius still arms combat; aura misses until target comes into range.
 damageEnemy(s,bot,50,false,false,'test','basic','physical',undefined,false,{allowRandomCrit:false});bot.x=s.player.x+300;
 const playerBefore=s.player.hp,botBefore=bot.hp;s.time+=4;tickPlayerDespair(s,4);assert.equal(bot.hp,botBefore);assert.equal(s.player.hp,playerBefore);
}));

test('Unending Despair bot heals real damage only and cannot self refresh; unequip clears',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.dev.godMode=false;
 s.save.ioniaGear={unendingDespair:true};bot.bot.devGear.gear={unendingDespair:true};bot.bot.shield=0;bot.hp=100;s.player.x=bot.x;s.player.y=bot.y;s.time=10;
 s.player.invulnTimer=1;damagePlayer(s,50,'basic','blocked','normal','physical',false,false,undefined,false,bot);assert.equal(bot.despair,undefined);assert.equal(s.player.despair,undefined);
 s.player.invulnTimer=0;damagePlayer(s,50,'basic','test','normal','physical',false,false,undefined,false,bot);assert.equal(bot.despair.next,4);assert.equal(s.player.despair.next,4);
 const hp=s.player.hp,enemyHP=bot.hp;s.time+=4;tickEnemyDespair(s,bot,4);const lost=hp-s.player.hp;assert.ok(lost>0);close(bot.hp,enemyHP+lost*2.5);assert.equal(bot.despair.remaining,1);assert.equal(s.player.despair.remaining,5);
 eng.actOnBag('unendingDespair','unequip');assert.equal(s.player.despair,undefined);
 s.time+=1;tickEnemyDespair(s,bot,1);assert.equal(bot.despair,undefined);
}));

test('Adaptive Shell and Giants Belt recipes, normal stack and unique Jaksho',()=>withEngine((eng,s)=>{
 s.save.level=20;s.save.gold=10000;s.save.ioniaGear={rubyCrystal:2,chainVest:1};s.save.ioniaGearStored={silverCloak:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_shen')!;Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('giantsBelt',s.save)?.gold,300);assert.equal(eng.buyIoniaGear('giantsBelt').ok,true);assert.equal(s.save.gold,9700);assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,300);
 assert.equal(getGearCraftPlan('jaksho',s.save)?.gold,900);assert.equal(eng.buyIoniaGear('jaksho').ok,true);assert.equal(s.save.gold,8800);assert.equal(eng.buyIoniaGear('jaksho').ok,false);
 assert.equal(gearCount(s.save.ioniaGear,'giantsBelt'),0);assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,350);assert.equal(ioniaGearBonus(s.save.ioniaGear).armor,45);assert.equal(ioniaGearBonus(s.save.ioniaGear).magicResist,45);
 assert.equal(eng.buyIoniaGear('giantsBelt').ok,true);assert.equal(eng.buyIoniaGear('giantsBelt').ok,true);assert.equal(s.save.gold,6200);assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,950);
}));

test('Adaptive Shell actual player bonus stats/mitigation after 4s, refresh/expiry/unequip',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.dev.godMode=false;
 s.save.ioniaGear={jaksho:true,chainVest:1,twilightBow:true,doranHelmet:true};bot.bot.devGear.gear={};bot.bot.shield=0;s.time=10;s.twilightBow={next:'dark',lightUntil:99};
 s.doranHelmet={stacks:20,lastHitAt:10,lastStackAt:10};
 const neutral=buildHudSnapshot(s).armor,base=computeChampionStats(s.save.level,s.getChampion(),{}).armor,bonus=45+40+15+10+10;
 close(neutral,base+bonus);
 const hp=s.player.hp;s.player.invulnTimer=0;const first=damagePlayer(s,300,'skill','test','normal','physical',false,false,undefined,false,bot)!;assert.equal(s.player.adaptiveShell.elapsed,0);
 s.time+=3;tickAdaptiveShell(s.player,s.save.ioniaGear,3,s.time);assert.equal(adaptiveShellActive(s.save.ioniaGear,s.player.adaptiveShell),false);armAdaptiveShell(s.player,s.save.ioniaGear,s.time);
 s.time+=1;tickAdaptiveShell(s.player,s.save.ioniaGear,1,s.time);assert.equal(adaptiveShellActive(s.save.ioniaGear,s.player.adaptiveShell),true);assert.equal(buildHudSnapshot(s).adaptiveShellActive,true);close(buildHudSnapshot(s).armor,base+bonus*1.3);
 s.player.invulnTimer=0;const second=damagePlayer(s,300,'skill','test','normal','physical',false,false,undefined,false,bot)!;assert.ok(second<first);assert.equal(s.player.adaptiveShell.remaining,5);
 s.time+=5;tickAdaptiveShell(s.player,s.save.ioniaGear,5,s.time);assert.equal(s.player.adaptiveShell,undefined);assert.ok(s.player.hp<hp);
 armAdaptiveShell(s.player,s.save.ioniaGear,s.time);eng.actOnBag('jaksho','unequip');assert.equal(s.player.adaptiveShell,undefined);
}));

test('Adaptive Shell bot defense uses dynamic bonus and real hit, not dummy or aura',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.dev.godMode=false;
 bot.bot.devGear.gear={jaksho:true,silverCloak:1};s.save.ioniaGear={jaksho:true};bot.bot.shield=0;s.time=10;
 damageEnemy(s,bot,200,false,false,'aura','skill','magic',undefined,false,{allowRandomCrit:false,aura:true});assert.equal(bot.adaptiveShell,undefined);assert.equal(s.player.adaptiveShell,undefined);
 const before=damageEnemy(s,bot,200,false,false,'skill','skill','magic',undefined,false,{allowRandomCrit:false});assert.equal(bot.adaptiveShell.elapsed,0);assert.equal(botGearDefense(bot,s.time,'magic'),85);
 s.time+=4;tickAdaptiveShell(bot,bot.bot.devGear.gear,4,s.time);assert.equal(adaptiveShellActive(bot.bot.devGear.gear,bot.adaptiveShell),true);close(botGearDefense(bot,s.time,'magic'),85*1.3);
 const after=damageEnemy(s,bot,200,false,false,'skill','skill','magic',undefined,false,{allowRandomCrit:false});assert.ok(after<before);assert.equal(bot.adaptiveShell.remaining,5);
 s.time+=5;tickAdaptiveShell(bot,bot.bot.devGear.gear,5,s.time);assert.equal(bot.adaptiveShell,undefined);
}));

test('Dead Mans Plate actual champions basic attacks consume 100 exactly once, including ranged and mixed basics',()=>withEngine((eng,s)=>{
 for(const champ of ['yasuo','yone','zed','shen','irelia','karma']){
   eng.selectDevUnit(champ);eng.selectDevUnit('dummy');
   s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.save.ioniaGear={deadMansPlate:true};s.save.ioniaGearStored={};
   const p=s.player,enemy=s.enemies.find((e:any)=>e.isDummy);assert.ok(enemy,champ);
   Object.assign(enemy,{x:p.x+(champ==='karma'?150:45),y:p.y});enemy.dummyHealth.hp=enemy.dummyHealth.maxHp=100000;
   const strike=()=>{p.basicAttackCooldown=0;p.attackAnimTimer=0;p.facing=1;s.yone.action=null;eng.fireBasicAttack();if(champ==='yone')updateYoneCombat(s,.3);if(champ==='karma')for(let i=0;i<36;i++)updateProjectiles(s,1/60);};
   p.deadMansCharge=0;p.deadMansConsumedAt=undefined;chargeDeadMansPlate(p,s.save.ioniaGear,600,s.time);assert.equal(buildHudSnapshot(s).deadMansCharge,100,champ);
   const before=enemy.dummyHealth.hp;strike();assert.ok(enemy.dummyHealth.hp<before,champ);assert.equal(p.deadMansCharge,0,champ);assert.equal(buildHudSnapshot(s).deadMansCharge,0,champ);
   // Neither fresh displacement nor a second strike in the same simulation frame can restore the proc.
   chargeDeadMansPlate(p,s.save.ioniaGear,600,s.time);assert.equal(p.deadMansCharge,0,champ);
   s.time+=1/60;chargeDeadMansPlate(p,s.save.ioniaGear,6,s.time);assert.equal(buildHudSnapshot(s).deadMansCharge,1,champ);
 }
}));

test('Dead Mans Plate actual mobile input while walking publishes zero after successful shield hit, not on miss',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('shen');eng.selectDevUnit('yasuo_bot');const e=s.enemies.find((e:any)=>e.bot);assert.ok(e?.bot);
 s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.save.ioniaGear={deadMansPlate:true};s.player.deadMansCharge=100;s.player.deadMansConsumedAt=undefined;
 e.bot.devGear.gear={};e.bot.shield=10000;e.bot.shieldTimer=10;
 const p=s.player;Object.assign(p,{facing:1,basicAttackCooldown:0,attackAnimTimer:0});
 e.x=p.x+400;e.y=p.y;tryBasicAttackAllyChampion(s,true);assert.equal(p.deadMansCharge,100);
 e.x=p.x+45;p.basicAttackCooldown=0;p.attackAnimTimer=0;s.allyChampion.shenEmpowerStacks=2;s.rangedBasicTargetUid=e.uid;
 eng.setTouchKey('ArrowRight',true);eng.setTouchKey('MobileAttack',true);
 eng.update(1/60);eng.setTouchKey('MobileAttack',false);
 assert.ok(e.bot.shield<10000);assert.equal(buildHudSnapshot(s).deadMansCharge,0);
 for(let i=0;i<12&&p.deadMansCharge===0;i++)eng.update(1/60);assert.ok(p.deadMansCharge>0&&p.deadMansCharge<100);
 eng.setTouchKey('ArrowRight',false);
}));

test('Dead Mans Plate actual Shen and Karma bots consume on basic hit, shield and projectile',()=>withEngine((eng,s)=>{
 for(const champ of ['shen','karma']){
   eng.selectDevUnit(champ==='shen'?'shen_bot':'karma_bot');
   const e=s.enemies.find((e:any)=>e.bot);assert.ok(e?.bot?.devGear);s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;
   e.bot.devGear.gear={deadMansPlate:true};e.deadMansCharge=100;e.deadMansConsumedAt=undefined;
   Object.assign(e.bot.cooldowns,{q:99,w:99,e:99,r:99,basic:0});e.bot.thinkDelay=0;
   const p=s.player;e.x=p.x+(champ==='karma'?130:55);e.y=p.y;e.onGround=true;p.invulnTimer=0;s.yone.shield=10000;s.yone.shieldTimer=5;
   for(let i=0;i<120&&e.deadMansCharge===100;i++){s.time+=1/60;updateChampionBot(s,e,e.bot,1/60,false);updateProjectiles(s,1/60);}
   assert.equal(e.deadMansCharge,0,champ);assert.ok(s.yone.shield<10000,champ);
 }
}));

test('Dead Mans Plate HUD never displays 100 earlier than actual proc readiness',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('dummy');s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.save.ioniaGear={deadMansPlate:true};const p=s.player,e=s.enemies.find((v:any)=>v.isDummy);
 p.deadMansCharge=99.999;assert.equal(buildHudSnapshot(s).deadMansCharge,99);
 damageEnemy(s,e,50,false,false,'test','basic','physical',undefined,false,{allowRandomCrit:false});assert.equal(p.deadMansCharge,99.999);
 p.deadMansCharge=99.9999999999;assert.equal(buildHudSnapshot(s).deadMansCharge,100);
 damageEnemy(s,e,50,false,false,'test','basic','physical',undefined,false,{allowRandomCrit:false});assert.equal(buildHudSnapshot(s).deadMansCharge,0);
}));

test('Thorn reaction triggers on actual player and bot wounds, not reflection chain or environment',()=>withEngine((eng,s)=>{
 s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.time=10;eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);
 s.save.ioniaGear={brambleVest:true,thornmail:true};bot.bot.devGear.gear={brambleVest:true};bot.bot.shield=0;
 s.player.invulnTimer=0;
 damagePlayer(s,100,'basic','bot test','normal','physical',false,false,undefined,false,bot);
 assert.deepEqual(s.player.thornReaction,{startedAt:10,item:'thornmail'});
 assert.equal(bot.thornReaction,undefined); // reflection itself must never trigger spikes
 s.time=11;s.player.invulnTimer=0;s.player.thornReaction=undefined;
 damagePlayer(s,30,'skill','environment','normal','physical',false,false,undefined,false,undefined);
 assert.equal(s.player.thornReaction,undefined);
 s.time=12;s.player.invulnTimer=0;
 damageEnemy(s,bot,100,false,false,'test','basic','physical',undefined,false,{allowRandomCrit:false});
 assert.deepEqual(bot.thornReaction,{startedAt:12,item:'brambleVest'});
 assert.equal(s.player.thornReaction,undefined);
 s.time=13;bot.thornReaction=undefined;
 damageEnemy(s,bot,50,false,false,'aura','skill','magic',undefined,false,{allowRandomCrit:false,aura:true});
 assert.equal(bot.thornReaction,undefined);
}));

test('Thornmail and Bramble Vest together resolve one strongest passive per hit on player or bot',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);
 s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.dev.godMode=false;
 s.save.ioniaGear={brambleVest:true,thornmail:true};bot.bot.devGear.gear={brambleVest:true,thornmail:true};bot.bot.shield=0;s.yone.shield=0;
 const count=(direction:string)=>s.dev.damageLogs.filter((v:any)=>v.direction===direction&&v.sourceName.includes('Giáp Gai'));
 s.dev.damageLogs=[];s.player.invulnTimer=0;damagePlayer(s,50,'basic','hit','normal','physical',false,false,undefined,false,bot);
 assert.equal(count('outgoing').length,1);assert.equal(count('outgoing')[0].rawDamage,Math.round(thornReflection(s.save.ioniaGear,115)));
 assert.equal(s.player.thornReaction.item,'thornmail');
 s.dev.damageLogs=[];s.player.invulnTimer=0;damageEnemy(s,bot,50,false,false,'hit','basic','physical',undefined,false,{allowRandomCrit:false});
 assert.equal(count('incoming').length,1);assert.equal(count('incoming')[0].rawDamage,Math.round(thornReflection(bot.bot.devGear.gear,115)));
 assert.equal(bot.thornReaction.item,'thornmail');
 s.dev.damageLogs=[];s.save.ioniaGear={brambleVest:true};s.player.invulnTimer=0;s.time+=1;damagePlayer(s,50,'basic','hit','normal','physical',false,false,undefined,false,bot);
 assert.equal(count('outgoing').length,0);assert.equal(s.player.thornReaction.item,'brambleVest');
}));

test('Thornmail reflects Shen player empowered basic just once, even though Q magic is separately logged',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('shen');eng.selectDevUnit('yasuo_bot');const bot=s.enemies.find((v:any)=>v.bot);assert.ok(bot?.bot?.devGear);
 s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.dev.godMode=false;s.save.ioniaGear={};
 bot.bot.devGear.gear={brambleVest:true,thornmail:true};bot.bot.shield=0;
 const p=s.player;p.facing=1;p.basicAttackCooldown=0;p.attackAnimTimer=0;p.invulnTimer=0;
 Object.assign(bot,{x:p.x+45,y:p.y,onGround:true,hp:10000,maxHp:10000});s.allyChampion.shenEmpowerStacks=3;s.dev.damageLogs=[];
 tryBasicAttackAllyChampion(s);
 const logs=s.dev.damageLogs;
 assert.equal(logs.filter((v:any)=>v.sourceName.includes('Q Kiếm Hồn')).length,1);
 assert.equal(logs.filter((v:any)=>v.direction==='incoming'&&v.sourceName.includes('Giáp Gai')).length,1);
 // Another separate basic during the previous visual still triggers a new actual passive.
 p.basicAttackCooldown=0;p.attackAnimTimer=0;p.invulnTimer=0;s.time+=.1;
 tryBasicAttackAllyChampion(s);
 assert.equal(logs.filter((v:any)=>v.direction==='incoming'&&v.sourceName.includes('Giáp Gai')).length,2);
}));

test('Thornmail reflects Shen bot empowered basic just once, including fully shielded first component',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('shen_bot');const e=s.enemies.find((v:any)=>v.bot);assert.ok(e?.bot);
 s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.save.ioniaGear={brambleVest:true,thornmail:true};e.bot.devGear.gear={};
 const p=s.player;Object.assign(e,{x:p.x+55,y:p.y,onGround:true});p.invulnTimer=0;s.yone.shield=10000;s.yone.shieldTimer=5;
 const visual=createInitialAllyChampionState();visual.shenEmpowerStacks=3;visual.shenQUntil=s.time+8;e.bot.ionian={visual,marked:0,tether:0};Object.assign(e.bot.cooldowns,{q:99,w:99,e:99,r:99,basic:0});e.bot.thinkDelay=0;
 s.dev.damageLogs=[];
 for(let i=0;i<120&&!s.dev.damageLogs.some((v:any)=>v.sourceName.includes('Q Kiếm Hồn'));i++){s.time+=1/60;updateChampionBot(s,e,e.bot,1/60,false);}
 assert.ok(s.dev.damageLogs.some((v:any)=>v.sourceName.includes('Q Kiếm Hồn')));
 assert.equal(s.dev.damageLogs.filter((v:any)=>v.direction==='outgoing'&&v.sourceName.includes('Giáp Gai')).length,1);
 assert.ok(s.yone.shield<10000);
}));

test('Unending Despair real Campaign monsters and bosses trigger and receive pulses, recover actual HP, miss outside radius',()=>withEngine((eng,s)=>{
 eng.startNewGame();s.save.level=30;s.save.ioniaGear={unendingDespair:true};s.recalcPlayerStats(true);eng.loadRegion('noxus_bastion');
 assert.equal(s.dev.isDevMode,false);
 const p=s.player,mob=s.enemies.find((v:any)=>v.kind==='noxus_trooper'),boss=s.enemies.find((v:any)=>v.kind==='boss_darius');
 const far=s.enemies.find((v:any)=>v!==mob&&v!==boss);assert.ok(mob&&boss&&far);
 s.enemies=[mob,boss,far];
 const place=(e:any,dist:number)=>{e.x=p.x+p.w/2-e.w/2+dist;e.y=p.y+p.h/2-e.h/2;};
 place(mob,50);place(boss,85);place(far,86);
 s.time=10;p.hp=300;s.yone.shield=0;p.invulnTimer=0;
 assert.equal(p.despair,undefined);tickPlayerDespair(s,4);assert.equal(p.despairPulseAt,undefined);
 damagePlayer(s,50,'basic','monster','normal','physical',false,false,undefined,false,mob);
 assert.equal(p.despair.next,4);
 const hp=p.hp,before=mob.hp,bossBefore=boss.hp,farBefore=far.hp;
 s.time+=4;tickPlayerDespair(s,4);
 assert.equal(p.despairPulseAt,s.time);assert.ok(mob.hp<before);assert.ok(boss.hp<bossBefore);assert.equal(far.hp,farBefore);
 close(p.hp,Math.min(p.maxHp,hp+(before-mob.hp+bossBefore-boss.hp)*2.5));
 // Actual campaign boss outgoing hit also starts the combat window; aura does not refresh it.
 p.despair=undefined;p.despairPulseAt=undefined;s.time+=1;
 damageEnemy(s,boss,50,false,false,'test','basic','physical',undefined,false,{allowRandomCrit:false});
 assert.equal(p.despair.next,4);s.time+=4;tickPlayerDespair(s,4);assert.equal(p.despair.remaining,1);assert.equal(p.despairPulseAt,s.time);
}));
