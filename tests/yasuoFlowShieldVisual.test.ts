import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,statSync} from 'node:fs';
import {sampleYasuoFlowShield,drawYasuoFlowShield,YASUO_FLOW_SHIELD_SRC} from '../src/game/systems/yasuoFlowShieldVisual';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {releaseCachedImages} from '../src/game/systems/imageCache';

const fake=()=>({globalAlpha:1,save(){},restore(){}} as unknown as CanvasRenderingContext2D);
test('prepared wind shield persists, builds on first hit and only breaks when real shield is gone',()=>{
 const ctx=fake(),sample=(shield:number,timer:number,t:number)=>sampleYasuoFlowShield(ctx,'player','ionia_village',shield,timer,t);
 assert.equal(sample(0,0,0),null);
 assert.equal(sample(67,0,.01)?.frame,0);assert.equal(sample(67,0,.09)?.frame,1);
 for(let t=.16;t<1;t+=.1)assert.ok([2,3].includes(sample(67,0,t)!.frame));
 assert.equal(sample(60,1.25,1)?.frame,0);
 assert.ok([2,3].includes(sample(60,1.05,1.2)!.frame));
 assert.equal(sample(0,1,1.21)?.frame,4);assert.equal(sample(0,.89,1.32)?.frame,5);
 assert.equal(sample(0,.7,1.42),null);
});
test('player and bot visuals are independent; a map transition cannot replay a stale break',()=>{
 const ctx=fake();
 assert.ok(sampleYasuoFlowShield(ctx,'player','ionia_village',30,0,1));
 assert.ok(sampleYasuoFlowShield(ctx,'bot:1','ionia_village',40,0,1));
 assert.equal(sampleYasuoFlowShield(ctx,'player','ionia_village',0,0,1.05)?.frame,4);
 assert.ok([2,3].includes(sampleYasuoFlowShield(ctx,'bot:1','ionia_village',40,0,1.05)!.frame));
 assert.equal(sampleYasuoFlowShield(ctx,'player','ionia_forest',0,0,1.1),null);
});
test('single transparent asset draws a centred sprite without a second Q3 overlay',()=>{
 const b=readFileSync('public'+YASUO_FLOW_SHIELD_SRC);assert.equal(b.subarray(8,12).toString(),'WEBP');
 assert.ok(statSync('public'+YASUO_FLOW_SHIELD_SRC).size<100000);assert.ok(regionImageSources('ionia_village').has(YASUO_FLOW_SHIELD_SRC));
 const old=globalThis.Image,draws:number[][]=[];
 releaseCachedImages([YASUO_FLOW_SHIELD_SRC]);
 Object.assign(globalThis,{Image:class{complete=true;naturalWidth=768;naturalHeight=512;src=''}});
 const ctx={globalAlpha:1,save(){},restore(){},drawImage(_img:any,...args:number[]){draws.push(args)}} as unknown as CanvasRenderingContext2D;
 try{
  drawYasuoFlowShield(ctx,{x:100,y:200,w:40,h:68},67,0,5,'player','ionia_village');
  assert.equal(draws.length,1);const [, ,sw,sh,x,y,w,h]=draws[0];assert.equal(sw,256);assert.equal(sh,256);
  assert.equal(x+w/2,120);assert.ok(Math.abs(y+h/2-(200+68*.42))<1e-7);
 }finally{Object.assign(globalThis,{Image:old});releaseCachedImages([YASUO_FLOW_SHIELD_SRC]);}
});
