import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,statSync} from 'node:fs';
import {sampleImmolateAura,drawImmolateAura,IMMOLATE_FIRE_SRC,IMMOLATE_FIRE_CELL} from '../src/game/systems/immolateVisual';
import {IMMOLATE_RADIUS,inImmolateRange,tickImmolate} from '../src/game/systems/immolate';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {releaseCachedImages} from '../src/game/systems/imageCache';
import type {ImmolateState} from '../src/game/systems/immolate';

const body=(item:ImmolateState['item'])=>({x:100,y:500,w:42,h:68,hp:500,immolate:{item,next:1,armedAt:5}});
test('both items use compact decorative rings, Bami smaller/weaker; gameplay radius matches each ring',()=>{
 const a=sampleImmolateAura(body('bamisCinder'),5.2)!,b=sampleImmolateAura(body('sunfireAegis'),5.2)!;
 assert.ok(a.w<b.w);assert.equal(a.radius,58);assert.equal(b.radius,76);
 assert.ok(Math.abs(a.w*IMMOLATE_FIRE_CELL.ringWidth/IMMOLATE_FIRE_CELL.width-116)<1e-8);
 assert.equal(IMMOLATE_RADIUS.bamisCinder,a.radius);assert.equal(IMMOLATE_RADIUS.sunfireAegis,b.radius);
 for(const item of ['bamisCinder','sunfireAegis'] as const){const source=body(item),radius=sampleImmolateAura(source,5.2)!.radius;assert.equal(inImmolateRange(source,{...source,x:source.x+radius},item),true);assert.equal(inImmolateRange(source,{...source,x:source.x+radius+.01},item),false);assert.equal(inImmolateRange(source,{...source,y:source.y-radius-1},item),false);}
 assert.ok(a.h<b.h);assert.ok(a.opacity<b.opacity);assert.ok(a.frame<b.frame);
 assert.equal(a.x,121);assert.equal(a.y,565);
 const dead=body('sunfireAegis');dead.hp=0;assert.equal(sampleImmolateAura(dead,5.3),null);
 const removed={...body('sunfireAegis'),immolate:undefined};assert.equal(sampleImmolateAura(removed,8),null);
});
test('shared flame sheet animates on a fixed ground anchor, continuous playback does not restart or stack',()=>{
 const source=readFileSync('public'+IMMOLATE_FIRE_SRC);assert.equal(source.subarray(8,12).toString(),'WEBP');assert.ok(statSync('public'+IMMOLATE_FIRE_SRC).size<125000);
 assert.ok(!regionImageSources('ionia_village').has(IMMOLATE_FIRE_SRC));
 const old=globalThis.Image,draws:{args:number[],alpha:number}[]=[];
 releaseCachedImages([IMMOLATE_FIRE_SRC]);Object.assign(globalThis,{Image:class{complete=true;naturalWidth=636;naturalHeight=232;src=''}});
 const ctx={globalAlpha:1,save(){},restore(){},drawImage(this:{globalAlpha:number},_img:any,...args:number[]){draws.push({args,alpha:this.globalAlpha});}} as unknown as CanvasRenderingContext2D;
 try{
  const p=body('sunfireAegis');for(let i=0;i<6;i++){
   ctx.globalAlpha=1;drawImmolateAura(ctx,p,5+(i+.1)/12);
  }
  assert.equal(draws.length,6);
  for(let i=0;i<6;i++){
   assert.deepEqual(draws[i].args.slice(0,4),[i%3*212,Math.floor(i/3)*116,212,116]);
   assert.deepEqual(draws[i].args.slice(4),draws[0].args.slice(4));
  }
  const owner={hp:100,immolate:undefined as ImmolateState|undefined},gear={bamisCinder:true,sunfireAegis:true};
  assert.equal(tickImmolate(owner,gear,.5,10.5),0);assert.equal(owner.immolate?.item,'sunfireAegis');
  assert.equal(tickImmolate(owner,gear,4.5,15),5);
  assert.equal(owner.immolate?.armedAt,10);assert.equal(owner.immolate?.next,1);
  assert.equal(tickImmolate(owner,{},1,16),0);assert.equal(owner.immolate,undefined);
  tickImmolate(owner,gear,.5,16.5);owner.hp=0;assert.equal(tickImmolate(owner,gear,1,17.5),0);assert.equal(owner.immolate,undefined);
 }finally{Object.assign(globalThis,{Image:old});releaseCachedImages([IMMOLATE_FIRE_SRC]);}
});
