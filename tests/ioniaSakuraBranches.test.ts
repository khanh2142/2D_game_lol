import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,statSync} from 'node:fs';
import {REGIONS} from '../src/game/worldData';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {drawIoniaSakuraBranch,drawIoniaSakuraTrees,ioniaTreeLayout,ioniaVineLayout,ioniaBranchPetal,isIoniaSakuraPlatform,IONIA_SAKURA_TREE,IONIA_SAKURA_VINE} from '../src/game/systems/ioniaSakuraBranches';
import {releaseCachedImages} from '../src/game/systems/imageCache';

const maps=['ionia_village','ionia_forest','ionia_wind_temple','ionia_spirit_falls','ionia_border_gate','ionia_kennen_race'] as const;
const oldSources=['/assets/terrain/painted/ionia-sakura-branches.webp','/assets/terrain/painted/ionia-sakura-trunk.webp','/assets/terrain/painted/ionia-sakura-depth-join.webp'];
const iw=1280,ih=505;
test('27 original one-way ledges share exactly one unified sakura tree texture; reference bridge/ravine unaffected',()=>{
 const b=readFileSync('public'+IONIA_SAKURA_TREE);
 assert.equal(b.subarray(8,12).toString(),'WEBP');assert.ok(statSync('public'+IONIA_SAKURA_TREE).size<250_000);assert.ok(statSync('public'+IONIA_SAKURA_VINE).size<40_000);
 let count=0;
 for(const id of maps){
  const sources=regionImageSources(id);assert.ok(sources.has(IONIA_SAKURA_TREE));assert.ok(sources.has(IONIA_SAKURA_VINE));
  for(const old of oldSources)assert.equal(sources.has(old),false);
  for(const p of REGIONS[id].platforms){
   assert.equal(isIoniaSakuraPlatform(id,p),!!p.oneWay);if(p.oneWay)count++;
  }
 }
 assert.equal(count,27);
 for(const id of ['wasteland_prologue','ionia_bridge','shadow_order_ruins','noxus_bastion','ixtal_mistwood'] as const){
  assert.ok(!regionImageSources(id).has(IONIA_SAKURA_TREE));assert.ok(!regionImageSources(id).has(IONIA_SAKURA_VINE));
  for(const p of REGIONS[id].platforms)assert.equal(isIoniaSakuraPlatform(id,p),false);
 }
});
test('unified tree has a continuous upper junction, exact support deck, contiguous lower bark, root behind floor and no second overlay',()=>{
 const old=globalThis.Image,draws:{src:string,args:number[]}[]=[],petals:number[][]=[];let balance=0;
 releaseCachedImages([IONIA_SAKURA_TREE,IONIA_SAKURA_VINE]);
 Object.assign(globalThis,{Image:class{complete=true;naturalWidth=iw;naturalHeight=ih;src='';}});
 const ctx={globalAlpha:1,save(){balance++},restore(){balance--},translate(){},scale(){},drawImage(img:any,...args:number[]){draws.push({src:img.src,args})},beginPath(){},ellipse(...args:number[]){petals.push(args)},fill(){}} as unknown as CanvasRenderingContext2D;
 try{
  let count=0,withVines=0;
  for(const id of maps){
   const r=REGIONS[id],before=draws.length;
   let expectedDraws=0;
   for(const original of r.platforms.filter(p=>p.oneWay)){
    const p=Object.freeze({...original}),t=ioniaTreeLayout(r,p,iw,ih)!;
    assert.deepEqual(p,original);assert.ok(t);
    const collisionLeft=t.x+t.w*(t.flip?.04:.13);
    const collisionRight=t.x+t.w*(t.flip?.87:.96);
    assert.ok(Math.abs(collisionLeft-p.x)<1e-8);assert.ok(Math.abs(collisionRight-p.x-p.w)<1e-8);
    assert.ok(Math.abs(t.top+t.topH*(ih*.351/t.split)-p.y)<1e-8);
    assert.ok(Math.abs(t.top+t.topH-t.join)<1e-8);
    if(t.floorY!==undefined){assert.equal(t.bottom,t.floorY+12);assert.ok(r.platforms.some(f=>!f.oneWay&&t.rootX>=f.x&&t.rootX<f.x+f.w&&f.y===t.floorY));}
    if(t.lowerH>0)assert.ok(Math.abs(t.join+t.lowerH-t.bottom)<1e-8);
    expectedDraws+=t.lowerH>0?2:1;count++;
    const vine=ioniaVineLayout(p,t);
    assert.deepEqual(vine,ioniaVineLayout(p,t),'stable foliage after reload');
    if(vine){withVines++;expectedDraws++;assert.ok(vine.y>=p.y+28);assert.ok(vine.y+vine.h<=t.floorY!+8);assert.ok(vine.h>=35);}

   }
   drawIoniaSakuraTrees(ctx,r,0,r.width);
   const all=draws.slice(before);assert.equal(all.length,expectedDraws);
   assert.ok(all.every(d=>d.src===IONIA_SAKURA_TREE||d.src===IONIA_SAKURA_VINE));
   const after=draws.length;
   for(const p of r.platforms.filter(p=>p.oneWay)){
    const n=petals.length;assert.equal(drawIoniaSakuraBranch(ctx,id,p,p.x-50,p.w+100,1.4),true);
    assert.ok(petals.length-n<=8);
   }
   assert.equal(draws.length,after,'no separate branch or connector image drawn over the tree');assert.equal(balance,0);
  }
  assert.equal(count,27);assert.ok(withVines>=8&&withVines<=15);
  const p=REGIONS.ionia_forest.platforms.find(p=>p.oneWay)!;
  const initial=draws.length;
  drawIoniaSakuraTrees(ctx,REGIONS.ionia_forest,99999,390);assert.equal(draws.length,initial);
  for(let n=0;n<12;n++){
   const a=ioniaBranchPetal(p,n,.5),b=ioniaBranchPetal(p,n,.8);
   assert.ok(Number.isFinite(a.x)&&Number.isFinite(b.y));assert.notEqual(a.angle,b.angle);
   assert.ok(a.alpha>=0&&a.alpha<=.75);assert.ok(b.alpha>=0&&b.alpha<=.75);
  }
  assert.ok(Array.from({length:8},(_,i)=>ioniaBranchPetal(p,i,.8).y>ioniaBranchPetal(p,i,.5).y).filter(Boolean).length>=6);
 }finally{releaseCachedImages([IONIA_SAKURA_TREE,IONIA_SAKURA_VINE]);Object.assign(globalThis,{Image:old});}
});
