import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {armThornReaction,sampleThornReaction,drawThornReaction,THORN_REACTION_SRC,THORN_REACTION_CELL,THORN_REACTION_SECONDS,type ThornReaction} from '../src/game/systems/thornReactionVisual';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {releaseCachedImages} from '../src/game/systems/imageCache';

test('Thorn reaction plays six frames only after a proc; strongest equipped item wins, short hits do not restart',()=>{
 const body={x:100,y:500,w:42,h:68,hp:100,thornReaction:undefined as ThornReaction|undefined};
 assert.equal(sampleThornReaction(body,1),null);
 armThornReaction(body,{},1);assert.equal(body.thornReaction,undefined);
 armThornReaction(body,{brambleVest:true},1);
 const bramble=sampleThornReaction(body,1.15)!;
 assert.equal(bramble.frame,2);
 armThornReaction(body,{brambleVest:true},1.15);assert.equal(body.thornReaction!.startedAt,1);
 assert.equal(sampleThornReaction(body,1.361),null);
 armThornReaction(body,{brambleVest:true,thornmail:true},2);
 const full=sampleThornReaction(body,2.15)!;assert.equal(body.thornReaction!.item,'thornmail');assert.ok(full.w>bramble.w&&full.h>bramble.h&&full.alpha>bramble.alpha);
 assert.deepEqual(Array.from({length:6},(_,i)=>sampleThornReaction(body,2+(i+.1)*THORN_REACTION_SECONDS/6)!.frame),[0,1,2,3,4,5]);
 body.x+=50;assert.equal(sampleThornReaction(body,2.15)!.x,full.x+50);
 body.hp=0;assert.equal(sampleThornReaction(body,2.15),null);
});

test('Thorn reaction reuses one six-cell WebP with fixed centered sampling',()=>{
 assert.equal(readFileSync('public'+THORN_REACTION_SRC).subarray(8,12).toString(),'WEBP');
 assert.ok(statSync('public'+THORN_REACTION_SRC).size<80000);
 assert.ok(!regionImageSources('ionia_village').has(THORN_REACTION_SRC));
 const old=globalThis.Image,draws:number[][]=[];
 releaseCachedImages([THORN_REACTION_SRC]);Object.assign(globalThis,{Image:class{complete=true;naturalWidth=576;naturalHeight=384;src=''}});
 const ctx={globalAlpha:1,save(){},restore(){},drawImage(_i:any,...args:number[]){draws.push(args)}} as unknown as CanvasRenderingContext2D;
 const b={x:100,y:500,w:42,h:68,hp:100,thornReaction:{startedAt:1,item:'thornmail'} as ThornReaction};
 try{
  for(let i=0;i<6;i++){ctx.globalAlpha=1;drawThornReaction(ctx,b,1+(i+.1)*THORN_REACTION_SECONDS/6);}
  const c=THORN_REACTION_CELL;
  assert.deepEqual(draws.map(a=>a.slice(0,4)),Array.from({length:6},(_,i)=>[i%3*c,Math.floor(i/3)*c,c,c]));
  assert.ok(draws.every(a=>a.slice(4).every((v,j)=>v===draws[0][j+4])));
  drawThornReaction(ctx,b,2);assert.equal(draws.length,6);
 }finally{Object.assign(globalThis,{Image:old});releaseCachedImages([THORN_REACTION_SRC]);}
});
