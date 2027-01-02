import assert from 'node:assert/strict';
import {test} from 'node:test';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REST_HUBS,REST_CAMP_IMAGE,REST_NPC_ROSTERS,restNpcAtlasSrc} from '../src/game/campaign/restHubs';
import {REGIONS,REGION_ORDER,REGION_MIN_LEVEL,QUESTS} from '../src/game/worldData';
import {getPortalLockReason,buyIoniaGear,sellShopItem,canOpenAreliaShop,buyPotion} from '../src/game/systems/quests';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {getCampaignTerrainMaterial} from '../src/game/systems/campaignTerrainDepth';
import {createInitialSave,loadSaveData,writeSaveData} from '../src/game/save';
import {buildQuestJournal} from '../src/game/systems/questJournal';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
import {getExpToNext} from '../src/game/systems/experienceCurve';

function withGame(fn:(e:any,s:any)=>void){
 const old={window:globalThis.window,Image:globalThis.Image,localStorage:globalThis.localStorage},mute=soundFX.isMuted(),noop=()=>{};
 const data=new Map<string,string>();Object.assign(globalThis,{window:{innerWidth:844,innerHeight:390,addEventListener:noop,removeEventListener:noop},Image:class{},localStorage:{getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v),removeItem:(k:string)=>data.delete(k)}});soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:844,clientHeight:390,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{e.startNewGame();fn(e,e.state);}finally{e.destroy();soundFX.setMuted(mute);Object.assign(globalThis,old);}
}
const position=(s:any,x:number,y:number)=>Object.assign(s.player,{x:x-s.player.w/2,y:y-s.player.h,vx:0,vy:0,onGround:true});
test('all eleven camp maps are safe walkable connectors with shared art, regional NPCs, unchanged 45 quests',()=>{
 assert.equal(REST_HUBS.length,11);assert.equal(QUESTS.length,45);assert.equal(new Set(Object.values(REST_NPC_ROSTERS).flat()).size,55);
 for(const h of REST_HUBS){
  const r=REGIONS[h.id],a=REGIONS[h.previous],b=REGIONS[h.next];assert.equal(r.isSafeZone,true);assert.deepEqual(r.spawns.map(s=>s.kind),['dummy']);
  const dummy=r.spawns[0];assert.ok(r.platforms.some(p=>dummy.x>=p.x&&dummy.x<p.x+p.w&&dummy.y===p.y));
  assert.ok([...r.npcs,...r.portals].every(n=>Math.abs(n.x-dummy.x)>95));
  for(const src of ['/assets/dummy/dummy_chibi_transparent.webp','/assets/dummy/dummy_hit_spritesheet.webp'])assert.ok(regionImageSources(h.id).has(src));
  const expected=h.id==='rest_zaun'?['Viktor','Ekko']:[...REST_NPC_ROSTERS[h.id]];assert.equal(r.npcs.length,expected.length);assert.equal(new Set(r.npcs.map(n=>n.id)).size,expected.length);assert.deepEqual(r.npcs.map(n=>n.name),expected);
  assert.equal(r.bgImage,b.bgImage);assert.equal(regionImageSources(h.id).has(REST_CAMP_IMAGE),h.id!=='rest_zaun');assert.ok(regionImageSources(h.id).has(restNpcAtlasSrc(h.id)));
  assert.equal(getCampaignTerrainMaterial(h.id,r.platforms[0].style),getCampaignTerrainMaterial(h.next,r.platforms[0].style));
  const mainRoute=REGION_ORDER.filter(id=>id!=='ionia_atakhan_camp');
  const i=mainRoute.indexOf(h.id);assert.equal(mainRoute[i-1],h.previous);assert.equal(mainRoute[i+1],h.next);
  assert.equal(REGION_MIN_LEVEL[h.id],REGION_MIN_LEVEL[h.previous]);
  const entry=a.portals.find(p=>p.targetRegion===h.id)!,exit=r.portals.find(p=>p.targetRegion===h.next)!;
  assert.ok(entry&&exit&&r.portals.some(p=>p.targetRegion===h.previous)&&b.portals.some(p=>p.targetRegion===h.id));
  assert.equal(entry.requiredQuestIndex,exit.requiredQuestIndex);assert.equal(QUESTS[entry.requiredQuestIndex!-1].unlocksRegion,h.id);
  assert.ok(!a.portals.some(p=>p.targetRegion===h.next));assert.ok(!b.portals.some(p=>p.targetRegion===h.previous));
 }
});
test('new save visits camp, heals, receives existing quest once, shops, obeys level, then unlocks teleport after walk-in',()=>withGame((e,s)=>{
 const h=REST_HUBS.find(h=>h.id==='rest_piltover')!,r=REGIONS[h.id],out=r.portals.find(p=>p.targetRegion===h.next)!;
 Object.assign(s.save,{level:30,expToNext:getExpToNext(30),gold:5000,questIndex:8,questKills:0,firstPotionGranted:true,borderSkirmishCleared:true,unlockedRegions:['noxus_bastion',h.id],visitedRegions:['noxus_bastion'],campaignChampion:'karma',restBriefings:[]});
 s.recalcPlayerStats(true);e.loadRegion('noxus_bastion');s.enemies=[];s.player.hp=1;s.player.resource.current=1;
 const entry=REGIONS.noxus_bastion.portals.find(p=>p.targetRegion===h.id)!;position(s,entry.x,entry.y);e.triggerSkillFromUi('INTERACT');
 assert.equal(s.save.currentRegion,h.id);assert.equal(s.player.hp,s.player.maxHp);assert.equal(s.player.resource.current,s.player.resource.max);assert.deepEqual(s.enemies.map((e:any)=>e.kind),['dummy']);
 assert.equal(s.save.questIndex,8);assert.equal(s.save.questKills,0);assert.ok(!s.save.unlockedRegions.includes(h.next));assert.equal(e.travelToRegion(h.next),false);
 const gold=s.save.gold,exp=s.save.exp;const guide=r.npcs.find(n=>n.id==='rest_guide')!;position(s,guide.x,guide.y);e.triggerSkillFromUi('INTERACT');e.triggerSkillFromUi('INTERACT');
 assert.ok(s.save.restBriefings.includes(h.id));assert.equal(s.save.restBriefings.length,1);assert.equal(s.save.gold,gold);assert.equal(s.save.exp,exp);
 assert.ok(buildQuestJournal(buildHudSnapshot(s)).pending.some(q=>q.id==='q_piltover_harbor'));
 assert.match(getPortalLockReason(s,out)!,/Cần cấp 31/);position(s,out.x,out.y);e.triggerSkillFromUi('INTERACT');assert.equal(s.save.currentRegion,h.id);
 const karma=r.npcs.find(n=>n.id==='merchant_arelia')!;position(s,karma.x,karma.y);assert.equal(canOpenAreliaShop(s),true);assert.equal(buyPotion(s,'hp').ok,true);assert.equal(buyIoniaGear(s,'oldBook').ok,false);assert.equal(sellShopItem(s,'oldBook',1).ok,false);
 position(s,guide.x,guide.y);assert.equal(buyIoniaGear(s,'oldBook').ok,false);assert.equal(buyPotion(s,'hp').ok,false);
 s.save.level=31;assert.equal(getPortalLockReason(s,out),undefined);assert.equal(e.travelToRegion(h.next),false);position(s,out.x,out.y);e.triggerSkillFromUi('INTERACT');assert.equal(s.save.currentRegion,h.next);
 assert.ok(s.save.visitedRegions.includes(h.id)&&s.save.visitedRegions.includes(h.next));assert.equal(e.travelToRegion(h.id),true);
}));
test('pre-camp save keeps progress and gear, camps unlock without fabricated visits, new unsignalled camps stay locked on reload',()=>withGame((_e,s)=>{
 const old=createInitialSave();delete old.restBriefings;Object.assign(old,{level:70,questIndex:12,questKills:2,expToNext:getExpToNext(70),gold:500,bossesDefeated:['boss_yone','boss_darius','boss_hextech_drake'],borderSkirmishCleared:true,currentRegion:'zaun_sump',unlockedRegions:['ionia_village','noxus_bastion','piltover_harbor','zaun_sump'],visitedRegions:['ionia_village','noxus_bastion','piltover_harbor','zaun_sump']});writeSaveData(old);
 const migrated=loadSaveData()!;assert.equal(migrated.gold,500);assert.equal(migrated.questIndex,12);assert.equal(migrated.questKills,2);assert.deepEqual(migrated.bossesDefeated,old.bossesDefeated);assert.ok(migrated.restBriefings?.includes('rest_zaun'));assert.ok(migrated.unlockedRegions.includes('rest_zaun'));assert.ok(!migrated.visitedRegions?.includes('rest_zaun'));
 const fresh=createInitialSave();Object.assign(fresh,{currentRegion:'rest_noxus',questIndex:6,level:21,firstPotionGranted:true,borderSkirmishCleared:true,unlockedRegions:['ionia_village','ionia_border_gate','rest_noxus']});writeSaveData(fresh);
 const reload=loadSaveData()!;assert.ok(!reload.restBriefings?.includes('rest_noxus'));assert.ok(!reload.unlockedRegions.includes('noxus_bastion'));
 s.save=reload;assert.match(getPortalLockReason(s,REGIONS.rest_noxus.portals[1])!,/người dẫn đường/);
}));

