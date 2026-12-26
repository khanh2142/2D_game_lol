import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {ZAUN_REGIONS} from '../src/game/campaign/zaun';
import {REGIONS} from '../src/game/worldData';
import {getCampaignTerrainMaterial,drawCampaignTerrainDepth} from '../src/game/systems/campaignTerrainDepth';
import {getPaintedTerrainAtlas} from '../src/game/systems/paintedTerrain';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {CAMPAIGN_SCENES} from '../src/game/systems/campaignScenery';
import {releaseCachedImages} from '../src/game/systems/imageCache';

test('four Zaun maps have distinct local WebP panoramas, shared material atlas, and existing fallback',()=>{
 const paths=new Set<string>();
 const atlas=getPaintedTerrainAtlas('zaun_sump')!;
 for(const region of ZAUN_REGIONS){
  const b=REGIONS[region].bgImage;
  assert.ok(!paths.has(b));paths.add(b);
  assert.equal(getCampaignTerrainMaterial(region),atlas);
  assert.ok(regionImageSources(region).has(atlas));
  assert.ok(regionImageSources(region).has(b));
  assert.ok(existsSync('public'+CAMPAIGN_SCENES[region]!.fallback));
  for(const p of [b,atlas]){
   const bytes=readFileSync('public'+p);
   assert.equal(bytes.subarray(8,12).toString(),'WEBP');
   assert.ok(statSync('public'+p).size<250_000,'compact mobile asset');
  }
 }
 assert.equal(paths.size,4);
 assert.equal(getPaintedTerrainAtlas('piltover_harbor'),undefined);
});
test('painted terrain draws separate atlas cells on exact unchanged support for floor and one-way ledges',()=>{
 const oldImage=globalThis.Image;
 const atlas=getPaintedTerrainAtlas('zaun_sump')!;
 let scopes=0;const drawCalls:number[][]=[];const noop=()=>{};
 Object.assign(globalThis,{Image:class {complete=true;naturalWidth=1024;naturalHeight=576;src='';}});
 const mock=new Proxy({globalAlpha:1,save(){scopes++},restore(){scopes--},drawImage(_im:any,...coords:number[]){drawCalls.push(coords)},createLinearGradient(){return {addColorStop:noop}}},{
   get(target,key){return key in target?Reflect.get(target,key):noop;}
 }) as unknown as CanvasRenderingContext2D;
 try{
  for(const region of ZAUN_REGIONS){
   for(const p of REGIONS[region].platforms){
    const snapshot=Object.freeze({...p});const start=drawCalls.length;
    assert.equal(drawCampaignTerrainDepth(mock,snapshot,region,p.x,500),true);
    assert.ok(drawCalls.length>start);
    assert.deepEqual(snapshot,p);
    assert.equal(scopes,0);
    const calls=drawCalls.slice(start);
    assert.ok(calls.some(v=>v[0]===0&&v[1]===0),'top deck');
    assert.ok(calls.some(v=>v[0]===512&&v[1]===0),'trim');
   }
  }
  const n=drawCalls.length;
  assert.equal(drawCampaignTerrainDepth(mock,REGIONS.zaun_sump.platforms[0],'zaun_sump',2000,200),true);
  assert.equal(drawCalls.length,n);
 }finally{releaseCachedImages([atlas]);Object.assign(globalThis,{Image:oldImage});}
});
