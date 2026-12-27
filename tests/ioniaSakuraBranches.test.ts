import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,statSync} from 'node:fs';
import {REGIONS} from '../src/game/worldData';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {drawIoniaSakuraBranch,drawIoniaSakuraTrunks,ioniaTrunkLayout,ioniaBranchPetal,isIoniaSakuraPlatform,IONIA_BRANCH_ATLAS,IONIA_BRANCH_TRUNK} from '../src/game/systems/ioniaSakuraBranches';
import {releaseCachedImages} from '../src/game/systems/imageCache';
import type {Platform} from '../src/game/types';

const maps=['ionia_village','ionia_forest','ionia_wind_temple','ionia_spirit_falls','ionia_border_gate','ionia_kennen_race'] as const;
test('27 original one-way ledges share one sakura atlas, reference bridge/ravine and solid floors unchanged',()=>{
 const b=readFileSync('public'+IONIA_BRANCH_ATLAS);
 assert.equal(b.subarray(8,12).toString(),'WEBP');assert.ok(statSync('public'+IONIA_BRANCH_ATLAS).size<250_000);
 assert.equal(readFileSync('public'+IONIA_BRANCH_TRUNK).subarray(8,12).toString(),'WEBP');
 assert.ok(statSync('public'+IONIA_BRANCH_TRUNK).size<70_000);
 let count=0;
 for(const id of maps){
  assert.ok(regionImageSources(id).has(IONIA_BRANCH_ATLAS));
  assert.ok(regionImageSources(id).has(IONIA_BRANCH_TRUNK));
  for(const p of REGIONS[id].platforms){
   assert.equal(isIoniaSakuraPlatform(id,p),!!p.oneWay);if(p.oneWay)count++;
  }
 }
 assert.equal(count,27);
 for(const id of ['wasteland_prologue','ionia_bridge','shadow_order_ruins','noxus_bastion','ixtal_mistwood'] as const){
  assert.ok(!regionImageSources(id).has(IONIA_BRANCH_ATLAS));
  assert.ok(!regionImageSources(id).has(IONIA_BRANCH_TRUNK));
  for(const p of REGIONS[id].platforms)assert.equal(isIoniaSakuraPlatform(id,p),false);
 }
});
test('branch sprite covers support width and petals flutter downward over time, no geometry mutation',()=>{
 const old=globalThis.Image,draws:number[][]=[],petals:number[][]=[];let balance=0;
 releaseCachedImages([IONIA_BRANCH_ATLAS,IONIA_BRANCH_TRUNK]);
 Object.assign(globalThis,{Image:class{complete=true;naturalWidth=1024;naturalHeight=384;src='';}});
 const ctx={globalAlpha:1,save(){balance++},restore(){balance--},translate(){},scale(){},drawImage(_img:any,...args:number[]){draws.push(args)},beginPath(){},ellipse(...args:number[]){petals.push(args)},fill(){}} as unknown as CanvasRenderingContext2D;
 try{
  for(const id of maps)for(const original of REGIONS[id].platforms.filter(p=>p.oneWay)){
   const p=Object.freeze({...original});
   const before=draws.length,prior=petals.length;
   assert.equal(drawIoniaSakuraBranch(ctx,id,p,p.x-50,p.w+100,1.4),true);
   assert.deepEqual(p,original);assert.equal(draws.length,before+1);
   const draw=draws[before];assert.ok(draw[6]>=p.w);assert.ok(petals.length-prior<=8);assert.equal(balance,0);
  }
  // Every trunk anchors at the branch root and extends behind its local floor.
  let count=0;
  for(const id of maps){
   const r=REGIONS[id],before=draws.length;
   for(const p of r.platforms.filter(p=>p.oneWay)){
    const t=ioniaTrunkLayout(r,p);
    // Two low ledges overlap the raised road at their roots: no trunk
    // can be visible behind those solid floors, and no cliff prop is drawn.
    if(!t){assert.ok((id==='ionia_wind_temple'&&p.x===1263)||(id==='ionia_spirit_falls'&&p.x===925));continue;}
    assert.ok(Math.abs(t.y+t.h*.145-p.y)<1e-8);assert.ok(Math.abs(t.y+t.h-t.floorY-12)<1e-8);
    assert.ok(r.platforms.some(f=>!f.oneWay&&t.rootX>=f.x&&t.rootX<f.x+f.w&&f.y===t.floorY));
    assert.ok(t.w<=145&&t.w>=46);assert.ok(Math.abs(t.x+t.w*(t.flip?.70:.30)-t.rootX)<1e-8);count++;
   }
   const savedAlpha=ctx.globalAlpha;
   drawIoniaSakuraTrunks(ctx,r,0,r.width);
   ctx.globalAlpha=savedAlpha;
   assert.equal(draws.length-before,r.platforms.filter(p=>ioniaTrunkLayout(r,p)).length);
   assert.equal(balance,0);
  }
  assert.equal(count,25);
  const p=REGIONS.ionia_forest.platforms.find(p=>p.oneWay)!;
  const initial=draws.length;
  assert.equal(drawIoniaSakuraBranch(ctx,'ionia_forest',p,p.x+p.w+500,390,1.4),true);assert.equal(draws.length,initial);
  for(let n=0;n<12;n++){
   const a=ioniaBranchPetal(p,n,.5),b=ioniaBranchPetal(p,n,.8);
   assert.ok(Number.isFinite(a.x)&&Number.isFinite(b.y));assert.notEqual(a.angle,b.angle);
   assert.ok(a.alpha>=0&&a.alpha<=.75);assert.ok(b.alpha>=0&&b.alpha<=.75);
  }
  // At least a visible majority descend; others may reset to the branch origin.
  assert.ok(Array.from({length:8},(_,i)=>ioniaBranchPetal(p,i,.8).y>ioniaBranchPetal(p,i,.5).y).filter(Boolean).length>=6);
 }finally{releaseCachedImages([IONIA_BRANCH_ATLAS,IONIA_BRANCH_TRUNK]);Object.assign(globalThis,{Image:old});}
});
