import {updateBridgeEncounter,BRIDGE_WIN_GOLD,BRIDGE_WIN_EXP} from '../src/game/systems/bridgeEncounter';
import {isPermanentCampaignEnemy} from '../src/game/systems/campaignDefeats';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {QUESTS,REGIONS,getCampaignEnemyExperience,getCampaignQuestExperience,getCampaignQuestGold} from '../src/game/worldData';
import {updateRespawns,spawnEnemyFromTemplate} from '../src/game/systems/enemies';
import {damageEnemy} from '../src/game/systems/combat';
import {handleEnemyDeath} from '../src/game/systems/quests';
import {loadSaveData,writeSaveData} from '../src/game/save';
const region='noxus_bastion';
const bossQuest=QUESTS.findIndex(q=>q.id==='q_noxus_boss');
const troopsQuest=QUESTS.findIndex(q=>q.id==='q_noxus_troopers');
const bossSlot=REGIONS[region].spawns.findIndex(sp=>sp.kind==='boss_darius');
const respawnSec=REGIONS[region].spawns[bossSlot].respawnSec;
function withGame(run:(make:()=>YasuoGameEngine,engine:YasuoGameEngine,s:any)=>void){
 const old={window:globalThis.window,Image:globalThis.Image},mute=soundFX.isMuted(),storage=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),noop=()=>{};
 const db=new Map<string,string>();Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>db.get(k)??null,setItem:(k:string,v:string)=>db.set(k,v),removeItem:(k:string)=>db.delete(k)}});
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop},Image:class{}});soundFX.setMuted(true);
 const all:YasuoGameEngine[]=[];
 const make=()=>{const e=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});all.push(e);return e;};
 try{const e=make();e.startNewGame();const s=(e as any).state;Object.assign(s.save,{level:30,exp:0,expToNext:1e9,questIndex:bossQuest,questKills:0,unlockedRegions:['ionia_village','noxus_bastion'],borderSkirmishCleared:true,templeBellsSolved:true,spiritFallsCleared:true,firstPotionGranted:true});s.recalcPlayerStats(true);e.loadRegion(region);run(make,e,s);}
 finally{for(const e of all)e.destroy();Object.assign(globalThis,old);soundFX.setMuted(mute);if(storage)Object.defineProperty(globalThis,'localStorage',storage);else delete (globalThis as any).localStorage;}
}
const liveBoss=(s:any)=>s.enemies.find((e:any)=>e.kind==='boss_darius'&&!e.dead);

test('Darius actual lethal hit records once, never respawns after timer, revisit or full save reload; regular troop still respawns',()=>withGame((make,e,s)=>{
 const boss=liveBoss(s),trooper=s.enemies.find((u:any)=>u.kind==='noxus_trooper');assert.ok(boss&&trooper);
 const beforeKills=s.save.totalKills;
 damageEnemy(s,boss,1e10,false,false,'test','skill','true',dead=>handleEnemyDeath(s,dead));
 assert.equal(boss.dead,true);assert.ok(!liveBoss(s));
 assert.equal(s.save.totalKills,beforeKills+1);assert.equal(s.save.questIndex,bossQuest+1);assert.ok(s.save.unlockedRegions.includes('piltover_harbor'));assert.equal(s.save.bossesDefeated.filter((x:string)=>x==='boss_darius').length,1);
 assert.ok(!s.respawnTimers.some((t:any)=>t.spawnIndex===bossSlot));
 handleEnemyDeath(s,trooper);
 assert.ok(s.respawnTimers.some((t:any)=>t.spawnIndex===trooper.spawnIndex));
 // Simulate a pending timer surviving from the old implementation.
 s.respawnTimers.push({spawnIndex:bossSlot,timer:respawnSec});
 updateRespawns(s,respawnSec+1);
 assert.ok(!liveBoss(s));assert.ok(s.enemies.some((x:any)=>x.kind===trooper.kind&&!x.dead&&x.spawnIndex===trooper.spawnIndex));assert.equal(s.respawnTimers.length,0);
 const gold=s.save.gold,exp=s.save.exp,progress=s.save.questIndex,kills=s.save.totalKills;
 e.loadRegion('ionia_village');e.loadRegion(region);
 assert.ok(!liveBoss(s));assert.equal(s.save.questIndex,progress);assert.equal(s.save.exp,exp);assert.equal(s.save.gold,gold);
 const newEngine=make(),reload=(newEngine as any).state;
 assert.ok(!liveBoss(reload));assert.equal(reload.save.questIndex,progress);assert.equal(reload.save.exp,exp);assert.equal(reload.save.gold,gold);assert.equal(reload.save.totalKills,kills);
}));

