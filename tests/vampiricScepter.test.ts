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
import {getEquippedLifesteal} from '../src/game/systems/ioniaGear';
test('Vampiric Scepter: Long Sword plus 600g, 15 AD and 7% lifesteal per equipped copy',()=>withEngine((e,s)=>{
 s.save.level=15;s.save.gold=599;s.save.ioniaGear={longSword:1};s.save.ioniaGearStored={};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('vampiricScepter',s.save)?.gold,600);
 assert.equal(e.buyIoniaGear('vampiricScepter').ok,false);assert.equal(gearCount(s.save.ioniaGear,'longSword'),1);
 s.save.gold=1800;assert.equal(e.buyIoniaGear('vampiricScepter').ok,true);assert.equal(e.buyIoniaGear('vampiricScepter').ok,true);
 assert.equal(s.save.gold,0);assert.equal(gearCount(s.save.ioniaGear,'longSword'),0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,30);assert.equal(getEquippedLifesteal(s.save.ioniaGear),.14);
 assert.equal(shopSellPrice('vampiricScepter'),400);assert.equal(ioniaGearBonus(s.save.ioniaGear).omnivamp,0);
 e.actOnBag('vampiricScepter','unequip');assert.equal(getEquippedLifesteal(s.save.ioniaGear),.07);
}));
test('Player and bot heal 7% after a landed basic, never on skills, affected by grievous wounds',()=>withEngine((e,s)=>{
 e.selectDevUnit('yasuo_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
 const p=s.player,b=s.enemies.find((x:any)=>x.bot);assert.ok(b);
 s.save.ioniaGear={vampiricScepter:1};b.bot.devGear.gear={vampiricScepter:1};
 p.hp=500;p.maxHp=10000;b.hp=500;b.maxHp=10000;p.invulnTimer=0;b.bot.shield=0;b.armor=0;
 const opts={allowRandomCrit:false};
 damageEnemy(s,b,100,false,false,'Q','skill','physical',undefined,false,opts);assert.equal(p.hp,500);
 const dealt=damageEnemy(s,b,100,false,false,'AA','basic','physical',undefined,false,opts);assert.equal(dealt,100);assert.equal(p.hp,507);
 assert.equal(buildHudSnapshot(s).lifesteal,.07);
 const botHp=b.hp;p.invulnTimer=0;damageDevBotPlayer(s,b,100,'skill','Q','normal','physical',false,true);assert.equal(b.hp,botHp);
 p.invulnTimer=0;const hit=damageDevBotPlayer(s,b,100,'basic','AA','normal','physical',false,true);assert.ok(hit!>0);assert.ok(Math.abs(b.hp-botHp-hit!*.07)<1e-7);
 p.grievousUntil=s.time+10;const before=p.hp;damageEnemy(s,b,100,false,false,'AA','basic','physical',undefined,false,opts);assert.ok(Math.abs(p.hp-before-4.2)<1e-7);
}));
