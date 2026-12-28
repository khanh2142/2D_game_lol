import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {armDespair,tickDespair,DESPAIR_RADIUS,type DespairState} from '../src/game/systems/unendingDespair';
import {DESPAIR_PULSE_SRC,DESPAIR_PULSE_CELL,DESPAIR_PULSE_SECONDS,sampleDespairPulse,drawDespairPulse} from '../src/game/systems/despairVisual';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {releaseCachedImages} from '../src/game/systems/imageCache';

test('Despair pulse appears only on 4s combat tick, six frames, same radius, disappears on removal or expiry',()=>{
 const body={x:100,y:500,w:42,h:68,hp:100,despair:undefined as DespairState|undefined,despairPulseAt:undefined as number|undefined};
 const gear={unendingDespair:true};
 armDespair(body,gear,1);assert.equal(sampleDespairPulse(body,true,1),null);
 assert.equal(tickDespair(body,gear,3,4),0);assert.equal(sampleDespairPulse(body,true,4),null);
 assert.equal(tickDespair(body,gear,1,5),1);
 const a=sampleDespairPulse(body,true,5)!;assert.equal(a.radius,85);assert.equal(a.radius,DESPAIR_RADIUS);
 assert.ok(Math.abs(a.w*DESPAIR_PULSE_CELL.artRadius/DESPAIR_PULSE_CELL.width-DESPAIR_RADIUS)<1e-9);
 assert.deepEqual(Array.from({length:6},(_,i)=>sampleDespairPulse(body,true,5+(i+.1)*DESPAIR_PULSE_SECONDS/6)!.frame),[0,1,2,3,4,5]);
 assert.equal(sampleDespairPulse(body,true,5.43),null);assert.equal(sampleDespairPulse(body,false,5.1),null);
 body.hp=0;assert.equal(sampleDespairPulse(body,true,5.1),null);
 tickDespair(body,gear,.1,5.1);assert.equal(body.despairPulseAt,undefined);
});

test('Despair visual shares one compact transparent atlas with fixed center and six cells',()=>{
 assert.equal(readFileSync('public'+DESPAIR_PULSE_SRC).subarray(8,12).toString(),'WEBP');assert.ok(statSync('public'+DESPAIR_PULSE_SRC).size<80000);
 assert.ok(!regionImageSources('ionia_village').has(DESPAIR_PULSE_SRC));
 const old=globalThis.Image,draws:number[][]=[];
 releaseCachedImages([DESPAIR_PULSE_SRC]);Object.assign(globalThis,{Image:class{complete=true;naturalWidth=648;naturalHeight=324;src=''}});
 const ctx={globalAlpha:1,save(){},restore(){},drawImage(_i:any,...args:number[]){draws.push(args)}} as unknown as CanvasRenderingContext2D;
 const b={x:100,y:500,w:42,h:68,hp:100,despairPulseAt:1};
 try{
  for(let i=0;i<6;i++){ctx.globalAlpha=1;drawDespairPulse(ctx,b,true,1+(i+.1)*DESPAIR_PULSE_SECONDS/6);}
  const {width:w,height:h}=DESPAIR_PULSE_CELL;
  assert.deepEqual(draws.map(a=>a.slice(0,4)),Array.from({length:6},(_,i)=>[i%3*w,Math.floor(i/3)*h,w,h]));
  assert.ok(draws.every(a=>a.slice(4).every((v,j)=>v===draws[0][j+4])));
  drawDespairPulse(ctx,b,true,2);assert.equal(draws.length,6);
 }finally{Object.assign(globalThis,{Image:old});releaseCachedImages([DESPAIR_PULSE_SRC]);}
});
