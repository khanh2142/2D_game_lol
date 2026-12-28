import {rollHextechCore,HEXTECH_CORE_ICON} from '../src/game/campaign/piltoverHextech';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {updateDrops} from '../src/game/systems/projectiles';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
import {renderToStaticMarkup} from 'react-dom/server';
import {createElement} from 'react';
import {GameHud} from '../src/components/GameHud';
import {GameModals} from '../src/components/GameModals';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {getPortalLockReason,handleEnemyDeath} from '../src/game/systems/quests';
import {PILTOVER_REGIONS,PILTOVER_NODES,PILTOVER_LIFT} from '../src/game/campaign/piltover';
import {IXTAL_VINES} from '../src/game/campaign/ixtalVines';
import {IXTAL_BRUSHES,ixtalBrushHidden,ixtalBrushHidesFrom} from '../src/game/campaign/ixtalBrush';
import {REGIONS,QUESTS,REGION_MIN_LEVEL,ENEMY_TEMPLATES} from '../src/game/worldData';
import {createInitialSave,loadSaveData,writeSaveData} from '../src/game/save';
import {getExpToNext} from '../src/game/systems/experienceCurve';
import {CAMPAIGN_LEVELS,getCampaignBossSpawnStats} from '../src/game/systems/encounterBalance';
import {getCampaignTerrainMaterial} from '../src/game/systems/campaignTerrainDepth';
import {CAMPAIGN_SCENES} from '../src/game/systems/campaignScenery';
import {monsterModelSrc} from '../src/game/systems/monsterModels';
import {damageEnemy} from '../src/game/systems/combat';
import {executeEnemyAttack,updateEnemies} from '../src/game/systems/enemies';
function withGame(fn:(engine:any,s:any)=>void){
 const w=globalThis.window,img=globalThis.Image,mute=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:390,innerHeight:844,addEventListener:noop,removeEventListener:noop},Image:class{}});
 soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:390,clientHeight:844,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{e.startNewGame();fn(e,e.state);}finally{e.destroy();soundFX.setMuted(mute);Object.assign(globalThis,{window:w,Image:img});}
}
const position=(s:any,x:number,y:number)=>Object.assign(s.player,{x:x-s.player.w/2,y:y-s.player.h,vx:0,vy:0,onGround:true});
test('Piltover opens after Darius, four missions, node circuit, Rồng Công Nghệ and Zaun unlock',()=>withGame((e,s)=>{
 s.save.level=61;s.save.expToNext=getExpToNext(61);s.save.questIndex=7;s.save.questKills=0;
 s.save.bossesDefeated=['boss_azir','boss_targon_guardian'];s.save.borderSkirmishCleared=true;
 e.loadRegion('noxus_bastion');
 const enter=(region:string)=>{const portal=REGIONS[s.save.currentRegion as keyof typeof REGIONS].portals.find(p=>p.targetRegion===region)!;position(s,portal.x,portal.y);e.triggerSkillFromUi('INTERACT');};
 enter('rest_piltover');assert.equal(s.save.currentRegion,'noxus_bastion');
 const q=s.enemies.find((u:any)=>u.kind==='boss_darius');handleEnemyDeath(s,q);assert.equal(s.save.questIndex,8);assert.equal(s.gameState,'PLAYING');
 enter('rest_piltover');assert.equal(s.save.currentRegion,'rest_piltover');const guide=REGIONS.rest_piltover.npcs.find(n=>n.id==='rest_guide')!;position(s,guide.x,guide.y);e.triggerSkillFromUi('INTERACT');enter('piltover_harbor');assert.equal(s.save.currentRegion,'piltover_harbor');
 for(const [region,next,kind] of [['piltover_harbor','piltover_academy','piltover_patrol_warden'],['piltover_academy','piltover_hextech','piltover_assembly_bot']] as const){
   assert.ok(getPortalLockReason(s,REGIONS[region].portals.find(p=>p.targetRegion===next)!));assert.equal(e.travelToRegion(next),false);
   for(const unit of s.enemies.filter((u:any)=>!u.dead&&u.kind===kind))handleEnemyDeath(s,unit);
   enter(next);assert.equal(s.save.currentRegion,next);
 }
 const activate=(i:number)=>{const n=PILTOVER_NODES[i];position(s,n.x,n.y);e.triggerSkillFromUi('INTERACT');};
 activate(2);activate(2);assert.equal(s.save.questKills,1);
 e.loadRegion('piltover_academy');e.loadRegion('piltover_hextech');activate(0);assert.equal(s.save.questKills,2);
 activate(1);assert.equal(s.save.questIndex,11);
 enter('piltover_council');assert.equal(s.save.currentRegion,'piltover_council');
 const boss=s.enemies.find((u:any)=>u.kind==='boss_hextech_drake');assert.equal(boss.name,'Rồng Công Nghệ');assert.ok(boss.maxHp>=s.player.maxHp*4);
 s.projectiles=[];executeEnemyAttack(s,boss);assert.equal(s.projectiles.length,1);assert.equal(s.projectiles[0].homing,undefined);
 boss.hp=boss.maxHp*.49;s.projectiles=[];executeEnemyAttack(s,boss);assert.equal(s.projectiles.length,5);assert.ok(s.projectiles.every((p:any)=>p.isSkill&&!p.homing));
 handleEnemyDeath(s,boss);assert.equal(s.save.questIndex,12);assert.equal(s.gameState,'PLAYING');assert.ok(s.save.unlockedRegions.includes('rest_zaun'));const gold=s.save.gold;handleEnemyDeath(s,boss);assert.equal(s.save.gold,gold);
 e.loadRegion('piltover_council');assert.ok(!s.enemies.some((u:any)=>u.kind==='boss_hextech_drake'));
}));
test('Piltover terrain, fixed progression and canon boss assets are present',()=>{
 assert.deepEqual(PILTOVER_REGIONS.map(r=>REGION_MIN_LEVEL[r]),[31,35,39,43]);let level=29;
 for(const [i,id] of PILTOVER_REGIONS.entries()){
  const r=REGIONS[id],support=(x:number,y:number)=>r.platforms.some(p=>x>=p.x&&x<=p.x+p.w&&p.y===y);
  assert.ok(support(r.spawnX,r.spawnY)&&CAMPAIGN_SCENES[id]&&getCampaignTerrainMaterial(id));assert.equal(readFileSync('public'+r.bgImage).subarray(8,12).toString(),'WEBP');
  for(const p of r.portals)assert.ok(support(p.x,p.y),p.id);
  for(const sp of r.spawns){assert.ok(support(sp.x,sp.y),sp.kind);assert.match(readFileSync('public'+monsterModelSrc(sp.kind),'utf8'),/^<svg/);}
  const next=CAMPAIGN_LEVELS[id][0];assert.equal(next-level,i===0?12:4);level=next;
 }
 assert.equal(ENEMY_TEMPLATES.boss_targon_guardian.name,'Aurelion Sol');
 assert.match(ENEMY_TEMPLATES.boss_ixtal_axiarch.name,/Qiyana/);
 assert.ok(getCampaignBossSpawnStats('piltover_council','boss_hextech_drake',150,6000).hp>=24000);
});
test('academy elevator and every Ixtal vine move both ways without combat dash',()=>withGame((e,s)=>{
 e.loadRegion('piltover_academy');s.enemies=[];
 const step=()=>{for(let i=0;i<130;i++)e.update(1/60);assert.equal(s.fallsClimb,undefined);};
 position(s,PILTOVER_LIFT.x,PILTOVER_LIFT.lowY);e.triggerSkillFromUi('INTERACT');assert.ok(s.fallsClimb);step();assert.ok(Math.abs(s.player.y+s.player.h-PILTOVER_LIFT.topY)<1);
 e.triggerSkillFromUi('INTERACT');step();assert.ok(Math.abs(s.player.y+s.player.h-PILTOVER_LIFT.lowY)<1);
 for(const vine of IXTAL_VINES){
  e.loadRegion(vine.region);s.enemies=[];
  position(s,vine.a.x,vine.a.y);e.triggerSkillFromUi('INTERACT');assert.ok(s.fallsClimb?.swing);step();
  assert.ok(Math.abs(s.player.x+s.player.w/2-vine.b.x)<1&&Math.abs(s.player.y+s.player.h-vine.b.y)<1,vine.id);
  e.triggerSkillFromUi('INTERACT');step();assert.ok(Math.abs(s.player.x+s.player.w/2-vine.a.x)<1,vine.id);
 }
}));
test('Ixtal brush hides from outside monsters, not shared brush, and reveals on attack',()=>withGame((e,s)=>{
 const b=IXTAL_BRUSHES[0];e.loadRegion(b.region);position(s,(b.left+b.right)/2,b.y);
 const enemy=s.enemies.find((u:any)=>u.kind==='ixtal_mist_stalker');
 Object.assign(enemy,{x:b.right+70,y:b.y-enemy.h,onGround:true,aiState:'windup',aiTimer:.001,aggroAlert:true});
 assert.ok(ixtalBrushHidden(s)&&ixtalBrushHidesFrom(s,enemy));updateEnemies(s,1/60);assert.equal(enemy.aggroAlert,false);assert.notEqual(enemy.aiState,'windup');
 Object.assign(enemy,{x:b.left+20,y:b.y-enemy.h});assert.equal(ixtalBrushHidesFrom(s,enemy),false);
 damageEnemy(s,enemy,1,false,false,'Test', 'basic');assert.equal(ixtalBrushHidden(s),false);s.time+=1.6;assert.ok(ixtalBrushHidden(s));
 position(s,b.right+30,b.y);assert.equal(ixtalBrushHidden(s),false);
}));
test('legacy completed Ixtal unlocks by level without replaying old boss and preserves gold',()=>{
 const old=globalThis.localStorage,data=new Map<string,string>();
 Object.assign(globalThis,{localStorage:{getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v),removeItem:(k:string)=>data.delete(k)}});
 try{
  const save=createInitialSave();delete save.worldRouteVersion;Object.assign(save,{level:100,expToNext:getExpToNext(100),questIndex:17,bossesDefeated:[],unlockedRegions:['ixtal_ixaocan'],currentRegion:'ixtal_ixaocan',gold:913,expCurveVersion:2});
  writeSaveData(save);const current=loadSaveData()!;assert.ok(current.bossesDefeated.includes('boss_ixtal_axiarch'));assert.ok(current.unlockedRegions.includes('piltover_harbor'));assert.ok(current.unlockedRegions.includes('piltover_academy'));assert.equal(current.gold,913);assert.equal(current.level,100);assert.equal(current.questIndex,8);
  Object.assign(current,{questIndex:10,questKills:99,piltoverPowerNodes:['coil','coil','bogus']});writeSaveData(current);const again=loadSaveData()!;assert.deepEqual(again.piltoverPowerNodes,['coil']);assert.equal(again.questKills,1);
 } finally {Object.assign(globalThis,{localStorage:old});}
});
test('all four Piltover routes have a normal walking/jumping path',()=>withGame((e,s)=>{
 for(const id of PILTOVER_REGIONS){
  e.loadRegion(id);s.enemies=[];const p=s.player,r=REGIONS[id],dt=1/120;
  const floor=r.platforms.filter(f=>!f.oneWay).sort((a,b)=>a.x-b.x);
  const walk=(x:number)=>{e.setTouchKey('ArrowRight',true);for(let i=0;i<1600&&p.x+p.w/2<x;i++)e.update(dt);e.setTouchKey('ArrowRight',false);assert.ok(p.x+p.w/2>=x,id+' walk '+x);};
  for(let i=1;i<floor.length;i++){const a=floor[i-1],b=floor[i];if(b.y<a.y){walk(b.x-95);e.setTouchKey('ArrowRight',true);e.setTouchKey('Space',true);e.update(dt);e.setTouchKey('Space',false);for(let j=0;j<180&&!(p.onGround&&Math.abs(p.y+p.h-b.y)<2&&p.x+p.w/2>b.x);j++)e.update(dt);e.setTouchKey('ArrowRight',false);assert.ok(p.x+p.w/2>b.x,id+' ascend');}else walk(b.x+95);}
  walk(r.width-110);assert.equal(s.gameState,'PLAYING');
 }
}));

