import assert from 'node:assert/strict';
import {test} from 'node:test';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS} from '../src/game/worldData';
import {createInitialSave,loadSaveData,writeSaveData} from '../src/game/save';
import {handleEnemyDeath} from '../src/game/systems/quests';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
test('newly unlocked map cannot teleport until the player uses its actual forward portal',()=>{
 const w=globalThis.window,img=globalThis.Image,m=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:390,innerHeight:844,addEventListener:noop,removeEventListener:noop},Image:class{}});soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:390,clientHeight:844,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{
  e.startNewGame();const s=e.state;s.save.questIndex=27;s.save.level=180;s.save.expToNext=1e9;s.save.bossesDefeated=['boss_targon_guardian'];
  e.loadRegion('ixtal_ixaocan');const boss=s.enemies.find((x:any)=>x.kind==='boss_ixtal_axiarch');handleEnemyDeath(s,boss);
  assert.ok(s.save.unlockedRegions.includes('rest_void'));assert.ok(!s.save.unlockedRegions.includes('void_icathia'));
  assert.ok(!buildHudSnapshot(s).visitedRegions?.includes('void_icathia'));
  assert.equal(e.travelToRegion('void_icathia'),false);assert.equal(s.save.currentRegion,'ixtal_ixaocan');
  const p=REGIONS.ixtal_ixaocan.portals.find(p=>p.targetRegion==='rest_void')!;
  Object.assign(s.player,{x:p.x-s.player.w/2,y:p.y-s.player.h});e.triggerSkillFromUi('INTERACT');
  assert.equal(s.save.currentRegion,'rest_void');assert.ok(s.save.visitedRegions.includes('rest_void'));
  const guide=REGIONS.rest_void.npcs.find(n=>n.id==='rest_guide')!;Object.assign(s.player,{x:guide.x-s.player.w/2,y:guide.y-s.player.h});e.triggerSkillFromUi('INTERACT');
  assert.ok(s.save.unlockedRegions.includes('void_icathia'));assert.equal(e.travelToRegion('void_icathia'),false);
  const next=REGIONS.rest_void.portals.find(p=>p.targetRegion==='void_icathia')!;Object.assign(s.player,{x:next.x-s.player.w/2,y:next.y-s.player.h});e.triggerSkillFromUi('INTERACT');
  assert.equal(s.save.currentRegion,'void_icathia');assert.ok(s.save.visitedRegions.includes('void_icathia'));
  e.loadRegion('ixtal_ixaocan');assert.equal(e.travelToRegion('void_icathia'),true);
 }finally{e.destroy();soundFX.setMuted(m);Object.assign(globalThis,{window:w,Image:img});}
});
test('legacy completed Ixtal preserves visited Ixaocan but not freshly unlocked Piltover, explicit visits survive',()=>{
 const old=globalThis.localStorage,d=new Map<string,string>();
 Object.assign(globalThis,{localStorage:{getItem:(k:string)=>d.get(k)??null,setItem:(k:string,v:string)=>d.set(k,v),removeItem:(k:string)=>d.delete(k)}});
 try{
  const s=createInitialSave();delete s.visitedRegions;delete s.worldRouteVersion;
  Object.assign(s,{level:100,questIndex:17,currentRegion:'ionia_village',unlockedRegions:['ionia_village','ixtal_ixaocan','piltover_harbor'],bossesDefeated:['boss_ixtal_axiarch'],gold:42,expCurveVersion:2});
  writeSaveData(s);const oldSave=loadSaveData()!;assert.ok(oldSave.visitedRegions?.includes('ixtal_ixaocan'));assert.ok(!oldSave.visitedRegions?.includes('piltover_harbor'));assert.equal(oldSave.gold,42);
  oldSave.visitedRegions!.push('piltover_harbor');writeSaveData(oldSave);assert.ok(loadSaveData()!.visitedRegions!.includes('piltover_harbor'));
 }finally{Object.assign(globalThis,{localStorage:old});}
});
