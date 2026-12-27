import assert from 'node:assert/strict';
import {test} from 'node:test';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS} from '../src/game/worldData';
import {IONIA_GEAR,equippedGearInSlot,ioniaGearBonus,scytheKillGold} from '../src/game/systems/ioniaGear';
import {shopSellPrice} from '../src/game/systems/shopResale';
import {handleEnemyDeath} from '../src/game/systems/quests';
import {spawnEnemyFromTemplate} from '../src/game/systems/enemies';
import type {EnemyKind} from '../src/game/types';
import {createInitialSave,loadSaveData,writeSaveData} from '../src/game/save';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';

function withEngine(run:(engine:any,s:any)=>void,dev=false){
 const before={window:globalThis.window,Image:globalThis.Image},muted=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop,matchMedia:()=>({matches:false})},Image:class{}});soundFX.setMuted(true);
 const eng:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,
 {onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{if(dev){eng.startDevMode();eng.state.save.ioniaGearStored={};}else eng.startNewGame();run(eng,eng.state);}finally{eng.destroy();soundFX.setMuted(muted);Object.assign(globalThis,before);}
}

test('Scythe is sold by Irelia at level 10, one slot, +15 AD; resale 216',()=>withEngine((eng,s)=>{
 s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.save.gold=2000;s.save.level=9;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(eng.buyIoniaGear('scythe').ok,false);
 s.save.level=10;assert.equal(eng.buyIoniaGear('doranBlade').ok,true);
 assert.equal(eng.buyIoniaGear('scythe').ok,true);
 assert.equal(s.save.gold,900);assert.equal(eng.buyIoniaGear('scythe').ok,false);
 assert.equal(equippedGearInSlot(s.save.ioniaGear,'advanced'),'scythe');assert.equal(equippedGearInSlot(s.save.ioniaGear,'starter'),'doranBlade');
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,25);
 assert.equal(eng.actOnBag('scythe','unequip').ok,true);assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,10);
 assert.equal(eng.actOnBag('scythe','equip').ok,true);assert.equal(shopSellPrice('scythe'),216);
 assert.equal(eng.sellShopItem('scythe',1).ok,true);assert.equal(s.save.gold,1116);
},true));

test('Scythe awards exact gold once per campaign kill, only when equipped',()=>withEngine((eng,s)=>{
 eng.loadRegion('ionia_forest');s.save.ioniaGear={scythe:true};s.save.questIndex=0;
 const kill=(kind:EnemyKind,amount:number)=>{
  spawnEnemyFromTemplate(s,-1,kind,300,REGIONS.ionia_forest.groundY,200,400);
  const e=s.enemies.at(-1)!;const gold=s.save.gold,total=s.save.scytheGoldEarned;
  handleEnemyDeath(s,e);assert.equal(s.save.gold,gold+amount);assert.equal(s.save.scytheGoldEarned,total+amount);handleEnemyDeath(s,e);assert.equal(s.save.gold,gold+amount);assert.equal(s.save.scytheGoldEarned,total+amount);
 };
 kill('spirit_wisp',IONIA_GEAR.scythe.monsterGold);
 kill('boss_yone',IONIA_GEAR.scythe.bossGold);
 kill('dummy',0);kill('yasuo_bot',0);
 s.save.ioniaGear={};s.save.ioniaGearStored={scythe:true};kill('spirit_wisp',0);
}));

test('Dev kills never provide Scythe gold',()=>withEngine((_eng,s)=>{
 s.save.ioniaGear={scythe:true};const start=s.save.gold;
 spawnEnemyFromTemplate(s,-1,'spirit_wisp',300,REGIONS.ionia_village.groundY,200,400);
 handleEnemyDeath(s,s.enemies.at(-1)!);assert.equal(s.save.gold,start);assert.equal(buildHudSnapshot(s).scytheGoldEarned,0);
},true));

test('scythe scales reward by actual player vs base enemy levels, not player-scaled monster label',()=>{
 const gear={scythe:true};
 for(const [gap,normal] of [[0,4],[1,4],[2,3],[3,3],[4,2],[5,2],[6,1],[99,1]]){
  assert.equal(scytheKillGold(gear,false,100,100-gap),normal);
  assert.equal(scytheKillGold(gear,true,100,100-gap),normal*3);
 }
 assert.equal(scytheKillGold(gear,false,10,15),4);assert.equal(scytheKillGold({},false,10,10),0);
});
test('level 100 player who returns to opening map earns only 1 from a fixed level monster',()=>withEngine((eng,s)=>{
 s.save.level=100;eng.loadRegion('wasteland_prologue');s.save.ioniaGear={scythe:true};
 spawnEnemyFromTemplate(s,-1,'wasteland_stalker',300,REGIONS.wasteland_prologue.groundY,200,400);
 const e=s.enemies.at(-1)!;assert.equal(e.level,1);const before=s.save.gold;handleEnemyDeath(s,e);assert.equal(s.save.gold,before+1);assert.equal(s.scytheProc.gold,1);
}));

test('Targon has no basic gold drops but Scythe still awards its own gold',()=>withEngine((eng,s)=>{
 s.save.level=249;s.save.questIndex=0;eng.loadRegion('targon_rakkor');s.save.ioniaGear={scythe:true};
 const e=s.enemies[0],before=s.save.gold;
 handleEnemyDeath(s,e);
 assert.ok(s.scytheProc.gold>0);assert.equal(s.save.gold-before,s.scytheProc.gold);assert.equal(s.save.scytheGoldEarned,s.scytheProc.gold);
 assert.equal(s.drops.filter((d:any)=>d.kind==='gold').length,0);
}));

test('Scythe lifetime earnings persist through save reload and old saves start at zero',()=>{
 const previous=globalThis.localStorage, data=new Map<string,string>();
 Object.assign(globalThis,{localStorage:{getItem:(key:string)=>data.get(key)??null,setItem:(key:string,value:string)=>data.set(key,value),removeItem:(key:string)=>data.delete(key)}});
 try {
  const s=createInitialSave();s.scytheGoldEarned=1234;writeSaveData(s);
  assert.equal(loadSaveData()!.scytheGoldEarned,1234);
  delete s.scytheGoldEarned;writeSaveData(s);assert.equal(loadSaveData()!.scytheGoldEarned,0);
  s.scytheGoldEarned=-5;writeSaveData(s);assert.equal(loadSaveData()!.scytheGoldEarned,0);
 }finally{Object.assign(globalThis,{localStorage:previous});}
});
