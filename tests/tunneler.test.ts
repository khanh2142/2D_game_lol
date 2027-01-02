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
test('Mũi Khoan costs 1500g, consumes both materials, stacks AD and HP',()=>withEngine((e,s)=>{
 s.save.level=15;s.save.gold=1900;s.save.ioniaGear={longSword:1};s.save.ioniaGearStored={rubyCrystal:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('tunneler',s.save)?.gold,400);
 assert.equal(e.buyIoniaGear('tunneler').ok,true);assert.equal(s.save.gold,1500);
 assert.equal(gearCount(s.save.ioniaGear,'longSword'),0);assert.equal(gearCount(s.save.ioniaGearStored,'rubyCrystal'),0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,15);assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,200);
 assert.equal(e.buyIoniaGear('tunneler').ok,true);assert.equal(s.save.gold,0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,30);assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,400);
 assert.equal(shopSellPrice('tunneler'),500);
 assert.equal(e.actOnBag('tunneler','unequip').ok,true);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,15);assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,200);
}));
