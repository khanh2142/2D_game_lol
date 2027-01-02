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
import {getEquippedLethality} from '../src/game/systems/ioniaGear';
import {computeOutgoingDamage,computeIncomingDamage,armorAfterLethality,computePlayerDefense} from '../src/game/systems/combat';
test('Serrated Dirk consumes two Long Swords and 300 gold, grants only 10 lethality',()=>withEngine((e,s)=>{
 s.save.level=15;s.save.gold=299;s.save.ioniaGear={longSword:1};s.save.ioniaGearStored={longSword:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('serratedDirk',s.save)?.gold,300);
 assert.equal(e.buyIoniaGear('serratedDirk').ok,false);assert.equal(gearCount(s.save.ioniaGear,'longSword'),1);
 s.save.gold=300;assert.equal(e.buyIoniaGear('serratedDirk').ok,true);assert.equal(s.save.gold,0);
 assert.equal(gearCount(s.save.ioniaGear,'longSword'),0);assert.equal(gearCount(s.save.ioniaGearStored,'longSword'),0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,20);assert.equal(getEquippedLethality(s.save.ioniaGear),10);
 assert.equal(shopSellPrice('serratedDirk'),500);assert.equal(getGearCraftPlan('serratedDirk',{ioniaGear:{},ioniaGearStored:{}} as any)?.gold,1500);
 assert.equal(e.actOnBag('serratedDirk','unequip').ok,true);assert.equal(getEquippedLethality(s.save.ioniaGear),0);
}));
test('flat penetration applies after percent shred, never to magic and true damage',()=>{
 const gear={serratedDirk:true};const common={rawDamage:230,forceCrit:false,hitType:'skill' as const,kind:'physical' as const,armorPenActive:false,attackerGear:gear,allowRandomCrit:false,targetResistance:100};
 assert.equal(computeOutgoingDamage(common).finalDamage,Math.round(230*130/220));
 assert.equal(computeOutgoingDamage({...common,physicalArmorFactor:.7}).finalDamage,Math.round(230*130/190));
 assert.equal(computeOutgoingDamage({...common,kind:'magic'}).finalDamage,130);assert.equal(computeOutgoingDamage({...common,kind:'true'}).finalDamage,230);
 assert.equal(computeOutgoingDamage({...common,targetResistance:5}).finalDamage,230);assert.equal(armorAfterLethality(5,10),0);
 const mixed=computeOutgoingDamage({...common,hitType:'basic',kind:'magic',bonusPhysicalDamage:220,bonusPhysicalResistance:100});
 assert.deepEqual(mixed.damageSplit,{physical:130,magic:130});
});
test('real damage from both player and bot uses their own lethality, not permanent armor reduction',()=>withEngine((e,s)=>{
 e.selectDevUnit('yasuo_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
 const p=s.player,b=s.enemies.find((x:any)=>x.bot);assert.ok(b);
 s.save.ioniaGear={serratedDirk:true};b.bot.devGear.gear={serratedDirk:true};
 p.hp=p.maxHp=10000;b.hp=b.maxHp=10000;p.invulnTimer=0;b.bot.shield=0;b.armor=100;
 assert.equal(damageEnemy(s,b,220,false,false,'Q','skill','physical',undefined,false,{allowRandomCrit:false}),130);
 assert.equal(b.armor,100);assert.equal(buildHudSnapshot(s).lethality,10);
 const armor=computePlayerDefense(s.save.level,'physical',s.getChampion());
 assert.equal(damageDevBotPlayer(s,b,100,'skill','Bot Q','normal','physical',false,true),Math.round(100*130/(130+Math.max(0,armor-10))));
}));
