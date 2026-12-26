import assert from 'node:assert/strict';
import {test} from 'node:test';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {handleEnemyDeath,getPortalLockReason} from '../src/game/systems/quests';
import {TARGON_REGIONS,TARGON_SIGILS} from '../src/game/campaign/targon';
import {REGIONS,QUESTS,REGION_MIN_LEVEL} from '../src/game/worldData';
import {createInitialSave,loadSaveData,writeSaveData} from '../src/game/save';
import {updateRespawns} from '../src/game/systems/enemies';
import {getExpToNext} from '../src/game/systems/experienceCurve';

test('Targon campaign continues after Lissandra, locks forward portals, saves distinct seals and concludes at Aurelion Sol',()=>{
 const w=globalThis.window,img=globalThis.Image,muted=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop},Image:class{}});
 soundFX.setMuted(true);
 try {
  const engine:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,
   {onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
  engine.startNewGame();const s=engine.state;
  s.save.level=249;s.save.expToNext=getExpToNext(249);s.save.questIndex=40;s.save.questKills=0;s.save.borderSkirmishCleared=true;
  engine.loadRegion('freljord_fortress');
  const azir=s.enemies.find((e:any)=>e.kind==='boss_freljord_lissandra');
  const enter=(region:string)=>{const portal=REGIONS[s.save.currentRegion as keyof typeof REGIONS].portals.find(p=>p.targetRegion===region)!;
    s.player.x=portal.x-s.player.w/2;s.player.y=portal.y-s.player.h;
    engine.triggerSkillFromUi('INTERACT');};
  const farmTo=(next:keyof typeof REGIONS)=>{
    for(let wave=0;wave<8&&s.save.level<REGION_MIN_LEVEL[next];wave++){
      updateRespawns(s,120);
      for(const unit of s.enemies.filter((x:any)=>!x.dead&&!x.isBoss))handleEnemyDeath(s,unit);
    }
    assert.ok(s.save.level>=REGION_MIN_LEVEL[next],next);
  };
  enter('rest_targon');assert.equal(s.save.currentRegion,'freljord_fortress');
  for(const e of s.enemies.filter((e:any)=>!e.dead&&!e.isBoss))handleEnemyDeath(s,e);
  handleEnemyDeath(s,azir);assert.equal(s.save.questIndex,41);assert.equal(s.gameState,'PLAYING');
  assert.ok(s.save.unlockedRegions.includes('rest_targon'));
  farmTo('targon_rakkor');enter('rest_targon');const guide=REGIONS.rest_targon.npcs.find(n=>n.id==='rest_guide')!;s.player.x=guide.x-s.player.w/2;s.player.y=guide.y-s.player.h;engine.triggerSkillFromUi('INTERACT');enter('targon_rakkor');assert.equal(s.save.currentRegion,'targon_rakkor');
  for(const [region,next,kind] of [['targon_rakkor','targon_solari','targon_bolor'],['targon_solari','targon_lunari','targon_solar_guard']] as const){
   const portal=REGIONS[region].portals.find(p=>p.targetRegion===next)!;
   assert.ok(getPortalLockReason(s,portal));assert.equal(engine.travelToRegion(next),false);
   for(const e of s.enemies.filter((e:any)=>!e.dead))handleEnemyDeath(s,e);
   farmTo(next);assert.equal(getPortalLockReason(s,portal),undefined);enter(next);assert.equal(s.save.currentRegion,next);
  }
  assert.equal(s.save.questIndex,43);
  const activate=(i:number)=>{const seal=TARGON_SIGILS[i];s.player.x=seal.x-s.player.w/2;s.player.y=seal.y-s.player.h;engine.triggerSkillFromUi('INTERACT');};
  s.dev.isDevMode=true;activate(1);assert.equal(s.save.questKills,0);s.dev.isDevMode=false;
  activate(1);activate(1);assert.equal(s.save.questKills,1);
  engine.loadRegion('targon_solari');engine.loadRegion('targon_lunari');assert.equal(s.save.questKills,1);
  for(const e of s.enemies.filter((e:any)=>!e.dead))handleEnemyDeath(s,e);
  activate(2);activate(0);assert.equal(s.save.questIndex,44);assert.equal(s.save.targonSigils.length,3);
  farmTo('targon_summit');enter('targon_summit');assert.equal(s.save.currentRegion,'targon_summit');
  const boss=s.enemies.find((e:any)=>e.kind==='boss_targon_guardian');
  handleEnemyDeath(s,boss);assert.equal(s.save.questIndex,QUESTS.length);assert.equal(s.gameState,'VICTORY');
  const gold=s.save.gold;handleEnemyDeath(s,boss);assert.equal(s.save.gold,gold);
  engine.loadRegion('targon_summit');assert.ok(!s.enemies.some((e:any)=>e.kind==='boss_targon_guardian'));
 } finally {soundFX.setMuted(muted);Object.assign(globalThis,{window:w,Image:img});}
});

