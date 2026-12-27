import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,statSync} from 'node:fs';
import {REGIONS} from '../src/game/worldData';
import {SHADOW_CLUES,SHADOW_GATE} from '../src/game/systems/shadowQuestData';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {NOXUS_ARCHITECTURE_ATLAS,drawNoxusPlatformSupports,drawNoxusFoundationFacades} from '../src/game/systems/noxusArchitecture';
import {releaseCachedImages} from '../src/game/systems/imageCache';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';

const region=REGIONS.noxus_bastion;
const solid=region.platforms.filter(p=>!p.oneWay).sort((a,b)=>a.x-b.x);
const ledges=region.platforms.filter(p=>p.oneWay);

test('authored Noxus citadel preserves gates, boss spawn identity and Shadow Order clue; every spawn has its own footing',()=>{
 assert.equal(region.width,4133);assert.equal(solid.length,9);assert.equal(ledges.length,8);
 assert.equal(solid[0].x,0);assert.equal(solid.at(-1)!.x+solid.at(-1)!.w,region.width);
 for(let i=1;i<solid.length;i++){
  assert.equal(solid[i-1].x+solid[i-1].w,solid[i].x,'continuous courtyard floor');
  assert.ok(Math.abs(solid[i].y-solid[i-1].y)<=115);
 }
 const heights=new Set(solid.map(p=>p.y));assert.ok(heights.size>=6);
 assert.equal(region.spawns.length,10);assert.equal(region.spawns[8].kind,'boss_darius');assert.equal(region.spawns[8].x,3713);
 assert.equal(region.spawns[8].respawnSec,120);
 for(const e of region.spawns){
  const footing=region.platforms.find(p=>e.x>=p.x&&e.x<p.x+p.w&&e.y===p.y);
  assert.ok(footing,e.kind+' has authored support');assert.ok(e.patrolMinX>=footing.x&&e.patrolMaxX<=footing.x+footing.w);
 }
 for(const portal of region.portals)assert.ok(solid.some(p=>portal.x>=p.x&&portal.x<p.x+p.w&&portal.y===p.y));
 const clue=SHADOW_CLUES.find(c=>c.region===region.id)!;
 assert.deepEqual([clue.x,clue.y],[485,560]);assert.ok(ledges.some(p=>clue.x>=p.x&&clue.x<p.x+p.w&&clue.y===p.y));
 assert.ok(solid.some(p=>SHADOW_GATE.x>=p.x&&SHADOW_GATE.x<p.x+p.w&&SHADOW_GATE.y===p.y));
});
test('Noxus support roofs align with collision decks; compact architecture cached only for Noxus fortress',()=>{
 const b=readFileSync('public'+NOXUS_ARCHITECTURE_ATLAS);
 assert.equal(b.subarray(8,12).toString(),'WEBP');
 assert.ok(statSync('public'+NOXUS_ARCHITECTURE_ATLAS).size<150_000);
 assert.ok(regionImageSources(region.id).has(NOXUS_ARCHITECTURE_ATLAS));
 assert.ok(!regionImageSources('rest_noxus').has(NOXUS_ARCHITECTURE_ATLAS));assert.ok(!regionImageSources('piltover_harbor').has(NOXUS_ARCHITECTURE_ATLAS));
 const old=globalThis.Image,draws:number[][]=[];let scopes=0;
 Object.assign(globalThis,{Image:class{complete=true;naturalWidth=1024;naturalHeight=576;src='';}});
 const ctx={globalAlpha:1,save(){scopes++},restore(){scopes--},drawImage(_img:any,...args:number[]){draws.push(args)}} as unknown as CanvasRenderingContext2D;
 try{
  drawNoxusPlatformSupports(ctx,region,0,region.width);
  assert.equal(draws.length,ledges.length);
  for(const [i,p] of ledges.entries()){
   const f=solid.find(f=>p.x+p.w/2>=f.x&&p.x+p.w/2<f.x+f.w)!;
   assert.deepEqual(draws[i].slice(4),[p.x,p.y+1,p.w,f.y-p.y+2]);
  }
  draws.length=0;drawNoxusFoundationFacades(ctx,region,0,390);
  assert.ok(draws.length>0&&draws.length<solid.length);assert.equal(scopes,0);
 }finally{releaseCachedImages([NOXUS_ARCHITECTURE_ATLAS]);Object.assign(globalThis,{Image:old});}
});
test('real normal controls traverse the whole stepped citadel in both directions without a skill, and each roof is reachable',()=>{
 const old={window:globalThis.window,Image:globalThis.Image},mute=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:844,innerHeight:390,addEventListener:noop,removeEventListener:noop},Image:class{}});
 soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:844,clientHeight:390,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{
  e.startNewGame();e.loadRegion(region.id);const s=e.state,p=s.player;s.enemies=[];const dt=1/120;
  function traverse(right:boolean,target:number){
   const key=right?'ArrowRight':'ArrowLeft';const reached=()=>right?p.x+p.w/2>=target:p.x+p.w/2<=target;
   e.setTouchKey(key,true);let stuck=0,jumps=0;
   for(let i=0;i<5600&&!reached();i++){
    const x=p.x;
    if(stuck>=8&&p.onGround){e.setTouchKey('Space',true);e.update(dt);e.setTouchKey('Space',false);jumps++;stuck=0;}
    e.update(dt);
    stuck=Math.abs(p.x-x)<.01?stuck+1:0;
   }
   e.setTouchKey(key,false);
   assert.ok(reached(),`walk/jump ${key} to ${target}, stopped x=${p.x+p.w/2}, foot=${p.y+p.h}`);
   assert.ok(jumps>=3,'requires actual jumps over ramparts');
  }
  traverse(true,region.width-100);traverse(false,130);
  for(const l of ledges){
   const x=l.x+l.w/2,f=solid.find(f=>x>=f.x&&x<f.x+f.w)!;
   Object.assign(p,{x:x-p.w/2,y:f.y-p.h,vx:0,vy:0,onGround:true,jumpsLeft:2});s.enemies=[];
   e.setTouchKey('Space',true);e.update(dt);e.setTouchKey('Space',false);
   let doubled=false;
   for(let i=0;i<220&&!(p.onGround&&Math.abs(p.y+p.h-l.y)<2);i++){
    if(!doubled&&p.vy>=0&&!p.onGround){e.setTouchKey('Space',true);e.update(dt);e.setTouchKey('Space',false);doubled=true;}
    e.update(dt);
   }
   assert.ok(p.onGround&&Math.abs(p.y+p.h-l.y)<2,`roof x=${x} y=${l.y} unreachable, foot=${p.y+p.h}`);
  }
 }finally{e.destroy();soundFX.setMuted(mute);Object.assign(globalThis,old);}
});
