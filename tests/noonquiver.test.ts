import {test} from 'node:test';
import assert from 'node:assert/strict';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS,getChampionMoveSpeed} from '../src/game/worldData';
import {gearCount,getGearCraftPlan,ioniaGearBonus} from '../src/game/systems/ioniaGear';
import {shopSellPrice} from '../src/game/systems/shopResale';
import {damageEnemy,damageDevBotPlayer} from '../src/game/systems/combat';
import {botMoveSpeed} from '../src/game/systems/devBotGear';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
import {phageBonusSpeed,tickPhageRage,triggerPhageRage} from '../src/game/systems/phage';
import {hasStatusEffect} from '../src/components/GameHud';

function withEngine(run:(e:any,s:any)=>void){
 const before={window:globalThis.window,Image:globalThis.Image},muted=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop,matchMedia:()=>({matches:false})},Image:class{}});soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{e.startDevMode();run(e,e.state);}finally{e.destroy();soundFX.setMuted(muted);Object.assign(globalThis,before);}
}
import {getEquippedCritChanceBonus} from '../src/game/systems/ioniaGear';
import {getChampionCritChance} from '../src/game/systems/combat';
test('Noonquiver costs 1800g, consumes one Long Sword and one Crit Cloak, stackable AD and crit',()=>withEngine((e,s)=>{
 s.save.level=15;s.save.gold=2200;s.save.ioniaGear={longSword:1};s.save.ioniaGearStored={critCloak:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('noonquiver',s.save)?.gold,400);
 assert.equal(e.buyIoniaGear('noonquiver').ok,true);assert.equal(s.save.gold,1800);assert.equal(gearCount(s.save.ioniaGear,'longSword'),0);assert.equal(gearCount(s.save.ioniaGearStored,'critCloak'),0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,15);assert.equal(getEquippedCritChanceBonus(s.save.ioniaGear),.20);
 assert.equal(e.buyIoniaGear('noonquiver').ok,true);assert.equal(s.save.gold,0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,30);assert.equal(getEquippedCritChanceBonus(s.save.ioniaGear),.40);
 assert.equal(shopSellPrice('noonquiver'),600);assert.equal(getChampionCritChance(30,{noonquiver:6}),1);
 assert.equal(e.actOnBag('noonquiver','unequip').ok,true);assert.equal(getEquippedCritChanceBonus(s.save.ioniaGear),.20);
}));
