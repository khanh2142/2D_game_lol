import assert from 'node:assert/strict';
import {test} from 'node:test';
import {existsSync} from 'node:fs';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS,REGION_MIN_LEVEL,REGION_ORDER} from '../src/game/worldData';
import {getPortalLockReason,handleEnemyDeath} from '../src/game/systems/quests';
import {createInitialSave,loadSaveData,writeSaveData} from '../src/game/save';
import {getExpToNext} from '../src/game/systems/experienceCurve';
import {isChampionTransformLocation} from '../src/game/systems/championTrial';
import {isMerchantHub,REST_CAMP_IMAGE} from '../src/game/campaign/restHubs';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {YUNARA_SPRITES} from '../src/game/champions/yunaraVisual';
import {XIN_SPRITES} from '../src/game/champions/xinzhaoVisual';
import {refreshLegacyUnlocks} from '../src/game/systems/worldRouteMigration';

const id='ionia_atakhan_camp';
const camp=REGIONS[id],border=REGIONS.ionia_border_gate;
const entry=border.portals.find(p=>p.targetRegion===id)!;
const back=camp.portals.find(p=>p.targetRegion==='ionia_border_gate')!;
const position=(s:any,x:number,y:number)=>Object.assign(s.player,{x:x-s.player.w/2,y:y-s.player.h,vx:0,vy:0,onGround:true});

test('Atakhan staging is distinct from opening bridge, uses a compact cached Ionia landscape and has a wide future arena',()=>{
  assert.equal(camp.isSafeZone,true);assert.equal(REGION_MIN_LEVEL[id],16);assert.equal(camp.spawns.length,0);
  assert.ok(REGION_ORDER.includes(id));assert.ok(border.portals.some(p=>p.targetRegion==='rest_noxus'));
  assert.ok(!REGIONS.ionia_bridge.portals.some(p=>p.targetRegion===id));
  assert.ok(camp.platforms.some(p=>!p.oneWay&&p.x===0&&p.w===camp.width));
  assert.equal(camp.platforms.length,1);assert.ok(camp.platforms.every(p=>!p.oneWay));
  assert.equal(entry.requiredQuestIndex,6);assert.ok(back);
  assert.deepEqual(camp.npcs.map(n=>n.name),['Yunara','Xin Zhao']);
  const sources=regionImageSources(id);assert.ok(!sources.has(REST_CAMP_IMAGE));
  for(const src of [camp.bgImage,YUNARA_SPRITES.idle.src,XIN_SPRITES.idle.src]){assert.ok(sources.has(src));assert.ok(existsSync('public'+src),src);}
  assert.ok(isChampionTransformLocation(id));assert.ok(!isMerchantHub(id));
});