test('Darius killed before troop mission is credited once when the troop objective finishes',()=>withGame((_make,e,s)=>{
 s.save.questIndex=troopsQuest;s.save.questKills=QUESTS[troopsQuest].targetCount-1;
 const boss=liveBoss(s);handleEnemyDeath(s,boss);
 assert.equal(s.save.questIndex,troopsQuest);assert.ok(!liveBoss(s));
 const trooper=s.enemies.find((u:any)=>u.kind==='noxus_trooper');
 const gold=s.save.gold,exp=s.save.exp;
 handleEnemyDeath(s,trooper);
 assert.equal(s.save.questIndex,bossQuest+1);
 assert.equal(s.save.gold,gold+getCampaignQuestGold(QUESTS[troopsQuest],region)+getCampaignQuestGold(QUESTS[bossQuest],region));
 assert.equal(s.save.exp,exp+getCampaignEnemyExperience(region,trooper.kind,trooper.expReward)+getCampaignQuestExperience(QUESTS[troopsQuest],region)+getCampaignQuestExperience(QUESTS[bossQuest],region));
 assert.ok(s.save.unlockedRegions.includes('piltover_harbor'));
 e.loadRegion(region);assert.ok(!liveBoss(s));
}));

test('legacy save with Darius recorded but boss quest still active completes quest once on Noxus reload',()=>withGame((make,_e,s)=>{
 s.save.bossesDefeated=['boss_darius'];s.save.questIndex=bossQuest;const gold=s.save.gold;const exp=s.save.exp;writeSaveData(s.save);
 const first=make(),loaded=(first as any).state;
 assert.ok(!liveBoss(loaded));assert.equal(loaded.save.questIndex,bossQuest+1);assert.equal(loaded.save.gold,gold+getCampaignQuestGold(QUESTS[bossQuest],region));assert.equal(loaded.save.exp,exp+getCampaignQuestExperience(QUESTS[bossQuest],region));
 const saved=loadSaveData()!;assert.equal(saved.questIndex,bossQuest+1);
 const second=make(),again=(second as any).state;
 assert.ok(!liveBoss(again));assert.equal(again.save.gold,saved.gold);assert.equal(again.save.exp,saved.exp);
}));

test('Dev Noxus ignores campaign Darius defeat flags',()=>withGame((_make,e,s)=>{
 s.save.bossesDefeated=['boss_darius'];s.dev.isDevMode=true;e.loadRegion(region);assert.ok(liveBoss(s));
}));

// All authored boss/champion map entries are covered by one policy.
for(const [map,def] of Object.entries(REGIONS) as [keyof typeof REGIONS,(typeof REGIONS)[keyof typeof REGIONS]][]){
 for(const [slot,spawn] of def.spawns.entries()){
  if(!isPermanentCampaignEnemy(map,slot,spawn.kind)||spawn.kind==='boss_darius')continue;
  const q=QUESTS.findIndex(x=>x.targetEnemyKind===spawn.kind);
  test(`${spawn.kind}: real kill, stale timer, duplicate callback, revisit and storage reload never recreate or reward the boss`,()=>withGame((make,e,s)=>{
   s.save.questIndex=q;s.save.questKills=0;s.save.templeBellsSolved=false;s.save.unlockedRegions.push(map);e.loadRegion(map);
   const boss=s.enemies.find((u:any)=>u.kind===spawn.kind&&!u.dead),mob=s.enemies.find((u:any)=>!u.isBoss&&!u.bot);
   assert.ok(boss&&mob);
   damageEnemy(s,boss,1e10,false,false,'test','skill','true',dead=>handleEnemyDeath(s,dead));
   assert.ok(boss.dead);assert.equal(s.save.questIndex,q+1);assert.ok(s.save.bossesDefeated.includes(spawn.kind));
   assert.ok(!s.respawnTimers.some((t:any)=>t.spawnIndex===slot));
   const progress=s.save.questIndex, kills=s.save.totalKills, gold=s.save.gold, exp=s.save.exp;
   handleEnemyDeath(s,{...boss,dead:false});
   assert.equal(s.save.totalKills,kills);assert.equal(s.save.gold,gold);assert.equal(s.save.exp,exp);
   handleEnemyDeath(s,mob);
   s.respawnTimers.push({spawnIndex:slot,timer:spawn.respawnSec});
   updateRespawns(s,Math.max(spawn.respawnSec,def.spawns[mob.spawnIndex].respawnSec)+1);
   assert.ok(s.enemies.some((u:any)=>u.spawnIndex===mob.spawnIndex&&!u.dead));
   assert.ok(!s.enemies.some((u:any)=>u.kind===spawn.kind&&!u.dead));
   e.loadRegion('ionia_village');e.loadRegion(map);
   assert.ok(!s.enemies.some((u:any)=>u.kind===spawn.kind&&!u.dead));
   assert.equal(s.save.questIndex,progress);
   const reload=(make() as any).state;assert.ok(!reload.enemies.some((u:any)=>u.kind===spawn.kind&&!u.dead));
   assert.equal(reload.save.questIndex,progress);
   s.dev.isDevMode=true;e.loadRegion(map);
   assert.ok(s.enemies.some((u:any)=>u.kind===spawn.kind&&!u.dead));
  }));
  test(`${spawn.kind}: previously recorded defeat repairs active quest once; missing legacy flag restored from completed quest`,()=>withGame((make,e,s)=>{
   s.save.questIndex=q;s.save.questKills=0;s.save.templeBellsSolved=false;s.save.unlockedRegions.push(map);e.loadRegion(map);
   s.save.bossesDefeated=[spawn.kind];const gold=s.save.gold;
   e.loadRegion(map);assert.equal(s.save.questIndex,q+1);assert.equal(s.save.gold,gold+getCampaignQuestGold(QUESTS[q],map));
   e.loadRegion(map);assert.equal(s.save.gold,gold+getCampaignQuestGold(QUESTS[q],map));
   s.save.bossesDefeated=[];writeSaveData(s.save);
   const reload=(make() as any).state;
   assert.ok(reload.save.bossesDefeated.includes(spawn.kind));assert.equal(reload.save.questIndex,q+1);assert.equal(reload.save.gold,gold+getCampaignQuestGold(QUESTS[q],map));
   assert.ok(!reload.enemies.some((u:any)=>u.kind===spawn.kind&&!u.dead));
  }));
 }
}

