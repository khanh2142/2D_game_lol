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

import {sterakBonusAttack,sterakShieldAmount,sterakRemaining,shieldbowCooldown,shieldbowShield,resolveShieldbowHit,clearUnequippedLifeline} from '../src/game/systems/shieldbow';
import {crowdControlScale} from '../src/game/systems/bootEffects';
import {computeChampionStats,damageEnemy,damageDevBotPlayer} from '../src/game/systems/combat';
import {changePracticeGear,legalPracticeGear} from '../src/game/systems/practiceMode';
import {isIoniaGearEquipped,equippedGearIds,normalizeIoniaGearLoadout} from '../src/game/systems/ioniaGear';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
import {applyShieldReaver} from '../src/game/systems/shieldReaver';
test('Sterak recipe costs 5000g, 450 HP, no flat AD, 50% base AD up to 100',()=>withEngine((e,s)=>{
 s.save.level=30;s.save.gold=2000;s.save.ioniaGear={pickaxe:1,tunneler:1};s.save.ioniaGearStored={rubyCrystal:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('sterak',s.save)?.gold,2000);assert.equal(e.buyIoniaGear('sterak').ok,true);
 assert.equal(s.save.gold,0);assert.equal(gearCount(s.save.ioniaGear,'pickaxe'),0);assert.equal(gearCount(s.save.ioniaGear,'tunneler'),0);assert.equal(gearCount(s.save.ioniaGearStored,'rubyCrystal'),0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,450);assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,0);
 assert.equal(computeChampionStats(30,'yasuo',s.save.ioniaGear).attack,221);
 assert.equal(computeChampionStats(30,'yasuo',{sterak:true,longSword:1}).attack,236);
 assert.equal(computeChampionStats(100,'yasuo',{sterak:true}).attack,457);
 assert.equal(getGearCraftPlan('sterak',{ioniaGear:{},ioniaGearStored:{}} as any)?.gold,5000);assert.equal(shopSellPrice('sterak'),1666);
}));
test('Sterak lifeline shield on threshold, lasts after broken shield tenacity, common cooldown survives changing item',()=>{
 const g={sterak:true},p:any={hp:650,maxHp:2000};assert.equal(sterakShieldAmount(2000,'yasuo'),400);assert.equal(sterakShieldAmount(2000,'yunara'),320);
 assert.equal(sterakShieldAmount(10000,'yasuo'),650);assert.equal(sterakShieldAmount(10000,'karma'),520);
 assert.equal(crowdControlScale(g,p,0),.8);assert.equal(resolveShieldbowHit(p,g,0,50,'yasuo').granted,0);
 assert.deepEqual(resolveShieldbowHit(p,g,1,500,'yasuo'),{absorbed:400,granted:400});assert.equal(shieldbowShield(p,g,1),0);assert.equal(sterakRemaining(p,g,1),3);assert.equal(crowdControlScale(g,p,1),.5);
 assert.equal(crowdControlScale(g,p,4),.8);assert.equal(shieldbowCooldown(p,g,4),42);
 clearUnequippedLifeline(p,{shieldbow:true});assert.equal(resolveShieldbowHit(p,{shieldbow:true},5,100,'yasuo').granted,0);assert.equal(shieldbowCooldown(p,{shieldbow:true},5),41);
 applyShieldReaver(p,{serpentsFang:true},'yasuo',46);assert.deepEqual(resolveShieldbowHit(p,g,46,100,'yasuo'),{absorbed:100,granted:200});
});
test('Cứu Nguy shared slot: campaign bag swaps one equipped item, custom practice sanitizes both',()=>withEngine((e,s)=>{
 s.save.level=30;s.save.gold=5000;s.save.ioniaGear={shieldbow:true};s.save.ioniaGearStored={};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const p=s.player,npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(p,{x:npc.x-p.w/2,y:npc.y-p.h,onGround:true,hp:650,maxHp:2000});s.time=10;
 resolveShieldbowHit(p,s.save.ioniaGear,10,100,'yasuo');
 const bought=e.buyIoniaGear('sterak');assert.equal(bought.ok,true,bought.message);assert.equal(isIoniaGearEquipped(s.save.ioniaGear,'sterak'),true,JSON.stringify(s.save.ioniaGear));assert.equal(isIoniaGearEquipped(s.save.ioniaGear,'shieldbow'),false);assert.equal(gearCount(s.save.ioniaGearStored,'shieldbow'),1);
 assert.equal(shieldbowCooldown(p,s.save.ioniaGear,10),45);assert.equal(shieldbowShield(p,s.save.ioniaGear,10),0);
 assert.equal(e.actOnBag('shieldbow','equip').ok,true);assert.equal(isIoniaGearEquipped(s.save.ioniaGear,'sterak'),false);assert.equal(gearCount(s.save.ioniaGearStored,'sterak'),1);assert.equal(shieldbowCooldown(p,s.save.ioniaGear,10),45);
 const custom=changePracticeGear({shieldbow:true},'sterak',30);assert.equal(equippedGearIds(custom).filter(id=>id==='sterak'||id==='shieldbow').length,1);
 const loaded=legalPracticeGear({shieldbow:true,sterak:true},30);assert.equal(equippedGearIds(loaded).filter(id=>id==='sterak'||id==='shieldbow').length,1);
}));
test('player and bot shield triggers absorb same hit; HUD tenacity window independent of shield',()=>withEngine((e,s)=>{
 e.selectDevUnit('yasuo_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
 const p=s.player,b=s.enemies.find((x:any)=>x.bot);assert.ok(b);s.save.ioniaGear={sterak:true};b.bot.devGear.gear={sterak:true};
 p.hp=b.hp=650;p.maxHp=b.maxHp=2000;p.invulnTimer=0;b.bot.shield=0;b.armor=0;s.yone.shield=0;s.time=10;
 damageEnemy(s,b,100,false,false,'Q','skill','true');assert.equal(b.hp,650);assert.equal(shieldbowShield(b,b.bot.devGear.gear,10),300);
 assert.equal(damageDevBotPlayer(s,b,100,'skill','Bot Q','normal','true',false,true),0);assert.equal(p.hp,650);assert.equal(shieldbowShield(p,s.save.ioniaGear,10),300);
 const hud=buildHudSnapshot(s);assert.equal(hud.sterakRemaining,3);assert.equal(hud.sterakCooldown,45);assert.equal(hud.activeBoss?.sterakRemaining,3);assert.equal(crowdControlScale(s.save.ioniaGear,p,10),.5);
}));
