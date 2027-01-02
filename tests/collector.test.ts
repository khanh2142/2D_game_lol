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
import {getEquippedCritChanceBonus,getEquippedLethality,scytheKillGold} from '../src/game/systems/ioniaGear';
import {collectorExecute} from '../src/game/systems/collector';
import {spawnEnemyFromTemplate} from '../src/game/systems/enemies';
test('Collector recipe and stats, gold reward replaces (not stacks with) Scythe',()=>withEngine((e,s)=>{
 s.save.level=20;s.save.gold=1050;s.save.ioniaGear={pickaxe:1,serratedDirk:true,scythe:true};s.save.ioniaGearStored={critCloak:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('collector',s.save)?.gold,1050);assert.equal(e.buyIoniaGear('collector').ok,true);assert.equal(s.save.gold,0);
 for(const k of ['pickaxe','serratedDirk','scythe','critCloak'] as const){assert.equal(gearCount(s.save.ioniaGear,k),0);assert.equal(gearCount(s.save.ioniaGearStored,k),0);}
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,60);assert.equal(getEquippedLethality(s.save.ioniaGear),10);assert.equal(getEquippedCritChanceBonus(s.save.ioniaGear),.25);
 assert.equal(getGearCraftPlan('collector',{ioniaGear:{},ioniaGearStored:{}} as any)?.gold,5000);
 assert.equal(scytheKillGold({collector:true},false,10,10),8);assert.equal(scytheKillGold({collector:true,scythe:true},true,10,10),24);
 assert.equal(scytheKillGold({collector:true},false,30,10),2);assert.equal(scytheKillGold({collector:true},true,30,10),6);
}));
test('exact 5% is not executed, damage must actually remove HP, below 5% executes deterministically',()=>{
 const g={collector:true};
 assert.equal(collectorExecute(g,50,1000,1),false);assert.equal(collectorExecute(g,49,1000,0),false);assert.equal(collectorExecute(g,49,1000,1),true);
 assert.equal(collectorExecute({},49,1000,1),false);assert.equal(collectorExecute(g,0,1000,1),false);
});
test('player and bot execute real low HP targets and log extra damage once',()=>withEngine((e,s)=>{
 e.selectDevUnit('yasuo_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
 const p=s.player,b=s.enemies.find((x:any)=>x.bot);assert.ok(b);
 s.save.ioniaGear={collector:true};b.bot.devGear.gear={collector:true};
 p.hp=p.maxHp=1000;b.hp=60;b.maxHp=1000;b.bot.shield=0;b.armor=0;
 damageEnemy(s,b,10,false,false,'Q','skill','true');assert.equal(b.hp,50);damageEnemy(s,b,1,false,false,'Q','skill','true');assert.equal(b.hp,0);
 const outgoing=s.dev.damageLogs.filter((l:any)=>l.sourceName.includes('Súng Hải Tặc'));assert.equal(outgoing.length,1);assert.equal(outgoing[0].hpDamage,49);
 b.hp=1000;b.dead=false;p.hp=60;p.invulnTimer=0;
 damageDevBotPlayer(s,b,10,'skill','Bot Q','normal','true',false,true);assert.equal(p.hp,50);p.invulnTimer=0;damageDevBotPlayer(s,b,1,'skill','Bot Q','normal','true',false,true);assert.equal(p.hp,0);
 assert.equal(s.dev.damageLogs.filter((l:any)=>l.sourceName.includes('Súng Hải Tặc')).length,2);
}));

test('dummy execute records HP damage only and never awards gold',()=>withEngine((e,s)=>{
 s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.save.ioniaGear={collector:true};s.save.gold=1234;
 const ground=REGIONS.ionia_village.groundY;spawnEnemyFromTemplate(s,-1,'dummy',300,ground,200,400);
 const d=s.enemies.at(-1);d.armor=d.magicResist=0;d.dummyHealth={hp:60,maxHp:1000,recoveryTimer:0};
 damageEnemy(s,d,11,false,false,'Q','skill','true');
 assert.equal(d.dummyHealth.hp,0);assert.equal(d.dead,false);assert.equal(s.save.gold,1234);
}));