test('campaign F/mobile interact unlocks only after border defense, enters camp healed, talks to both NPCs, can transform, and returns without replaying bridge or blocking Noxus',()=>{
 const previous={window:globalThis.window,Image:globalThis.Image,localStorage:globalThis.localStorage};
 const muted=soundFX.isMuted(),noop=()=>{},storage=new Map<string,string>();
 Object.assign(globalThis,{window:{innerWidth:390,innerHeight:844,addEventListener:noop,removeEventListener:noop},Image:class{},localStorage:{getItem:(k:string)=>storage.get(k)??null,setItem:(k:string,v:string)=>storage.set(k,v),removeItem:(k:string)=>storage.delete(k)}});
 soundFX.setMuted(true);
 let opened:string|undefined;
 const e:any=new YasuoGameEngine({clientWidth:390,clientHeight:844,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:(npc:string)=>{opened=npc;},onToggleMap:noop,onToggleBag:noop});
 try{
  e.startNewGame();const s=e.state;
  Object.assign(s.save,{level:21,expToNext:getExpToNext(21),questIndex:5,questKills:0,spiritFallsCleared:true,templeBellsSolved:true,borderQuestAccepted:true,borderSkirmishCleared:false,bridgeAtakhanCleared:true,bossesDefeated:['boss_azakana','boss_yone'],trialCards:1,championTransformGranted:true,campaignChampion:'karma',unlockedRegions:['ionia_village','ionia_border_gate']});
  s.recalcPlayerStats(true);e.loadRegion('ionia_border_gate');position(s,entry.x,entry.y);
  assert.ok(getPortalLockReason(s,entry));e.triggerSkillFromUi('INTERACT');assert.equal(s.save.currentRegion,border.id);
  assert.equal(e.travelToRegion(id),false);
  for(const enemy of s.enemies.slice())handleEnemyDeath(s,enemy);
  assert.equal(s.save.questIndex,6);assert.equal(s.save.borderSkirmishCleared,true);
  assert.ok(s.save.unlockedRegions.includes(id));assert.ok(!s.save.visitedRegions.includes(id));
  assert.ok(s.save.unlockedRegions.includes('rest_noxus'));
  s.player.hp=Math.floor(s.player.maxHp/2);if(s.player.resource)s.player.resource.current=0;
  const gold=s.save.gold,exp=s.save.exp,bosses=[...s.save.bossesDefeated];
  position(s,entry.x,entry.y);e.triggerSkillFromUi('INTERACT');
  assert.equal(s.save.currentRegion,id);assert.equal(s.player.hp,s.player.maxHp);if(s.player.resource)assert.equal(s.player.resource.current,s.player.resource.max);
  assert.ok(s.save.visitedRegions.includes(id));assert.equal(s.enemies.length,0);assert.equal(s.bridgeAssist,undefined);
  for(const npc of camp.npcs){position(s,npc.x,npc.y);e.triggerSkillFromUi('INTERACT');assert.equal(opened,npc.id);assert.match(e.getNpcDialogue(npc.id,true).line,/Atakhan/);assert.ok(e.getNpcDialogue(npc.id,true).voiceUrl);}
  assert.equal(e.startChampionTrial('yunara').ok,true);assert.equal(s.save.campaignChampion,'yunara');assert.equal(s.save.trialCards,1);assert.equal(e.canOpenAreliaShop(),false);
  assert.equal(s.save.gold,gold);assert.equal(s.save.exp,exp);assert.deepEqual(s.save.bossesDefeated,bosses);assert.equal(s.save.questIndex,6);
  const reload=loadSaveData()!;assert.equal(reload.currentRegion,id);assert.ok(reload.visitedRegions?.includes(id));assert.deepEqual(reload.bossesDefeated,bosses);
  position(s,back.x,back.y);e.triggerSkillFromUi('INTERACT');assert.equal(s.save.currentRegion,border.id);
  assert.equal(e.travelToRegion(id),true,'visited safe camp can be revisited from world map');
 }finally{e.destroy();soundFX.setMuted(muted);Object.assign(globalThis,previous);}
});

test('preexisting saves after the border unlock but do not fabricate visit, and legacy level alone cannot bypass its story milestone',()=>{
 const local=globalThis.localStorage,storage=new Map<string,string>();
 Object.assign(globalThis,{localStorage:{getItem:(k:string)=>storage.get(k)??null,setItem:(k:string,v:string)=>storage.set(k,v),removeItem:(k:string)=>storage.delete(k)}});
 try{
  const old=createInitialSave();Object.assign(old,{level:21,questIndex:6,borderSkirmishCleared:true,currentRegion:'noxus_bastion',unlockedRegions:['ionia_village','ionia_border_gate','noxus_bastion'],visitedRegions:['ionia_village','ionia_border_gate','noxus_bastion'],bossesDefeated:['boss_azakana','boss_yone'],gold:515});
  writeSaveData(old);const migrated=loadSaveData()!;
  assert.ok(migrated.unlockedRegions.includes(id));assert.ok(!migrated.visitedRegions?.includes(id));
  assert.equal(migrated.currentRegion,old.currentRegion);assert.equal(migrated.gold,old.gold);assert.equal(migrated.questIndex,old.questIndex);assert.deepEqual(migrated.bossesDefeated,old.bossesDefeated);
  const legacy=createInitialSave();Object.assign(legacy,{legacyRouteAccess:true,level:100,borderSkirmishCleared:false});
  refreshLegacyUnlocks(legacy);assert.ok(!legacy.unlockedRegions.includes(id));
  legacy.borderSkirmishCleared=true;refreshLegacyUnlocks(legacy);assert.ok(legacy.unlockedRegions.includes(id));
 }finally{Object.assign(globalThis,{localStorage:local});}
});