test('Yone defeated before spirit objective counts on completion and never respawns',()=>withGame((_make,e,s)=>{
 s.save.questIndex=1;s.save.questKills=4;s.save.templeBellsSolved=false;e.loadRegion('ionia_forest');
 const boss=s.enemies.find((u:any)=>u.kind==='boss_yone');
 handleEnemyDeath(s,boss);assert.equal(s.save.questIndex,1);
 const mob=s.enemies.find((u:any)=>u.kind==='spirit_wisp');handleEnemyDeath(s,mob);
 assert.equal(s.save.questIndex,3);assert.ok(s.save.unlockedRegions.includes('ionia_wind_temple'));
 e.loadRegion('ionia_forest');assert.ok(!s.enemies.some((u:any)=>u.kind==='boss_yone'&&!u.dead));
}));

test('legacy forest Atakhan completion keeps its existing trace without spawning replacement Yone',()=>withGame((make,e,s)=>{
 s.save.questIndex=3;s.save.templeBellsSolved=false;s.save.spiritFallsCleared=false;s.save.borderSkirmishCleared=false;
 s.save.unlockedRegions=['wasteland_prologue','ionia_bridge','ionia_village','ionia_forest'];s.save.bossesDefeated=['boss_azakana'];
 e.loadRegion('ionia_forest');
 assert.ok(!s.enemies.some((u:any)=>u.kind==='boss_yone'&&!u.dead));
 assert.ok(!s.save.unlockedRegions.includes('ionia_wind_temple'));assert.deepEqual(s.save.bossesDefeated,['boss_azakana']);
 const reload=(make() as any).state;
 assert.ok(!reload.enemies.some((u:any)=>u.kind==='boss_yone'&&!u.dead));
 assert.ok(!reload.save.unlockedRegions.includes('ionia_wind_temple'));assert.deepEqual(reload.save.bossesDefeated,['boss_azakana']);
}));

test('Atakhan retreat persisted before outro can resume after reload, pay once, never restart',()=>withGame((make,e,s)=>{
 s.save.unlockedRegions=['wasteland_prologue','ionia_bridge'];s.save.bridgeAtakhanCleared=false;s.save.bridgeWaveKills=REGIONS.ionia_bridge.spawns.map((_,i)=>i);
 e.loadRegion('ionia_bridge');spawnEnemyFromTemplate(s,-1,'boss_azakana',1900,700,1700,2100);
 const boss=s.enemies.find((u:any)=>u.kind==='boss_azakana');boss.bridgeSkirmish=true;
 const gold=s.save.gold,exp=s.save.exp;
 handleEnemyDeath(s,boss);assert.ok(s.save.bridgeAtakhanPendingRewardLevel);assert.equal(s.save.gold,gold);assert.equal(s.save.bridgeAtakhanCleared,false);
 const fresh=make(),reload=(fresh as any).state;assert.ok(reload.save.bridgeAtakhanPendingRewardLevel);
 updateBridgeEncounter(reload,0.016);
 assert.equal(reload.save.bridgeAtakhanCleared,true);assert.equal(reload.save.bridgeAtakhanPendingRewardLevel,undefined);
 assert.equal(reload.save.gold,gold+BRIDGE_WIN_GOLD);assert.equal(reload.save.exp,exp+BRIDGE_WIN_EXP);
 assert.ok(!reload.save.bossesDefeated.includes('boss_azakana'));assert.ok(!reload.enemies.some((u:any)=>u.kind==='boss_azakana'&&!u.dead));
 updateBridgeEncounter(reload,3);assert.equal(reload.save.gold,gold+BRIDGE_WIN_GOLD);
 fresh.loadRegion('ionia_village');fresh.loadRegion('ionia_bridge');updateBridgeEncounter(reload,3);
 assert.ok(!reload.enemies.some((u:any)=>u.kind==='boss_azakana'&&!u.dead));assert.equal(reload.save.gold,gold+BRIDGE_WIN_GOLD);
}));
