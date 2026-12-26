import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {handleEnemyDeath,getPortalLockReason} from '../src/game/systems/quests';
import {IXTAL_REGIONS,IXTAL_AXIOMS} from '../src/game/campaign/ixtal';
import {REGIONS,QUESTS,REGION_MIN_LEVEL} from '../src/game/worldData';
import {createInitialSave,loadSaveData,writeSaveData} from '../src/game/save';
import {getExpToNext} from '../src/game/systems/experienceCurve';
import {CAMPAIGN_LEVELS,getCampaignBossSpawnStats} from '../src/game/systems/encounterBalance';
import {getCampaignTerrainMaterial} from '../src/game/systems/campaignTerrainDepth';
import {CAMPAIGN_SCENES} from '../src/game/systems/campaignScenery';
import {monsterModelSrc} from '../src/game/systems/monsterModels';
import {executeEnemyAttack} from '../src/game/systems/enemies';
function withGame(fn:(engine:any,s:any)=>void){
 const w=globalThis.window,img=globalThis.Image,mute=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop},Image:class{}});
 soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{e.startNewGame();fn(e,e.state);}finally{e.destroy();soundFX.setMuted(mute);Object.assign(globalThis,{window:w,Image:img});}
}
test('Ixtal campaign: locked until Shadow Isles, 4 quests, ordered Axiom puzzle, unique Qiyana defeat and Void unlock',()=>withGame((engine,s)=>{
 s.save.level=180;s.save.expToNext=getExpToNext(180);s.save.questIndex=23;s.save.questKills=0;
 s.save.bossesDefeated=['boss_azir'];s.save.borderSkirmishCleared=true;
 engine.loadRegion('isles_sanctum');
 const enter=(region:string)=>{const portal=REGIONS[s.save.currentRegion as keyof typeof REGIONS].portals.find(p=>p.targetRegion===region)!;
   s.player.x=portal.x-s.player.w/2;s.player.y=portal.y-s.player.h;engine.triggerSkillFromUi('INTERACT');};
 enter('rest_ixtal');assert.equal(s.save.currentRegion,'isles_sanctum');
 handleEnemyDeath(s,s.enemies.find((u:any)=>u.kind==='boss_isles_hecarim'));
 assert.equal(s.save.questIndex,24);assert.equal(s.gameState,'PLAYING');
 assert.ok(s.save.unlockedRegions.includes('rest_ixtal'));enter('rest_ixtal');const guide=REGIONS.rest_ixtal.npcs.find(n=>n.id==='rest_guide')!;s.player.x=guide.x-s.player.w/2;s.player.y=guide.y-s.player.h;engine.triggerSkillFromUi('INTERACT');enter('ixtal_mistwood');assert.equal(s.save.currentRegion,'ixtal_mistwood');
 for(const [region,next,kind] of [['ixtal_mistwood','ixtal_elemental_valley','ixtal_mist_stalker'],['ixtal_elemental_valley','ixtal_axiom_ruins','ixtal_earth_guard']] as const){
   const portal=REGIONS[region].portals.find(p=>p.targetRegion===next)!;
   assert.ok(getPortalLockReason(s,portal));assert.equal(engine.travelToRegion(next),false);
   for(const unit of s.enemies.filter((u:any)=>!u.dead&&u.kind===kind))handleEnemyDeath(s,unit);
   assert.equal(getPortalLockReason(s,portal),undefined);enter(next);assert.equal(s.save.currentRegion,next);
 }
 assert.equal(s.save.questIndex,26);
 const activate=(i:number)=>{const a=IXTAL_AXIOMS[i];s.player.x=a.x-s.player.w/2;s.player.y=a.y-s.player.h;engine.triggerSkillFromUi('INTERACT');};
 activate(1);assert.equal(s.save.ixtalAxiomStep,0);activate(0);assert.equal(s.save.questKills,1);
 activate(0);assert.equal(s.save.questKills,1);activate(2);assert.equal(s.save.questKills,0);
 activate(0);engine.loadRegion('ixtal_elemental_valley');engine.loadRegion('ixtal_axiom_ruins');assert.equal(s.save.questKills,1);
 activate(1);activate(2);assert.equal(s.save.questIndex,27);assert.equal(s.save.ixtalAxiomStep,3);
 enter('ixtal_ixaocan');assert.equal(s.save.currentRegion,'ixtal_ixaocan');
 const boss=s.enemies.find((u:any)=>u.kind==='boss_ixtal_axiarch');assert.ok(boss.maxHp>=s.player.maxHp*4);
 s.projectiles=[];executeEnemyAttack(s,boss);const earth=s.projectiles[0];assert.equal(earth.damageKind,'physical');assert.equal(s.projectiles.length,3);assert.ok(s.projectiles.every((p:any)=>!p.homing&&p.isSkill));
 boss.hp=boss.maxHp*.49;s.projectiles=[];executeEnemyAttack(s,boss);assert.equal(s.projectiles.length,5);assert.equal(s.projectiles[0].damageKind,'magic');assert.notEqual(earth.color,s.projectiles[0].color);
 handleEnemyDeath(s,boss);assert.equal(s.save.questIndex,28);assert.equal(s.gameState,'PLAYING');assert.ok(s.save.unlockedRegions.includes('rest_void'));
 const gold=s.save.gold;handleEnemyDeath(s,boss);assert.equal(s.save.gold,gold);
 engine.loadRegion('ixtal_ixaocan');assert.ok(!s.enemies.some((u:any)=>u.kind==='boss_ixtal_axiarch'));
}));
test('Ixtal supports all spawn and portal points; distinct artwork exists; regional level gaps remain fixed',()=>{
 const gates=IXTAL_REGIONS.map(id=>REGION_MIN_LEVEL[id]);assert.deepEqual(gates,[129,133,137,141]);
 let prior=125;
 for(const [i,id] of IXTAL_REGIONS.entries()){
  const r=REGIONS[id],support=(x:number,y:number)=>r.platforms.some(p=>x>=p.x&&x<=p.x+p.w&&p.y===y);
  assert.ok(support(r.spawnX,r.spawnY));assert.ok(CAMPAIGN_SCENES[id]);assert.ok(getCampaignTerrainMaterial(id));
  assert.equal(readFileSync('public'+r.bgImage).subarray(8,12).toString(),'WEBP');
  for(const p of r.portals)assert.ok(support(p.x,p.y),p.id);
  for(const sp of r.spawns){assert.ok(support(sp.x,sp.y),sp.kind);assert.match(readFileSync('public'+monsterModelSrc(sp.kind),'utf8'),/^<svg/);}
  const lvl=CAMPAIGN_LEVELS[id][0];assert.equal(lvl-prior,i===0?12:4);prior=lvl;
 }
 for(const a of IXTAL_AXIOMS)assert.ok(REGIONS.ixtal_axiom_ruins.platforms.some(p=>a.x>=p.x&&a.x<=p.x+p.w&&a.y===p.y),a.id);
 assert.ok(getCampaignBossSpawnStats('ixtal_ixaocan','boss_ixtal_axiarch',100,5000).hp>=20000);
});
test('all Ixtal maps are walkable with normal champion jumps; not dependent on Irelia Q',()=>withGame((e,s)=>{
 for(const id of IXTAL_REGIONS){
  e.loadRegion(id);s.enemies=[];const p=s.player,r=REGIONS[id],dt=1/120;
  const floor=r.platforms.filter(f=>!f.oneWay).sort((a,b)=>a.x-b.x);
  const walk=(x:number)=>{
   e.setTouchKey('ArrowRight',true);
   for(let i=0;i<1600&&p.x+p.w/2<x;i++)e.update(dt);
   e.setTouchKey('ArrowRight',false);
   assert.ok(p.x+p.w/2>=x,id+' walk to '+x+' actual '+p.x);
  };
  for(let i=1;i<floor.length;i++){
   const a=floor[i-1],b=floor[i];
   if(b.y<a.y){
    walk(b.x-95);e.setTouchKey('ArrowRight',true);e.setTouchKey('Space',true);e.update(dt);e.setTouchKey('Space',false);
    for(let j=0;j<180&&!(p.onGround&&Math.abs(p.y+p.h-b.y)<2&&p.x+p.w/2>b.x);j++)e.update(dt);
    e.setTouchKey('ArrowRight',false);
    assert.ok(p.x+p.w/2>b.x,id+' ascends '+b.x);
   }else walk(b.x+95);
  }walk(r.width-110);assert.equal(s.gameState,'PLAYING');
 }
}));
test('old completed Targon save keeps boss flag; old Ixtal puzzle is preserved independently',()=>{
 const old=globalThis.localStorage,data=new Map<string,string>();
 Object.assign(globalThis,{localStorage:{getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v),removeItem:(k:string)=>data.delete(k)}});
 try{
  const base=createInitialSave();delete base.worldRouteVersion;Object.assign(base,{level:137,expToNext:getExpToNext(137),questIndex:15,questKills:1,ixtalAxiomStep:1,bossesDefeated:['boss_targon_guardian'],unlockedRegions:['ionia_village','targon_summit','ixtal_axiom_ruins'],currentRegion:'ixtal_axiom_ruins',gold:913,expCurveVersion:2});
  writeSaveData(base);const saved=loadSaveData()!;assert.ok(saved.unlockedRegions.includes('ixtal_mistwood'));assert.equal(saved.questIndex,26);assert.equal(saved.gold,913);assert.ok(saved.bossesDefeated.includes('boss_targon_guardian'));
  assert.equal(saved.questKills,1);writeSaveData(saved);const again=loadSaveData()!;assert.equal(again.questKills,1);assert.equal(again.ixtalAxiomStep,1);assert.ok(!again.unlockedRegions.includes('ixtal_ixaocan'));
 }finally{Object.assign(globalThis,{localStorage:old});}
});
