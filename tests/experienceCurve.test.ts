import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getExpToNext,migrateExperience } from '../src/game/systems/experienceCurve';
test('opening EXP stays unchanged; after Lv10 the new curve grows quadratically',()=>{
 let previous=100;
 for(let level=1;level<=10;level++){
   assert.equal(getExpToNext(level),Math.round(previous*.90));
   previous=Math.round(previous*1.38+40);
 }
 assert.equal(getExpToNext(1),90);
 assert.equal(getExpToNext(10),3262);
 assert.equal(getExpToNext(20),13046);
 assert.equal(getExpToNext(40),52186);
 assert.equal(getExpToNext(100),326160);
 assert.equal(getExpToNext(20,true),14496);
 assert.ok(Number.isSafeInteger(getExpToNext(9999)));
});
test('old saves retain EXP and level, overflow rolls over once without losing EXP',()=>{
 const save:{level:number;exp:number;expToNext:number;expCurveVersion?:1|2}={level:1,exp:95,expToNext:100};
 migrateExperience(save);assert.deepEqual(save,{level:2,exp:5,expToNext:160,expCurveVersion:2});
 migrateExperience(save,2);assert.deepEqual(save,{level:2,exp:5,expToNext:160,expCurveVersion:2});
 const existing={level:10,exp:1000,expToNext:3624};
 migrateExperience(existing);assert.equal(existing.level,10);assert.equal(existing.exp,1000);assert.equal(existing.expToNext,3262);
});


test('old high-level exponential EXP converts to the same fraction of the level',()=>{
 const save:{level:number;exp:number;expToNext:number;expCurveVersion?:1|2}={level:30,exp:1052982,expToNext:2105964,expCurveVersion:1};
 migrateExperience(save,1);assert.equal(save.level,30);assert.equal(save.exp,Math.floor(getExpToNext(30)/2));assert.equal(save.expCurveVersion,2);
 const once={...save};migrateExperience(save,2);assert.deepEqual(save,once);
});

test('all new progression gates are reachable with bounded extra farm for both forms',async()=>{
 const {REGIONS,REGION_MIN_LEVEL,ENEMY_TEMPLATES,QUESTS,getCampaignEnemyExperience,getCampaignQuestExperience,REGION_ORDER}=await import('../src/game/worldData');
 const {autoQuestRegion}=await import('../src/game/systems/questJournal');
 const route=REGION_ORDER.slice(REGION_ORDER.indexOf('ionia_forest')).filter(id=>!REGIONS[id].isSafeZone);
 for(const transformed of [false,true]){
  let level=3,exp=0;
  for(const [i,region] of route.entries()){
   const next=route[i+1],normal=REGIONS[region].spawns.filter(spawn=>!ENEMY_TEMPLATES[spawn.kind].isBoss);
   const add=(amount:number)=>{exp+=amount;while(exp>=getExpToNext(level,transformed)){exp-=getExpToNext(level,transformed);level++;}};
   add(REGIONS[region].spawns.reduce((sum,spawn)=>sum+getCampaignEnemyExperience(region,spawn.kind),0)
       +QUESTS.filter(q=>(q.targetRegion??autoQuestRegion[q.id])===region).reduce((sum,q)=>sum+getCampaignQuestExperience(q,region),0));
   let extraKills=0;
   while(next&&level<REGION_MIN_LEVEL[next]&&extraKills<46){
     add(getCampaignEnemyExperience(region,normal[extraKills%normal.length].kind));extraKills++;
   }
   if(next)assert.ok(level>=REGION_MIN_LEVEL[next]&&extraKills<=(region==='piltover_council'?45:30),region+' Lv'+level+' extra kills '+extraKills);
  }
  assert.ok(level>=249&&level<=280);
 }
});

test('legacy route migration retains level, gold, gear and EXP fraction instead of inflating the level',async()=>{
 const {createInitialSave,loadSaveData,writeSaveData}=await import('../src/game/save');
 const previous=globalThis.localStorage,data=new Map<string,string>();
 Object.assign(globalThis,{localStorage:{getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v),removeItem:(k:string)=>data.delete(k)}});
 try{
  const old=createInitialSave();delete old.worldRouteVersion;
  Object.assign(old,{expCurveVersion:1,level:22,exp:5000,expToNext:10000,questIndex:8,questKills:0,
    borderSkirmishCleared:true,currentRegion:'shurima_ruins',unlockedRegions:['ionia_village','noxus_bastion','shurima_ruins'],gold:987,ioniaGear:{eclipse:true}});
  writeSaveData(old);
  const save=loadSaveData()!;
  assert.equal(save.level,22);assert.equal(save.exp,Math.floor(getExpToNext(22)/2));
  assert.equal(save.gold,987);assert.ok(!save.unlockedRegions.includes('shurima_ruins'));assert.equal(save.ioniaGear?.eclipse,false);assert.equal(save.ioniaGearStored?.eclipse,true);
  assert.equal(save.expCurveVersion,2);
  writeSaveData(save);
  const again=loadSaveData()!;assert.equal(again.level,save.level);assert.equal(again.exp,save.exp);
 }finally{Object.assign(globalThis,{localStorage:previous});}
});

test('normal kills in every expanded chapter grant at most 12.8% of one authored gate level; boss and quest progression remain distinct',async()=>{
 const {getCampaignEnemyExperience,ENEMY_TEMPLATES,getCampaignQuestExperience,REGION_MIN_LEVEL,REGION_ORDER,REGIONS,QUESTS}=await import('../src/game/worldData');
 for(const id of REGION_ORDER.slice(REGION_ORDER.indexOf('piltover_harbor')).filter(id=>!REGIONS[id].isSafeZone)){
  const requirement=getExpToNext(REGION_MIN_LEVEL[id],true);
  for(const spawn of REGIONS[id].spawns){
   const xp=getCampaignEnemyExperience(id,spawn.kind);
   if(ENEMY_TEMPLATES[spawn.kind].isBoss)assert.equal(xp,Math.round(requirement*3.42));
   else assert.ok(xp>=Math.round(requirement*.08)&&xp<=Math.round(requirement*.128),id+spawn.kind);
  }
  const q=QUESTS.find(q=>q.targetRegion===id||(id==='shurima_ruins'&&q.id==='q_shurima_final'))!;
  assert.ok(getCampaignQuestExperience(q,id)>requirement);
 }
});
