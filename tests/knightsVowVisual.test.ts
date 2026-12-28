import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync,readFileSync} from 'node:fs';
import {deferVowDamage,tickVowDebt,vowDebtRemaining,type VowDamageDebt} from '../src/game/systems/knightsVow';
import {VOW_RAIN_SRC,VOW_RAIN_CELL,sampleVowRain,drawVowRain} from '../src/game/systems/knightsVowVisual';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {releaseCachedImages} from '../src/game/systems/imageCache';

test('Vow rain tracks real pending damage, survives unequip, then stops on final debt or death',()=>{
 const body={x:100,y:500,w:42,h:68,hp:500,vowDebt:undefined as VowDamageDebt[]|undefined};
 assert.equal(sampleVowRain(body,1),null);
 deferVowDamage(body,{knightsVow:true},100,{name:'enemy'},false);assert.equal(sampleVowRain(body,1),null);
 deferVowDamage(body,{knightsVow:true},100,{name:'enemy'});
 assert.equal(vowDebtRemaining(body),30);
 assert.deepEqual(Array.from({length:6},(_,i)=>sampleVowRain(body,i/10)!.frame),[0,1,2,3,4,5]);
 // Equipment is deliberately not a visual input, because existing debt survives removal.
 const sample=sampleVowRain(body,1)!;body.x+=100;assert.equal(sampleVowRain(body,1)!.x,sample.x+100);
 tickVowDebt(body,1);assert.ok(sampleVowRain(body,1.2));assert.equal(vowDebtRemaining(body),20);
 tickVowDebt(body,2);assert.equal(sampleVowRain(body,3.2),null);
 deferVowDamage(body,{knightsVow:true},100,{name:'enemy'});body.hp=0;assert.equal(sampleVowRain(body,3.2),null);
});

test('Vow rain uses one transparent six-cell WebP with fixed body bounds',()=>{
 assert.equal(readFileSync('public'+VOW_RAIN_SRC).subarray(8,12).toString(),'WEBP');assert.ok(statSync('public'+VOW_RAIN_SRC).size<80000);
 assert.ok(!regionImageSources('ionia_village').has(VOW_RAIN_SRC));
 const old=globalThis.Image,draws:number[][]=[];
 releaseCachedImages([VOW_RAIN_SRC]);Object.assign(globalThis,{Image:class{complete=true;naturalWidth=432;naturalHeight=348;src=''}});
 const ctx={globalAlpha:1,save(){},restore(){},drawImage(_i:any,...args:number[]){draws.push(args)}} as unknown as CanvasRenderingContext2D;
 const b={x:100,y:500,w:42,h:68,hp:100,vowDebt:[{amount:30,nextIn:1,ticks:3,source:{name:'enemy'}}]};
 try{
  for(let i=0;i<6;i++){ctx.globalAlpha=1;drawVowRain(ctx,b,i/10);}
  const {width:w,height:h}=VOW_RAIN_CELL;
  assert.deepEqual(draws.map(a=>a.slice(0,4)),Array.from({length:6},(_,i)=>[i%3*w,Math.floor(i/3)*h,w,h]));
  assert.ok(draws.every(a=>a.slice(4).every((v,j)=>v===draws[0][j+4])));
  assert.ok(draws[0][4]>=b.x&&draws[0][4]+draws[0][6]<=b.x+b.w);
  assert.equal(draws[0][5],b.y);assert.equal(draws[0][7],b.h);
  assert.ok(draws[0][6]<b.w*.9);
  b.vowDebt=[];drawVowRain(ctx,b,1);assert.equal(draws.length,6);
 }finally{Object.assign(globalThis,{Image:old});releaseCachedImages([VOW_RAIN_SRC]);}
});
