import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {TARGON_REGIONS} from '../src/game/campaign/targon';
import {FRELJORD_REGIONS} from '../src/game/campaign/freljord';
import {DEMACIA_REGIONS} from '../src/game/campaign/demacia';
import {VOID_REGIONS} from '../src/game/campaign/voidRegion';
import {ZAUN_REGIONS} from '../src/game/campaign/zaun';
import {IXTAL_REGIONS} from '../src/game/campaign/ixtal';
import {ISLES_REGIONS} from '../src/game/campaign/shadowIsles';
import {BILGEWATER_REGIONS} from '../src/game/campaign/bilgewater';
import {PILTOVER_REGIONS} from '../src/game/campaign/piltover';
import {REGIONS,REGION_ORDER} from '../src/game/worldData';
import {getCampaignTerrainMaterial,drawCampaignTerrainDepth} from '../src/game/systems/campaignTerrainDepth';
import {getPaintedTerrainAtlas} from '../src/game/systems/paintedTerrain';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {CAMPAIGN_SCENES} from '../src/game/systems/campaignScenery';
import {releaseCachedImages} from '../src/game/systems/imageCache';

const IONIA_PAINTED_REGIONS=['ionia_village','ionia_forest','ionia_wind_temple','ionia_spirit_falls','ionia_border_gate','ionia_kennen_race','shadow_order_ruins'] as const;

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
 assert.equal(getPaintedTerrainAtlas('ionia_bridge'),undefined);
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
  for(const region of [...ZAUN_REGIONS,...PILTOVER_REGIONS,...BILGEWATER_REGIONS,...ISLES_REGIONS,...IXTAL_REGIONS,...VOID_REGIONS,...DEMACIA_REGIONS,...FRELJORD_REGIONS,...TARGON_REGIONS,'shurima_ruins' as const,'noxus_bastion' as const,...IONIA_PAINTED_REGIONS]){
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
 }finally{releaseCachedImages([atlas,getPaintedTerrainAtlas('piltover_harbor')!,getPaintedTerrainAtlas('piltover_harbor','wood')!,getPaintedTerrainAtlas('bilgewater_harbor')!,getPaintedTerrainAtlas('bilgewater_harbor','wood')!,getPaintedTerrainAtlas('isles_shore')!,getPaintedTerrainAtlas('isles_shore','wood')!,getPaintedTerrainAtlas('isles_forest','moss')!,getPaintedTerrainAtlas('ixtal_mistwood')!,getPaintedTerrainAtlas('ixtal_mistwood','wood')!,getPaintedTerrainAtlas('ixtal_elemental_valley')!,getPaintedTerrainAtlas('ixtal_axiom_ruins')!,getPaintedTerrainAtlas('void_icathia')!,getPaintedTerrainAtlas('shurima_ruins')!,getPaintedTerrainAtlas('demacia_fields')!,getPaintedTerrainAtlas('freljord_tundra')!,getPaintedTerrainAtlas('targon_lunari')!,getPaintedTerrainAtlas('noxus_bastion')!,getPaintedTerrainAtlas('ionia_village')!]);Object.assign(globalThis,{Image:oldImage});}
});

test('Piltover loads four local background assets and both distinct stone and timber atlas variants at harbor',()=>{
 const stone=getPaintedTerrainAtlas('piltover_harbor')!,wood=getPaintedTerrainAtlas('piltover_harbor','wood')!;
 assert.notEqual(stone,wood);
 const panoramas=new Set<string>();
 for(const region of PILTOVER_REGIONS){
  const b=REGIONS[region].bgImage;assert.ok(!panoramas.has(b));panoramas.add(b);
  assert.ok(regionImageSources(region).has(b));
  assert.ok(regionImageSources(region).has(stone));
  assert.ok(existsSync('public'+CAMPAIGN_SCENES[region]!.fallback));
  for(const p of [b,stone,wood]){
   assert.equal(readFileSync('public'+p).subarray(8,12).toString(),'WEBP');
   assert.ok(statSync('public'+p).size<250_000);
  }
 }
 assert.ok(regionImageSources('piltover_harbor').has(wood));
 assert.ok(!regionImageSources('piltover_council').has(wood));
});

