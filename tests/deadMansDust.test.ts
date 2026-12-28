import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,statSync} from 'node:fs';
import type {Particle} from '../src/game/types';
import {DEAD_MANS_DUST_SRC,DEAD_MANS_DUST_CELL,DEAD_MANS_DUST_SECONDS,spawnDeadMansDust,drawDeadMansDust,sampleDeadMansPresence,DEAD_MANS_BACK_SMOKE_SRC,DEAD_MANS_BACK_SMOKE_CELL,sampleDeadMansBackSmoke,drawDeadMansBackSmoke} from '../src/game/systems/deadMansDust';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {releaseCachedImages} from '../src/game/systems/imageCache';

test('Dead Mans dust follows actual grounded motion, charge strength, rate cap and world anchor',()=>{
 const ctx={particles:[] as Particle[],time:1,effectOffsetAt:()=>4};
 const body={x:100,y:500,w:42,h:68,onGround:true,hp:100,deadMansCharge:0},gear={deadMansPlate:true};
 assert.equal(spawnDeadMansDust(ctx,body,{},3,1/60),false);
 assert.equal(spawnDeadMansDust(ctx,body,gear,0,1/60),false);
 body.onGround=false;assert.equal(spawnDeadMansDust(ctx,body,gear,3,1/60),false);
 body.onGround=true;assert.equal(spawnDeadMansDust(ctx,body,gear,3,1/60),true);
 const first=ctx.particles[0];assert.equal(first.facing,1);assert.equal(first.x,110.5);assert.equal(first.y,568);assert.equal(first.visualOffsetY,4);
 assert.equal(first.vx,0);assert.equal(first.vy,0);assert.equal(first.life,DEAD_MANS_DUST_SECONDS);
 ctx.time+=.05;assert.equal(spawnDeadMansDust(ctx,body,gear,3,1/60),false);
 ctx.time+=.15;body.deadMansCharge=100;body.x+=100;assert.equal(spawnDeadMansDust(ctx,body,gear,-3,1/60),true);
 const full=ctx.particles[1];assert.equal(full.facing,-1);assert.equal(full.x,231.5);assert.equal(first.x,110.5);
 assert.ok(full.size>first.size);assert.ok(full.alpha>first.alpha);body.hp=0;ctx.time++;
 assert.equal(spawnDeadMansDust(ctx,body,gear,3,1/60),false);
});

test('Dead Mans dust atlas uses six shared frame cells and flips about the fixed heel anchor',()=>{
 const file=readFileSync('public'+DEAD_MANS_DUST_SRC);assert.equal(file.subarray(8,12).toString(),'WEBP');assert.ok(statSync('public'+DEAD_MANS_DUST_SRC).size<60000);
 assert.ok(!regionImageSources('ionia_village').has(DEAD_MANS_DUST_SRC));
 const old=globalThis.Image,draws:number[][]=[],transforms:number[][]=[];
 releaseCachedImages([DEAD_MANS_DUST_SRC]);Object.assign(globalThis,{Image:class{complete=true;naturalWidth=720;naturalHeight=152;src=''}});
 const ctx={globalAlpha:1,save(){},restore(){},translate(){},scale(...args:number[]){transforms.push(args)},drawImage(_i:any,...args:number[]){draws.push(args)}} as unknown as CanvasRenderingContext2D;
 try{
  const p:Particle={kind:'deadMansDust',facing:1,x:0,y:0,vx:0,vy:0,color:'',gravity:0,size:120,alpha:.8,life:.42,maxLife:.42};
  for(let i=0;i<6;i++){p.life=p.maxLife*(1-(i+.1)/6);ctx.globalAlpha=1;drawDeadMansDust(ctx,p)}
  assert.equal(draws.length,6);
  for(let i=0;i<6;i++){assert.deepEqual(draws[i].slice(0,4),[i%3*240,Math.floor(i/3)*76,240,76]);assert.deepEqual(draws[i].slice(4),[-115,-35,120,38]);}
  p.facing=-1;drawDeadMansDust(ctx,p);assert.deepEqual(transforms.at(-1),[-1,1]);
  p.life=0;drawDeadMansDust(ctx,p);assert.equal(draws.length,7);
 }finally{Object.assign(globalThis,{Image:old});releaseCachedImages([DEAD_MANS_DUST_SRC]);}
});

