import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {GameHud} from '../src/components/GameHud';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS} from '../src/game/worldData';
import {IONIA_GEAR,equippedGearInSlot,grantDarkSealKill,grantMejaiKill} from '../src/game/systems/ioniaGear';
import {shopSellPrice} from '../src/game/systems/shopResale';
import {skillHaste,skillCooldownScale,cooldownScaleFromStats} from '../src/game/systems/bootEffects';
import {handleEnemyDeath} from '../src/game/systems/quests';
import {spawnEnemyFromTemplate} from '../src/game/systems/enemies';
import {computeChampionStats,damagePlayer,damageEnemy} from '../src/game/systems/combat';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
import {createInitialSave,writeSaveData,loadSaveData} from '../src/game/save';
import type {EnemyKind} from '../src/game/types';

function withEngine(run:(engine:any,s:any)=>void,dev=false){
 const before={window:globalThis.window,Image:globalThis.Image},muted=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop,matchMedia:()=>({matches:false})},Image:class{}});soundFX.setMuted(true);
 const eng:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,
 {onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{if(dev){eng.startDevMode();eng.state.save.ioniaGearStored={};}else eng.startNewGame();run(eng,eng.state);}finally{eng.destroy();soundFX.setMuted(muted);Object.assign(globalThis,before);}
}

test('Karma sells level 10 Dark Seal, only one slot, +15 AP and +50 max HP; gear stats refresh immediately',()=>withEngine((eng,s)=>{
 s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.save.gold=2500;s.save.level=9;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_arelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(eng.buyIoniaGear('darkSeal').ok,false);
 s.save.level=10;s.recalcPlayerStats(true);
 const base=computeChampionStats(10,s.getChampion());
 assert.equal(eng.buyIoniaGear('darkSeal').ok,true);
 assert.equal(s.save.gold,1850);assert.equal(shopSellPrice('darkSeal'),216);
 assert.equal(eng.buyIoniaGear('darkSeal').ok,false);
 assert.equal(equippedGearInSlot(s.save.ioniaGear,'advanced'),'darkSeal');
 assert.equal(s.player.maxHp,base.maxHp+50);
 assert.equal(s.player.hp,base.maxHp,'equip must not heal');
 assert.equal(buildHudSnapshot(s).magicPower,base.magicPower+15);
 assert.equal(eng.buyIoniaGear('doranRing').ok,true);
 s.save.darkSealStacks=11;
 assert.equal(buildHudSnapshot(s).magicPower,base.magicPower+30.5);
 assert.equal(eng.actOnBag('darkSeal','unequip').ok,true);assert.equal(s.save.darkSealStacks,11);
 assert.equal(s.player.maxHp,base.maxHp);assert.equal(buildHudSnapshot(s).magicPower,base.magicPower+10);
 assert.equal(eng.actOnBag('darkSeal','equip').ok,true);assert.equal(buildHudSnapshot(s).magicPower,base.magicPower+30.5);
 assert.equal(eng.sellShopItem('darkSeal',1).ok,true);assert.equal(s.save.darkSealStacks??0,0);
 assert.equal(s.player.maxHp,base.maxHp);
 assert.equal(eng.buyIoniaGear('darkSeal').ok,true);assert.equal(s.save.darkSealStacks,0);
},true));

test('Only real Campaign kills grant stacks, +0.5 AP per creature +1.5 per boss, capped at +30 AP',()=>withEngine((eng,s)=>{
 eng.loadRegion('ionia_forest');s.save.ioniaGear={darkSeal:true};s.save.questIndex=0;
 const kill=(kind:EnemyKind,amount:number)=>{
  spawnEnemyFromTemplate(s,-1,kind,300,REGIONS.ionia_forest.groundY,200,400);
  const e=s.enemies.at(-1)!;const before=s.save.darkSealStacks??0;
  handleEnemyDeath(s,e);assert.equal(s.save.darkSealStacks??0,Math.min(60,before+amount));
  handleEnemyDeath(s,e);assert.equal(s.save.darkSealStacks??0,Math.min(60,before+amount));
 };
 kill('spirit_wisp',1);kill('boss_yone',3);kill('dummy',0);kill('yasuo_bot',0);
 s.save.darkSealStacks=59;kill('boss_yone',3);kill('spirit_wisp',1);
 assert.equal(buildHudSnapshot(s).magicPower,computeChampionStats(s.save.level,s.getChampion()).magicPower+45);
 s.save.ioniaGear={};s.save.ioniaGearStored={darkSeal:true};s.save.darkSealStacks=9;kill('spirit_wisp',0);
 s.save.gold=0;s.player.invulnTimer=0;s.player.hp=1;
 damagePlayer(s,10000,'skill','Test','normal','true');
 assert.equal(s.player.hp,0);assert.equal(s.save.darkSealStacks,0,'lethal hit clears bagged stacks even at zero gold');
}));