test('painted panoramas at far end of a map avoid mirrored landmark duplication',async()=>{
 const {drawSkyAndBackdrop}=await import('../src/game/systems/worldRenderer');
 const oldImage=globalThis.Image;
 const calls:any[][]=[];const noop=()=>{};
 Object.assign(globalThis,{Image:class {complete=true;naturalWidth=1440;naturalHeight=810;width=1440;height=810;src='';}});
 const ctx=new Proxy({globalAlpha:1,save:noop,restore:noop,fillRect:noop,drawImage(...args:any[]){calls.push(args)},createLinearGradient(){return {addColorStop:noop}}},{get(t,k){return k in t?Reflect.get(t,k):noop;}}) as unknown as CanvasRenderingContext2D;
 try{
  drawSkyAndBackdrop(ctx,1200,680,REGIONS.piltover_council,2300);
  assert.equal(calls.length,1,'single panorama at far end');
  const [,x,,w]=calls[0];assert.ok(x<=0&&x+w>=1200-1e-6);
 }finally{releaseCachedImages([REGIONS.piltover_council.bgImage]);Object.assign(globalThis,{Image:oldImage});}
});

test('Bilgewater panoramas are distinct and both wood/bridge and coastal masonry load where needed',()=>{
 const stone=getPaintedTerrainAtlas('bilgewater_harbor','stone')!,wood=getPaintedTerrainAtlas('bilgewater_harbor','wood')!;
 assert.notEqual(stone,wood);assert.equal(getPaintedTerrainAtlas('bilgewater_strait','bridge'),wood);
 const paths=new Set<string>();
 for(const id of BILGEWATER_REGIONS){
  const b=REGIONS[id].bgImage;assert.ok(!paths.has(b));paths.add(b);
  assert.ok(regionImageSources(id).has(b));
  assert.ok(existsSync('public'+CAMPAIGN_SCENES[id]!.fallback));
  for(const p of [b,stone,wood]){
   assert.equal(readFileSync('public'+p).subarray(8,12).toString(),'WEBP');
   assert.ok(statSync('public'+p).size<250_000);
  }
  for(const platform of REGIONS[id].platforms)assert.ok(regionImageSources(id).has(getPaintedTerrainAtlas(id,platform.style)!));
 }
 assert.ok(regionImageSources('bilgewater_harbor').has(stone));
 assert.ok(regionImageSources('bilgewater_harbor').has(wood));
});

test('Shadow Isles has distinct panoramas and three materials tied to existing stone, timber and forest terrain',()=>{
 const stone=getPaintedTerrainAtlas('isles_shore','stone')!,wood=getPaintedTerrainAtlas('isles_shore','wood')!,moss=getPaintedTerrainAtlas('isles_forest','moss')!;
 assert.equal(new Set([stone,wood,moss]).size,3);
 assert.equal(getPaintedTerrainAtlas('isles_shore','bridge'),wood);
 const paths=new Set<string>();
 for(const region of ISLES_REGIONS){
  const b=REGIONS[region].bgImage;assert.ok(!paths.has(b));paths.add(b);
  assert.ok(regionImageSources(region).has(b));
  assert.ok(existsSync('public'+CAMPAIGN_SCENES[region]!.fallback));
  for(const p of [b,stone,wood,moss]){
   assert.equal(readFileSync('public'+p).subarray(8,12).toString(),'WEBP');
   assert.ok(statSync('public'+p).size<250_000);
  }
  for(const platform of REGIONS[region].platforms)assert.ok(regionImageSources(region).has(getPaintedTerrainAtlas(region,platform.style)!));
 }
 assert.ok(regionImageSources('isles_forest').has(moss));
 assert.ok(regionImageSources('isles_forest').has(wood));
 assert.ok(regionImageSources('isles_helia').has(stone));
});

test('Ixtal has distinct panoramas and materials for rainforest roots, timber canopy, river stone and temple masonry',()=>{
 const materials=[getPaintedTerrainAtlas('ixtal_mistwood','moss')!,getPaintedTerrainAtlas('ixtal_mistwood','wood')!,getPaintedTerrainAtlas('ixtal_elemental_valley','stone')!,getPaintedTerrainAtlas('ixtal_axiom_ruins','stone')!];
 assert.equal(new Set(materials).size,4);assert.equal(getPaintedTerrainAtlas('ixtal_ixaocan','stone'),materials[3]);
 const paths=new Set<string>();
 for(const id of IXTAL_REGIONS){
  const b=REGIONS[id].bgImage;assert.ok(!paths.has(b));paths.add(b);
  assert.ok(regionImageSources(id).has(b));assert.ok(existsSync('public'+CAMPAIGN_SCENES[id]!.fallback));
  for(const p of [b,...materials]){
   assert.equal(readFileSync('public'+p).subarray(8,12).toString(),'WEBP');
   assert.ok(statSync('public'+p).size<250_000);
  }
  for(const platform of REGIONS[id].platforms)assert.ok(regionImageSources(id).has(getPaintedTerrainAtlas(id,platform.style)!));
 }
 assert.ok(regionImageSources('ixtal_mistwood').has(materials[0]));assert.ok(regionImageSources('ixtal_mistwood').has(materials[1]));
 assert.ok(regionImageSources('ixtal_elemental_valley').has(materials[2]));assert.ok(regionImageSources('ixtal_ixaocan').has(materials[3]));
});

