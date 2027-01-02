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

import {recordShojinHit,shojinSkillScale,shojinStacks,tickShojin} from '../src/game/systems/shojin';
import {skillHaste,skillCooldownScale} from '../src/game/systems/bootEffects';
import {botSkillCooldownScale} from '../src/game/systems/devBotGear';
import {damageEnemy,damageDevBotPlayer} from '../src/game/systems/combat';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
test('Shojin costs 4500g with recipe, 45 AD and 400 HP',()=>withEngine((e,s)=>{
 s.save.level=20;s.save.gold=1500;s.save.ioniaGear={pickaxe:1,tunneler:1};s.save.ioniaGearStored={rubyCrystal:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('shojin',s.save)?.gold,1500);assert.equal(e.buyIoniaGear('shojin').ok,true);
 assert.equal(s.save.gold,0);assert.equal(gearCount(s.save.ioniaGear,'pickaxe'),0);assert.equal(gearCount(s.save.ioniaGear,'tunneler'),0);assert.equal(gearCount(s.save.ioniaGearStored,'rubyCrystal'),0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,45);assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,400);
 assert.equal(getGearCraftPlan('shojin',{ioniaGear:{},ioniaGearStored:{}} as any)?.gold,4500);assert.equal(shopSellPrice('shojin'),1500);
 recordShojinHit(s.player,s.save.ioniaGear,s.time,true);assert.equal(e.actOnBag('shojin','unequip').ok,true);assert.equal(s.player.shojin,undefined);
}));
test('Shojin haste refresh and independent skill stacks capped at 4, AoE throttle, expire',()=>{
 const a:any={},g={shojin:true};assert.equal(skillHaste(g,a),0);
 recordShojinHit(a,g,0,false);assert.equal(skillHaste(g,a),15);assert.equal(shojinStacks(a,g),0);assert.equal(skillCooldownScale(g,a),100/115);
 recordShojinHit(a,g,.1,true);recordShojinHit(a,g,.1,true);assert.equal(shojinStacks(a,g),1);
 for(const t of [.4,.7,1,1.3])recordShojinHit(a,g,t,true);assert.equal(shojinStacks(a,g),4);assert.equal(shojinSkillScale(a,g),1.12);
 tickShojin(a,g,2);recordShojinHit(a,g,3.3,false);tickShojin(a,g,1);assert.equal(shojinStacks(a,g),0);assert.equal(skillHaste(g,a),15);
 tickShojin(a,g,2);assert.equal(a.shojin,undefined);
});
test('real damage: player and bot stack on skill hits, not basics/procs, dynamic cooldown and HUD',()=>withEngine((e,s)=>{
 e.selectDevUnit('yasuo_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
 const p=s.player,b=s.enemies.find((x:any)=>x.bot);assert.ok(b);
 s.save.ioniaGear={shojin:true};b.bot.devGear.gear={shojin:true};
 p.hp=b.hp=p.maxHp=b.maxHp=100000;p.invulnTimer=0;b.bot.shield=0;b.armor=0;s.yone.shield=0;
 const hit=(label:string,type:'basic'|'skill'='skill',itemActive=false)=>damageEnemy(s,b,100,false,false,label,type,'physical',undefined,false,{allowRandomCrit:false,itemActive});
 const first=hit('Q');s.time+=.3;const second=hit('W');assert.ok(second>first);assert.equal(shojinStacks(p,s.save.ioniaGear),2);
 s.time+=.3;hit('Đánh','basic');assert.equal(shojinStacks(p,s.save.ioniaGear),2);
 s.time+=.3;hit('Item','skill',true);assert.equal(shojinStacks(p,s.save.ioniaGear),2);
 p.invulnTimer=0;const botFirst=damageDevBotPlayer(s,b,100,'skill','Bot Q','normal','physical',false,true);s.time+=.3;
 p.invulnTimer=0;const botSecond=damageDevBotPlayer(s,b,100,'skill','Bot W','normal','physical',false,true);
 assert.ok(botSecond!>botFirst!);assert.equal(shojinStacks(b,b.bot.devGear.gear),2);
 assert.equal(botSkillCooldownScale(b),100/115);
 const hud=buildHudSnapshot(s);assert.equal(hud.shojinStacks,2);assert.equal(hud.skillHaste,15);assert.equal(hud.activeBoss?.shojinStacks,2);
 e.resetDevPlayerState();assert.equal(p.shojin,undefined);assert.equal(b.shojin,undefined);
}));