test('Dev kills grant both item stacks on real opponents, no duplicate or dummy, death clears/halves',()=>withEngine((eng,s)=>{
 s.save.ioniaGear={darkSeal:true,mejai:true};s.save.darkSealStacks=8;s.save.mejaiStacks=8;
 const beforeGold=s.save.gold,beforeExp=s.save.exp;
 const kill=(kind:EnemyKind)=>{spawnEnemyFromTemplate(s,-1,kind,300,REGIONS.ionia_village.groundY,200,400);const e=s.enemies.at(-1)!;handleEnemyDeath(s,e);handleEnemyDeath(s,e);};
 kill('spirit_wisp');assert.equal(s.save.darkSealStacks,9);assert.equal(s.save.mejaiStacks,9);
 kill('boss_yone');assert.equal(s.save.darkSealStacks,12);assert.equal(s.save.mejaiStacks,10);
 kill('dummy');assert.equal(s.save.darkSealStacks,12);assert.equal(s.save.mejaiStacks,10);
 kill('yasuo_bot');assert.equal(s.save.darkSealStacks,13);assert.equal(s.save.mejaiStacks,11);
 assert.equal(s.save.gold,beforeGold);assert.equal(s.save.exp,beforeExp);
 eng.setGameState('GAME_OVER');assert.equal(s.save.darkSealStacks,0);assert.equal(s.save.mejaiStacks,5);
},true));

test('Save migration preserves stored stacks, clamps invalid values and removes orphan stacks',()=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');let raw:string|null=null;
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>raw,setItem:(_k:string,v:string)=>raw=v}});
 try{
  const s=createInitialSave();s.ioniaGearStored={darkSeal:true};s.darkSealStacks=17;writeSaveData(s);
  assert.equal(loadSaveData()?.darkSealStacks,17);
  s.darkSealStacks=99;writeSaveData(s);assert.equal(loadSaveData()?.darkSealStacks,60);
  s.ioniaGearStored={};writeSaveData(s);assert.equal(loadSaveData()?.darkSealStacks,undefined);
 }finally{if(old)Object.defineProperty(globalThis,'localStorage',old);else delete(globalThis as any).localStorage;}
});

