import {test} from 'node:test';
import assert from 'node:assert/strict';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS} from '../src/game/worldData';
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
const gearIds=['hextechGunblade','hextechGlp','hextechRevolver','hextechProtobelt','hextechAlternator'] as const;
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
 const e=s.enemies[0],p=s.player;s.enemies=[e];position(s,250,715);p.facing=1;Object.assign(e,{x:p.x+p.w/2+dist-e.w/2,y:p.y+p.h/2-e.h/2,hp:5000,maxHp:5000,armor:0,magicResist:0});s.time=10;
 return {p,e};
}
test('Heimerdinger owns all five Hextech recipes, no duplicate or gold purchase, one slot and saved old items',()=>withGame(false,(eng,s)=>{
 s.save.level=95;s.save.gold=250;s.save.firstPotionGranted=true;s.save.hextechCores=1100;eng.loadRegion('rest_piltover');
 const heimer=REGIONS.rest_piltover.npcs.find(n=>n.name==='Heimerdinger')!;
 const jayce=REGIONS.rest_piltover.npcs.find(n=>n.name==='Jayce')!;
 position(s,jayce.x,jayce.y);assert.equal(eng.buyIoniaGear('hextechGunblade').ok,false);
 position(s,heimer.x,heimer.y);
 for(const id of gearIds){assert.equal(IONIA_GEAR[id].merchant,'merchant_arelia');assert.equal(eng.buyIoniaGear(id).ok,true);assert.deepEqual(equippedGearIds(s.save.ioniaGear),[id]);}
 assert.equal(s.save.gold,250);assert.equal(s.save.hextechCores,0);for(const id of gearIds)assert.equal(ownedGearCount(s.save,id),1);
 assert.equal(eng.buyIoniaGear('hextechGunblade').ok,false);assert.ok(!listShopSales(s.save).some(x=>gearIds.includes(x.id as any)));
 const hud=buildHudSnapshot(s);
 const shop=renderToStaticMarkup(createElement(GameModals,{hud,activeModal:'NPC_MERCHANT',gameState:'PLAYING'} as any));for(const id of gearIds)assert.ok(shop.includes('data-shop-item="'+id+'"'));
}));
test('Hextech stats and Mana are real and mutually exclusive; equip never fills the extra mana',()=>withGame(true,(eng,s)=>{
 const gb=ioniaGearBonus({hextechGunblade:true});assert.equal(gb.attack,45);assert.equal(gb.magicPower,90);assert.equal(gb.omnivamp,.15);
 assert.equal(ioniaGearBonus({hextechProtobelt:true}).maxHp,300);assert.equal(skillHaste({hextechGlp:true}),10);
 eng.selectDevUnit('karma');s.save.ioniaGear={};s.recalcPlayerStats(true);const before=s.player.resource.max;
 s.save.ioniaGear={hextechGlp:true};s.recalcPlayerStats(false);assert.equal(s.player.resource.max,before+600);assert.equal(s.player.resource.current,before);
 eng.selectDevUnit('shen');s.save.ioniaGear={hextechGlp:true};s.recalcPlayerStats(true);assert.equal(s.player.resource.max,100);
 const gear={ioniaGear:{hextechGunblade:true,hextechGlp:true},ioniaGearStored:{}};normalizeIoniaGearLoadout(gear);assert.equal(equippedGearIds(gear.ioniaGear).length,1);
}));
test('Gunblade player active targets within 350px, uses bonus AD and total AP, applies slow and shared 10s cooldown',()=>withGame(false,(eng,s)=>{
 const {p,e}=campaignTarget(eng,s,'hextechGunblade',100);
 const stats=computeChampionStats(s.save.level,s.getChampion(),s.save.ioniaGear);const raw=Math.round(253+.3*45+.3*stats.magicPower);
 p.hp=p.maxHp-1000;const before=p.hp,hp=e.hp;
 assert.equal(eng.activateHextechItem(),true);assert.equal(hp-e.hp,raw);assert.ok(p.hp>before);
 assert.equal(hextechSlowScale(e,10),.6);assert.equal(hextechSlowScale(e,12),1);
 assert.equal(hextechRemaining(p,10),10);
 s.save.ioniaGear={hextechGlp:true};assert.equal(eng.activateHextechItem(),false);
 s.time=20;s.save.ioniaGear={hextechGunblade:true};e.x=p.x+p.w/2+351-e.w/2;
 assert.equal(eng.activateHextechItem(),false);assert.equal(hextechRemaining(p,20),0);
 const h=renderToStaticMarkup(createElement(GameHud,{hud:buildHudSnapshot(s),onActivateQuickItem:()=>{}} as any));assert.match(h,/data-hextech-status="hextechGunblade"/);assert.match(h,/data-skill-hotkey="1"/);
}));
test('GLP launches exactly five delayed bolts; a shared cast hits each enemy once and slows with 2s linear decay',()=>withGame(false,(eng,s)=>{
 const {p,e}=campaignTarget(eng,s,'hextechGlp',140);
 assert.equal(eng.activateHextechItem(),true);assert.equal(hextechRemaining(p,10),20);
 s.time=10.24;tickHextechVolleys(s);assert.equal(s.projectiles.length,0);
 s.time=10.25;tickHextechVolleys(s);assert.equal(s.projectiles.length,1);
 s.time=10.45;tickHextechVolleys(s);assert.equal(s.projectiles.length,5);
 const raw=Math.round(200+.2*computeChampionStats(s.save.level,s.getChampion(),s.save.ioniaGear).magicPower),hp=e.hp;
 for(const shot of s.projectiles)Object.assign(shot,{x:e.x+e.w/2,y:e.y+e.h/2,vx:0,vy:0});
 updateProjectiles(s,1/60);assert.equal(hp-e.hp,raw);assert.ok(Math.abs(hextechSlowScale(e,s.time)-.35)<1e-8);
 assert.ok(Math.abs(hextechSlowScale(e,s.time+1)-.675)<1e-8);assert.equal(hextechSlowScale(e,s.time+2),1);
}));
test('Revolver and Alternator proc once on their proper hit types, magic separate from physical, shared CD',()=>withGame(false,(eng,s)=>{
 const {p,e}=campaignTarget(eng,s,'hextechRevolver',40);
 let before=e.hp;damageEnemy(s,e,100,false,false,'skill','skill','physical',undefined,false,{allowRandomCrit:false});assert.equal(before-e.hp,100);
 before=e.hp;damageEnemy(s,e,100,false,false,'basic','basic','physical',undefined,false,{allowRandomCrit:false});assert.equal(before-e.hp,225);assert.equal(hextechRemaining(p,10),20);
 s.save.ioniaGear={hextechAlternator:true};before=e.hp;damageEnemy(s,e,100,false,false,'skill','skill','physical',undefined,false,{allowRandomCrit:false});assert.equal(before-e.hp,100);
 s.time=30;before=e.hp;damageEnemy(s,e,100,false,false,'skill','skill','physical',undefined,false,{allowRandomCrit:false});assert.equal(before-e.hp,165);assert.equal(hextechRemaining(p,30),20);
}));
test('Protobelt visibly dashes before launching its seven rockets; path damage only once and repeat rockets deal 10%',()=>withGame(false,(eng,s)=>{
 const {p,e}=campaignTarget(eng,s,'hextechProtobelt',65);p.basicAttackCooldown=1;
 const start=p.x,raw=Math.round(150+.25*computeChampionStats(s.save.level,s.getChampion(),s.save.ioniaGear).magicPower),hp=e.hp;
 assert.equal(eng.activateHextechItem(),true);assert.equal(p.x,start);assert.equal(p.basicAttackCooldown,1);assert.equal(hextechRemaining(p,10),20);assert.equal(s.projectiles.length,0);assert.equal(e.hp,hp);
 s.time=10.09;tickHextechVolleys(s);assert.ok(p.x>start&&p.x<start+140);assert.equal(s.projectiles.length,0);assert.equal(hp-e.hp,raw);
 s.time=10.18;tickHextechVolleys(s);assert.ok(Math.abs(p.x-start-140)<1e-6);assert.equal(p.basicAttackCooldown,0);assert.equal(hp-e.hp,raw);assert.equal(s.projectiles.length,7);
 assert.equal(new Set(s.projectiles.map((shot:any)=>shot.vy)).size,7);assert.ok(s.projectiles.every((shot:any)=>shot.x>=p.x+p.w/2));
 const before=e.hp;for(const shot of s.projectiles)Object.assign(shot,{x:e.x+e.w/2,y:e.y+e.h/2,vx:0,vy:0});
 updateProjectiles(s,1/60);assert.equal(before-e.hp,7*Math.round((150+.25*computeChampionStats(s.save.level,s.getChampion(),s.save.ioniaGear).magicPower)*.1));
}));
test('Bot Hextech real cooldown and item proc, no player manual active required',()=>withGame(true,(eng,s)=>{
 eng.selectDevUnit('yone_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.time=10;
 const p=s.player,e=s.enemies.find((e:any)=>e.bot);s.enemies=[e];e.bot.devGear.gear={hextechGunblade:true};p.invulnTimer=0;
 Object.assign(p,{x:1000,y:700-p.h,hp:5000,maxHp:5000});Object.assign(e,{x:1100,y:700-e.h});
 tryBotHextech(s,e);assert.equal(hextechRemaining(e,10),10);assert.ok(s.dev.damageLogs.some((hit:any)=>hit.sourceName.includes('Kiếm Súng Hextech')&&(hit.hpDamage>0||hit.shieldAbsorbed>0)));assert.equal(hextechSlowScale(p,10),.6);
 s.time=20;e.bot.devGear.gear={hextechRevolver:true};p.invulnTimer=0;
 damagePlayer(s,100,'basic','Yone','normal','physical',false,false,undefined,false,e);
 assert.equal(hextechRemaining(e,20),20);
}));

import {nearbyShopModal} from '../src/game/systems/liveShopModal';
test('Dev bag and both real NPC shops expose all seven material items; test equip updates stats without charging',()=>withGame(true,(eng,s)=>{
 const ids=[...gearIds,'arcaneHand','arcaneOri'] as const;
 const hud=buildHudSnapshot(s);
 const bag=renderToStaticMarkup(createElement(GameModals,{hud,activeModal:'PLAYER_STATS',gameState:'PLAYING'} as any));
 for(const id of ids){assert.equal(ownedGearCount(s.save,id),1);assert.ok(bag.includes('data-item-tooltip="'+id+'"'),id+' in Dev bag');}
 const prevGold=s.save.gold;
 for(const [region,npc,items] of [['rest_piltover','Heimerdinger',gearIds],['rest_zaun','Viktor',['arcaneHand','arcaneOri']]] as const){
  eng.loadRegion(region);const n=REGIONS[region].npcs.find(n=>n.name===npc)!;position(s,n.x,n.y);
  assert.equal(nearbyShopModal(eng),'NPC_MERCHANT');
  const shop=renderToStaticMarkup(createElement(GameModals,{hud:buildHudSnapshot(s),activeModal:'NPC_MERCHANT',gameState:'PLAYING'} as any));
  for(const id of items)assert.ok(shop.includes('data-shop-item="'+id+'"'),id+' in Dev NPC shop');
  assert.match(shop,/Dev · thử miễn phí/);
 }
 eng.selectDevUnit('karma');s.save.ioniaGear={};s.recalcPlayerStats(true);
 const base=s.player.resource.max;
 assert.equal(eng.actOnBag('hextechGlp','equip').ok,true);
 assert.equal(s.player.resource.max,base+600);
 assert.equal(eng.actOnBag('hextechGlp','unequip').ok,true);
 assert.equal(s.player.resource.max,base);
 eng.loadRegion('rest_piltover');const n=REGIONS.rest_piltover.npcs.find(n=>n.name==='Heimerdinger')!;position(s,n.x,n.y);
 s.save.ioniaGearStored.hextechGunblade=false;assert.equal(eng.buyIoniaGear('hextechGunblade').ok,true);
 assert.equal(s.save.hextechCores,0);assert.equal(s.save.hextechAnomalies,0);assert.equal(s.save.gold,prevGold);
}));

test('six stable slots on desktop/mobile show numbers only on manual items, cooldown and status separate',()=>withGame(false,(eng,s)=>{
 const render=()=>renderToStaticMarkup(createElement(GameHud,{hud:buildHudSnapshot(s),onActivateQuickItem:()=>{}} as any));
 for(const width of [844,710]){
  window.innerWidth=width;
  for(const id of gearIds){
   s.save.ioniaGear={[id]:true};s.save.quickSlots=[null,null,null,null,null,id];const html=render(),manual=id!=='hextechRevolver'&&id!=='hextechAlternator';
   assert.match(html,new RegExp('<span data-hextech-status="'+id+'"'));
   assert.equal([...html.matchAll(/data-quick-item-state=/g)].length,6);
   assert.equal([...html.matchAll(/data-skill-hotkey="[1-6]"/g)].length,manual?1:0);
   assert.doesNotMatch(html,/button[^>]*data-hextech-status/);
   assert.equal(/data-skill-hotkey="6" data-quick-item-state="ready"/.test(html),manual);
   if(!manual)assert.match(html,/data-quick-item-state="passive" data-quick-item-index="6" role="img"/);
   if(manual){s.player.hextechReadyAt=s.time+5;s.player.hextechCooldownMax=20;assert.match(render(),/data-skill-hotkey="6" data-quick-item-state="cooldown" disabled=""/);s.player.hextechReadyAt=undefined;}
  }
 }
 const {p,e}=campaignTarget(eng,s,'hextechGunblade',100),before=e.hp;s.save.quickSlots=[null,null,null,null,null,'hextechGunblade'];
 eng.handleKeyDown({code:'Digit6',preventDefault(){}});
 eng.update(1/60);assert.ok(e.hp<before);assert.ok(hextechRemaining(p,s.time)>0);
}));

test('Dev 0s CD clears existing Hextech cooldown and allows repeat active/passive use only for player',()=>withGame(true,(eng,s)=>{
 const {p,e}=campaignTarget(eng,s,'hextechGunblade',100);
 eng.setDevConfig({noCooldown:false});
 assert.equal(eng.activateHextechItem(),true);assert.equal(hextechRemaining(p,s.time),10);
 eng.setDevConfig({noCooldown:true});
 assert.equal(buildHudSnapshot(s).hextechCooldown,0);
 assert.equal(eng.activateHextechItem(),true);assert.equal(eng.activateHextechItem(),true);
 for(const width of [844,710]){
  window.innerWidth=width;
  const html=renderToStaticMarkup(createElement(GameHud,{hud:buildHudSnapshot(s),onActivateQuickItem:()=>{}} as any));
  assert.doesNotMatch(html,/data-skill-hotkey="1" data-quick-item-state="[^"]+" disabled=""/);
 }
 for(const id of ['hextechGlp','hextechProtobelt']){
  s.save.ioniaGear={[id]:true};
  assert.equal(eng.activateHextechItem(),true);assert.equal(hextechRemaining(p,s.time),0);
  assert.equal(eng.activateHextechItem(),false,'do not overwrite unfinished volley');
  s.time+=.5;tickHextechVolleys(s);
  assert.equal(eng.activateHextechItem(),true);s.time+=.5;tickHextechVolleys(s);
 }
 for(const id of ['hextechRevolver','hextechAlternator']){
  s.save.ioniaGear={[id]:true};
  for(let i=0;i<2;i++){e.hp=5000;damageEnemy(s,e,100,false,false,'Test','basic','physical',undefined,false,{allowRandomCrit:false});assert.equal(5000-e.hp,id==='hextechRevolver'?225:165);assert.equal(hextechRemaining(p,s.time),0);}
 }
 eng.setDevConfig({noCooldown:false});s.save.ioniaGear={hextechAlternator:true};
 damageEnemy(s,e,100,false,false,'Test','basic','physical',undefined,false,{allowRandomCrit:false});assert.equal(hextechRemaining(p,s.time),20);
}));

test('Protobelt interrupted during dash never launches rockets; bot also moves before firing',()=>withGame(true,(eng,s)=>{
 const {p,e}=campaignTarget(eng,s,'hextechProtobelt',100);
 assert.equal(eng.activateHextechItem(),true);s.time+=.06;tickHextechVolleys(s);const pos=p.x;
 s.duelStunTimer=1;s.time+=.06;tickHextechVolleys(s);assert.equal(p.x,pos);assert.equal(s.projectiles.length,0);assert.equal(p.hextechVolley,undefined);
 s.duelStunTimer=0;eng.selectDevUnit('yone_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.time=15;
 const bot=s.enemies.find((e:any)=>e.bot);s.enemies=[bot];bot.bot.devGear.gear={hextechProtobelt:true};bot.bot.action=null;
 Object.assign(p,{x:1000,y:700-p.h,hp:5000,maxHp:5000,invulnTimer:0});Object.assign(bot,{x:1250,y:700-bot.h,onGround:false});
 const start=bot.x;tryBotHextech(s,bot);assert.equal(bot.x,start);assert.equal(s.projectiles.length,0);
 s.time+=.09;tickHextechVolleys(s);assert.ok(bot.x<start);assert.equal(s.projectiles.length,0);
 s.time+=.10;tickHextechVolleys(s);assert.equal(s.projectiles.length,7);assert.ok(s.projectiles.every((shot:any)=>shot.owner===bot&&shot.vx<0));
}));


test('manual Hextech follows player facing even with enemies behind; passives are unchanged',()=>withGame(false,(eng,s)=>{
 const {p,e}=campaignTarget(eng,s,'hextechGunblade',100);p.facing=-1;
 assert.equal(eng.activateHextechItem(),false);p.facing=1;assert.equal(eng.activateHextechItem(),true);
 p.hextechReadyAt=s.time;p.facing=-1;s.save.ioniaGear={hextechGlp:true};
 assert.equal(eng.activateHextechItem(),true);s.time+=.5;tickHextechVolleys(s);
 assert.equal(s.projectiles.length,5);assert.ok(s.projectiles.every((shot:any)=>shot.vx<0));assert.equal(p.facing,-1);
 p.hextechReadyAt=s.time;s.projectiles=[];s.save.ioniaGear={hextechProtobelt:true};const from=p.x;
 assert.equal(eng.activateHextechItem(),true);s.time+=.2;tickHextechVolleys(s);assert.ok(p.x<from);assert.equal(s.projectiles.length,7);assert.ok(s.projectiles.every((shot:any)=>shot.vx<0));
}));

test('a locked target turns the player before manual Hextech but the projectile fan stays horizontal',()=>withGame(false,(eng,s)=>{
 const {p,e}=campaignTarget(eng,s,'hextechGlp',100);
 s.cameraX=0;s.cameraY=350;s.rangedBasicTargetUid=e.uid;p.facing=-1;
 assert.equal(eng.activateHextechItem(),true);assert.equal(p.facing,1);
 s.time+=.5;tickHextechVolleys(s);assert.equal(s.projectiles.length,5);assert.ok(s.projectiles.every((shot:any)=>shot.vx>0));assert.equal(s.projectiles[2].vy,0);
 p.hextechReadyAt=s.time;s.projectiles=[];s.save.ioniaGear={hextechProtobelt:true};p.facing=-1;const from=p.x;
 assert.equal(eng.activateHextechItem(),true);assert.equal(p.facing,1);s.time+=.2;tickHextechVolleys(s);assert.ok(p.x>from);assert.ok(s.projectiles.every((shot:any)=>shot.vx>0));
}));

import {getQuickItemSlots,bindQuickPotion,equippedGearCount} from '../src/game/systems/ioniaGear';
test('six general slots plus boots, bound potion stacks consume one slot; direct bag use works with full gear',()=>withGame(false,(eng,s)=>{
 s.save.level=30;s.save.hpPotions=4;s.save.manaPotions=3;s.save.firstPotionGranted=true;
 s.save.ioniaGear={longSword:6,boots:true};s.save.ioniaGearStored={};s.save.quickSlots=undefined;s.recalcPlayerStats(true);
 eng.loadRegion('ionia_village');s.enemies=[];s.player.hp=s.player.maxHp-200;
 assert.equal(equippedGearCount(s.save.ioniaGear),7);assert.equal(getQuickItemSlots(s.save).length,6);
 assert.equal(eng.actOnBag('hp','equip').ok,false);assert.equal(eng.activateQuickItem(0),false);assert.equal(s.save.hpPotions,4);
 assert.equal(eng.actOnBag('hp','use').ok,true);assert.equal(s.save.hpPotions,3);
 assert.equal(eng.actOnBag('longSword','unequip',4).ok,true);assert.equal(getQuickItemSlots(s.save)[4],null);
 assert.equal(eng.actOnBag('hp','equip',4).ok,true);assert.equal(getQuickItemSlots(s.save)[4],'hp');
 assert.equal(eng.actOnBag('longSword','equip').ok,false);
 s.player.hpPotionCooldown=0;const before=s.save.hpPotions;eng.handleKeyDown({code:'Digit5',preventDefault(){}});eng.update(1/60);
 assert.equal(s.save.hpPotions,before-1);assert.equal(getQuickItemSlots(s.save)[4],'hp');
 assert.equal(eng.actOnBag('hp','unequip',4).ok,true);assert.equal(getQuickItemSlots(s.save)[4],null);
 assert.equal(eng.actOnBag('longSword','equip',4).ok,true);assert.equal(getQuickItemSlots(s.save)[4],'longSword');assert.equal(equippedGearCount(s.save.ioniaGear),7);
}));
test('mana must be assigned to use a numbered slot; consumes directly from bag without one and hotkeys stay put',()=>withGame(true,(eng,s)=>{
 eng.selectDevUnit('karma');s.dev.panelOpen=false;s.enemies=[];s.save.ioniaGear={};s.save.quickSlots=undefined;s.save.manaPotions=5;s.recalcPlayerStats(true);s.player.resource.current=0;
 assert.equal(eng.activateQuickItem(1),false);assert.equal(s.save.manaPotions,5);
 assert.equal(eng.actOnBag('mp','use').ok,true);assert.equal(s.save.manaPotions,4);
 s.player.manaPotionCooldown=0;assert.equal(eng.actOnBag('mp','equip',5).ok,true);assert.equal(eng.activateQuickItem(5),true);assert.equal(s.save.manaPotions,3);
 assert.equal(getQuickItemSlots(s.save)[5],'mp');
 assert.equal(eng.actOnBag('hp','equip',0).ok,true);assert.equal(getQuickItemSlots(s.save)[5],'mp');
 assert.equal(eng.actOnBag('oldBook','equip',2).ok,true);assert.deepEqual(getQuickItemSlots(s.save),['hp',null,'oldBook',null,null,'mp']);
 assert.equal(eng.actOnBag('oldBook','unequip',2).ok,true);assert.deepEqual(getQuickItemSlots(s.save),['hp',null,null,null,null,'mp']);
}));

test('mixed loadout keeps passive Ori and stats visible without hotkeys; active and potions retain exact slot numbers',()=>withGame(false,(eng,s)=>{
 s.save.level=30;s.save.hpPotions=4;s.save.ioniaGear={longSword:2,arcaneOri:true,hextechGunblade:true};
 s.save.quickSlots=['longSword','longSword','arcaneOri','hp',null,'hextechGunblade'];s.recalcPlayerStats(true);s.player.hp=s.player.maxHp-200;
 for(const width of [1333,390]){
  window.innerWidth=width;
  const render=()=>renderToStaticMarkup(createElement(GameHud,{hud:buildHudSnapshot(s),onActivateQuickItem:()=>{}} as any));
  let html=render();assert.match(html,new RegExp(width===390?'data-mobile-quick-items':'data-desktop-quick-items'));
  assert.deepEqual([...html.matchAll(/data-skill-hotkey="([1-6])"/g)].map(x=>x[1]),['4','6']);
  assert.match(html,/<span data-quick-item-state="passive" data-quick-item-index="3" role="img"[^>]*Nội tại tự động/);
  assert.match(html,/<span data-quick-item-state="empty" data-quick-item-index="5" role="img"/);
  assert.match(html,/data-skill-hotkey="4" data-quick-item-state="ready"/);
  assert.match(html,/data-skill-hotkey="6" data-quick-item-state="ready"/);
  s.player.hextechReadyAt=s.time+5;s.player.hextechCooldownMax=10;s.player.hp=s.player.maxHp;
  html=render();assert.match(html,/data-skill-hotkey="4" data-quick-item-state="unavailable" disabled=""/);
  assert.match(html,/data-skill-hotkey="6" data-quick-item-state="cooldown" disabled=""/);
  s.player.hextechReadyAt=undefined;s.player.hp=s.player.maxHp-200;
 }
 assert.equal(eng.activateQuickItem(2),false);assert.equal(eng.activateQuickItem(4),false);
 assert.equal(eng.activateQuickItem(3),true);assert.equal(s.save.hpPotions,3);
}));