test('Dead Mans equipped presence is continuous including idle and airborne, mirrors facing and stops when removed',()=>{
 const body={x:100,y:500,w:42,h:68,hp:100,onGround:true,vx:0,facing:1,deadMansCharge:0};
 assert.equal(sampleDeadMansPresence(body,false,1),null);
 const frames=[];
 for(let i=0;i<12;i++){const a=sampleDeadMansPresence(body,true,i/10)!;assert.ok(a.alpha>0);assert.equal(a.y,568);frames.push(a.frame);}
 assert.deepEqual(frames,[2,3,4,3,2,3,4,3,2,3,4,3]);
 const initial=sampleDeadMansPresence(body,true,0)!;body.deadMansCharge=100;const full=sampleDeadMansPresence(body,true,0)!;assert.ok(full.size>initial.size);assert.ok(full.alpha>initial.alpha);
 body.vx=100;const run=sampleDeadMansPresence(body,true,0)!;assert.ok(run.size<full.size);
 body.onGround=false;body.facing=-1;body.y-=100;const air=sampleDeadMansPresence(body,true,0)!;assert.equal(air.facing,-1);assert.equal(air.y,468);assert.ok(air.alpha>0);
 body.hp=0;assert.equal(sampleDeadMansPresence(body,true,0),null);
});

test('Dead Mans back smoke shares six transparent cells, stays behind torso and fades backward with facing',()=>{
 const body={x:100,y:500,w:42,h:68,hp:100,onGround:true,vx:0,facing:1,deadMansCharge:100};
 assert.equal(sampleDeadMansBackSmoke(body,false,0),null);
 const frames=[];
 for(let i=0;i<6;i++){const p=sampleDeadMansBackSmoke(body,true,i/10)!;assert.ok(p.x<body.x+body.w/2);assert.ok(p.y>body.y&&p.y<body.y+body.h);frames.push(p);}
 assert.deepEqual(frames.map(p=>p.frame),[0,1,2,3,4,5]);assert.ok(frames[5].x<frames[0].x);assert.ok(frames[5].y<frames[0].y);assert.ok(frames[5].alpha<frames[0].alpha);
 assert.equal(sampleDeadMansBackSmoke(body,true,.6)!.frame,0);
 body.facing=-1;const other=sampleDeadMansBackSmoke(body,true,0)!;assert.ok(other.x>body.x+body.w/2);assert.equal(other.facing,-1);
 const file=readFileSync('public'+DEAD_MANS_BACK_SMOKE_SRC);assert.equal(file.subarray(8,12).toString(),'WEBP');assert.ok(statSync('public'+DEAD_MANS_BACK_SMOKE_SRC).size<30000);
 assert.ok(!regionImageSources('ionia_village').has(DEAD_MANS_BACK_SMOKE_SRC));
 const old=globalThis.Image,draws:number[][]=[],transforms:number[][]=[];
 releaseCachedImages([DEAD_MANS_BACK_SMOKE_SRC]);Object.assign(globalThis,{Image:class{complete=true;naturalWidth=528;naturalHeight=154;src=''}});
 const ctx={globalAlpha:1,save(){},restore(){},translate(){},scale(...args:number[]){transforms.push(args)},drawImage(_i:any,...args:number[]){draws.push(args)}} as unknown as CanvasRenderingContext2D;
 try{
  for(let i=0;i<6;i++)drawDeadMansBackSmoke(ctx,body,true,i/10);
  const {width,height}=DEAD_MANS_BACK_SMOKE_CELL;
  assert.deepEqual(draws.map(a=>a.slice(0,4)),Array.from({length:6},(_,i)=>[i%3*width,Math.floor(i/3)*height,width,height]));assert.deepEqual(transforms[0],[-1,1]);
  drawDeadMansBackSmoke(ctx,body,false,0);body.hp=0;drawDeadMansBackSmoke(ctx,body,true,0);assert.equal(draws.length,6);
 }finally{Object.assign(globalThis,{Image:old});releaseCachedImages([DEAD_MANS_BACK_SMOKE_SRC]);}
});

test('Dead Mans plumes stay tiny at every incomplete charge, bloom only at 100 and shrink on consume',()=>{
 const body={x:100,y:500,w:42,h:68,hp:100,onGround:true,vx:0,facing:1,deadMansCharge:0};
 const gear={deadMansPlate:true},ctx={particles:[] as Particle[],time:0,effectOffsetAt:()=>0};
 const sample=()=>[sampleDeadMansPresence(body,true,.2)!,sampleDeadMansBackSmoke(body,true,.2)!];
 const low=sample();
 for(const charge of [0,50,99,99.999,100,0]){
  body.deadMansCharge=charge;ctx.time+=1;
  const [foot,back]=sample();
  assert.equal(spawnDeadMansDust(ctx,body,gear,3,1/60),true);
  const trail=ctx.particles.at(-1)!;
  if(charge===100){
   assert.ok(foot.size>low[0].size*2&&back.size>low[1].size*2);
   assert.ok(foot.alpha>low[0].alpha&&back.alpha>low[1].alpha);
   assert.ok(trail.size>80&&trail.alpha>.9);
  }else{
   assert.deepEqual([foot,back],low);
   assert.ok(foot.size<=32&&back.size<=34&&trail.size<=34&&trail.alpha<.5);
  }
 }
});