test('Karma sells Old Book at Lv10; six copies craft Demon Book with no additional gold',()=>withEngine((eng,s)=>{
 s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.save.gold=10000;s.save.level=9;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_arelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(eng.buyIoniaGear('oldBook').ok,false);
 s.save.level=10;s.recalcPlayerStats(true);
 const base=computeChampionStats(10,s.getChampion());
 const shen=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_shen')!;
 Object.assign(s.player,{x:shen.x-s.player.w/2,y:shen.y-s.player.h});
 assert.equal(eng.buyIoniaGear('oldBook').ok,false);
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h});
 const gold=s.save.gold;
 s.save.gold=3599;assert.equal(eng.buyIoniaGear('demonBook').ok,false);s.save.gold=gold;
 for(let i=0;i<5;i++)assert.equal(eng.buyIoniaGear('oldBook').ok,true);
 assert.equal(s.save.ioniaGear.oldBook,5);assert.equal(buildHudSnapshot(s).magicPower,base.magicPower+100);
 const afterFive=s.save.gold;s.save.gold=599;assert.equal(eng.buyIoniaGear('demonBook').ok,false);s.save.gold=afterFive;assert.equal(s.save.gold,gold-3000);
 assert.equal(eng.buyIoniaGear('oldBook').ok,true);assert.equal(s.save.ioniaGearStored.oldBook,1);
 assert.equal(eng.actOnBag('oldBook','equip').ok,false);
 assert.equal(eng.buyIoniaGear('demonBook').ok,true);assert.equal(s.save.gold,gold-3600);
 assert.equal(s.save.ioniaGear.oldBook,0);assert.equal(s.save.ioniaGearStored.oldBook,0);
 assert.equal(s.save.ioniaGear.demonBook,1);assert.equal(buildHudSnapshot(s).magicPower,base.magicPower+60);
 assert.equal(shopSellPrice('oldBook'),200);assert.equal(shopSellPrice('demonBook'),1200);
 const afterCraft=s.save.gold;s.save.gold=3599;assert.equal(eng.buyIoniaGear('demonBook').ok,false);s.save.gold=afterCraft;
 for(let i=0;i<6;i++)assert.equal(eng.buyIoniaGear('oldBook').ok,true);
 assert.equal(s.save.ioniaGear.oldBook,4);assert.equal(s.save.ioniaGearStored.oldBook,2);
 assert.equal(eng.buyIoniaGear('demonBook').ok,true);assert.equal(s.save.ioniaGear.demonBook,2);
 assert.equal(buildHudSnapshot(s).magicPower,base.magicPower+120);
 s.player.cdQ=10;s.player.maxCdQ=10;s.player.hpPotionCooldown=10;
 assert.equal(buildHudSnapshot(s).cdQ,10*(100/110));eng.updateCooldowns(100/110);assert.equal(s.player.cdQ,9);assert.equal(s.player.hpPotionCooldown,10-100/110);
 assert.equal(eng.actOnBag('demonBook','unequip').ok,true);
 assert.equal(s.save.ioniaGear.demonBook,1);assert.equal(s.save.ioniaGearStored.demonBook,1);
 assert.equal(eng.actOnBag('demonBook','drop').ok,true);assert.equal(s.save.ioniaGear.demonBook,1);assert.equal(s.save.ioniaGearStored.demonBook,0);
 const drop=s.save.bagDrops.at(-1);Object.assign(s.player,{x:drop.x-s.player.w/2,y:drop.y-s.player.h});eng.triggerSkillFromUi('INTERACT');
 assert.equal(s.save.ioniaGearStored.demonBook,1);
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h});
 assert.equal(eng.sellShopItem('demonBook',1).ok,true);
 assert.equal(s.save.ioniaGear.demonBook,1);assert.equal(s.save.ioniaGearStored.demonBook,0);
 assert.equal(eng.actOnBag('demonBook','unequip').ok,true);
 assert.equal(eng.actOnBag('demonBook','equip').ok,true);
 assert.equal(buildHudSnapshot(s).magicPower,base.magicPower+60);
},true));

test('Old Book ownership and equipped AP survive a save/reload',()=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');let raw:string|null=null;
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>raw,setItem:(_k:string,v:string)=>raw=v}});
 try{
  const s=createInitialSave();s.ioniaGear={oldBook:true};s.ioniaGearStored={darkSeal:true};s.darkSealStacks=10;
  writeSaveData(s);const loaded=loadSaveData()!;
  assert.equal(loaded.ioniaGear?.oldBook,1);assert.equal(loaded.ioniaGearStored?.darkSeal,true);
  assert.equal(loaded.darkSealStacks,10);assert.equal(computeChampionStats(10,'karma',loaded.ioniaGear,loaded.darkSealStacks).magicPower,computeChampionStats(10,'karma').magicPower+20);
 }finally{if(old)Object.defineProperty(globalThis,'localStorage',old);else delete(globalThis as any).localStorage;}
});