test('painted concealment brush loads on Ixtal brush maps only, retains two paint layers',async()=>{
 const {IXTAL_BRUSH_IMAGE,IXTAL_BRUSHES,drawIxtalBrushes}=await import('../src/game/campaign/ixtalBrush');
 assert.equal(readFileSync('public'+IXTAL_BRUSH_IMAGE).subarray(8,12).toString(),'WEBP');
 assert.ok(regionImageSources('ixtal_mistwood').has(IXTAL_BRUSH_IMAGE));assert.ok(!regionImageSources('ixtal_ixaocan').has(IXTAL_BRUSH_IMAGE));
 const oldImage=globalThis.Image;const calls:any[][]=[];const noop=()=>{};
 Object.assign(globalThis,{Image:class{complete=true;naturalWidth=512;naturalHeight=220;}});
 const ctx={save:noop,restore:noop,drawImage(...args:any[]){calls.push(args)},globalAlpha:1} as unknown as CanvasRenderingContext2D;
 try{
  drawIxtalBrushes(ctx,'ixtal_mistwood',0,false);drawIxtalBrushes(ctx,'ixtal_mistwood',0,true);
  const bs=IXTAL_BRUSHES.filter(b=>b.region==='ixtal_mistwood');assert.equal(calls.length,bs.length*2);
  for(const [i,b] of bs.entries()){assert.deepEqual(calls[i].slice(1),[b.left-14,b.y-85,b.right-b.left+28,85]);assert.deepEqual(calls[i+bs.length].slice(1),[b.left-14,b.y-45,b.right-b.left+28,45]);}
 }finally{releaseCachedImages([IXTAL_BRUSH_IMAGE]);Object.assign(globalThis,{Image:oldImage});}
});

test('Void has four unique panoramas, one chitin material and shared Icathia camp art',()=>{
 const atlas=getPaintedTerrainAtlas('void_icathia')!,paths=new Set<string>();
 for(const id of VOID_REGIONS){
  const b=REGIONS[id].bgImage;
  assert.ok(!paths.has(b));paths.add(b);
  assert.ok(regionImageSources(id).has(b));assert.ok(regionImageSources(id).has(atlas));
  assert.ok(existsSync('public'+CAMPAIGN_SCENES[id]!.fallback));
  for(const p of [b,atlas]){
   assert.equal(readFileSync('public'+p).subarray(8,12).toString(),'WEBP');
   assert.ok(statSync('public'+p).size<250_000);
  }
  for(const platform of REGIONS[id].platforms)assert.equal(getCampaignTerrainMaterial(id,platform.style),atlas);
 }
 assert.equal(paths.size,4);
 assert.equal(REGIONS.rest_void.bgImage,REGIONS.void_icathia.bgImage);
 assert.equal(getPaintedTerrainAtlas('rest_void'),atlas);
 assert.ok(regionImageSources('rest_void').has(atlas));
});

test('Shurima preserves its existing painted panorama and shares the sandstone atlas with its rest camp',()=>{
 const id='shurima_ruins',atlas=getPaintedTerrainAtlas(id)!;
 assert.equal(REGIONS[id].bgImage,'/assets/terrain/campaign/phe-tich-shurima.webp');
 assert.equal(REGIONS.rest_shurima.bgImage,REGIONS[id].bgImage);
 assert.equal(getPaintedTerrainAtlas('rest_shurima'),atlas);
 assert.ok(existsSync('.'+CAMPAIGN_SCENES[id]!.fallback));
 for(const region of [id,'rest_shurima'] as const){
  assert.ok(regionImageSources(region).has(atlas));
  assert.ok(regionImageSources(region).has(REGIONS[id].bgImage));
  for(const plat of REGIONS[region].platforms)assert.equal(getCampaignTerrainMaterial(region,plat.style),atlas);
 }
 for(const p of [REGIONS[id].bgImage,atlas]){
  assert.equal(readFileSync('public'+p).subarray(8,12).toString(),'WEBP');
  assert.ok(statSync('public'+p).size<250_000);
 }
});