test('Lõi Hextech: distinct regional drop rates, no test or foreign-region sources',()=>{
 const e={isBoss:false,isDummy:false,spawnIndex:0};
 const seq=(...values:number[])=>()=>values.shift()!;
 for(const id of PILTOVER_REGIONS){
  assert.equal(rollHextechCore(id,e,seq(.5999,0)),4);
  assert.equal(rollHextechCore(id,e,seq(.5999,.5)),5);
  assert.equal(rollHextechCore(id,e,seq(.5999,.9999)),6);
  assert.equal(rollHextechCore(id,e,()=>.60),0);
 }
 assert.equal(rollHextechCore('piltover_council',{...e,isBoss:true},seq(.7999,0)),15);
 assert.equal(rollHextechCore('piltover_council',{...e,isBoss:true},seq(.7999,.9999)),25);
 assert.equal(rollHextechCore('piltover_council',{...e,isBoss:true},()=>.8),0);
 assert.equal(rollHextechCore('piltover_harbor',{...e,isDummy:true},()=>0),0);
 assert.equal(rollHextechCore('piltover_harbor',{...e,spawnIndex:-1},()=>0),0);
 assert.equal(rollHextechCore('noxus_bastion',e,()=>0),0);
 assert.equal(rollHextechCore('rest_piltover',e,()=>0),0);
 assert.ok(regionImageSources('piltover_harbor').has(HEXTECH_CORE_ICON));
 assert.equal(readFileSync('public'+HEXTECH_CORE_ICON).subarray(8,12).toString(),'WEBP');
});