import {damageEnemy} from '../src/game/systems/combat';
import {updateEnemies} from '../src/game/systems/enemies';
test('all twelve safe points have an immortal practice target, no reward, no shop combat lock, and Dev clear retains it',()=>withGame((e,s)=>{
 s.save.level=250;s.save.firstPotionGranted=true;s.recalcPlayerStats(true);
 for(const id of ['ionia_village',...REST_HUBS.map(h=>h.id)] as const){
  e.loadRegion(id);const target=s.enemies.find((x:any)=>x.isDummy);
  assert.ok(target&&target.onGround,id);assert.equal(target.hp,Infinity);assert.equal(target.atk,0);
  const before={gold:s.save.gold,exp:s.save.exp,kills:s.save.totalKills,quest:s.save.questKills,cores:s.save.hextechCores,dust:s.save.stardust};
  damageEnemy(s,target,999999,false,false,'test','basic','true',()=>assert.fail('dummy must never die'),false,{allowRandomCrit:false});
  assert.equal(target.dead,false);assert.equal(target.dummyHealth.hp,0);
  assert.deepEqual({gold:s.save.gold,exp:s.save.exp,kills:s.save.totalKills,quest:s.save.questKills,cores:s.save.hextechCores,dust:s.save.stardust},before);
  assert.equal(s.drops.length,0);
  updateEnemies(s,1.1);assert.equal(target.dummyHealth.hp,target.dummyHealth.maxHp);
  const merchant=REGIONS[id].npcs.find(n=>n.id==='merchant_arelia')!;
  position(s,merchant.x,merchant.y);assert.equal(canOpenAreliaShop(s),true);
 }
 e.startDevMode();
 for(const h of REST_HUBS){e.loadRegion(h.id);e.clearDevEnemies();assert.equal(s.enemies.length,1);assert.equal(s.enemies[0].isDummy,true);assert.ok(s.enemies[0].spawnIndex>=0);}
}));
