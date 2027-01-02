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
import {recordEclipseHit,eclipseShield,eclipseCooldown,eclipseMarkRemaining,procEclipse} from '../src/game/systems/eclipse';
import {skillHaste} from '../src/game/systems/bootEffects';
test('Reworked Eclipse uses Caulfield, Pickaxe, Long Sword; the legacy item stays retired',()=>withEngine((e,s)=>{
 s.save.level=20;s.save.gold=1400;s.save.ioniaGear={caulfieldsWarhammer:1,pickaxe:1};s.save.ioniaGearStored={longSword:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('eclipseReworked',s.save)?.gold,1400);
 assert.equal(e.buyIoniaGear('eclipseReworked').ok,true);assert.equal(s.save.gold,0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,60);assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,0);assert.equal(skillHaste(s.save.ioniaGear),15);
 assert.equal(getGearCraftPlan('eclipseReworked',{ioniaGear:{},ioniaGearStored:{}} as any)?.gold,5000);
 assert.equal(procEclipse({eclipse:true},undefined,0,1000,100),undefined);
}));
test('same cast ticks cannot proc Eclipse; separate actions on same target inside 2s grant shield, ranged numbers and cooldown',()=>{
 const gear={eclipseReworked:true};const token={};
 let r=recordEclipseHit(gear,undefined,0,1,2000,{action:'Q',at:0,token},'yasuo',100);
 assert.equal(r.damage,0);assert.equal(eclipseMarkRemaining(gear,r.state,0),2);
 r=recordEclipseHit(gear,r.state,.5,1,2000,{action:'Q',at:.5,token},'yasuo',100);assert.equal(r.damage,0);
 r=recordEclipseHit(gear,r.state,.6,2,2000,{action:'A',at:.6},'yasuo',100);assert.equal(r.damage,0);
 r=recordEclipseHit(gear,r.state,1,1,2000,{action:'A',at:1},'yasuo',100);assert.equal(r.damage,120);assert.equal(eclipseShield(gear,r.state,1),130);assert.equal(eclipseCooldown(gear,r.state,1),6);
 assert.equal(recordEclipseHit(gear,r.state,3,1,2000,{action:'Q',at:3},'yasuo',100).damage,0);
 let range=recordEclipseHit(gear,undefined,10,1,2000,{action:'A',at:10},'yunara',100);
 range=recordEclipseHit(gear,range.state,10.5,1,2000,{action:'A',at:10.5},'yunara',100,.5);assert.equal(range.damage,80);assert.equal(eclipseShield(gear,range.state,10.5),38);
});
test('actual player and bot trigger separate physical Eclipse damage on second accepted hit, not on repeated R pulses',()=>withEngine((e,s)=>{
 e.selectDevUnit('yasuo_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
 const p=s.player,b=s.enemies.find((x:any)=>x.bot);assert.ok(b);
 s.save.ioniaGear={eclipseReworked:true};b.bot.devGear.gear={eclipseReworked:true};
 p.hp=p.maxHp=10000;b.hp=b.maxHp=1000;p.invulnTimer=0;b.bot.shield=0;b.armor=0;
 const time=s.time,opts={allowRandomCrit:false};
 damageEnemy(s,b,10,false,false,'R Đòn 1','skill','physical',undefined,false,opts);
 s.time+=.2;damageEnemy(s,b,10,false,false,'R Đòn 2','skill','physical',undefined,false,opts);assert.equal(b.hp,980);assert.equal(eclipseShield(s.save.ioniaGear,s.eclipse,s.time),0);
 s.time+=.2;damageEnemy(s,b,10,false,false,'Đánh thường','basic','physical',undefined,false,opts);
 assert.equal(b.hp,910);assert.equal(eclipseShield(s.save.ioniaGear,s.eclipse,s.time),118);assert.equal(eclipseCooldown(s.save.ioniaGear,s.eclipse,s.time),6);
 assert.ok(s.dev.damageLogs.some((x:any)=>x.sourceName.includes('Nguyệt Đao')&&x.finalDamage===60));
 s.yone.shield=0;s.eclipse=undefined;p.invulnTimer=0;
 damageDevBotPlayer(s,b,10,'skill','Bot Q','normal','physical',false,true);
 s.time+=.2;p.invulnTimer=0;damageDevBotPlayer(s,b,10,'basic','Bot A','normal','physical',false,true);
 assert.equal(eclipseShield(b.bot.devGear.gear,b.bot.devGear.eclipse,s.time),118);
 assert.ok(s.dev.damageLogs.filter((x:any)=>x.sourceName.includes('Nguyệt Đao')).length>=2);
}));