test('Lõi Hextech: real campaign monster drops a bundle, physical pickup once, gold and EXP preserved; no Dev rewards',()=>withGame((eng,s)=>{
 const random=Math.random;
 try{
  s.save.level=95;s.save.expToNext=getExpToNext(95);eng.loadRegion('piltover_harbor');
  const e=s.enemies[0];s.player.x=16;s.player.y=16;s.drops=[];const gold=s.save.gold,exp=s.save.exp;
  Math.random=()=>0;handleEnemyDeath(s,e);
  const orb=s.drops.find((d:any)=>d.kind==='hextechCore');assert.ok(orb);assert.equal(orb.amount,4);
  assert.ok(s.drops.some((d:any)=>d.kind==='gold'));assert.ok(s.save.exp!==exp||s.save.level>95);
  handleEnemyDeath(s,e);assert.equal(s.drops.filter((d:any)=>d.kind==='hextechCore').length,1);
  s.drops=[orb];assert.equal(s.save.hextechCores,0);
  for(let i=0;i<120;i++)updateDrops(s,1/60);
  s.player.x=orb.x-s.player.w/2;s.player.y=orb.y-s.player.h;
  updateDrops(s,1/60);assert.equal(s.save.hextechCores,4);assert.equal(s.drops.length,0);assert.equal(s.save.gold,gold);
  Math.random=()=>.999;handleEnemyDeath(s,s.enemies[1]);assert.ok(!s.drops.some((d:any)=>d.kind==='hextechCore'));
  Math.random=()=>0;s.dev.isDevMode=true;handleEnemyDeath(s,s.enemies[2]);assert.ok(!s.drops.some((d:any)=>d.kind==='hextechCore'));assert.equal(s.save.hextechCores,4);
  s.dev.isDevMode=false;eng.loadRegion('piltover_council');
  const boss=s.enemies.find((e:any)=>e.kind==='boss_hextech_drake');handleEnemyDeath(s,boss);
  const bossLoot=s.drops.filter((d:any)=>d.kind==='hextechCore');assert.equal(bossLoot.length,1);assert.equal(bossLoot[0].amount,15);
  handleEnemyDeath(s,boss);assert.equal(s.drops.filter((d:any)=>d.kind==='hextechCore').length,1);
  assert.equal(buildHudSnapshot(s).hextechCores,4);
  s.dev.practice=true;s.drops=[{...bossLoot[0],x:s.player.x+s.player.w/2,y:s.player.y+s.player.h,vx:0,vy:0}];
  updateDrops(s,1/60);assert.equal(s.save.hextechCores,4);
 }finally{Math.random=random;}
}));