test('Mejai consumes both materials and 1750 gold only at Lv20; stats and glory are applied once',()=>withEngine((eng,s)=>{
 s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.save.gold=2000;s.save.level=19;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_arelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 s.save.ioniaGear={demonBook:2,darkSeal:true};s.save.ioniaGearStored={demonBook:1};s.save.darkSealStacks=12;
 assert.equal(eng.buyIoniaGear('mejai').ok,false);assert.equal(s.save.gold,2000);
 s.save.level=20;s.recalcPlayerStats(true);
 s.save.gold=1749;assert.equal(eng.buyIoniaGear('mejai').ok,false);
 assert.equal(s.save.ioniaGearStored.demonBook,1);assert.equal(s.save.ioniaGear.darkSeal,true);
 s.save.gold=2000;
 assert.equal(eng.buyIoniaGear('mejai').ok,true);assert.equal(s.save.gold,250);
 assert.equal(s.save.ioniaGear.mejai,true);assert.equal(s.save.ioniaGear.demonBook,2);
 assert.equal(s.save.ioniaGearStored.demonBook,0);assert.equal(s.save.ioniaGear.darkSeal,false);
 assert.equal(s.save.darkSealStacks??0,0);assert.equal(shopSellPrice('mejai'),2000);
 assert.equal(eng.buyIoniaGear('mejai').ok,false);
 const base=computeChampionStats(20,s.getChampion());
 assert.equal(buildHudSnapshot(s).magicPower,base.magicPower+220);assert.equal(buildHudSnapshot(s).maxHp,base.maxHp+200);
 s.player.cdQ=10;s.player.maxCdQ=10;assert.equal(buildHudSnapshot(s).cdQ,10*(100/120));
 s.dev.isDevMode=false;s.save.questIndex=0;s.save.exp=0;s.save.expToNext=100000000;eng.loadRegion('ionia_forest');
 const kill=(kind:EnemyKind)=>{spawnEnemyFromTemplate(s,-1,kind,300,REGIONS.ionia_forest.groundY,200,400);handleEnemyDeath(s,s.enemies.at(-1)!);};
 kill('spirit_wisp');kill('boss_yone');kill('dummy');kill('yasuo_bot');
 assert.equal(s.save.mejaiStacks??0,0,'weak forest enemies cannot stack Mejai at level 20');
 eng.loadRegion('shurima_ruins');
 kill('spirit_wisp');kill('boss_yone');
 assert.equal(s.save.mejaiStacks,2);
 for(let i=0;i<30;i++)kill('spirit_wisp');
 assert.equal(s.save.mejaiStacks,25);assert.equal(buildHudSnapshot(s).magicPower,base.magicPower+295);
 eng.setGameState('GAME_OVER');assert.equal(s.save.mejaiStacks,12);
 eng.setGameState('GAME_OVER');assert.equal(s.save.mejaiStacks,12);
 eng.setGameState('PLAYING');eng.loadRegion('ionia_village');s.dev.isDevMode=true;
 s.enemies=[];Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});s.player.hp=s.player.maxHp;
 assert.equal(eng.actOnBag('mejai','unequip').ok,true);assert.equal(s.save.mejaiStacks,12);
 assert.equal(eng.actOnBag('mejai','equip').ok,true);assert.equal(s.save.mejaiStacks,12);
 assert.equal(eng.sellShopItem('mejai',1).ok,true);assert.equal(s.save.mejaiStacks,0);
},true));

test('one-click crafting quotes and buys missing shop ingredients, consumes existing copies atomically',()=>withEngine((eng,s)=>{
 s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.save.level=20;s.save.gold=2399;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_arelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 s.save.ioniaGear={oldBook:1};s.save.ioniaGearStored={oldBook:1};
 assert.equal(eng.buyIoniaGear('demonBook').ok,false);assert.equal(s.save.ioniaGear.oldBook,1);assert.equal(s.save.ioniaGearStored.oldBook,1);
 s.save.gold=2400;assert.equal(eng.buyIoniaGear('demonBook').ok,true);assert.equal(s.save.gold,0);assert.equal(s.save.ioniaGear.demonBook,1);assert.equal(s.save.ioniaGear.oldBook,0);
 s.save.gold=2399;assert.equal(eng.buyIoniaGear('mejai').ok,false);assert.equal(s.save.ioniaGear.demonBook,1);
 s.save.gold=2400;assert.equal(eng.buyIoniaGear('mejai').ok,true);assert.equal(s.save.gold,0);assert.equal(s.save.ioniaGear.mejai,true);assert.equal(s.save.ioniaGear.demonBook,0);
 assert.equal(eng.sellShopItem('mejai',1).ok,true);
 s.save.gold=6000;assert.equal(eng.buyIoniaGear('mejai').ok,true);assert.equal(s.save.gold,0);assert.equal(s.save.ioniaGear.mejai,true);
},true));

