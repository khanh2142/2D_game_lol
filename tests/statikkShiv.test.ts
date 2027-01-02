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
import {getEquippedAttackSpeedBonus} from '../src/game/systems/ioniaGear';
import {chargeEnergized,energizedCharge,acceptEnergizedBasic,statikkTargetLimit} from '../src/game/systems/energized';
import {spawnEnemyFromTemplate} from '../src/game/systems/enemies';
test('Statikk recipe grants both AD/AP, attack and move speed; consumes all components',()=>withEngine((e,s)=>{
 s.save.level=20;s.save.gold=1300;s.save.ioniaGear={scoutSlingshot:true,aetherWisp:1};s.save.ioniaGearStored={pickaxe:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('statikkShiv',s.save)?.gold,1300);assert.equal(e.buyIoniaGear('statikkShiv').ok,true);assert.equal(s.save.gold,0);
 assert.equal(gearCount(s.save.ioniaGear,'scoutSlingshot'),0);assert.equal(gearCount(s.save.ioniaGear,'aetherWisp'),0);assert.equal(gearCount(s.save.ioniaGearStored,'pickaxe'),0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,45);assert.equal(ioniaGearBonus(s.save.ioniaGear).magicPower,45);assert.equal(getEquippedAttackSpeedBonus(s.save.ioniaGear),.3);
 assert.equal(getChampionMoveSpeed('yasuo',s.save.ioniaGear),getChampionMoveSpeed('yasuo')*1.04);
 assert.equal(getGearCraftPlan('statikkShiv',{ioniaGear:{},ioniaGearStored:{}} as any)?.gold,5000);
}));
test('energized charge clamps, walks and basics charge; scaling supports 4 to 7 victims',()=>{
 const g={statikkShiv:true},a:{energizedCharge?:number}={};
 chargeEnergized(a,g,240);assert.equal(energizedCharge(a,g),10);acceptEnergizedBasic(a,g);assert.equal(energizedCharge(a,g),25);
 chargeEnergized(a,g,9999);assert.equal(energizedCharge(a,g),100);acceptEnergizedBasic(a,g);assert.equal(energizedCharge(a,g),0);
 assert.equal(statikkTargetLimit(1),4);assert.equal(statikkTargetLimit(30),7);
});
test('real energized attack chains to six other targets once, applies on-hit bow and does not recharge recursively',()=>withEngine((e,s)=>{
 s.dev.panelOpen=false;s.dev.enemyAiActive=false;s.dev.godMode=false;s.save.level=30;s.save.ioniaGear={statikkShiv:true,recurveBow:true};s.enemies=[];
 const ground=REGIONS.ionia_village.groundY;
 spawnEnemyFromTemplate(s,-1,'dummy',300,ground,200,400);const first=s.enemies.at(-1);first.armor=first.magicResist=0;first.dummyHealth={hp:1000,maxHp:1000,recoveryTimer:0};
 for(let i=1;i<=7;i++){spawnEnemyFromTemplate(s,-1,'spirit_wisp',300+i*60,ground,200,1000);const m=s.enemies.at(-1);m.hp=m.maxHp=1000;m.armor=m.magicResist=0;}
 const p=s.player;p.energizedCharge=100;
 const dealt=damageEnemy(s,first,100,false,false,'AA','basic','physical',undefined,false,{allowRandomCrit:false});
 assert.equal(dealt,175);assert.equal(first.dummyHealth.hp,825);
 for(const m of s.enemies.slice(1,7))assert.equal(m.hp,895);assert.equal(s.enemies[7].hp,1000);
 assert.equal(p.energizedCharge,0);assert.equal(s.particles.filter((x:any)=>x.kind==='statikkArc').length,7);
 damageEnemy(s,first,100,false,false,'AA','basic','physical',undefined,false,{allowRandomCrit:false});assert.equal(p.energizedCharge,15);
 assert.equal(buildHudSnapshot(s).energizedCharge,15);
}));
test('bot charged hit adds 60 magic and consumes charge once',()=>withEngine((e,s)=>{
 e.selectDevUnit('yasuo_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
 const p=s.player,b=s.enemies.find((x:any)=>x.bot);p.hp=p.maxHp=10000;p.invulnTimer=0;
 s.save.ioniaGear={};b.bot.devGear.gear={statikkShiv:true};b.energizedCharge=0;
 const base=damageDevBotPlayer(s,b,100,'basic','AA','normal','physical',false,true);
 assert.equal(b.energizedCharge,15);p.invulnTimer=0;b.energizedCharge=100;
 const charged=damageDevBotPlayer(s,b,100,'basic','AA','normal','physical',false,true);
 assert.ok(charged!>base!);assert.equal(b.energizedCharge,0);
 assert.ok(s.particles.some((x:any)=>x.kind==='statikkArc'));
}));
