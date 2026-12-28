import {test} from 'node:test';
import assert from 'node:assert/strict';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS,getCampaignEnemyGold} from '../src/game/worldData';
import {IONIA_GEAR,ioniaGearBonus,equippedGearIds,equipIoniaGear,ownedGearCount,normalizeIoniaGearLoadout} from '../src/game/systems/ioniaGear';
import {skillHaste} from '../src/game/systems/bootEffects';
import {listShopSales} from '../src/game/systems/shopResale';
import {damageEnemy,damagePlayer,computeChampionStats,damageAfterResistance} from '../src/game/systems/combat';
import {hextechRemaining,hextechSlowScale,activeHextech,levelDamage} from '../src/game/systems/hextechItemRules';
import {tickHextechVolleys,tryBotHextech} from '../src/game/systems/hextechActive';
import {updateProjectiles} from '../src/game/systems/projectiles';
import {renderToStaticMarkup} from 'react-dom/server';
import {createElement} from 'react';
import {GameHud} from '../src/components/GameHud';
import {GameModals} from '../src/components/GameModals';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';

function withGame(dev:boolean,fn:(eng:any,s:any)=>void){
 const old={window:globalThis.window,Image:globalThis.Image},muted=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:844,innerHeight:390,addEventListener:noop,removeEventListener:noop,matchMedia:()=>({matches:false})},Image:class{}});
 soundFX.setMuted(true);
 const eng:any=new YasuoGameEngine({clientWidth:844,clientHeight:390,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{if(dev)eng.startDevMode();else eng.startNewGame();fn(eng,eng.state);}finally{eng.destroy();soundFX.setMuted(muted);Object.assign(globalThis,old);}
}
const position=(s:any,x:number,y:number)=>Object.assign(s.player,{x:x-s.player.w/2,y:y-s.player.h,vx:0,vy:0,onGround:true});
function campaignTarget(eng:any,s:any,id:string,dist=100){
 s.save.level=95;s.save.ioniaGear={[id]:true};s.recalcPlayerStats(true);eng.loadRegion('piltover_harbor');s.dev.panelOpen=false;
 const e=s.enemies[0],p=s.player;s.enemies=[e];position(s,250,715);Object.assign(e,{x:p.x+p.w/2+dist-e.w/2,y:p.y+p.h/2-e.h/2,hp:5000,maxHp:5000,armor:0,magicResist:0});s.time=10;
 return {p,e};
}
import {tickArcaneItems} from '../src/game/systems/arcaneItems';
import {oriRemaining,oriShieldRemaining,oriShieldCooldown,handRemaining,oriState,recordOriHit} from '../src/game/systems/arcaneItemRules';
import {updateDrops} from '../src/game/systems/projectiles';
import {rollHextechCore} from '../src/game/campaign/piltoverHextech';
import {rollTargonStardust} from '../src/game/campaign/targonStardust';
import {handleEnemyDeath} from '../src/game/systems/quests';
test('Viktor crafts both Arcane items for one orb each, no gold, no duplication, proper shop and bag',()=>withGame(false,(eng,s)=>{
 s.save.level=95;s.save.gold=250;s.save.firstPotionGranted=true;s.save.hextechAnomalies=2;
 eng.loadRegion('rest_piltover');const heimer=REGIONS.rest_piltover.npcs.find(n=>n.name==='Heimerdinger')!;
 position(s,heimer.x,heimer.y);assert.equal(eng.buyIoniaGear('arcaneHand').ok,false);
 eng.loadRegion('rest_zaun');const viktor=REGIONS.rest_zaun.npcs.find(n=>n.name==='Viktor')!;
 position(s,viktor.x,viktor.y);
 assert.equal(eng.buyIoniaGear('arcaneHand').ok,true);assert.equal(s.save.hextechAnomalies,1);
 assert.equal(eng.buyIoniaGear('arcaneHand').ok,false);
 assert.equal(eng.buyIoniaGear('arcaneOri').ok,true);assert.equal(s.save.hextechAnomalies,0);assert.equal(s.save.gold,250);
 assert.equal(ownedGearCount(s.save,'arcaneHand'),1);assert.equal(ownedGearCount(s.save,'arcaneOri'),1);
 assert.deepEqual(equippedGearIds(s.save.ioniaGear),['arcaneOri']);assert.equal(s.save.ioniaGearStored.arcaneHand,true);
 assert.equal(eng.actOnBag('arcaneHand','equip').ok,true);assert.deepEqual(equippedGearIds(s.save.ioniaGear),['arcaneHand']);assert.equal(s.save.ioniaGearStored.arcaneOri,true);
 assert.equal(listShopSales(s.save).some(x=>x.id==='arcaneHand'||x.id==='arcaneOri'),false);
 const hud=buildHudSnapshot(s),shop=renderToStaticMarkup(createElement(GameModals,{hud,activeModal:'NPC_MERCHANT',gameState:'PLAYING'} as any));
 assert.match(shop,/data-shop-wallet="Arcane Orb"/);assert.match(shop,/data-shop-item="arcaneHand"/);assert.match(shop,/data-shop-item="arcaneOri"/);
}));
test('hand magnet draws distant drops from current map and processes each once; boosts actual drop chances relatively',()=>withGame(false,(eng,s)=>{
 const {p,e}=campaignTarget(eng,s,'arcaneHand',100);const gold=s.save.gold;
 s.drops=[{x:1600,y:200,vx:0,vy:0,kind:'gold',amount:12,life:1},{x:1400,y:200,vx:0,vy:0,kind:'hextechCore',amount:2,life:1}];
 for(let i=0;i<180;i++)updateDrops(s,1/60);
 assert.equal(s.drops.length,0);assert.equal(s.save.gold,gold+12);assert.equal(s.save.hextechCores,2);
 const normal={isBoss:false,isDummy:false,spawnIndex:0,bot:undefined};
 assert.equal(rollHextechCore('piltover_harbor',normal,()=>.70),0);assert.equal(rollHextechCore('piltover_harbor',normal,()=>.70,1.25),6);assert.equal(rollHextechCore('piltover_harbor',normal,()=>.75,1.25),0);
 assert.equal(rollTargonStardust('targon_rakkor',normal,()=>.23),0);assert.ok(rollTargonStardust('targon_rakkor',normal,()=>.23,1.25)>0);
}));
test('hand pulls and executes only below ten percent, one kill per cooldown',()=>withGame(false,(eng,s)=>{
 const {p,e}=campaignTarget(eng,s,'arcaneHand',120);e.maxHp=100;e.hp=10;
 tickArcaneItems(s,1/60);assert.equal(p.arcaneHandFlight,undefined);
 e.hp=9;const before=s.save.totalKills;tickArcaneItems(s,1/60);assert.ok(p.arcaneHandFlight);assert.equal(handRemaining(p,s.time),5);
 for(let i=0;i<20;i++){s.time+=1/60;tickArcaneItems(s,1/60);}
 assert.equal(e.dead,true);assert.equal(s.save.totalKills,before+1);
 const e2={...e,uid:e.uid+10,dead:false,hp:9,maxHp:100,isBoss:true};s.enemies=[e2];s.time+=6;tickArcaneItems(s,1/60);assert.equal(e2.dead,false);assert.equal(p.arcaneHandFlight,undefined);
}));
test('Ori shield protects 8%, rolling damage triggers blast, then no shield during cooldown',()=>withGame(false,(eng,s)=>{
 const {p,e}=campaignTarget(eng,s,'arcaneOri',100);p.maxHp=p.hp=1000;
 p.invulnTimer=0;const taken=damagePlayer(s,100,'skill','Test','normal','true',false,false,undefined,false,e);
 assert.equal(taken,20);assert.equal(p.hp,980);assert.equal(oriShieldCooldown(p,s.time),8);assert.equal(oriShieldRemaining(p,s.time),0);
 p.invulnTimer=0;s.time+=1;damagePlayer(s,310,'skill','Test','normal','true',false,false,undefined,false,e);
 const hp=e.hp;tickArcaneItems(s,1/60);assert.equal(oriRemaining(p,s.time),16);assert.ok(p.arcaneOri.flight);
 s.time+=.3;tickArcaneItems(s,.3);assert.ok(e.hp<hp);assert.ok(e.stunTimer>=1.2);
 p.invulnTimer=0;const before=p.hp;damagePlayer(s,100,'skill','Test','normal','true',false,false,undefined,false,e);assert.equal(p.hp,before-100);
 s.time+=16;p.invulnTimer=0;const before2=p.hp;damagePlayer(s,100,'skill','Test','normal','true',false,false,undefined,false,e);assert.equal(p.hp,before2-20);
}));
test('Ori old damage expires and the shield itself does not lose champion shield resources',()=>withGame(false,(eng,s)=>{
 const {p,e}=campaignTarget(eng,s,'arcaneOri',100);p.hp=p.maxHp=1000;
 recordOriHit(p,s.save.ioniaGear,s.time,280);s.time+=7;recordOriHit(p,s.save.ioniaGear,s.time,40);
 tickArcaneItems(s,.02);assert.equal(oriRemaining(p,s.time),0);
 p.invulnTimer=0;damagePlayer(s,30,'skill','Test','normal','true',false,false,undefined,false,e);
 assert.equal(oriShieldRemaining(p,s.time),50);
 s.time+=3;assert.equal(oriShieldRemaining(p,s.time),0);
}));

test('hand gold bonus applies to real mob drop; no bonus to Targon base gold',()=>withGame(false,(eng,s)=>{
 let {e}=campaignTarget(eng,s,'arcaneHand',100);
 const base=getCampaignEnemyGold(s.save.currentRegion,e.kind,e.goldReward);
 e.hp=1;damageEnemy(s,e,1,false,false,'Test','skill','true',dead=>handleEnemyDeath(s,dead),true,{allowRandomCrit:false});
 assert.equal(s.drops.filter((d:any)=>d.kind==='gold').reduce((a:number,d:any)=>a+d.amount,0),Math.round(base*1.2));
 eng.loadRegion('targon_rakkor');e=s.enemies[0];s.drops=[];e.hp=1;
 damageEnemy(s,e,1,false,false,'Test','skill','true',dead=>handleEnemyDeath(s,dead),true,{allowRandomCrit:false});
 assert.equal(s.drops.filter((d:any)=>d.kind==='gold').length,0);
}));
test('bot Ori shield and shockwave use real damage and stun player, not shared champion shield',()=>withGame(true,(eng,s)=>{
 eng.selectDevUnit('yone_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.time=10;
 const p=s.player,e=s.enemies.find((e:any)=>e.bot);s.enemies=[e];e.bot.devGear.gear={arcaneOri:true};e.bot.shield=0;
 Object.assign(p,{x:1000,y:700-p.h,hp:5000,maxHp:5000});Object.assign(e,{x:1100,y:700-e.h,hp:1000,maxHp:1000});
 damageEnemy(s,e,100,false,false,'Test','skill','true',undefined,false,{allowRandomCrit:false});
 assert.equal(e.hp,980);assert.equal(e.bot.shield,0);assert.equal(oriShieldCooldown(e,s.time),8);
 s.time+=1;damageEnemy(s,e,310,false,false,'Test','skill','true',undefined,false,{allowRandomCrit:false});
 tickArcaneItems(s,.02);assert.equal(oriRemaining(e,s.time),16);
 const before=p.hp;p.invulnTimer=0;s.time+=.3;tickArcaneItems(s,.3);assert.ok(p.hp<before);assert.ok(s.duelStunTimer>=1);
}));

test('Dev 0s CD resets existing Arcane timers, preserves flight and real activation conditions',()=>withGame(true,(eng,s)=>{
 const {p,e}=campaignTarget(eng,s,'arcaneOri',100);p.hp=p.maxHp=1000;p.invulnTimer=0;
 eng.setDevConfig({noCooldown:false});damagePlayer(s,100,'skill','Test','normal','true',false,false,undefined,false,e);
 assert.equal(oriShieldCooldown(p,s.time),8);
 eng.setDevConfig({noCooldown:true});assert.equal(oriShieldCooldown(p,s.time),0);
 p.invulnTimer=0;const before=p.hp;damagePlayer(s,100,'skill','Test','normal','true',false,false,undefined,false,e);assert.equal(before-p.hp,20);
 p.hp=1000;p.invulnTimer=0;damagePlayer(s,400,'skill','Test','normal','true',false,false,undefined,false,e);
 tickArcaneItems(s,.02);assert.ok(p.arcaneOri.flight);assert.equal(oriRemaining(p,s.time),0);
 const flight=p.arcaneOri.flight;tickArcaneItems(s,.02);assert.equal(p.arcaneOri.flight,flight);
 s.time+=.8;tickArcaneItems(s,.8);assert.equal(p.arcaneOri.flight,undefined);
 p.invulnTimer=0;p.hp=1000;damagePlayer(s,400,'skill','Test','normal','true',false,false,undefined,false,e);
 tickArcaneItems(s,.02);assert.ok(p.arcaneOri.flight);assert.equal(buildHudSnapshot(s).oriCooldown,0);
 s.save.ioniaGear={arcaneHand:true};p.arcaneHandReadyAt=s.time+5;
 eng.setDevConfig({noCooldown:true});assert.equal(handRemaining(p,s.time),0);
 e.hp=9;e.maxHp=100;e.isBoss=false;e.isDummy=false;
 tickArcaneItems(s,.02);assert.ok(p.arcaneHandFlight);assert.equal(handRemaining(p,s.time),0);
}));


test('Ori shield flashes even if depleted immediately, and triggers on a landed hit absorbed by another shield',()=>withGame(false,(eng,s)=>{
 const {p,e}=campaignTarget(eng,s,'arcaneOri',100);p.hp=p.maxHp=1000;p.invulnTimer=0;
 damagePlayer(s,100,'skill','Test','normal','true',false,false,undefined,false,e);
 assert.equal(oriShieldRemaining(p,s.time),0);assert.ok(p.arcaneOri.shieldFlashUntil>s.time);
 assert.ok(s.floatingTexts.some((f:any)=>f.text.includes('ORI +80')));
 s.time+=9;p.invulnTimer=0;s.yone.shield=150;s.yone.shieldTimer=2;
 damagePlayer(s,50,'skill','Test','normal','true',false,false,undefined,false,e);
 assert.equal(oriShieldRemaining(p,s.time),80);assert.equal(oriShieldCooldown(p,s.time),8);
}));

import {oriOrbitPose} from '../src/game/systems/arcaneItemRules';
test('Ori orbit uses continuous projected depth with far and near sprite layers',()=>{
 const b={x:100,y:100,w:56,h:90},front=oriOrbitPose(b,Math.PI/2/2.2),back=oriOrbitPose(b,Math.PI*1.5/2.2);
 assert.equal(front.front,true);assert.equal(back.front,false);assert.ok(front.y>back.y);assert.ok(front.scale>back.scale);
 assert.ok(Math.abs(front.x-back.x)<.001);
});
