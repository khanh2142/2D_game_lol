import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,statSync} from 'node:fs';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS} from '../src/game/worldData';
import {JUMP_DUST_SRC,JUMP_DUST_CELL,JUMP_DUST_SECONDS,jumpDustFrame,spawnJumpDust,drawJumpDust} from '../src/game/systems/jumpDust';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {releaseCachedImages} from '../src/game/systems/imageCache';
import {updateEffects} from '../src/game/systems/projectiles';
import type {Particle} from '../src/game/types';

test('packed user sheet has six equally timed frames on one shared baseline, no random particles',()=>{
 const b=readFileSync('public'+JUMP_DUST_SRC);
 assert.equal(b.subarray(8,12).toString(),'WEBP');
 assert.ok(statSync('public'+JUMP_DUST_SRC).size<70_000);
 for(const region of ['ionia_village','targon_summit','ionia_kennen_race'] as const)assert.ok(regionImageSources(region).has(JUMP_DUST_SRC));
 const particles:Particle[]=[];spawnJumpDust({particles,effectOffsetAt:()=>8},100,700,40);
 const p=particles[0];assert.equal(p.kind,'jumpDust');assert.equal(p.x,100);assert.equal(p.y,700);assert.equal(p.vx+p.vy+p.gravity,0);
 const old=globalThis.Image,draws:number[][]=[];
 releaseCachedImages([JUMP_DUST_SRC]);Object.assign(globalThis,{Image:class{complete=true;naturalWidth=690;naturalHeight=176;src=''}});
 const ctx={globalAlpha:1,save(){},restore(){},drawImage(_img:any,...args:number[]){draws.push(args)}} as unknown as CanvasRenderingContext2D;
 try{
  for(let i=0;i<6;i++){
   p.life=JUMP_DUST_SECONDS*(1-(i+.5)/6);
   assert.equal(jumpDustFrame(p.life),i);ctx.globalAlpha=1;drawJumpDust(ctx,p);
  }
  assert.equal(draws.length,6);
  const scale=p.size/JUMP_DUST_CELL.width;
  for(let i=0;i<6;i++){
   assert.deepEqual(draws[i].slice(0,4),[i%3*230,Math.floor(i/3)*88,230,88]);
   assert.equal(draws[i][4],p.x-p.size/2);
   assert.equal(draws[i][5]+JUMP_DUST_CELL.baseline*scale,708);
  }
  p.life=0;drawJumpDust(ctx,p);assert.equal(draws.length,6);
 }finally{releaseCachedImages([JUMP_DUST_SRC]);Object.assign(globalThis,{Image:old});}
});

test('real ground jump and permitted double jump create one anchored dust sprite; drop-through does not',()=>{
 const old={window:globalThis.window,Image:globalThis.Image},muted=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:960,innerHeight:720,addEventListener:noop,removeEventListener:noop},Image:class{}});soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:960,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{
  e.startNewGame();e.loadRegion('ionia_village');const s=e.state,p=s.player;s.enemies=[];s.particles=[];
  const floor=REGIONS.ionia_village.groundY;
  Object.assign(p,{x:100,y:floor-p.h,vx:0,vy:0,onGround:true,jumpsLeft:2});
  e.setTouchKey('Space',true);e.handleInputs(1/60);e.justPressedKeys.clear();e.setTouchKey('Space',false);
  assert.equal(s.particles.length,1);const d=s.particles[0];assert.equal(d.kind,'jumpDust');assert.equal(d.y,floor);assert.ok(p.vy<0);
  const originalSize=d.size;
  updateEffects(s,.2);assert.equal(d.y,floor);
  // An early second press during ascent is rejected, does not create dust.
  e.setTouchKey('Space',true);e.handleInputs(1/60);e.justPressedKeys.clear();e.setTouchKey('Space',false);
  assert.equal(s.particles.length,1);
  p.vy=20;p.y=floor-p.h-160;
  e.setTouchKey('Space',true);e.handleInputs(1/60);e.justPressedKeys.clear();e.setTouchKey('Space',false);
  assert.equal(s.particles.length,2);assert.equal(s.particles[1].y,floor-160);assert.ok(s.particles[1].size<originalSize);
  updateEffects(s,JUMP_DUST_SECONDS+1e-4);assert.equal(s.particles.length,0);
  const ledge=REGIONS.ionia_village.platforms.find(p=>p.oneWay)!;
  Object.assign(p,{x:ledge.x+15,y:ledge.y-p.h,vx:0,vy:0,onGround:true,jumpsLeft:2});
  e.setTouchKey('MobileDrop',true);e.handleInputs(1/60);e.justPressedKeys.clear();e.setTouchKey('MobileDrop',false);
  assert.equal(s.particles.length,0);assert.ok(p.dropThroughTimer>0);
  e.loadRegion('ionia_forest');assert.equal(s.particles.length,0);
 }finally{e.destroy();soundFX.setMuted(muted);Object.assign(globalThis,old);}
});