test('Shen sells unlimited silk armor/cloth robe; each uses one slot and mitigates only its own damage kind',()=>withEngine((eng,s)=>{
 s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.save.gold=10000;s.save.level=9;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_shen')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(eng.buyIoniaGear('silkArmor').ok,false);assert.equal(eng.buyIoniaGear('clothRobe').ok,false);
 s.save.level=10;s.recalcPlayerStats(true);const base=computeChampionStats(10,s.getChampion());
 for(let i=0;i<2;i++)assert.equal(eng.buyIoniaGear('silkArmor').ok,true);
 assert.equal(buildHudSnapshot(s).armor,base.armor+30);assert.equal(buildHudSnapshot(s).magicResist,base.magicResist);
 for(let i=0;i<4;i++)assert.equal(eng.buyIoniaGear('clothRobe').ok,true);
 assert.equal(s.save.ioniaGear.clothRobe,3);assert.equal(s.save.ioniaGearStored.clothRobe,1);
 assert.equal(buildHudSnapshot(s).armor,base.armor+30);assert.equal(buildHudSnapshot(s).magicResist,base.magicResist+45);
 assert.equal(s.save.gold,6400);assert.equal(shopSellPrice('silkArmor'),200);assert.equal(shopSellPrice('clothRobe'),200);
 assert.equal(eng.actOnBag('silkArmor','unequip').ok,true);assert.equal(buildHudSnapshot(s).armor,base.armor+15);
 assert.equal(eng.actOnBag('clothRobe','equip').ok,true);assert.equal(buildHudSnapshot(s).magicResist,base.magicResist+60);
 assert.equal(eng.sellShopItem('clothRobe',2).ok,true);assert.equal(buildHudSnapshot(s).magicResist,base.magicResist+30);
 assert.equal(s.save.gold,6800);
},true));

test('Shen upgrades four base pieces to freely stackable 40 resistance gear; quote uses owned and missing materials',()=>withEngine((eng,s)=>{
 s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.save.gold=10000;s.save.level=14;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_shen')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(eng.buyIoniaGear('chainVest').ok,false);assert.equal(eng.buyIoniaGear('silverCloak').ok,false);
 s.save.level=15;s.recalcPlayerStats(true);const base=computeChampionStats(15,s.getChampion());
 assert.equal(eng.buyIoniaGear('silkArmor').ok,true);assert.equal(eng.buyIoniaGear('silkArmor').ok,true);
 const before=s.save.gold;assert.equal(eng.buyIoniaGear('chainVest').ok,true);assert.equal(s.save.gold,before-1200);
 assert.equal(s.save.ioniaGear.silkArmor,0);assert.equal(s.save.ioniaGear.chainVest,1);
 assert.equal(eng.buyIoniaGear('chainVest').ok,true);assert.equal(s.save.gold,before-3600);
 assert.equal(eng.buyIoniaGear('silverCloak').ok,true);assert.equal(s.save.gold,before-6000);
 assert.equal(buildHudSnapshot(s).armor,base.armor+80);assert.equal(buildHudSnapshot(s).magicResist,base.magicResist+40);
 assert.equal(shopSellPrice('chainVest'),800);assert.equal(shopSellPrice('silverCloak'),800);
},true));

