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
import {resolveShieldbowHit,shieldbowAmount,shieldbowShield,shieldbowCooldown} from '../src/game/systems/shieldbow';
import {getEquippedCritChanceBonus} from '../src/game/systems/ioniaGear';
import {applyShieldReaver} from '../src/game/systems/shieldReaver';
test('Shieldbow: Pickaxe and Noonquiver plus 1700 gold, 55 AD and 25% crit',()=>withEngine((e,s)=>{
 s.save.level=20;s.save.gold=1700;s.save.ioniaGear={pickaxe:1};s.save.ioniaGearStored={noonquiver:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('shieldbow',s.save)?.gold,1700);assert.equal(e.buyIoniaGear('shieldbow').ok,true);
 assert.equal(s.save.gold,0);assert.equal(gearCount(s.save.ioniaGear,'pickaxe'),0);assert.equal(gearCount(s.save.ioniaGearStored,'noonquiver'),0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,55);assert.equal(getEquippedCritChanceBonus(s.save.ioniaGear),.25);
 assert.equal(getGearCraftPlan('shieldbow',{ioniaGear:{},ioniaGearStored:{}} as any)?.gold,4500);
 assert.equal(shopSellPrice('shieldbow'),1500);
}));
test('Lifeline triggers before critical damage, max HP ratios and caps, lasts 3s and CD 45s',()=>{
 const g={shieldbow:true},p:any={hp:650,maxHp:2000};
 assert.equal(shieldbowAmount(2000,'yasuo'),360);assert.equal(shieldbowAmount(2000,'yunara'),288);
 assert.equal(shieldbowAmount(10000,'yasuo'),450);assert.equal(shieldbowAmount(10000,'karma'),360);
 assert.equal(resolveShieldbowHit(p,g,0,50,'yasuo').granted,0);
 assert.deepEqual(resolveShieldbowHit(p,g,1,51,'yasuo'),{absorbed:51,granted:360});assert.equal(shieldbowShield(p,g,1),309);
 assert.equal(shieldbowCooldown(p,g,1),45);assert.equal(shieldbowShield(p,g,4),0);
 assert.equal(resolveShieldbowHit(p,g,4,200,'yasuo').granted,0);
 applyShieldReaver(p,{serpentsFang:true},'yasuo',46);
 assert.deepEqual(resolveShieldbowHit(p,g,46,200,'yasuo'),{absorbed:180,granted:180});
});
test('actual player and bot Shieldbow shield absorb same triggering hit before HP loss and show HUD',()=>withEngine((e,s)=>{
 e.selectDevUnit('yasuo_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
 const p=s.player,b=s.enemies.find((x:any)=>x.bot);assert.ok(b);
 s.save.ioniaGear={shieldbow:true};b.bot.devGear.gear={shieldbow:true};
 p.hp=b.hp=650;p.maxHp=b.maxHp=2000;p.invulnTimer=0;b.bot.shield=0;b.armor=0;s.yone.shield=0;
 const t=s.time;
 damageEnemy(s,b,100,false,false,'Q','skill','true');assert.equal(b.hp,650);assert.equal(shieldbowShield(b,b.bot.devGear.gear,t),260);
 assert.equal(damageDevBotPlayer(s,b,100,'skill','Bot Q','normal','true',false,true),0);
 assert.equal(p.hp,650);assert.equal(shieldbowShield(p,s.save.ioniaGear,t),260);
 const hud=buildHudSnapshot(s);assert.equal(hud.shieldbowShield,260);assert.equal(hud.shieldbowCooldown,45);assert.equal(hud.activeBoss?.shieldbowShield,260);
 p.invulnTimer=0;damageDevBotPlayer(s,b,300,'skill','Bot Q','normal','true',false,true);assert.equal(p.hp,610);assert.equal(shieldbowShield(p,s.save.ioniaGear,t),0);
 assert.equal(shieldbowCooldown(p,s.save.ioniaGear,t),45);
 e.resetDevPlayerState();assert.equal(p.shieldbow,undefined);assert.equal(b.shieldbow,undefined);
}));
