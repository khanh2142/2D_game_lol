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

test('nerfed normal farm and unchanged quest/boss EXP reach progression gates in a bounded number of extra kills',async()=>{
 const {REGIONS,REGION_MIN_LEVEL,REGION_EXP_MULTIPLIER,ENEMY_TEMPLATES,QUESTS,getCampaignEnemyExperience}=await import('../src/game/worldData');
 const route=[
  ['ionia_forest',[1,2],'ionia_wind_temple'],['ionia_wind_temple',[3],'ionia_spirit_falls'],
  ['ionia_spirit_falls',[4],'ionia_border_gate'],['ionia_border_gate',[5],'noxus_bastion'],
  ['noxus_bastion',[6,7],'shurima_ruins'],['shurima_ruins',[8],'targon_rakkor'],
  ['targon_rakkor',[9],'targon_solari'],['targon_solari',[10],'targon_lunari'],
  ['targon_lunari',[11],'targon_summit'],['targon_summit',[12],'ixtal_mistwood'],
  ['ixtal_mistwood',[13],'ixtal_elemental_valley'],['ixtal_elemental_valley',[14],'ixtal_axiom_ruins'],['ixtal_axiom_ruins',[15],'ixtal_ixaocan'],['ixtal_ixaocan',[16],'piltover_harbor'],
  ['piltover_harbor',[17],'piltover_academy'],['piltover_academy',[18],'piltover_hextech'],['piltover_hextech',[19],'piltover_council'],['piltover_council',[20],null],
 ] as const;
 for(const transformed of [false,true]){
  let level=3,exp=0;
  for(const [region,quests,next] of route){
   const normal=REGIONS[region].spawns.filter(spawn=>!ENEMY_TEMPLATES[spawn.kind].isBoss);
   const add=(amount:number)=>{exp+=amount;while(exp>=getExpToNext(level,transformed)){exp-=getExpToNext(level,transformed);level++;}};
   add(REGIONS[region].spawns.reduce((sum,spawn)=>sum+getCampaignEnemyExperience(region,spawn.kind),0)
       +quests.reduce<number>((sum,i)=>sum+QUESTS[i].rewardExp,0)*(REGION_EXP_MULTIPLIER[region]??1));
   let extraKills=0;
   while(next&&level<REGION_MIN_LEVEL[next]&&extraKills<30){
     add(getCampaignEnemyExperience(region,normal[extraKills%normal.length].kind));extraKills++;
   }
   if(next)assert.ok(level>=REGION_MIN_LEVEL[next]&&extraKills<=24,region+' Lv'+level+' extra kills '+extraKills);
  }
  assert.ok(level>=110&&level<=120);
 }
});

test('legacy map access gets a one-time level floor without changing gold, gear, quest or EXP fraction',async()=>{
 const {createInitialSave,loadSaveData,writeSaveData}=await import('../src/game/save');
 const previous=globalThis.localStorage,data=new Map<string,string>();
 Object.assign(globalThis,{localStorage:{getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v),removeItem:(k:string)=>data.delete(k)}});
 try{
  const old=createInitialSave();
  Object.assign(old,{expCurveVersion:1,level:22,exp:5000,expToNext:10000,questIndex:8,questKills:0,
    borderSkirmishCleared:true,currentRegion:'shurima_ruins',unlockedRegions:['ionia_village','noxus_bastion','shurima_ruins'],gold:987,ioniaGear:{eclipse:true}});
  writeSaveData(old);
  const save=loadSaveData()!;
  assert.equal(save.level,31);assert.equal(save.exp,Math.floor(getExpToNext(31)/2));
  assert.equal(save.gold,987);assert.equal(save.questIndex,8);assert.equal(save.ioniaGear?.eclipse,true);
  assert.equal(save.expCurveVersion,2);
  writeSaveData(save);
  const again=loadSaveData()!;assert.equal(again.level,save.level);assert.equal(again.exp,save.exp);
 }finally{Object.assign(globalThis,{localStorage:previous});}
});

test('Ixtal Lv77 wolf gives 26,240 not 131,200 EXP, roughly 15% of transformed Lv70; quest and boss rewards unchanged',async()=>{
 const {getCampaignEnemyExperience,ENEMY_TEMPLATES,REGION_EXP_MULTIPLIER,campaignMonsterExpScale,QUESTS}=await import('../src/game/worldData');
 assert.equal(getCampaignEnemyExperience('ixtal_mistwood','ixtal_mist_stalker'),26240);
 const fraction=26240/getExpToNext(70,true);assert.ok(fraction>.14&&fraction<.16);
 assert.equal(getCampaignEnemyExperience('ixtal_ixaocan','boss_ixtal_axiarch'),ENEMY_TEMPLATES.boss_ixtal_axiarch.expReward*REGION_EXP_MULTIPLIER.ixtal_ixaocan!);
 assert.equal(QUESTS[13].rewardExp*REGION_EXP_MULTIPLIER.ixtal_mistwood!,389500);
 assert.equal(campaignMonsterExpScale('ionia_bridge'),1);
 assert.equal(campaignMonsterExpScale('ionia_forest'),.5);
 assert.equal(campaignMonsterExpScale('noxus_bastion'),.35);
 assert.equal(campaignMonsterExpScale('piltover_council'),.2);
});
