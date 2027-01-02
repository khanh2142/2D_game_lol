import {test} from 'node:test';
import assert from 'node:assert/strict';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS} from '../src/game/worldData';
import {gearCount,getGearCraftPlan,ioniaGearBonus,getEquippedLifesteal,getQuickItemSlots} from '../src/game/systems/ioniaGear';
import {shopSellPrice} from '../src/game/systems/shopResale';
import {damageEnemy,damageDevBotPlayer,knockupEnemy,knockupDuelPlayer} from '../src/game/systems/combat';
import {mercurialCooldown,mercurialImmune,mercurialUntargetable} from '../src/game/systems/mercurialState';
import {maintainMercurial,tryBotMercurial} from '../src/game/systems/mercurial';
import {isBasicTargetable,isSkillHittable} from '../src/game/systems/meleeTargeting';
import {hitEnemiesInBox} from '../src/game/champions/ionianPlayerActions';
import {applyShieldReaver} from '../src/game/systems/shieldReaver';
import {applyAtakhanRend} from '../src/game/systems/atakhanRend';
import {applyHextechSlow} from '../src/game/systems/hextechItemRules';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
function withEngine(run:(e:any,s:any)=>void){
 const before={window:globalThis.window,Image:globalThis.Image},muted=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop,matchMedia:()=>({matches:false})},Image:class{}});soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{e.startDevMode();run(e,e.state);}finally{e.destroy();soundFX.setMuted(muted);Object.assign(globalThis,before);}
}
test('Mercurial recipe consumes materials, costs 5500, grants AD/MR/lifesteal',()=>withEngine((e,s)=>{
 s.save.level=20;s.save.gold=1700;s.save.ioniaGear={pickaxe:1,bfSword:1};s.save.ioniaGearStored={vampiricScepter:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('mercurial',s.save)?.gold,1700);assert.equal(e.buyIoniaGear('mercurial').ok,true);
 assert.equal(s.save.gold,0);assert.equal(gearCount(s.save.ioniaGear,'pickaxe'),0);assert.equal(gearCount(s.save.ioniaGear,'bfSword'),0);assert.equal(gearCount(s.save.ioniaGearStored,'vampiricScepter'),0);
 assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,70);assert.equal(ioniaGearBonus(s.save.ioniaGear).magicResist,35);assert.equal(getEquippedLifesteal(s.save.ioniaGear),.10);
 assert.equal(getGearCraftPlan('mercurial',{ioniaGear:{},ioniaGearStored:{}} as any)?.gold,5500);assert.equal(shopSellPrice('mercurial'),1833);
}));
test('Mercurial keyboard use while stunned, cleanse negative marks and timers, no HP/CD reset; aimed skill still damages',()=>withEngine((e,s)=>{
 e.selectDevUnit('zed_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
 const p=s.player,b=s.enemies.find((x:any)=>x.bot);assert.ok(b);
 s.save.ioniaGear={mercurial:true};s.save.quickSlots=['mercurial',null,null,null,null,null];b.bot.devGear.gear={};s.time=10;
 p.hp=2000;p.maxHp=3000;p.cdQ=5;p.invulnTimer=0;s.duelStunTimer=2;s.duelKnockup=1;s.duelRoot=3;s.duelStunnedUntilLanding=true;s.shenTaunt={uid:b.uid,until:12};
 p.grievousUntil=12;p.cleaverShred={stacks:4,expiresAt:14};p.shieldReaver={reduction:.5,expiresAt:14};p.atakhanRend={stacks:5,expiresAt:14};
 b.bot.zed={...(b.bot.zed??{}),mark:{remaining:2,recordedDamage:500}};
 const slot=getQuickItemSlots(s.save).indexOf('mercurial');assert.equal(slot,0);e.justPressedKeys.add('Digit1');e.handleInputs(.01);
 assert.equal(p.hp,2000);assert.equal(p.cdQ,5);assert.equal(s.duelStunTimer,0);assert.equal(s.duelKnockup,0);assert.equal(s.duelRoot,0);assert.equal(s.shenTaunt,undefined);assert.equal(b.bot.zed.mark,undefined);
 assert.equal(p.grievousUntil,undefined);assert.equal(p.cleaverShred,undefined);assert.equal(p.shieldReaver,undefined);assert.equal(p.atakhanRend,undefined);
 assert.equal(mercurialCooldown(p,10),45);assert.equal(mercurialImmune(p,10.99),true);assert.equal(mercurialUntargetable(p,10.75),false);
 assert.equal(damageDevBotPlayer(s,b,100,'basic','Bot A','normal','physical',false,true),null);
 const hp=p.hp;assert.ok(damageDevBotPlayer(s,b,100,'skill','Q · projectile','normal','magic',false,true)!>0);assert.ok(p.hp<hp);
 knockupDuelPlayer(s);assert.equal(s.duelKnockup,0);applyAtakhanRend(p,s.time,5);assert.equal(p.atakhanRend,undefined);applyHextechSlow(p,s.time,.5,2,false);assert.equal(p.hextechSlow,undefined);
 applyShieldReaver(p,{serpentsFang:true},'yasuo',s.time);assert.equal(p.shieldReaver,undefined);
 s.duelRoot=1;maintainMercurial(s);assert.equal(s.duelRoot,0);
 assert.equal(e.activateQuickItem(0),false);s.time=10.8;p.invulnTimer=0;assert.ok(damageDevBotPlayer(s,b,100,'basic','Bot A','normal','physical',false,true)!>0);assert.ok(mercurialImmune(p,s.time));
 s.time=11;p.invulnTimer=0;knockupDuelPlayer(s);assert.ok(s.duelKnockup>0);assert.equal(buildHudSnapshot(s).mercurialCooldown,44);
}));
test('bots react to control; cannot lock or basic-hit, AoE connects during immune window; no new CC',()=>withEngine((e,s)=>{
 e.selectDevUnit('yasuo_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
 const p=s.player,b=s.enemies.find((x:any)=>x.bot);assert.ok(b);s.save.ioniaGear={};b.bot.devGear.gear={mercurial:true};
 b.hp=b.maxHp=3000;b.bot.shield=0;b.armor=0;s.time=10;b.stunTimer=2;b.zedMark={remaining:2,recordedDamage:123};
 assert.equal(tryBotMercurial(s,b),true);assert.equal(b.stunTimer,0);assert.equal(b.zedMark,undefined);assert.equal(isBasicTargetable(s,b),false);assert.equal(isSkillHittable(s,b),true);
 const hp=b.hp;assert.equal(damageEnemy(s,b,100,false,false,'Đánh','basic','physical'),0);assert.equal(b.hp,hp);
 hitEnemiesInBox(s,b.x-5,b.x+b.w+5,b.y-5,b.y+b.h+5,100,'Q vùng','physical','skill',{knockup:true,ireliaMark:true,stunSec:1});
 assert.ok(b.hp<hp);assert.equal(b.airborneTimer,0);assert.equal(b.stunTimer,0);assert.equal(b.ireliaMarkTimer,0);knockupEnemy(s,b);assert.equal(b.airborneTimer,0);
 assert.equal(buildHudSnapshot(s).activeBoss?.mercurialCooldown,45);assert.equal(tryBotMercurial(s,b),false);
 s.time=10.8;assert.equal(isBasicTargetable(s,b),true);assert.equal(mercurialImmune(b,s.time),true);s.time=11;knockupEnemy(s,b);assert.ok(b.airborneTimer>0);
}));

import {updateProjectiles} from '../src/game/systems/projectiles';
test('actual skill projectile crosses protected player and damages while basic bolt does not',()=>withEngine((e,s)=>{
 e.selectDevUnit('yasuo_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
 const p=s.player,b=s.enemies.find((x:any)=>x.bot);assert.ok(b);s.save.ioniaGear={mercurial:true};b.bot.devGear.gear={};s.save.quickSlots=['mercurial',null,null,null,null,null];s.time=10;p.hp=p.maxHp=3000;p.invulnTimer=0;
 assert.equal(e.activateQuickItem(0),true);const projectile=(skill:boolean)=>({x:p.x+p.w/2,y:p.y+p.h/2,vx:0,vy:0,radius:12,damage:100,damageKind:'magic',color:'#fff',fromPlayer:false,owner:b,life:1,style:'orb',isSkill:skill,sourceName:'Projectile'});
 const hp=p.hp;s.projectiles=[projectile(false)];updateProjectiles(s,.01);assert.equal(p.hp,hp);s.projectiles=[projectile(true)];updateProjectiles(s,.01);assert.ok(p.hp<hp);
}));
