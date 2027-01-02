import {isRestHub,REST_HUBS} from '../src/game/campaign/restHubs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {existsSync} from 'node:fs';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS,REGION_ORDER,REGION_MIN_LEVEL,QUESTS,ENEMY_TEMPLATES} from '../src/game/worldData';
import {getPortalLockReason,handleEnemyDeath} from '../src/game/systems/quests';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
import {buildQuestJournal,autoQuestRegion} from '../src/game/systems/questJournal';
import {createInitialSave,loadSaveData,writeSaveData} from '../src/game/save';
import {getExpToNext} from '../src/game/systems/experienceCurve';
import {PILTOVER_NODES} from '../src/game/campaign/piltover';
import {ZAUN_VALVES,ZAUN_VENTS,ZAUN_BELTS} from '../src/game/campaign/zaun';
import {IXTAL_AXIOMS} from '../src/game/campaign/ixtal';
import {TARGON_SIGILS} from '../src/game/campaign/targon';
import {applyZaunConveyor,tickZaunVents} from '../src/game/campaign/zaunHazards';
import {monsterModelSrc} from '../src/game/systems/monsterModels';
import type {RegionId} from '../src/game/types';
function withGame(fn:(e:any,s:any)=>void){
 const w=globalThis.window,img=globalThis.Image,m=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:390,innerHeight:844,addEventListener:noop,removeEventListener:noop},Image:class{}});soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:390,clientHeight:844,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{e.startNewGame();fn(e,e.state);}finally{e.destroy();soundFX.setMuted(m);Object.assign(globalThis,{window:w,Image:img});}
}
function position(s:any,x:number,y:number){Object.assign(s.player,{x:x-s.player.w/2,y:y-s.player.h,vx:0,vy:0,onGround:true});}
const route=REGION_ORDER.slice(REGION_ORDER.indexOf('noxus_bastion'));
test('correct 12-land order, cross-chapter connectors, all 24 added maps and assets',()=>{
 assert.equal(REGION_ORDER.length,57);assert.equal(QUESTS.length,45);
 assert.deepEqual(route.filter(id=>!isRestHub(id)).map(id=>id.split('_')[0]).filter((p,i,arr)=>i===0||p!==arr[i-1]),['noxus','piltover','zaun','bilgewater','isles','ixtal','void','shurima','demacia','freljord','targon']);
 for(const [i,id] of route.entries()){
  const map=REGIONS[id],next=route[i+1];
  assert.ok(existsSync('public'+map.bgImage),id+' background');
  for(const spawn of map.spawns)if(spawn.kind==='dummy')assert.ok(existsSync('public/assets/dummy/dummy_chibi_transparent.webp'));else if(!ENEMY_TEMPLATES[spawn.kind].botChampion)assert.ok(existsSync('public'+monsterModelSrc(spawn.kind)),spawn.kind);
  if(!next)continue;
  const out=map.portals.find(p=>p.targetRegion===next),back=REGIONS[next].portals.find(p=>p.targetRegion===id);
  assert.ok(out&&back,id+' -> '+next);
  assert.equal(out!.requiredQuestIndex,QUESTS.findIndex(q=>(q.targetRegion??autoQuestRegion[q.id])===(isRestHub(next)?REST_HUBS.find(h=>h.id===next)!.next:next)));
  assert.ok(REGIONS[next].platforms.some(p=>!p.oneWay&&out!.targetX>=p.x&&out!.targetX<=p.x+p.w&&p.y===out!.targetY),id+' arrival');
  assert.ok(map.platforms.some(p=>!p.oneWay&&back!.targetX>=p.x&&back!.targetX<=p.x+p.w&&p.y===back!.targetY),next+' return');
 }
 assert.ok(!REGIONS.targon_summit.portals.some(p=>p.targetRegion==='ixtal_mistwood'));
 assert.ok(!REGIONS.noxus_bastion.portals.some(p=>p.targetRegion==='shurima_ruins'));
});
test('new Campaign at high level still must finish every map objective in order; all boss defeats permanent',()=>withGame((e,s)=>{
 s.save.level=300;s.save.expToNext=getExpToNext(300);s.save.questIndex=6;s.save.borderSkirmishCleared=true;s.save.unlockedRegions=REGION_ORDER.slice(0,REGION_ORDER.indexOf('noxus_bastion')+1);
 e.loadRegion('noxus_bastion');
 const interactions:Record<string,readonly {x:number;y:number}[]>={q_piltover_power:PILTOVER_NODES,q_zaun_vents:ZAUN_VALVES,q_ixtal_axiom:IXTAL_AXIOMS,q_targon_moon_seals:TARGON_SIGILS};
 for(const [i,id] of route.entries()){
  assert.equal(s.save.currentRegion,id);const next=route[i+1],out=next&&REGIONS[id].portals.find(p=>p.targetRegion===next);
  if(out){assert.ok(getPortalLockReason(s,out),id+' must finish quest');assert.equal(e.travelToRegion(next),false);}
  if(isRestHub(id)){
   assert.deepEqual(s.enemies.map((e:any)=>e.kind),['dummy']);
   const guide=REGIONS[id].npcs.find(n=>n.id==='rest_guide')!;position(s,guide.x,guide.y);e.triggerSkillFromUi('INTERACT');
   assert.ok(s.save.restBriefings.includes(id));
  }
  while((QUESTS[s.save.questIndex]?.targetRegion??autoQuestRegion[QUESTS[s.save.questIndex]?.id])===id){
   const q=QUESTS[s.save.questIndex],before=s.save.questIndex;
   if(interactions[q.id]){
    for(const x of interactions[q.id]){position(s,x.x,x.y);e.triggerSkillFromUi('INTERACT');}
   }else{
    const targets=s.enemies.filter((u:any)=>!u.dead&&u.kind===q.targetEnemyKind);
    assert.ok(targets.length>=q.targetCount,q.id+' enough enemies');for(const unit of targets.slice(0,q.targetCount))handleEnemyDeath(s,unit);
   }
   assert.equal(s.save.questIndex,before+1,q.id+' completion');
  }
  for(const x of REGIONS[id].spawns.filter(sp=>ENEMY_TEMPLATES[sp.kind].isBoss))assert.ok(s.save.bossesDefeated.includes(x.kind),x.kind);
  if(next){
   assert.equal(s.gameState,'PLAYING');assert.ok(s.save.unlockedRegions.includes(next));assert.ok(!s.save.visitedRegions.includes(next));
   if(next==='targon_summit'){assert.match(getPortalLockReason(s,out!)!,/Bụi Sao/);s.save.stardust=75;}
   assert.equal(getPortalLockReason(s,out!),undefined,id+' completed gate');
   position(s,out!.x,out!.y);e.triggerSkillFromUi('INTERACT');
  }
 }
 assert.equal(s.save.questIndex,QUESTS.length);assert.equal(s.gameState,'VICTORY');
 assert.equal(s.save.bossesDefeated.length,11);
 const gold=s.save.gold;e.loadRegion('zaun_chemtech');assert.ok(!s.enemies.some((x:any)=>x.kind==='boss_chemtech_drake'));assert.equal(s.save.gold,gold);
}));
test('old Lv100 save retains champion, gold, equipment, flags, quest state, backup, and unlocks eligible maps only',()=>{
 const local=globalThis.localStorage,data=new Map<string,string>();
 Object.assign(globalThis,{localStorage:{getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v),removeItem:(k:string)=>data.delete(k)}});
 try{
  const old=createInitialSave();delete old.worldRouteVersion;
  Object.assign(old,{level:100,exp:123,expToNext:getExpToNext(100,true),gold:9999,campaignChampion:'irelia',championTransformGranted:true,trialCards:1,hpPotions:37,hpPotionHealPercent:19,ioniaGear:{eclipse:true},questIndex:21,bossesDefeated:['boss_darius','boss_ixtal_axiarch','boss_targon_guardian','boss_hextech_drake','boss_azir'],currentRegion:'ixtal_ixaocan',unlockedRegions:['ionia_village','ixtal_ixaocan','piltover_harbor'],visitedRegions:['ionia_village','ixtal_ixaocan','piltover_harbor']});
  writeSaveData(old);const raw=data.get('yasuo_runeterra_save_v1');const migrated=loadSaveData()!;
  assert.equal(data.get('yasuo_runeterra_save_v1_pre_world_route_v1'),raw);
  assert.equal(migrated.worldRouteVersion,1);assert.equal(migrated.legacyRouteAccess,true);
  assert.equal(migrated.level,100);assert.equal(migrated.exp,123);assert.equal(migrated.gold,9999);assert.equal(migrated.campaignChampion,'irelia');assert.equal(migrated.hpPotions,37);assert.equal(migrated.hpPotionHealPercent,19);assert.equal(migrated.ioniaGear?.eclipse,false);assert.equal(migrated.ioniaGearStored?.eclipse,true);
  assert.deepEqual(migrated.unlockedRegions,REGION_ORDER.filter(id=>REGION_MIN_LEVEL[id]<=100));
  assert.ok(migrated.visitedRegions?.includes('ixtal_ixaocan'));assert.ok(!migrated.visitedRegions?.includes('zaun_sump'));assert.equal(migrated.currentRegion,'ionia_village');
  for(const boss of old.bossesDefeated)assert.ok(migrated.bossesDefeated.includes(boss));
  assert.ok(migrated.legacyMainQuestDone?.includes('q_targon_astral_guardian'));assert.ok(migrated.legacyMainQuestDone?.includes('q_piltover_drake'));assert.ok(!migrated.legacyMainQuestDone?.includes('q_zaun_sump'));
  assert.equal(QUESTS[migrated.questIndex].id,'q_zaun_sump');
  writeSaveData(migrated);const again=loadSaveData()!;assert.equal(again.level,100);assert.deepEqual(again.bossesDefeated,migrated.bossesDefeated);assert.deepEqual(again.legacyMainQuestDone,migrated.legacyMainQuestDone);assert.equal(again.gold,9999);
  withGame((e,s)=>{
   s.save=again;e.loadRegion('piltover_council');assert.ok(!s.enemies.some((u:any)=>u.kind==='boss_hextech_drake'));
   const gate=REGIONS.piltover_council.portals.find(p=>p.targetRegion==='rest_zaun')!;
   s.save.questIndex=0;assert.equal(getPortalLockReason(s,gate),undefined,'legacy level overrides old quest gate');assert.equal(e.travelToRegion('zaun_sump'),false,'legacy still visits new maps before teleport');
   position(s,gate.x,gate.y);e.triggerSkillFromUi('INTERACT');assert.equal(s.save.currentRegion,'rest_zaun');
   const onward=REGIONS.rest_zaun.portals.find(p=>p.targetRegion==='zaun_sump')!;position(s,onward.x,onward.y);e.triggerSkillFromUi('INTERACT');assert.equal(s.save.currentRegion,'zaun_sump');
   assert.equal(QUESTS[s.save.questIndex].id,'q_zaun_sump');
   const mob=s.enemies.find((u:any)=>u.kind==='zaun_sumpworker');handleEnemyDeath(s,mob);assert.equal(s.save.questKills,1);
   e.loadRegion('zaun_industrial');assert.equal(QUESTS[s.save.questIndex].id,'q_zaun_industrial');
   e.loadRegion('zaun_sump');assert.equal(s.save.questKills,1);
   const journal=buildQuestJournal(buildHudSnapshot(s));assert.ok(journal.completed.some(q=>q.id==='q_piltover_drake'));assert.ok(!journal.completed.some(q=>q.id==='q_zaun_industrial'));
  });
 }finally{Object.assign(globalThis,{localStorage:local});}
});
test('Zaun hazard warning, safe heights, and conveyor effects apply only within actual zones',()=>withGame((e,s)=>{
 e.loadRegion('zaun_sump');const vent=ZAUN_VENTS[0];s.time=2.1;position(s,vent.x,vent.y);const hp=s.player.hp;tickZaunVents(s,.2);assert.equal(s.player.hp,hp);
 s.time=3.01;tickZaunVents(s,.02);assert.ok(s.player.hp<hp);const after=s.player.hp;
 position(s,vent.x,vent.y-200);s.time=3.51;tickZaunVents(s,.02);assert.equal(s.player.hp,after);
 e.loadRegion('zaun_industrial');const belt=ZAUN_BELTS[0];position(s,(belt.left+belt.right)/2,belt.y);applyZaunConveyor(s);assert.equal(s.player.vx,belt.speed);
 position(s,(belt.left+belt.right)/2,belt.y-180);applyZaunConveyor(s);assert.equal(s.player.vx,0);
}));

