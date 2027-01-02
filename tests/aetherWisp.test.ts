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
test('Aether Wisp recipe and AP/movement stats apply only to equipped copies',()=>withEngine((e,s)=>{
 s.save.level=15;s.save.gold=600;s.save.ioniaGear={oldBook:1};s.save.ioniaGearStored={};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_arelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('aetherWisp',s.save)?.gold,600);
 // Karma shop requires initial conversation, use the Dev route already unlocked.
 assert.equal(e.buyIoniaGear('aetherWisp').ok,true);
 assert.equal(s.save.gold,0);assert.equal(gearCount(s.save.ioniaGear,'oldBook'),0);assert.equal(gearCount(s.save.ioniaGear,'aetherWisp'),1);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).magicPower,30);assert.equal(getChampionMoveSpeed('yasuo',s.save.ioniaGear),getChampionMoveSpeed('yasuo')*1.04);
 assert.equal(shopSellPrice('aetherWisp'),400);
}));
