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
import {applyLifesteal,bloodthirsterShield,bloodthirsterBuff,bloodthirsterCooldown,effectiveLifesteal,armBloodthirster} from '../src/game/systems/bloodthirster';
test('Bloodthirster unique recipe: B.F. Sword, Pickaxe, Scepter and 1200 gold',()=>withEngine((e,s)=>{
 s.save.level=20;s.save.gold=1199;s.save.ioniaGear={bfSword:1,pickaxe:1};s.save.ioniaGearStored={vampiricScepter:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('bloodthirster',s.save)?.gold,1200);
 assert.equal(e.buyIoniaGear('bloodthirster').ok,false);assert.equal(gearCount(s.save.ioniaGear,'bfSword'),1);
 s.save.gold=1200;assert.equal(e.buyIoniaGear('bloodthirster').ok,true);assert.equal(s.save.gold,0);
 for(const k of ['bfSword','pickaxe','vampiricScepter'] as const){assert.equal(gearCount(s.save.ioniaGear,k),0);assert.equal(gearCount(s.save.ioniaGearStored,k),0);}
 assert.equal(gearCount(s.save.ioniaGear,'bloodthirster'),1);assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,80);assert.equal(getEquippedLifesteal(s.save.ioniaGear),.15);
 assert.equal(shopSellPrice('bloodthirster'),1666);assert.equal(getGearCraftPlan('bloodthirster',{ioniaGear:{},ioniaGearStored:{}} as any)?.gold,5000);
}));
test('overflow from basic lifesteal only caps at 10% max HP; low health can activate once each 20s',()=>{
 const gear={bloodthirster:true};const p:any={hp:990,maxHp:1000};
 applyLifesteal(p,gear,0,100,1);assert.equal(p.hp,1000);assert.equal(bloodthirsterShield(p,gear,0),5);
 applyLifesteal(p,gear,1,10000,1);assert.equal(bloodthirsterShield(p,gear,1),100);
 assert.equal(bloodthirsterShield(p,gear,6),0);
 p.hp=300;assert.equal(armBloodthirster(p,gear,7),false);p.hp=299;assert.equal(armBloodthirster(p,gear,7),true);
 assert.equal(effectiveLifesteal(p,gear,7),.30);assert.equal(bloodthirsterBuff(p,gear,7),2);assert.equal(bloodthirsterCooldown(p,gear,7),20);
 applyLifesteal(p,gear,7,100,.6);assert.equal(p.hp,317);
 assert.equal(effectiveLifesteal(p,gear,9),.15);p.hp=200;assert.equal(armBloodthirster(p,gear,9),false);
 assert.equal(armBloodthirster(p,gear,27),true);
});
test('actual player and bot hits create and consume shield before HP; skills never generate lifesteal shield',()=>withEngine((e,s)=>{
 e.selectDevUnit('yasuo_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
 const p=s.player,b=s.enemies.find((x:any)=>x.bot);assert.ok(b);
 s.save.ioniaGear={bloodthirster:true};b.bot.devGear.gear={bloodthirster:true};
 p.hp=p.maxHp=1000;b.hp=b.maxHp=10000;p.invulnTimer=0;b.bot.shield=0;b.armor=0;
 const time=s.time,opts={allowRandomCrit:false};
 damageEnemy(s,b,100,false,false,'Q','skill','physical',undefined,false,opts);assert.equal(bloodthirsterShield(p,s.save.ioniaGear,time),0);
 damageEnemy(s,b,100,false,false,'AA','basic','physical',undefined,false,opts);assert.equal(bloodthirsterShield(p,s.save.ioniaGear,time),15);
 assert.equal(buildHudSnapshot(s).bloodthirsterShield,15);
 p.invulnTimer=0;damageDevBotPlayer(s,b,5,'skill','Q','normal','true',false,true);assert.equal(p.hp,1000);assert.equal(bloodthirsterShield(p,s.save.ioniaGear,time),10);
 p.hp=310;p.invulnTimer=0;damageDevBotPlayer(s,b,50,'skill','Q','normal','true',false,true);assert.equal(p.hp,270);assert.equal(bloodthirsterBuff(p,s.save.ioniaGear,time),2);
 let before=p.hp;damageEnemy(s,b,100,false,false,'AA','basic','physical',undefined,false,opts);assert.equal(p.hp-before,30);
 b.hp=b.maxHp; p.invulnTimer=0;const hurt=damageDevBotPlayer(s,b,100,'basic','AA','normal','physical',false,true);
 assert.ok(hurt!>0);assert.ok(bloodthirsterShield(b,b.bot.devGear.gear,time)>0);
 const sh=bloodthirsterShield(b,b.bot.devGear.gear,time);before=b.hp;damageEnemy(s,b,5,false,false,'Q','skill','true',undefined,false,opts);
 assert.equal(b.hp,before);assert.equal(bloodthirsterShield(b,b.bot.devGear.gear,time),sh-5);
 e.resetDevPlayerState();assert.equal(p.bloodthirster,undefined);assert.equal(b.bloodthirster,undefined);
}));