test('Knight vow crafts at Shen, consumes materials atomically, unique, correct combat stats',()=>withEngine((eng,s)=>{
 eng.loadRegion('ionia_village');const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_shen')!;
 s.player.x=npc.x-s.player.w/2;s.player.y=npc.y-s.player.h;s.save.level=19;s.save.gold=10000;
 assert.equal(eng.buyIoniaGear('knightsVow').ok,false);
 s.save.level=20;s.save.ioniaGear={doranHelmet:true,chainVest:1};s.save.ioniaGearStored={silverCloak:1};
 s.save.gold=1499;assert.equal(eng.buyIoniaGear('knightsVow').ok,false);assert.equal(s.save.ioniaGear.doranHelmet,true);
 s.save.gold=1500;assert.equal(eng.buyIoniaGear('knightsVow').ok,true);assert.equal(s.save.gold,0);assert.equal(s.save.ioniaGear.knightsVow,true);
 assert.equal(s.save.ioniaGear.doranHelmet,false);assert.equal(s.save.ioniaGear.chainVest,0);assert.equal(s.save.ioniaGearStored.silverCloak,0);
 const base=computeChampionStats(20,s.getChampion()),stats=computeChampionStats(20,s.getChampion(),s.save.ioniaGear);
 assert.equal(stats.armor,base.armor+60);assert.equal(stats.magicResist,base.magicResist+60);assert.equal(stats.maxHp,base.maxHp+300);
 s.save.gold=10000;assert.equal(eng.buyIoniaGear('knightsVow').ok,false);
 s.player.hp=700;s.player.invulnTimer=0;damagePlayer(s,100,'skill','Enemy','normal','true');assert.equal(s.knightsVowRemaining,5);
 assert.equal(eng.actOnBag('knightsVow','unequip').ok,true);assert.equal(s.knightsVowRemaining,undefined);
 s.save.ioniaGear={};s.save.ioniaGearStored={};s.save.gold=6950;assert.equal(eng.buyIoniaGear('knightsVow').ok,true);assert.equal(s.save.gold,0);
 assert.equal(shopSellPrice('knightsVow'),2316);
},true));

test('Guardian sword unlocks at 15, costs 1500, grants 35 AD,100 HP,10 haste once',()=>withEngine((eng,s)=>{
 eng.loadRegion('ionia_village');const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 s.player.x=npc.x-s.player.w/2;s.player.y=npc.y-s.player.h;s.save.level=14;s.save.gold=1500;
 assert.equal(eng.buyIoniaGear('guardianSword').ok,false);
 s.save.level=15;s.recalcPlayerStats(true);const base=computeChampionStats(15,s.getChampion());
 assert.equal(eng.buyIoniaGear('guardianSword').ok,true);assert.equal(s.save.gold,0);assert.equal(s.save.ioniaGear.guardianSword,true);
 assert.equal(s.player.maxHp,base.maxHp+100);assert.equal(buildHudSnapshot(s).attackDamage,base.attack+35);assert.equal(buildHudSnapshot(s).skillHaste,10);
 assert.equal(skillCooldownScale(s.save.ioniaGear),100/110);assert.equal(shopSellPrice('guardianSword'),500);
 s.save.gold=1500;assert.equal(eng.buyIoniaGear('guardianSword').ok,false);
 assert.equal(eng.actOnBag('guardianSword','unequip').ok,true);assert.equal(s.player.maxHp,base.maxHp);assert.equal(buildHudSnapshot(s).skillHaste,0);
 assert.equal(eng.actOnBag('guardianSword','equip').ok,true);assert.equal(s.player.maxHp,base.maxHp+100);
 assert.equal(eng.sellShopItem('guardianSword',1).ok,true);assert.equal(s.player.maxHp,base.maxHp);
},true));
test('AH uses diminishing cooldown reduction, no direct percentage or inactive bag bonuses',()=>{
 assert.equal(skillHaste({bootsInsight:true,demonBook:3,mejai:true,guardianSword:true}),40);
 assert.equal(skillCooldownScale({bootsInsight:true,demonBook:3,mejai:true,guardianSword:true}),100/140);
 assert.equal(cooldownScaleFromStats(100,.75),.5);assert.equal(cooldownScaleFromStats(0,.75),1);
 assert.equal(cooldownScaleFromStats(50),100/150);assert.equal(cooldownScaleFromStats(0),1);
});

