import assert from 'node:assert/strict';
import {test} from 'node:test';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS} from '../src/game/worldData';
import {intersectsSolidTerrain} from '../src/game/systems/skillTerrain';
import type {RegionId} from '../src/game/types';
function withGame(fn:(e:any,s:any)=>void){
 const w=globalThis.window,img=globalThis.Image,mute=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:390,innerHeight:844,addEventListener:noop,removeEventListener:noop},Image:class{}});
 soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:390,clientHeight:844,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{e.startNewGame();e.state.save.campaignChampion='yone';fn(e,e.state);}finally{e.destroy();soundFX.setMuted(mute);Object.assign(globalThis,{window:w,Image:img});}
}
test('Yone manual mobile movement cannot penetrate or repeatedly rescue at raised Targon, Ixtal or Piltover steps',()=>withGame((e,s)=>{
 for(const id of ['targon_summit','ixtal_elemental_valley','piltover_council'] as RegionId[]){
  e.loadRegion(id);s.enemies=[];const r=REGIONS[id],floor=r.platforms.filter(p=>!p.oneWay),p=s.player;
  const side=floor.findIndex((x,i)=>i>0&&x.y<floor[i-1].y),step=floor[side],low=floor[side-1];
  Object.assign(p,{x:step.x-p.w-35,y:low.y-p.h,onGround:true,vx:0,vy:0});
  e.setTouchKey('ArrowRight',true);
  for(let i=0;i<120;i++){e.update(1/60);assert.equal(intersectsSolidTerrain(r,p),false,id);}
  e.setTouchKey('ArrowRight',false);assert.ok(Math.abs(p.x+p.w-step.x)<.001,id+' should stop at side');
  e.setTouchKey('ArrowRight',true);e.setTouchKey('Space',true);e.update(1/60);e.setTouchKey('Space',false);
  for(let i=0;i<45;i++)e.update(1/60);
  e.setTouchKey('ArrowRight',false);assert.ok(p.x>step.x,id+' can jump up');
 }
}));
test('mobile Yone auto attack can reach the upper Nguyet Linh step in original screenshot without rescue',()=>withGame((e,s)=>{
 e.loadRegion('targon_summit');const p=s.player,r=REGIONS.targon_summit;
 const target=s.enemies.find((u:any)=>u.kind==='targon_moon_wisp'&&u.y+u.h===650);assert.ok(target);
 s.enemies=[target];Object.assign(target,{x:610-target.w/2,y:650-target.h,patrolMinX:610,patrolMaxX:610,attackCooldown:100});
 Object.assign(p,{x:570-p.w-12,y:720-p.h,onGround:true,vx:0,vy:0});s.cameraX=300;s.cameraY=250;
 s.rangedBasicTargetUid=target.uid;e.setMeleeTargetingEnabled(true);e.setAutoAttackOnFocus(true);
 const hp=target.hp;e.setTouchKey('MobileAttack',true);e.setTouchKey('MobileAttack',false);
 for(let i=0;i<240&&target.hp>=hp;i++){e.update(1/60);assert.equal(intersectsSolidTerrain(r,p),false);}
 assert.ok(target.hp<hp,'auto approach must reach and hit target');assert.ok(p.y+p.h<=650.01);
}));
test('mobile down drop ignores solid floor, but remains possible on a one-way ledge',()=>withGame((e,s)=>{
 e.loadRegion('targon_summit');s.enemies=[];const p=s.player;Object.assign(p,{x:180,y:720-p.h,onGround:true,vx:0,vy:0,dropThroughTimer:0});
 e.setTouchKey('MobileDrop',true);e.update(1/60);e.setTouchKey('MobileDrop',false);assert.equal(p.y+p.h,720);assert.equal(p.dropThroughTimer,0);
 Object.assign(p,{x:820,y:500-p.h,onGround:true,vx:0,vy:0,dropThroughTimer:0});
 e.setTouchKey('MobileDrop',true);e.update(1/60);e.setTouchKey('MobileDrop',false);assert.ok(p.dropThroughTimer>0);assert.ok(p.y+p.h>500);
}));