test('Demacia shares one Petricite atlas, reuses earth and timber materials, and has four distinct panoramas',()=>{
 const stone=getPaintedTerrainAtlas('demacia_fields','stone')!,wood=getPaintedTerrainAtlas('demacia_fields','wood')!,moss=getPaintedTerrainAtlas('demacia_fields','moss')!;
 assert.equal(wood,getPaintedTerrainAtlas('bilgewater_harbor','wood'));
 assert.equal(moss,getPaintedTerrainAtlas('ixtal_mistwood','moss'));
 assert.equal(new Set([stone,wood,moss]).size,3);
 const paths=new Set<string>();
 for(const id of DEMACIA_REGIONS){
  const b=REGIONS[id].bgImage;assert.ok(!paths.has(b));paths.add(b);
  assert.ok(regionImageSources(id).has(b));assert.ok(existsSync('public'+CAMPAIGN_SCENES[id]!.fallback));
  for(const p of [b,stone,wood,moss]){
   assert.equal(readFileSync('public'+p).subarray(8,12).toString(),'WEBP');
   assert.ok(statSync('public'+p).size<250_000);
  }
  for(const platform of REGIONS[id].platforms)assert.ok(regionImageSources(id).has(getPaintedTerrainAtlas(id,platform.style)!));
 }
 assert.equal(paths.size,4);
 assert.ok(regionImageSources('demacia_fields').has(moss));assert.ok(regionImageSources('demacia_fields').has(wood));
 assert.ok(!regionImageSources('demacia_capital').has(moss));assert.ok(!regionImageSources('demacia_capital').has(wood));
 assert.equal(REGIONS.rest_demacia.bgImage,REGIONS.demacia_fields.bgImage);
 assert.equal(getPaintedTerrainAtlas('rest_demacia'),stone);
 assert.ok(regionImageSources('rest_demacia').has(stone));
});

test('Freljord uses four distinct panoramas, a single snow and ice atlas and shared Avarosan camp art',()=>{
 const atlas=getPaintedTerrainAtlas('freljord_tundra')!,paths=new Set<string>();
 for(const id of FRELJORD_REGIONS){
  const b=REGIONS[id].bgImage;assert.ok(!paths.has(b));paths.add(b);
  assert.ok(regionImageSources(id).has(b));assert.ok(regionImageSources(id).has(atlas));
  assert.ok(existsSync('public'+CAMPAIGN_SCENES[id]!.fallback));
  for(const p of [b,atlas]){
   assert.equal(readFileSync('public'+p).subarray(8,12).toString(),'WEBP');
   assert.ok(statSync('public'+p).size<250_000);
  }
  for(const platform of REGIONS[id].platforms)assert.equal(getCampaignTerrainMaterial(id,platform.style),atlas);
 }
 assert.equal(paths.size,4);
 assert.equal(REGIONS.rest_freljord.bgImage,REGIONS.freljord_tundra.bgImage);
 assert.equal(getPaintedTerrainAtlas('rest_freljord'),atlas);
 assert.ok(regionImageSources('rest_freljord').has(atlas));
});

test('Targon reuses warm sandstone and wood, shares a celestial atlas and preserves four unique panoramas',()=>{
 const warm=getPaintedTerrainAtlas('targon_rakkor')!,wood=getPaintedTerrainAtlas('targon_rakkor','wood')!,celestial=getPaintedTerrainAtlas('targon_lunari')!;
 assert.equal(warm,getPaintedTerrainAtlas('shurima_ruins'));assert.equal(wood,getPaintedTerrainAtlas('bilgewater_harbor','wood'));
 assert.equal(getPaintedTerrainAtlas('targon_solari'),warm);assert.equal(getPaintedTerrainAtlas('targon_summit'),celestial);
 assert.notEqual(warm,celestial);
 const paths=new Set<string>();
 for(const id of TARGON_REGIONS){
  const b=REGIONS[id].bgImage;assert.ok(!paths.has(b));paths.add(b);
  assert.ok(regionImageSources(id).has(b));assert.ok(existsSync('public'+CAMPAIGN_SCENES[id]!.fallback));
  for(const p of [b,warm,wood,celestial]){
   assert.equal(readFileSync('public'+p).subarray(8,12).toString(),'WEBP');
   assert.ok(statSync('public'+p).size<250_000);
  }
  for(const platform of REGIONS[id].platforms)assert.ok(regionImageSources(id).has(getPaintedTerrainAtlas(id,platform.style)!));
 }
 assert.equal(paths.size,4);
 assert.ok(regionImageSources('targon_rakkor').has(wood));assert.ok(!regionImageSources('targon_summit').has(wood));
 assert.equal(REGIONS.rest_targon.bgImage,REGIONS.targon_rakkor.bgImage);assert.equal(getPaintedTerrainAtlas('rest_targon'),warm);
});

