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
import {applyShieldReaver,shieldGainScale,shieldReaverRemaining,shieldReaverReduction} from '../src/game/systems/shieldReaver';
import {getEquippedLethality} from '../src/game/systems/ioniaGear';
import {effectiveLifesteal,applyLifesteal,bloodthirsterShield} from '../src/game/systems/bloodthirster';
import {castKarmaPlayerSkill} from '../src/game/champions/karmaPlayerCombat';
import {skillHaste} from '../src/game/systems/bootEffects';
import {KARMA_E} from '../src/game/champions/karmaShield';
test('Serpents Fang and Caulfield recipes match their displayed costs and consume components once',()=>withEngine((e,s)=>{
 s.save.level=20;s.save.gold=1500;s.save.ioniaGear={serratedDirk:true,pickaxe:1};s.save.ioniaGearStored={};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('serpentsFang',s.save)?.gold,1500);
 assert.equal(e.buyIoniaGear('serpentsFang').ok,true);assert.equal(s.save.gold,0);assert.equal(gearCount(s.save.ioniaGear,'serratedDirk'),0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,55);assert.equal(getEquippedLethality(s.save.ioniaGear),15);
 assert.equal(getGearCraftPlan('serpentsFang',{ioniaGear:{},ioniaGearStored:{}} as any)?.gold,4000);
 s.save.gold=400;s.save.ioniaGear={longSword:2};s.save.ioniaGearStored={glowingDust:1};
 assert.equal(getGearCraftPlan('caulfieldsWarhammer',s.save)?.gold,400);assert.equal(e.buyIoniaGear('caulfieldsWarhammer').ok,true);assert.equal(s.save.gold,0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,20);assert.equal(skillHaste(s.save.ioniaGear),10);
 assert.equal(getGearCraftPlan('caulfieldsWarhammer',{ioniaGear:{},ioniaGearStored:{}} as any)?.gold,2000);
}));
test('shield reaver reduces existing shield once; refreshes, expires, halves future shields (35% for ranged)',()=>{
 const t:any={};let shield=100;
 const gear={serpentsFang:true};
 assert.ok(applyShieldReaver(t,gear,'yasuo',0,k=>shield*=k));assert.equal(shield,50);assert.equal(shieldGainScale(t,0),.5);
 assert.ok(applyShieldReaver(t,gear,'yasuo',2,k=>shield*=k));assert.equal(shield,50);assert.equal(shieldReaverRemaining(t,2),3);
 assert.equal(shieldGainScale(t,5),1);
 assert.ok(applyShieldReaver(t,gear,'karma',5,k=>shield*=k));assert.equal(shield,32.5);assert.equal(shieldGainScale(t,5),.65);
 const p:any={hp:1000,maxHp:1000,shieldReaver:t.shieldReaver};
 applyLifesteal(p,{bloodthirster:true},5,100,1);assert.equal(bloodthirsterShield(p,{bloodthirster:true},5),9.75);
});
test('real hits cut champion and Bloodthirster shields before damage; repeat hit does not recut',()=>withEngine((e,s)=>{
 e.selectDevUnit('yasuo_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
 const p=s.player,b=s.enemies.find((x:any)=>x.bot);assert.ok(b);
 s.save.ioniaGear={serpentsFang:true,bloodthirster:true};b.bot.devGear.gear={serpentsFang:true,bloodthirster:true};
 p.hp=p.maxHp=1000;b.hp=b.maxHp=1000;p.invulnTimer=0;b.bot.shield=100;applyLifesteal(b,b.bot.devGear.gear,s.time,1000,1);
 assert.equal(bloodthirsterShield(b,b.bot.devGear.gear,s.time),100);
 damageEnemy(s,b,10,false,false,'Q','skill','true');assert.equal(b.bot.shield,50);assert.equal(bloodthirsterShield(b,b.bot.devGear.gear,s.time),40);
 damageEnemy(s,b,10,false,false,'Q','skill','true');assert.equal(b.bot.shield,50);assert.equal(bloodthirsterShield(b,b.bot.devGear.gear,s.time),30);
 s.yone.shield=100;p.invulnTimer=0;damageDevBotPlayer(s,b,10,'skill','Q','normal','true',false,true);assert.equal(s.yone.shield,40);
 assert.equal(buildHudSnapshot(s).shieldReaverReduction,.5);assert.equal(buildHudSnapshot(s).activeBoss?.shieldReaverReduction,.5);
}));
test('Karma E actual shield grants reduced amount when debuff is active, then normal again',()=>withEngine((e,s)=>{
 e.selectDevUnit('karma');s.dev.panelOpen=false;s.dev.noCooldown=true;s.dev.enemyAiActive=false;s.player.hp=s.player.maxHp=1000;
 // No Mantra, no prior shield.
 s.allyChampion.karmaMantraStacks=0;s.yone.shield=0;s.player.cdE=0;
 applyShieldReaver(s.player,{serpentsFang:true},'yunara',s.time);
 castKarmaPlayerSkill(s,'E');assert.equal(s.yone.shield,Math.round(1000*KARMA_E.shieldRatio*.65));
 s.time+=3;s.yone.shield=0;s.player.cdE=0;s.allyChampion.actionTimer=0;castKarmaPlayerSkill(s,'E');assert.equal(s.yone.shield,Math.round(1000*KARMA_E.shieldRatio));
}));
