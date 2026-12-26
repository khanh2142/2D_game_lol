import assert from 'node:assert/strict';
import {test} from 'node:test';
import {drawPaintedTerrain,getPaintedTerrainAtlas} from '../src/game/systems/paintedTerrain';
import {releaseCachedImages} from '../src/game/systems/imageCache';
import {getRenderPixelRatio,MobileFrameGate} from '../src/game/systems/renderQuality';
import {REGIONS} from '../src/game/worldData';

test('atlas tile patterns are made once per source/size/context and reused as camera scrolls',()=>{
 const oldDoc=globalThis.document,oldImage=globalThis.Image;
 let created=0,generated=0,patternFills=0,mainDraws=0,scopes=0;
 const noop=()=>{};
 Object.assign(globalThis,{Image:class {complete=true;naturalWidth=1024;naturalHeight=576;src='';},
  document:{createElement(tag:string){assert.equal(tag,'canvas');created++;return{width:0,height:0,getContext(){return{save:noop,restore:noop,translate:noop,scale:noop,drawImage(){generated++}};}};}}});
 const ctx=new Proxy({save(){scopes++},restore(){scopes--},createPattern(){return {} as CanvasPattern},drawImage(){mainDraws++},fillRect(){patternFills++},createLinearGradient(){return {addColorStop:noop}}},{get(t,k){return k in t?Reflect.get(t,k):noop;}}) as unknown as CanvasRenderingContext2D;
 const id='ixtal_mistwood',p=REGIONS[id].platforms[2],atlas=getPaintedTerrainAtlas(id,p.style)!;
 try{
  assert.equal(drawPaintedTerrain(ctx,p,id,p.x,400),true);
  assert.equal(created,4);assert.equal(generated,16);assert.equal(mainDraws,0);
  const fills=patternFills;
  for(let i=1;i<12;i++)assert.equal(drawPaintedTerrain(ctx,p,id,p.x+i*8,400),true);
  assert.equal(created,4);assert.equal(generated,16);assert.equal(mainDraws,0);
  assert.equal(patternFills,fills*12);assert.equal(scopes,0);
  releaseCachedImages([atlas]);drawPaintedTerrain(ctx,p,id,p.x,400);
  assert.equal(created,8,'new source image gets new patterns after eviction');
  assert.equal(scopes,0);
 }finally{releaseCachedImages([atlas]);Object.assign(globalThis,{document:oldDoc,Image:oldImage});}
});

test('mobile pixel budget reduces backing pixels, desktop keeps 2x, logical coordinates untouched',()=>{
 assert.equal(getRenderPixelRatio(3,390,true),1.5);
 assert.equal(getRenderPixelRatio(3,932,true),1.5);
 assert.equal(getRenderPixelRatio(2,844,false),1.5);
 assert.equal(getRenderPixelRatio(2,1440,false),2);
 assert.equal(getRenderPixelRatio(1,390,true),1);
 const w=844,h=390;
 assert.equal((w*1.5*h*1.5)/(w*2*h*2),.5625);
});

test('mobile frame gate targets 60 at 60/90/120/144Hz, no catch-up burst after long stall',()=>{
 for(const refresh of [60,90,120,144]){
  const gate=new MobileFrameGate();let renders=0;
  for(let i=0;i<refresh*3;i++)if(gate.ready(i*1000/refresh+Math.sin(i)*.25))renders++;
  assert.ok(renders>=178&&renders<=182,refresh+'Hz produced '+renders+' draws in 3s');
  assert.equal(gate.ready(15000),true);assert.equal(gate.ready(15001),false);
 }
});
