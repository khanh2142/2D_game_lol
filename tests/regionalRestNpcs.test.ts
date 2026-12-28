import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,statSync} from 'node:fs';
import {REST_HUBS,REST_NPC_ROSTERS,REST_NPC_CELL_H,REST_NPC_CELL_W,REST_NPC_SLOTS,restNpcAtlasSrc} from '../src/game/campaign/restHubs';
import {REGIONS} from '../src/game/worldData';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {drawRegionalRestNpc,drawRestCamp} from '../src/game/systems/restCampRenderer';
import {releaseCachedImages} from '../src/game/systems/imageCache';
test('55 distinct regional champion NPCs use one compact atlas per rest hub, loaded only for that hub',()=>{
 assert.equal(new Set(Object.values(REST_NPC_ROSTERS).flat()).size,55);
 for(const h of REST_HUBS){
  const src=restNpcAtlasSrc(h.id),r=REGIONS[h.id];
  assert.deepEqual(r.npcs.map(n=>n.name),h.id==='rest_zaun'?['Viktor','Ekko']:[...REST_NPC_ROSTERS[h.id]]);
  assert.deepEqual(r.npcs.map(n=>n.id),h.id==='rest_zaun'?['merchant_arelia','rest_guide']:[...REST_NPC_SLOTS]);
  const b=readFileSync('public'+src);
  assert.equal(b.subarray(8,12).toString(),'WEBP');assert.ok(statSync('public'+src).size<180_000);
  assert.ok(regionImageSources(h.id).has(src));assert.ok(!regionImageSources(h.next).has(src));
  for(const other of REST_HUBS.filter(x=>x.id!==h.id))assert.ok(!regionImageSources(h.id).has(restNpcAtlasSrc(other.id)));
 }
});
test('regional NPC render selects exact single atlas cell for each vendor and guide',()=>{
 const oldImage=globalThis.Image,noop=()=>{};const calls:any[][]=[];
 Object.assign(globalThis,{Image:class{complete=true;naturalWidth=REST_NPC_CELL_W*5;naturalHeight=REST_NPC_CELL_H;src='';}});
 const ctx=new Proxy({save:noop,restore:noop,translate:noop,scale:noop,drawImage(...args:any[]){calls.push(args)},measureText(){return {width:40}}},{get(t,k){return k in t?Reflect.get(t,k):noop;}}) as unknown as CanvasRenderingContext2D;
 const r=REGIONS.rest_piltover;
 try{
  for(const npc of r.npcs)assert.equal(drawRegionalRestNpc(ctx,r,npc,0,0),true);
  assert.equal(calls.length,5);
  for(let i=0;i<5;i++)assert.deepEqual(calls[i].slice(1,5),[i*REST_NPC_CELL_W,0,REST_NPC_CELL_W,REST_NPC_CELL_H]);
  calls.length=0;const zaun=REGIONS.rest_zaun;drawRestCamp(ctx,zaun,0,1600);assert.equal(calls.length,0);
  for(const npc of zaun.npcs)assert.equal(drawRegionalRestNpc(ctx,zaun,npc,0,0),true);
  assert.deepEqual(calls.map(c=>c[1]),[REST_NPC_CELL_W,4*REST_NPC_CELL_W]);
 }finally{releaseCachedImages([restNpcAtlasSrc('rest_piltover'),restNpcAtlasSrc('rest_zaun')]);Object.assign(globalThis,{Image:oldImage});}
});