test('Targon gates, platform supports and legacy Azir save migration',()=>{
 for(const region of TARGON_REGIONS){
  const r=REGIONS[region];
  const support=(x:number,y:number)=>r.platforms.some(p=>x>=p.x&&x<=p.x+p.w&&p.y===y);
  assert.ok(support(r.spawnX,r.spawnY),region);
  for(const p of r.portals)assert.ok(support(p.x,p.y),p.id);
  for(const e of r.spawns)assert.ok(support(e.x,e.y),e.kind);
 }
 const storage=globalThis.localStorage, data=new Map<string,string>();
 Object.assign(globalThis,{localStorage:{getItem:(key:string)=>data.get(key)??null,setItem:(key:string,val:string)=>data.set(key,val),removeItem:(key:string)=>data.delete(key)}});
 try{
  const base=createInitialSave();delete base.worldRouteVersion;base.level=22;base.expToNext=getExpToNext(22);
  base.questIndex=9;base.bossesDefeated=['boss_azir'];base.unlockedRegions=['ionia_village','shurima_ruins'];base.currentRegion='shurima_ruins';base.borderSkirmishCleared=true;
  writeSaveData(base);const saved=loadSaveData()!;
  assert.equal(saved.level,22);assert.ok(saved.bossesDefeated.includes('boss_azir'));assert.ok(!saved.unlockedRegions.includes('targon_rakkor'));
  assert.equal(saved.gold,base.gold);
  base.questIndex=8;base.bossesDefeated=[];writeSaveData(base);assert.ok(!loadSaveData()!.unlockedRegions.includes('targon_rakkor'));
 }finally{Object.assign(globalThis,{localStorage:storage});}
});

test('all four new maps can be traversed with normal movement and jumps',()=>{
 const w=globalThis.window,img=globalThis.Image,muted=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop},Image:class{}});
 soundFX.setMuted(true);
 try{
  const engine:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,
   {onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
  engine.startNewGame();const s=engine.state;
  for(const region of TARGON_REGIONS){
   engine.loadRegion(region);s.enemies=[];const p=s.player,r=REGIONS[region],dt=1/120;
   const floor=r.platforms.filter(x=>!x.oneWay).sort((a,b)=>a.x-b.x);
   const walk=(x:number)=>{
    engine.setTouchKey('ArrowRight',true);
    for(let i=0;i<1600&&p.x+p.w/2<x;i++)engine.update(dt);
    engine.setTouchKey('ArrowRight',false);
    assert.ok(p.x+p.w/2>=x,region+' walk to '+x+' actual '+p.x);
   };
   for(let i=1;i<floor.length;i++){
    const a=floor[i-1],b=floor[i];
    if(b.y<a.y){
     walk(b.x-95);engine.setTouchKey('ArrowRight',true);engine.setTouchKey('Space',true);engine.update(dt);engine.setTouchKey('Space',false);
     for(let j=0;j<180&&!(p.onGround&&Math.abs(p.y+p.h-b.y)<2&&p.x+p.w/2>b.x);j++)engine.update(dt);
     engine.setTouchKey('ArrowRight',false);
     assert.ok(p.x+p.w/2>b.x,region+' ascending '+b.x);
    }else{walk(b.x+95);}
   }
   walk(r.width-110);assert.equal(s.gameState,'PLAYING');
  }
 }finally{soundFX.setMuted(muted);Object.assign(globalThis,{window:w,Image:img});}
});