test('Lõi Hextech wallet persists separately in campaign saves and appears in HUD/bag, not Dev',()=>withGame((eng,s)=>{
 const original=globalThis.localStorage,data=new Map<string,string>();
 Object.assign(globalThis,{localStorage:{getItem:(key:string)=>data.get(key)??null,setItem:(key:string,val:string)=>data.set(key,val),removeItem:(key:string)=>data.delete(key)}});
 try{
  const save=createInitialSave();save.hextechCores=7;save.stardust=75;writeSaveData(save);
  const loaded=loadSaveData()!;assert.equal(loaded.hextechCores,7);assert.equal(loaded.stardust,75);
  delete save.hextechCores;writeSaveData(save);assert.equal(loadSaveData()!.hextechCores,0);
  save.hextechCores=-1;writeSaveData(save);assert.equal(loadSaveData()!.hextechCores,0);
 }finally{Object.assign(globalThis,{localStorage:original});}
 s.save.hextechCores=7;eng.loadRegion('piltover_harbor');
 const hud=buildHudSnapshot(s);assert.match(renderToStaticMarkup(createElement(GameHud,{hud} as any)),/Lõi Hextech: 7/);
 assert.match(renderToStaticMarkup(createElement(GameModals,{hud,gameState:'PLAYING',activeModal:'PLAYER_STATS'} as any)),/Lõi Hextech: 7/);
 eng.loadRegion('ionia_village');const ionia=buildHudSnapshot(s);
 assert.doesNotMatch(renderToStaticMarkup(createElement(GameHud,{hud:ionia} as any)),/Lõi Hextech: 7/);
 assert.match(renderToStaticMarkup(createElement(GameModals,{hud:ionia,gameState:'PLAYING',activeModal:'PLAYER_STATS'} as any)),/Lõi Hextech: 7/);
}));