test('all expanded routes can be walked and jumped with normal controls, including environmental movement',()=>withGame((e,s)=>{
 const ids=route.filter(id=>['zaun_','bilgewater_','isles_','void_','demacia_','freljord_'].some(prefix=>id.startsWith(prefix)));
 assert.equal(ids.length,24);
 for(const id of ids){
  e.loadRegion(id);s.enemies=[];const p=s.player,r=REGIONS[id],dt=1/120;
  p.maxHp=20000;p.hp=p.maxHp;s.save.level=300;
  const floor=r.platforms.filter(f=>!f.oneWay).sort((a,b)=>a.x-b.x);
  const walk=(x:number)=>{e.setTouchKey('ArrowRight',true);for(let i=0;i<1800&&p.x+p.w/2<x;i++)e.update(dt);e.setTouchKey('ArrowRight',false);assert.ok(p.x+p.w/2>=x,id+' walk '+x);};
  for(let i=1;i<floor.length;i++){
   const a=floor[i-1],b=floor[i];
   if(b.y<a.y){walk(b.x-95);e.setTouchKey('ArrowRight',true);e.setTouchKey('Space',true);e.update(dt);e.setTouchKey('Space',false);
    for(let j=0;j<200&&!(p.onGround&&Math.abs(p.y+p.h-b.y)<2&&p.x+p.w/2>b.x);j++)e.update(dt);
    e.setTouchKey('ArrowRight',false);assert.ok(p.x+p.w/2>b.x,id+' ascent '+b.x);
   }else walk(b.x+95);
  }
  walk(r.width-110);assert.equal(s.gameState,'PLAYING',id);
 }
}));
