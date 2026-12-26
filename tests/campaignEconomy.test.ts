import assert from 'node:assert/strict';
import {test} from 'node:test';
import {ENEMY_TEMPLATES,QUESTS,REGION_ORDER,REGIONS,getCampaignEnemyGold,getCampaignEnemyExperience,getCampaignQuestGold,getCampaignQuestExperience} from '../src/game/worldData';
import {autoQuestRegion,buildQuestJournal} from '../src/game/systems/questJournal';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {handleEnemyDeath} from '../src/game/systems/quests';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
test('one full later map clear plus main objectives cannot pay for a large item',()=>{
 for(const id of REGION_ORDER.slice(REGION_ORDER.indexOf('piltover_harbor'))){
  const loot=REGIONS[id].spawns.reduce((sum,s)=>sum+getCampaignEnemyGold(id,s.kind),0);
  const quests=QUESTS.filter(q=>(q.targetRegion??autoQuestRegion[q.id])===id);
  const rewards=quests.reduce((sum,q)=>sum+getCampaignQuestGold(q,id),0);
  assert.ok(loot+rewards<=3000,id+': '+(loot+rewards));
  for(const s of REGIONS[id].spawns){
   const e=ENEMY_TEMPLATES[s.kind];
   assert.ok(getCampaignEnemyGold(id,s.kind)<=Math.round(e.goldReward*.4));
   assert.ok(getCampaignEnemyGold(id,s.kind)<= (e.isBoss?650:150));
  }
  for(const q of quests)assert.ok(getCampaignQuestGold(q,id)<=Math.round(q.rewardGold*.4));
 }
 assert.equal(getCampaignEnemyGold('wasteland_prologue','wasteland_stalker'),ENEMY_TEMPLATES.wasteland_stalker.goldReward);
});
test('actual kill drops exact gold and EXP; journal matches actual quest reward, no repeat',()=>{
 const old={window:globalThis.window,Image:globalThis.Image},muted=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop},Image:class{}});
 soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{
  e.startNewGame();const s=e.state,id='zaun_sump',qi=QUESTS.findIndex(q=>q.targetRegion===id),q=QUESTS[qi];
  Object.assign(s.save,{level:57,exp:0,expToNext:1e9,questIndex:qi,questKills:q.targetCount-1,unlockedRegions:[id]});e.loadRegion(id);
  s.save.questKills=q.targetCount-1;
  const hud=buildQuestJournal(buildHudSnapshot(s)).pending.find(x=>x.id===q.id)!;
  assert.equal(hud.rewardGold,getCampaignQuestGold(q,id));assert.equal(hud.rewardExp,getCampaignQuestExperience(q,id));
  const mob=s.enemies.find((v:any)=>v.kind===q.targetEnemyKind);
  const oldGold=s.save.gold,oldExp=s.save.exp;
  handleEnemyDeath(s,mob);
  assert.equal(s.drops.filter((d:any)=>d.kind==='gold').reduce((n:number,d:any)=>n+d.amount,0),getCampaignEnemyGold(id,mob.kind));
  assert.equal(s.save.gold-oldGold,hud.rewardGold);
  assert.equal(s.save.exp-oldExp,getCampaignEnemyExperience(id,mob.kind)+hud.rewardExp!);
  const drops=s.drops.length;handleEnemyDeath(s,mob);assert.equal(s.drops.length,drops);
  assert.equal(s.save.gold-oldGold,hud.rewardGold);
 }finally{e.destroy();soundFX.setMuted(muted);Object.assign(globalThis,old);}
});