test('Viktor exchanges exactly 500 cores for one anomaly, repeatable and no gold cost',()=>withGame((eng,s)=>{
 s.save.firstPotionGranted=true;s.save.hextechCores=499;s.save.gold=333;s.save.hextechAnomalies=0;
 eng.loadRegion('rest_zaun');const viktor=REGIONS.rest_zaun.npcs.find(n=>n.name==='Viktor')!;assert.equal(viktor.id,'merchant_arelia');
 position(s,viktor.x,viktor.y);
 assert.equal(eng.canOpenAreliaShop(),true);assert.match(eng.getNpcDialogue(viktor.id,true)!.line,/500 Lõi Hextech/);
 assert.equal(eng.tradeHextechAnomaly().ok,false);assert.equal(s.save.hextechCores,499);assert.equal(s.save.hextechAnomalies,0);
 s.save.hextechCores=1050;assert.equal(eng.tradeHextechAnomaly().ok,true);assert.equal(s.save.hextechCores,550);assert.equal(s.save.hextechAnomalies,1);
 assert.equal(eng.tradeHextechAnomaly().ok,true);assert.equal(s.save.hextechCores,50);assert.equal(s.save.hextechAnomalies,2);assert.equal(s.save.gold,333);
 assert.equal(eng.tradeHextechAnomaly().ok,false);assert.equal(s.save.hextechAnomalies,2);
 s.save.hextechCores=500;position(s,viktor.x+200,viktor.y);assert.equal(eng.tradeHextechAnomaly().ok,false);
 position(s,viktor.x,viktor.y);s.dev.isDevMode=true;assert.equal(eng.tradeHextechAnomaly().ok,false);s.dev.isDevMode=false;
 eng.loadRegion('rest_piltover');const heimer=REGIONS.rest_piltover.npcs.find(n=>n.id==='merchant_arelia')!;position(s,heimer.x,heimer.y);assert.equal(eng.tradeHextechAnomaly().ok,false);
 assert.equal(s.save.hextechCores,500);assert.equal(s.save.hextechAnomalies,2);
}));

test('Viktor exchange card appears only in his shop and anomaly count migrates safely',()=>withGame((eng,s)=>{
 s.save.firstPotionGranted=true;s.save.hextechCores=500;s.save.hextechAnomalies=3;eng.loadRegion('rest_zaun');
 const renderShop=(hud:any,modal:string)=>renderToStaticMarkup(createElement(GameModals,{hud,gameState:'PLAYING',activeModal:modal,onTradeHextechAnomaly:()=>eng.tradeHextechAnomaly()} as any));
 let hud=buildHudSnapshot(s);
 assert.match(renderShop(hud,'NPC_MERCHANT'),/data-viktor-exchange/);
 assert.match(renderShop(hud,'NPC_MERCHANT'),/Đổi 500 Lõi lấy 1 Arcane Orb/);
 assert.doesNotMatch(renderShop(hud,'NPC_MERCHANT'),/data-trade-hextech-anomaly="" disabled/);
 s.save.hextechCores=499;hud=buildHudSnapshot(s);
 assert.match(renderShop(hud,'NPC_MERCHANT'),/data-trade-hextech-anomaly="true" disabled/);
 assert.doesNotMatch(renderShop(hud,'NPC_SHEN'),/data-viktor-exchange/);
 assert.match(renderShop(hud,'PLAYER_STATS'),/Arcane Orb: 3/);
 eng.loadRegion('rest_piltover');assert.doesNotMatch(renderShop(buildHudSnapshot(s),'NPC_MERCHANT'),/data-viktor-exchange/);
 const original=globalThis.localStorage,data=new Map<string,string>();
 Object.assign(globalThis,{localStorage:{getItem:(key:string)=>data.get(key)??null,setItem:(key:string,val:string)=>data.set(key,val),removeItem:(key:string)=>data.delete(key)}});
 try{
  const save=createInitialSave();save.hextechAnomalies=3;save.hextechCores=25;writeSaveData(save);
  assert.equal(loadSaveData()!.hextechAnomalies,3);assert.equal(loadSaveData()!.hextechCores,25);
  delete save.hextechAnomalies;writeSaveData(save);assert.equal(loadSaveData()!.hextechAnomalies,0);
  save.hextechAnomalies=-4;writeSaveData(save);assert.equal(loadSaveData()!.hextechAnomalies,0);
 }finally{Object.assign(globalThis,{localStorage:original});}
}));
