import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,statSync} from 'node:fs';
import {REGIONS} from '../src/game/worldData';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {drawNoxusScenery,drawNoxusRoadInlays,NOXUS_SCENERY_ATLAS} from '../src/game/systems/noxusScenery';
import {releaseCachedImages} from '../src/game/systems/imageCache';

test('Noxus props share one lightweight atlas across camp and fortress only',()=>{
 const bytes=readFileSync('public'+NOXUS_SCENERY_ATLAS);
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.ok(statSync('public'+NOXUS_SCENERY_ATLAS).size<130_000);
 assert.ok(regionImageSources('noxus_bastion').has(NOXUS_SCENERY_ATLAS));
 assert.ok(regionImageSources('rest_noxus').has(NOXUS_SCENERY_ATLAS));
 for(const id of ['ionia_border_gate','rest_piltover','piltover_harbor'] as const)assert.ok(!regionImageSources(id).has(NOXUS_SCENERY_ATLAS));
});
test('Noxus scenery culls off-screen props, paints supplied crest on banners and road, and leaves geometry untouched',()=>{
 const old=globalThis.Image,draws:number[][]=[];let balance=0;
 Object.assign(globalThis,{Image:class{complete=true;naturalWidth=1152;naturalHeight=768;src='';}});
 const ctx={globalAlpha:1,save(){balance++},restore(){balance--},drawImage(_img:any,...args:number[]){draws.push(args)}} as unknown as CanvasRenderingContext2D;
 const region=REGIONS.noxus_bastion,geometry=JSON.stringify(region.platforms);
 try{
  drawNoxusScenery(ctx,REGIONS.piltover_harbor,0,844);assert.equal(draws.length,0);
  drawNoxusScenery(ctx,region,420,390);
  assert.ok(draws.some(d=>d[0]===388&&d[1]===4),'banner');
  assert.ok(draws.some(d=>d[0]===388&&d[1]===388),'crest');
  assert.ok(draws.length<10,'only visible props');
  draws.length=0;drawNoxusRoadInlays(ctx,region,400,320);
  assert.equal(draws.length,1);assert.deepEqual(draws[0].slice(0,4),[388,388,162,164]);assert.equal(draws[0][5],region.groundY-24);
  draws.length=0;drawNoxusScenery(ctx,REGIONS.rest_noxus,0,1200);assert.equal(draws.length,4);
  assert.equal(balance,0);assert.equal(JSON.stringify(region.platforms),geometry);
 }finally{releaseCachedImages([NOXUS_SCENERY_ATLAS]);Object.assign(globalThis,{Image:old});}
});
