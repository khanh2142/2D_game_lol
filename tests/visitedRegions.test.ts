import assert from 'node:assert/strict';
import {test} from 'node:test';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS} from '../src/game/worldData';
import {createInitialSave,loadSaveData,writeSaveData} from '../src/game/save';
import {handleEnemyDeath} from '../src/game/systems/quests';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
test('only visited safe camps can teleport; the combat map still requires its actual gate',()=>{
 const w=globalThis.window,img=globalThis.Image,m=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:390,innerHeight:844,addEventListener:noop,removeEventListener:noop},Image:class{}});soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:390,clientHeight:844,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{
  e.startNewGame();const s=e.state;s.save.questIndex=27;s.save.level=180;s.save.expToNext=1e9;s.save.bossesDefeated=['boss_targon_guardian'];
  e.loadRegion('ixtal_ixaocan');const boss=s.enemies.find((x:any)=>x.kind==='boss_ixtal_axiarch');handleEnemyDeath(s,boss);
  assert.ok(s.save.unlockedRegions.includes('rest_void'));assert.ok(!s.save.unlockedRegions.includes('void_icathia'));
  assert.ok(!buildHudSnapshot(s).visitedRegions?.includes('void_icathia'));
  assert.equal(e.travelToRegion('rest_void'),false,'unvisited camp cannot teleport');
  assert.equal(e.travelToRegion('void_icathia'),false);assert.equal(s.save.currentRegion,'ixtal_ixaocan');
  const p=REGIONS.ixtal_ixaocan.portals.find(p=>p.targetRegion==='rest_void')!;
  Object.assign(s.player,{x:p.x-s.player.w/2,y:p.y-s.player.h});e.triggerSkillFromUi('INTERACT');
  assert.equal(s.save.currentRegion,'rest_void');assert.ok(s.save.visitedRegions.includes('rest_void'));
  const guide=REGIONS.rest_void.npcs.find(n=>n.id==='rest_guide')!;Object.assign(s.player,{x:guide.x-s.player.w/2,y:guide.y-s.player.h});e.triggerSkillFromUi('INTERACT');
  assert.ok(s.save.unlockedRegions.includes('void_icathia'));assert.equal(e.travelToRegion('void_icathia'),false);
  const next=REGIONS.rest_void.portals.find(p=>p.targetRegion==='void_icathia')!;Object.assign(s.player,{x:next.x-s.player.w/2,y:next.y-s.player.h});e.triggerSkillFromUi('INTERACT');
  assert.equal(s.save.currentRegion,'void_icathia');assert.ok(s.save.visitedRegions.includes('void_icathia'));
  e.loadRegion('ixtal_ixaocan');assert.equal(e.travelToRegion('void_icathia'),false,'visited combat map still cannot teleport');
  assert.equal(e.travelToRegion('rest_void'),true,'visited safe camp is the fast travel destination');
  Object.assign(s.player,{x:next.x-s.player.w/2,y:next.y-s.player.h});e.triggerSkillFromUi('INTERACT');
  assert.equal(s.save.currentRegion,'void_icathia','walking the portal is unaffected');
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

test('world map UI keeps geographic pins, but only visited safe sites can be selected in Campaign',async()=>{
 const {REGION_ORDER}=await import('../src/game/worldData');
 const {createElement}=await import('react');const {renderToStaticMarkup}=await import('react-dom/server');
 const {GameModals}=await import('../src/components/GameModals');
 const {isWorldMapDestination}=await import('../src/game/systems/worldMapDestination');
 const safe=REGION_ORDER.filter(id=>REGIONS[id].isSafeZone);
 assert.equal(safe.length,12);
 const hud={regionId:'ionia_forest',level:300,unlockedRegions:[...REGION_ORDER],visitedRegions:[...REGION_ORDER],legacyRouteAccess:true,firstPotionGranted:true,yoneSpiritTimer:null,isDevMode:false};
 const render=(state:any)=>renderToStaticMarkup(createElement(GameModals,{hud:state,gameState:'PLAYING',activeModal:'WORLD_MAP'} as any));
 const html=render(hud);
 const pin=(id:string,markup=html,mobile=false)=>markup.match(new RegExp('<button[^>]*data-world-map-'+(mobile?'mobile-':'')+'region="'+id+'"[^>]*>'))?.[0]??'';
 for(const id of REGION_ORDER){
  assert.ok(pin(id),'geography pin '+id);
  assert.equal(isWorldMapDestination(id),!!REGIONS[id].isSafeZone);
  assert.equal(pin(id).includes('disabled'),!safe.includes(id),id);
  assert.equal(!!pin(id,html,true),safe.includes(id)||id===hud.regionId);
 }
 assert.match(html,/Chỉ dịch chuyển tới khu an toàn đã ghé/);
 assert.match(html,/Map chiến đấu · Đi qua cổng/);
 const unvisited=render({...hud,visitedRegions:['ionia_forest','ionia_village']});
 assert.match(pin('rest_noxus',unvisited),/disabled/);
 const dev=render({...hud,isDevMode:true});
 assert.match(pin('noxus_bastion',dev),/disabled/);
 assert.equal(pin('noxus_bastion',dev,true),'');
 assert.doesNotMatch(pin('rest_noxus',dev),/disabled/);
 assert.match(pin('rest_noxus',render({...hud,isDevMode:true,visitedRegions:['ionia_village']})),/disabled/);
});

test('even high-level legacy saves and Dev with all maps visited cannot fast travel into combat',async()=>{
 const {REGION_ORDER}=await import('../src/game/worldData');
 const w=globalThis.window,img=globalThis.Image,m=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:844,innerHeight:390,addEventListener:noop,removeEventListener:noop},Image:class{}});soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:844,clientHeight:390,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{
  e.startNewGame();const s=e.state;
  Object.assign(s.save,{level:300,expToNext:1e9,legacyRouteAccess:true,firstPotionGranted:true,borderSkirmishCleared:true,templeBellsSolved:true,spiritFallsCleared:true,unlockedRegions:[...REGION_ORDER],visitedRegions:[...REGION_ORDER]});
  e.loadRegion('ionia_village');s.enemies=[];
  for(const id of REGION_ORDER.filter(id=>!REGIONS[id].isSafeZone)){
   assert.equal(e.travelToRegion(id),false,id);assert.equal(s.save.currentRegion,'ionia_village');
  }
  for(const id of REGION_ORDER.filter(id=>REGIONS[id].isSafeZone)){
   assert.equal(e.travelToRegion(id),true,id);assert.equal(s.save.currentRegion,id);
  }
  s.dev.isDevMode=true;
  assert.equal(e.travelToRegion('noxus_bastion'),false);assert.equal(s.save.currentRegion,'rest_targon');
 }finally{e.destroy();soundFX.setMuted(m);Object.assign(globalThis,{window:w,Image:img});}
});