test('Irelia sells repeatable Long Swords and Eclipse crafts atomically from owned gear',()=>withEngine((eng,s)=>{
 eng.loadRegion('ionia_village');const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 s.player.x=npc.x-s.player.w/2;s.player.y=npc.y-s.player.h;s.save.level=19;s.save.gold=10000;
 assert.equal(eng.buyIoniaGear('eclipse').ok,false);
 s.save.level=20;s.save.ioniaGear={};s.save.ioniaGearStored={};s.save.gold=2400;
 for(let i=0;i<4;i++)assert.equal(eng.buyIoniaGear('longSword').ok,true);
 assert.equal(s.save.ioniaGear.longSword,4);assert.equal(s.save.gold,0);
 s.save.gold=1500;assert.equal(eng.buyIoniaGear('guardianSword').ok,true);
 s.save.gold=1499;assert.equal(eng.buyIoniaGear('eclipse').ok,false);assert.equal(s.save.ioniaGear.longSword,4);assert.equal(s.save.ioniaGear.guardianSword,true);
 s.save.gold=1500;assert.equal(eng.buyIoniaGear('eclipse').ok,true);assert.equal(s.save.gold,0);assert.equal(s.save.ioniaGear.longSword,0);assert.equal(s.save.ioniaGear.guardianSword,false);
 const base=computeChampionStats(20,s.getChampion());assert.equal(s.player.maxHp,base.maxHp+250);assert.equal(buildHudSnapshot(s).attackDamage,base.attack+80);assert.equal(buildHudSnapshot(s).skillHaste,15);
 assert.equal(shopSellPrice('eclipse'),1800);s.save.gold=5400;assert.equal(eng.buyIoniaGear('eclipse').ok,false);
 s.save.ioniaGear={};s.save.ioniaGearStored={};assert.equal(eng.buyIoniaGear('eclipse').ok,true);assert.equal(s.save.gold,0);
},true));
test('Eclipse player shield only physical hit, separate from champion shield, cooldown 7s',()=>withEngine((eng,s)=>{
 s.save.level=20;s.save.ioniaGear={eclipse:true};s.recalcPlayerStats(true);s.player.hp=s.player.maxHp;s.time=10;
 spawnEnemyFromTemplate(s,-1,'spirit_wisp',300,REGIONS.ionia_village.groundY,200,400);const e=s.enemies.at(-1)!;e.hp=10000;
 const hit=(kind:'physical'|'magic')=>damageEnemy(s,e,100,false,false,'test','skill',kind,undefined,false,{allowRandomCrit:false,hitAudio:false});
 hit('magic');assert.equal(s.eclipse,undefined);hit('physical');const shield=Math.round(s.player.maxHp*.06);assert.equal(s.eclipse.shield,shield);assert.equal(s.eclipse.readyAt,17);
 s.yone.shield=100;s.player.invulnTimer=0;s.player.resource.current=100;
 damagePlayer(s,20,'skill','test','normal','true');assert.equal(s.eclipse.shield,shield-20);assert.equal(s.yone.shield,100);assert.equal(s.player.resource.current,100);
 s.time=11;hit('physical');assert.equal(s.eclipse.shield,shield-20);
 s.time=12;assert.equal(buildHudSnapshot(s).eclipseShield,0);assert.equal(buildHudSnapshot(s).eclipseCooldown,5);
 s.time=17;hit('physical');assert.equal(s.eclipse.shield,shield);
},true));
test('Dev dummy triggers Eclipse for testing and HUD displays independent item shield',()=>withEngine((eng,s)=>{
 s.save.ioniaGear={eclipse:true};s.recalcPlayerStats(true);s.time=10;s.player.hp=s.player.maxHp;
 eng.selectDevUnit('dummy');const e=s.enemies.find((e:{isDummy?:boolean})=>e.isDummy)!;
 damageEnemy(s,e,50,false,false,'test','basic','physical',undefined,false,{allowRandomCrit:false,hitAudio:false});
 const hud=buildHudSnapshot(s);assert.equal(hud.eclipseShield,Math.round(s.player.maxHp*.06));assert.ok(hud.eclipseShield>0);
 const html=renderToStaticMarkup(createElement(GameHud,{hud} as any));assert.match(html,/data-item-shield-segment=""/);
 s.time=12;assert.equal(buildHudSnapshot(s).eclipseShield,0);
},true));

test('Mejai only stacks at a level gap of five or less; higher enemies still grant stacks',()=>{
 const save={level:20,ioniaGear:{mejai:true},mejaiStacks:0};
 assert.equal(grantMejaiKill(save,14),0);
 assert.equal(grantMejaiKill(save,15),3);
 assert.equal(grantMejaiKill(save,20),3);
 assert.equal(grantMejaiKill(save,26),3);
 assert.equal(grantMejaiKill(save,NaN),0);
 assert.equal(save.mejaiStacks,3);
});
