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
test('Búa Gỗ crafts atomically at Irelia using bag and equipped components',()=>withEngine((e,s)=>{
 s.save.level=15;s.save.gold=499;s.save.ioniaGear={rubyCrystal:1};s.save.ioniaGearStored={longSword:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('phage',s.save)?.gold,500);
 assert.equal(e.buyIoniaGear('phage').ok,false);assert.equal(gearCount(s.save.ioniaGear,'rubyCrystal'),1);
 s.save.gold=500;assert.equal(e.buyIoniaGear('phage').ok,true);assert.equal(s.save.gold,0);
 assert.equal(gearCount(s.save.ioniaGear,'rubyCrystal'),0);assert.equal(gearCount(s.save.ioniaGearStored,'longSword'),0);
 assert.equal(gearCount(s.save.ioniaGear,'phage'),1);assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,20);assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,200);
 assert.equal(shopSellPrice('phage'),533);assert.equal(e.buyIoniaGear('phage').ok,false);
 assert.equal(getGearCraftPlan('phage',{ioniaGear:{},ioniaGearStored:{}} as any)?.gold,1600);
 triggerPhageRage(s.player,s.save.ioniaGear);assert.equal(e.actOnBag('phage','unequip').ok,true);assert.equal(s.player.phageRageRemaining,0);
 assert.equal(e.actOnBag('phage','equip').ok,true);assert.equal(phageBonusSpeed(s.player,s.save.ioniaGear),0);
}));
test('real hits grant independent nonstacking timed speed to player and bot; skills do not',()=>withEngine((e,s)=>{
 e.selectDevUnit('yasuo_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
 const p=s.player,b=s.enemies.find((x:any)=>x.bot);assert.ok(b);
 s.save.ioniaGear={phage:true};b.bot.devGear.gear={phage:true};
 p.hp=p.maxHp=10000;b.hp=b.maxHp=10000;p.invulnTimer=0;
 const base=getChampionMoveSpeed(s.getChampion(),s.save.ioniaGear),botBase=botMoveSpeed(b);
 damageEnemy(s,b,50,false,false,'Q','skill','physical');assert.equal(phageBonusSpeed(p,s.save.ioniaGear),0);
 damageEnemy(s,b,50,false,false,'AA','basic','physical');assert.equal(p.phageRageRemaining,2);assert.equal(phageBonusSpeed(p,s.save.ioniaGear),10);assert.equal(botMoveSpeed(b),botBase);
 assert.equal(buildHudSnapshot(s).phageRageRemaining,2);assert.equal(buildHudSnapshot(s).moveSpeed,base+10);assert.equal(hasStatusEffect('phage'),true);
 p.invulnTimer=0;damageDevBotPlayer(s,b,50,'basic','Bot AA','normal','physical',false,true);
 assert.equal(b.phageRageRemaining,2);assert.equal(botMoveSpeed(b),botBase+10);
 e.updateCooldowns(.75);assert.equal(p.phageRageRemaining,1.25);
 damageEnemy(s,b,50,false,false,'AA','basic','physical');assert.equal(p.phageRageRemaining,2);
 e.updateCooldowns(1);e.updateCooldowns(1);assert.equal(phageBonusSpeed(p,s.save.ioniaGear),0);
 tickPhageRage(b,b.bot.devGear.gear,2);assert.equal(botMoveSpeed(b),botBase);
 triggerPhageRage(p,s.save.ioniaGear);e.resetDevPlayerState();assert.equal(p.phageRageRemaining,0);
}));

test('ranged champions receive half flat speed and the stronger item wins instead of stacking',()=>{
 const a={phageRageRemaining:2,cleaverHasteRemaining:2};const both={blackCleaver:true,phage:true};
 assert.equal(phageBonusSpeed(a,both,'yasuo'),15);
 assert.equal(phageBonusSpeed(a,both,'yunara'),7.5);
 assert.equal(phageBonusSpeed(a,{phage:true},'karma'),5);
 tickPhageRage(a,both,2);assert.equal(phageBonusSpeed(a,both,'yunara'),0);
});