test('fresh Dev tracks sandbox visits, blocks unvisited and combat teleports in both map and panel, and can still launch boss scenarios',async()=>{
 const {createElement}=await import('react');const {renderToStaticMarkup}=await import('react-dom/server');
 const {DevPanel}=await import('../src/components/DevPanel');
 const w=globalThis.window,img=globalThis.Image,m=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:844,innerHeight:390,addEventListener:noop,removeEventListener:noop},Image:class{}});soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:844,clientHeight:390,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{
  e.startDevMode();const s=e.state;
  assert.deepEqual(s.save.visitedRegions,['ionia_village']);
  assert.equal(e.travelToRegion('rest_noxus'),false);
  e.setDevConfig({regionId:'rest_noxus'});assert.equal(s.save.currentRegion,'ionia_village');
  e.setDevConfig({regionId:'noxus_bastion'});assert.equal(s.save.currentRegion,'ionia_village');
  const render=()=>renderToStaticMarkup(createElement(DevPanel,{hud:buildHudSnapshot(s)} as any));
  const button=(markup:string,id:string)=>markup.match(new RegExp('<button[^>]*data-dev-teleport-region="'+id+'"[^>]*>'))?.[0]??'';
  assert.equal(button(render(),'noxus_bastion'),'');
  assert.match(button(render(),'rest_noxus'),/\sdisabled=""/);
  // Test the actual portal of the preceding region; Dev still permits direct boss-scenario setup.
  e.loadRegion('ionia_border_gate');s.enemies=[];
  const portal=REGIONS.ionia_border_gate.portals.find(p=>p.targetRegion==='rest_noxus')!;
  Object.assign(s.player,{x:portal.x-s.player.w/2,y:portal.y-s.player.h,onGround:true});
  e.triggerSkillFromUi('INTERACT');
  assert.equal(s.save.currentRegion,'rest_noxus');assert.ok(s.save.visitedRegions.includes('rest_noxus'));
  assert.equal(e.travelToRegion('ionia_village'),true);
  assert.doesNotMatch(button(render(),'rest_noxus'),/\sdisabled=""/);
  e.setDevConfig({level:1,regionId:'rest_noxus'});assert.equal(s.save.currentRegion,'ionia_village');
  e.setDevConfig({level:30,regionId:'rest_noxus'});assert.equal(s.save.currentRegion,'rest_noxus');
  const next=REGIONS.rest_noxus.portals.find(p=>p.targetRegion==='noxus_bastion')!;
  Object.assign(s.player,{x:next.x-s.player.w/2,y:next.y-s.player.h,onGround:true});
  e.triggerSkillFromUi('INTERACT');assert.equal(s.save.currentRegion,'noxus_bastion');
  assert.equal(e.travelToRegion('ionia_village'),true);
  assert.equal(e.travelToRegion('noxus_bastion'),false);
  assert.equal(e.startDevBossScenario('boss_darius'),true);assert.equal(s.save.currentRegion,'noxus_bastion');
 }finally{e.destroy();soundFX.setMuted(m);Object.assign(globalThis,{window:w,Image:img});}
});
