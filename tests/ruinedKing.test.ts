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

import {ruinedKingBonus,recordRuinedKingBasic,ruinedKingSlowScale} from '../src/game/systems/ruinedKing';
import {getEquippedAttackSpeedBonus,getEquippedLifesteal,ownedGearCount} from '../src/game/systems/ioniaGear';
import {damageEnemy,damageDevBotPlayer} from '../src/game/systems/combat';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
test('Blade is sold only by Kalista at Isles; recipe 5000 and stats match',()=>withEngine((e,s)=>{
 s.save.level=100;s.save.gold=1550;s.save.ioniaGear={pickaxe:1,recurveBow:true};s.save.ioniaGearStored={vampiricScepter:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const move=(region:'ionia_village'|'rest_isles')=>{
 if(s.save.currentRegion!==region)e.loadRegion(region);
 const npc=REGIONS[region].npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});s.enemies=[];
 };
 move('ionia_village');assert.equal(e.buyIoniaGear('ruinedKing').ok,false);assert.equal(s.save.gold,1550);
 move('rest_isles');assert.equal(getGearCraftPlan('ruinedKing',s.save)?.gold,1550);
 assert.equal(e.buyIoniaGear('ruinedKing').ok,true);assert.equal(s.save.gold,0);
 assert.equal(ownedGearCount(s.save,'pickaxe'),0);assert.equal(ownedGearCount(s.save,'recurveBow'),0);assert.equal(ownedGearCount(s.save,'vampiricScepter'),0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,40);assert.equal(getEquippedAttackSpeedBonus(s.save.ioniaGear),.25);assert.equal(getEquippedLifesteal(s.save.ioniaGear),.10);
 assert.equal(getGearCraftPlan('ruinedKing',{ioniaGear:{},ioniaGearStored:{}} as any)?.gold,5000);
 assert.equal(shopSellPrice('ruinedKing'),1666);
}));
test('current HP ratio melee/ranged and monster cap; slow after 3 hits and expires',()=>{
 const g={ruinedKing:true},a:any={},t:any={};assert.equal(ruinedKingBonus(g,'yasuo',3000,true),270);assert.equal(ruinedKingBonus(g,'yunara',3000,true),180);assert.equal(ruinedKingBonus(g,'karma',20000,false),200);assert.equal(ruinedKingBonus(g,'yasuo',100,true),9);
 assert.equal(ruinedKingBonus({},'yasuo',3000,true),0);
 recordRuinedKingBasic(a,g,t,0);recordRuinedKingBasic(a,g,t,.5);assert.equal(ruinedKingSlowScale(t,.5),1);
 recordRuinedKingBasic(a,g,t,1);assert.equal(a.ruinedKingHits,0);assert.equal(ruinedKingSlowScale(t,1),.75);assert.equal(ruinedKingSlowScale(t,3),1);
});
test('actual attack hits with current HP bonus, skill does not count, slow works for player & bot',()=>withEngine((e,s)=>{
 e.selectDevUnit('yasuo_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
 const p=s.player,b=s.enemies.find((x:any)=>x.bot);assert.ok(b);
 s.save.ioniaGear={ruinedKing:true};b.bot.devGear.gear={ruinedKing:true};p.hp=b.hp=p.maxHp=b.maxHp=3000;p.invulnTimer=0;b.bot.shield=0;b.armor=0;s.yone.shield=0;
 const hit=(type:'basic'|'skill')=>damageEnemy(s,b,100,false,false,type==='basic'?'Đánh':'Q',type,'physical',undefined,false,{allowRandomCrit:false});
 const first=hit('basic');assert.equal(first,370);assert.equal(p.ruinedKingHits,1);const second=hit('basic');assert.ok(second<first&&second>100);assert.equal(p.ruinedKingHits,2);
 hit('skill');assert.equal(p.ruinedKingHits,2);hit('basic');assert.equal(p.ruinedKingHits,0);assert.equal(ruinedKingSlowScale(b,s.time),.75);
 for(let i=0;i<3;i++){p.invulnTimer=0;assert.ok(damageDevBotPlayer(s,b,40,'basic','Bot A','normal','physical',false,true)!>0);}
 assert.equal(b.ruinedKingHits,0);assert.equal(ruinedKingSlowScale(p,s.time),.75);
 const hud=buildHudSnapshot(s);assert.equal(hud.ruinedKingHits,0);assert.equal(hud.activeBoss?.ruinedKingHits,0);
 e.resetDevPlayerState();assert.equal(p.ruinedKingSlowUntil,undefined);assert.equal(b.ruinedKingSlowUntil,undefined);
}));
