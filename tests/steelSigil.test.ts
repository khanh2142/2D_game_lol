import {test} from 'node:test';
import assert from 'node:assert/strict';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS} from '../src/game/worldData';
import {gearCount,getGearCraftPlan,ioniaGearBonus} from '../src/game/systems/ioniaGear';
import {shopSellPrice} from '../src/game/systems/shopResale';

function withEngine(run:(e:any,s:any)=>void){
 const before={window:globalThis.window,Image:globalThis.Image},muted=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop,matchMedia:()=>({matches:false})},Image:class{}});soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{e.startDevMode();run(e,e.state);}finally{e.destroy();soundFX.setMuted(muted);Object.assign(globalThis,before);}
}

test('Ấn Thép costs 2000g, consumes 2 Silk Armor and 1 Long Sword, stacks AD/armor',()=>withEngine((e,s)=>{
 s.save.level=15;s.save.gold=2200;s.save.ioniaGear={silkArmor:1,longSword:1};s.save.ioniaGearStored={silkArmor:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_shen')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('steelSigil',s.save)?.gold,200);assert.equal(e.buyIoniaGear('steelSigil').ok,true);
 assert.equal(s.save.gold,2000);assert.equal(gearCount(s.save.ioniaGear,'silkArmor'),0);assert.equal(gearCount(s.save.ioniaGearStored,'silkArmor'),0);assert.equal(gearCount(s.save.ioniaGear,'longSword'),0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,15);assert.equal(ioniaGearBonus(s.save.ioniaGear).armor,30);
 assert.equal(e.buyIoniaGear('steelSigil').ok,true);assert.equal(s.save.gold,0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,30);assert.equal(ioniaGearBonus(s.save.ioniaGear).armor,60);assert.equal(shopSellPrice('steelSigil'),666);
 assert.equal(e.actOnBag('steelSigil','unequip').ok,true);assert.equal(ioniaGearBonus(s.save.ioniaGear).armor,30);
}));
