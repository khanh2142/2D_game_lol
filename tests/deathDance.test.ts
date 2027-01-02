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

import {damageDelayProfile,deferVowDamage,tickVowDebt,vowDebtRemaining} from '../src/game/systems/knightsVow';
import {recordDeathDanceExchange,claimDeathDanceHeal} from '../src/game/systems/deathDance';
import {skillHaste} from '../src/game/systems/bootEffects';
import {damageEnemy,damageDevBotPlayer,tickPlayerVowDebt,tickEnemyVowDebt} from '../src/game/systems/combat';
import {handleEnemyDeath} from '../src/game/systems/quests';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
test('Death Dance recipe consumes Steel Sigil, Pickaxe and Caulfield; stats correct',()=>withEngine((e,s)=>{
 s.save.level=20;s.save.gold=1000;s.save.ioniaGear={steelSigil:1,pickaxe:1};s.save.ioniaGearStored={caulfieldsWarhammer:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('deathDance',s.save)?.gold,1000);assert.equal(e.buyIoniaGear('deathDance').ok,true);
 assert.equal(s.save.gold,0);assert.equal(gearCount(s.save.ioniaGear,'steelSigil'),0);assert.equal(gearCount(s.save.ioniaGear,'pickaxe'),0);assert.equal(gearCount(s.save.ioniaGearStored,'caulfieldsWarhammer'),0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,60);assert.equal(ioniaGearBonus(s.save.ioniaGear).armor,50);assert.equal(skillHaste(s.save.ioniaGear),15);
 assert.equal(getGearCraftPlan('deathDance',{ioniaGear:{},ioniaGearStored:{}} as any)?.gold,6000);assert.equal(shopSellPrice('deathDance'),2000);
}));
test('DD solo +5% and 25/15% delay; Vow alone unchanged; both +15%, cap 45%; exact deferred totals',()=>{
 const holder:any={},source={name:'X'};
 assert.deepEqual(deferVowDamage(holder,{deathDance:true},100,source,true,'yasuo'),{immediate:79,deferred:26});
 assert.equal(vowDebtRemaining(holder,'deathDance'),26);assert.equal(tickVowDebt(holder,3).reduce((n,t)=>n+t.amount,0),26);
 assert.deepEqual(deferVowDamage(holder,{deathDance:true},100,source,true,'yunara'),{immediate:89,deferred:16});
 tickVowDebt(holder,3);
 assert.deepEqual(deferVowDamage(holder,{knightsVow:true},100,source,true,'yasuo'),{immediate:70,deferred:30});tickVowDebt(holder,3);
 const both={deathDance:true,knightsVow:true};assert.equal(damageDelayProfile(both,'yasuo').ratio,.45);assert.ok(Math.abs(damageDelayProfile(both,'yasuo').extra-.15)<1e-10);
 assert.deepEqual(deferVowDamage(holder,both,100,source,true,'yasuo'),{immediate:63,deferred:52});
 assert.equal(vowDebtRemaining(holder,'deathDance')+vowDebtRemaining(holder,'knightsVow'),52);
 assert.deepEqual(deferVowDamage(holder,both,100,source,false,'yasuo'),{immediate:100,deferred:0});
 assert.equal(tickVowDebt(holder,3).reduce((n,t)=>n+t.amount,0),52);assert.equal(vowDebtRemaining(holder),0);
});
test('takedown marks expire, never double heal, grievous wounds and cap apply',()=>{
 const p:any={hp:1000,maxHp:2000},g={deathDance:true};recordDeathDanceExchange(p,g,1,0);assert.equal(claimDeathDanceHeal(p,g,1,3,true),200);assert.equal(claimDeathDanceHeal(p,g,1,3,true),0);
 recordDeathDanceExchange(p,g,2,4);assert.equal(claimDeathDanceHeal(p,g,2,7.1,true),0);
 recordDeathDanceExchange(p,g,3,8);p.grievousUntil=10;assert.equal(claimDeathDanceHeal(p,g,3,9,false),36);
});
test('real battle defers actual post-shield damage and heal triggers on marked enemy death while debt remains',()=>withEngine((e,s)=>{
 e.selectDevUnit('yasuo_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
 const p=s.player,b=s.enemies.find((x:any)=>x.bot);assert.ok(b);s.save.ioniaGear={deathDance:true,knightsVow:true};b.bot.devGear.gear={};
 p.hp=1000;p.maxHp=2000;p.invulnTimer=0;b.hp=b.maxHp=2000;b.bot.shield=0;b.armor=0;s.yone.shield=0;s.time=10;
 assert.equal(damageDevBotPlayer(s,b,100,'skill','Bot Q','normal','true',false,true),63);assert.equal(p.hp,937);assert.equal(vowDebtRemaining(p),52);assert.ok(s.dev.damageLogs.some((x:any)=>x.note.includes('Chịu thêm 15%')&&x.note.includes('Hoãn 52')));
 let hud=buildHudSnapshot(s);assert.equal((hud.deathDanceDebtRemaining??0)+(hud.vowDebtRemaining??0),52);
 // Death of a real enemy that hit the bearer, even without a return attack.
 b.hp=0;handleEnemyDeath(s,b);assert.equal(p.hp,1137);assert.equal(vowDebtRemaining(p),52);
 handleEnemyDeath(s,b);assert.equal(p.hp,1137);
 tickPlayerVowDebt(s,3);assert.equal(p.hp,1085);assert.equal(vowDebtRemaining(p),0);
}));
test('bot DD converts damage and receives actual player takedown heal',()=>withEngine((e,s)=>{
 e.selectDevUnit('yasuo_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
 const p=s.player,b=s.enemies.find((x:any)=>x.bot);assert.ok(b);s.save.ioniaGear={};b.bot.devGear.gear={deathDance:true};
 p.hp=1000;p.maxHp=2000;p.invulnTimer=0;b.hp=1000;b.maxHp=2000;b.bot.shield=0;b.armor=0;s.yone.shield=0;s.time=10;
 assert.equal(damageEnemy(s,b,100,false,false,'Q','skill','true'),79);assert.equal(b.hp,921);assert.equal(vowDebtRemaining(b),26);
 tickEnemyVowDebt(s,b,3);assert.equal(b.hp,895);
 p.hp=10;p.invulnTimer=0;damageDevBotPlayer(s,b,100,'skill','Bot Q','normal','true',false,true);assert.equal(p.hp,0);assert.equal(b.hp,1095);
}));

test('dummy hits never mark for Death Dance takedown healing',()=>withEngine((e,s)=>{
 e.selectDevUnit('dummy');s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.save.ioniaGear={deathDance:true};
 const p=s.player,b=s.enemies.find((x:any)=>x.isDummy);assert.ok(b);p.hp=1000;p.maxHp=2000;
 damageEnemy(s,b,100,false,false,'Q','skill','true');assert.equal(p.deathDanceMarks?.has(b.uid)??false,false);
 // Even a forged training dummy mark cannot award a heal at removal.
 recordDeathDanceExchange(p,s.save.ioniaGear,b.uid,s.time);handleEnemyDeath(s,b);assert.equal(p.hp,1000);
}));