test('Noxus keeps its painted fortress panorama and shares basalt and iron terrain with its rest camp',()=>{
 const id='noxus_bastion',atlas=getPaintedTerrainAtlas(id)!;
 assert.equal(REGIONS[id].bgImage,'/assets/terrain/campaign/phao-dai-noxus.webp');
 assert.equal(REGIONS.rest_noxus.bgImage,REGIONS[id].bgImage);
 assert.equal(getPaintedTerrainAtlas('rest_noxus'),atlas);
 assert.ok(existsSync('.'+CAMPAIGN_SCENES[id]!.fallback));
 for(const region of [id,'rest_noxus'] as const){
  assert.ok(regionImageSources(region).has(atlas));
  assert.ok(regionImageSources(region).has(REGIONS[id].bgImage));
  for(const plat of REGIONS[region].platforms)assert.equal(getCampaignTerrainMaterial(region,plat.style),atlas);
 }
 for(const p of [REGIONS[id].bgImage,atlas]){
  assert.equal(readFileSync('public'+p).subarray(8,12).toString(),'WEBP');
  assert.ok(statSync('public'+p).size<250_000);
 }
});

test('Ionia keeps six existing unique panoramas, a separate race panorama, shared materials, and unchanged reference maps',()=>{
 const slate=getPaintedTerrainAtlas('ionia_village')!,moss=getPaintedTerrainAtlas('ixtal_mistwood','moss')!,wood=getPaintedTerrainAtlas('ixtal_mistwood','wood')!,stone=getPaintedTerrainAtlas('ixtal_elemental_valley','stone')!;
 assert.equal(getPaintedTerrainAtlas('ionia_wind_temple'),slate);
 assert.equal(getPaintedTerrainAtlas('shadow_order_ruins'),slate);
 assert.equal(getPaintedTerrainAtlas('ionia_forest'),moss);
 assert.equal(getPaintedTerrainAtlas('ionia_forest','wood'),wood);
 assert.equal(getPaintedTerrainAtlas('ionia_spirit_falls'),stone);
 assert.equal(getPaintedTerrainAtlas('ionia_border_gate','moss'),stone);
 assert.equal(getPaintedTerrainAtlas('ionia_village','wood'),getPaintedTerrainAtlas('bilgewater_harbor','wood'));
 const paths=new Set<string>();
 for(const id of IONIA_PAINTED_REGIONS){
  const b=REGIONS[id].bgImage;
  assert.ok(!paths.has(b));paths.add(b);
  assert.ok(regionImageSources(id).has(b));
  const fallback=CAMPAIGN_SCENES[id]!.fallback;
  assert.ok(existsSync(fallback.startsWith('/src/')?'.'+fallback:'public'+fallback));
  for(const p of REGIONS[id].platforms){
   const material=getPaintedTerrainAtlas(id,p.style)!;
   assert.ok(regionImageSources(id).has(material));
   for(const src of [b,material]){
    assert.equal(readFileSync('public'+src).subarray(8,12).toString(),'WEBP');
    assert.ok(statSync('public'+src).size<250_000);
   }
  }
 }
 assert.equal(paths.size,7);
 for(const id of ['wasteland_prologue','ionia_bridge'] as const){
  assert.equal(getPaintedTerrainAtlas(id),undefined);
  assert.equal(CAMPAIGN_SCENES[id],undefined);
 }
});

test('painted peach canopy is a single compact village-only cached image',async()=>{
 const {ANCIENT_PEACH}=await import('../src/game/systems/ioniaVillageLife');
 assert.ok(regionImageSources('ionia_village').has(ANCIENT_PEACH));
 assert.ok(!regionImageSources('ionia_forest').has(ANCIENT_PEACH));
 assert.equal(readFileSync('public'+ANCIENT_PEACH).subarray(8,12).toString(),'WEBP');
 assert.ok(statSync('public'+ANCIENT_PEACH).size<250_000);
});

test('all campaign maps, rest camps and side routes are covered by painted atlases or the two dedicated opening maps',()=>{
 assert.equal(REGION_ORDER.length,57);
 assert.equal(Object.keys(REGIONS).length,59);
 const special=Object.values(REGIONS).filter(region=>!getPaintedTerrainAtlas(region.id)).map(region=>region.id).sort();
 assert.deepEqual(special,['ionia_bridge','wasteland_prologue']);
 for(const region of Object.values(REGIONS)){
  if(special.includes(region.id))continue;
  for(const p of region.platforms)assert.ok(regionImageSources(region.id).has(getPaintedTerrainAtlas(region.id,p.style)!));
 }
});
