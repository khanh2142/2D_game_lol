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
import {computeChampionStats,computeOutgoingDamage,getChampionCritChance,computePlayerDefense} from '../src/game/systems/combat';
import {getEquippedCritChanceBonus} from '../src/game/systems/ioniaGear';
import {infinityEdgeCritBonus} from '../src/game/systems/infinityEdge';
test('Infinity Edge unique recipe consumes equipped/stored components and costs 1600 gold in fee',()=>withEngine((e,s)=>{
 s.save.level=20;s.save.gold=1599;s.save.ioniaGear={bfSword:1,pickaxe:1};s.save.ioniaGearStored={critCloak:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('infinityEdge',s.save)?.gold,1600);
 assert.equal(e.buyIoniaGear('infinityEdge').ok,false);assert.equal(gearCount(s.save.ioniaGear,'bfSword'),1);
 s.save.gold=1600;assert.equal(e.buyIoniaGear('infinityEdge').ok,true);assert.equal(s.save.gold,0);
 for(const k of ['bfSword','pickaxe','critCloak'] as const){assert.equal(gearCount(s.save.ioniaGear,k),0);assert.equal(gearCount(s.save.ioniaGearStored,k),0);}
 assert.equal(gearCount(s.save.ioniaGear,'infinityEdge'),1);assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,75);assert.equal(getEquippedCritChanceBonus(s.save.ioniaGear),.25);
 assert.equal(shopSellPrice('infinityEdge'),1666);assert.equal(getGearCraftPlan('infinityEdge',{ioniaGear:{},ioniaGearStored:{}} as any)?.gold,5000);
}));
test('crit item adds 30% total AD once, respects armor, does not affect noncrit, true or echo',()=>{
 const g={infinityEdge:true};const common={rawDamage:100,forceCrit:true,hitType:'skill' as const,kind:'physical' as const,armorPenActive:false,attackerAttack:200,attackerGear:g,allowRandomCrit:false,targetResistance:0};
 assert.equal(getChampionCritChance(1,g),.30);
 assert.equal(computeOutgoingDamage(common).finalDamage,190);
 assert.equal(computeOutgoingDamage({...common,forceCrit:false}).finalDamage,100);
 assert.equal(computeOutgoingDamage({...common,kind:'true'}).finalDamage,100);
 assert.equal(computeOutgoingDamage({...common,hitType:'echo'}).finalDamage,130);
 assert.equal(computeOutgoingDamage({...common,suppressCritItem:true}).finalDamage,130);
 const magic=computeOutgoingDamage({...common,kind:'magic',targetResistance:0,bonusPhysicalResistance:130});
 assert.equal(magic.finalDamage,160);assert.deepEqual(magic.damageSplit,{physical:30,magic:130});
 const reduced=computeOutgoingDamage({...common,targetResistance:130,bonusPhysicalResistance:130});assert.equal(reduced.finalDamage,95);
 const mixed=computeOutgoingDamage({...common,splitPhysicalMagic:true,targetResistance:0,bonusPhysicalResistance:0});
 assert.deepEqual(mixed.damageSplit,{physical:125,magic:65});
});
test('actual player and bot crits use equipped item and total attack, no boost for normal hit',()=>withEngine((e,s)=>{
 e.selectDevUnit('yasuo_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
 const p=s.player,b=s.enemies.find((x:any)=>x.bot);assert.ok(b);
 s.save.ioniaGear={infinityEdge:true};b.bot.devGear.gear={infinityEdge:true};b.atk=200;
 p.hp=p.maxHp=10000;b.hp=b.maxHp=10000;p.invulnTimer=0;b.bot.shield=0;b.armor=0;
 const ad=computeChampionStats(s.save.level,s.getChampion(),s.save.ioniaGear).attack;
 assert.equal(damageEnemy(s,b,100,true,false,'Q','skill','physical',undefined,false,{allowRandomCrit:false}),130+Math.round(ad*.3));
 assert.equal(damageEnemy(s,b,100,false,false,'Q','skill','physical',undefined,false,{allowRandomCrit:false}),100);
 const armor=computePlayerDefense(s.save.level,'physical',s.getChampion());
 p.invulnTimer=0;const hit=damageDevBotPlayer(s,b,130,'skill','Bot Q','normal','crit',true,true);
 assert.equal(hit,Math.round(130*130/(130+armor))+Math.round(60*130/(130+armor)));
}));
