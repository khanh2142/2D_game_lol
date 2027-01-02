import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import type { EnemyEntity } from '../src/game/types';
import { ATAKHAN_PORTRAIT, ATAKHAN_SPRITE_URLS, atakhanDrawingFrame, drawAtakhanSprite, drawAtakhanRetreat } from '../src/game/systems/atakhanRenderer';
import { devEnemyAvatar } from '../src/components/DevPanel';
import { spriteImageHeader } from './helpers/spriteImageHeader';

const boss=(fields:Partial<EnemyEntity>={})=>({kind:'boss_azakana',h:96,w:76,dead:false,onGround:true,vx:0,vy:0,aiState:'patrol',hitFlashTimer:0,...fields} as EnemyEntity);
test('all six Atakhan poses use 3x2 transparent atlases and Dev has a proper single-frame portrait',()=>{
  for(const url of ATAKHAN_SPRITE_URLS) {
    const data=readFileSync('public'+url);
    assert.deepEqual(spriteImageHeader(data),{width:1152,height:576,alpha:true,lossless:false,format:'webp'});
    assert.ok(data.length<500_000,url);
  }
  assert.deepEqual(devEnemyAvatar('boss_azakana'),{src:ATAKHAN_PORTRAIT,category:'boss'});
  assert.deepEqual(spriteImageHeader(readFileSync('public'+ATAKHAN_PORTRAIT)),{width:384,height:288,alpha:true,lossless:false,format:'webp'});
});
test('Atakhan advances six frames in idle and walk and uses pounce when airborne',()=>{
  const idle=boss(), moving=boss({vx:100}), jump=boss({onGround:false,vy:-600});
  for(let i=0;i<6;i++){
    assert.deepEqual(atakhanDrawingFrame(idle,(i+.1)/5),{name:'idle',frame:i});
    assert.deepEqual(atakhanDrawingFrame(moving,(i+.1)/9),{name:'move',frame:i});
  }
  assert.deepEqual(atakhanDrawingFrame(jump,1),{name:'pounce',frame:2});
  jump.vy=100;
  assert.deepEqual(atakhanDrawingFrame(jump,1),{name:'pounce',frame:4});
  jump.atakhanFlightPose='glide';
  assert.deepEqual(atakhanDrawingFrame(jump,1),{name:'pounce',frame:3});
});
test('attack frames track locked combat timing and retreat plays six defeat frames',()=>{
  const e=boss({atakhanAction:{kind:'cleave',windup:.7,elapsed:0,resolved:false} as any});
  assert.deepEqual(atakhanDrawingFrame(e,0),{name:'claw',frame:0});
  e.atakhanAction!.elapsed=.7;e.atakhanAction!.resolved=true;
  assert.deepEqual(atakhanDrawingFrame(e,1),{name:'claw',frame:3});
  e.atakhanAction!.elapsed=1.35;
  assert.deepEqual(atakhanDrawingFrame(e,1),{name:'claw',frame:5});
  e.atakhanAction!.kind='dive';e.atakhanAction!.elapsed=.4;e.atakhanAction!.resolved=false;
  assert.equal(atakhanDrawingFrame(e,1).name,'pounce');
  e.atakhanAction!.elapsed=.7;e.atakhanAction!.resolved=true;
  assert.deepEqual(atakhanDrawingFrame(e,1),{name:'pounce',frame:4});
  e.dead=true;e.retreatTime=1;
  for(let i=0;i<6;i++)assert.deepEqual(atakhanDrawingFrame(e,1+(i+.1)*.72/6),{name:'death',frame:i});
});
test('hit animation lasts beyond hit flash and source facing is corrected at the renderer',()=>{
  const e=boss({hitFlashTimer:.12});
  assert.deepEqual(atakhanDrawingFrame(e,1),{name:'hurt',frame:0});
  e.hitFlashTimer=0;
  assert.deepEqual(atakhanDrawingFrame(e,1.24),{name:'hurt',frame:3});
  assert.equal(atakhanDrawingFrame(e,1.4).name,'idle');
  const original=globalThis.Image;
  const calls:any[]=[];
  class MockImage { complete=true;naturalWidth=1152;naturalHeight=576;src=''; }
  globalThis.Image=MockImage as any;
  try{
    const ctx={save(){},restore(){},scale(...v:number[]){calls.push(['scale',...v])},drawImage(...v:any[]){calls.push(['draw',...v])}} as any;
    assert.equal(drawAtakhanSprite(ctx,boss(),.84),true);
    assert.deepEqual(calls[0],['scale',-1,1]);
    assert.equal(calls[1][1].src,'/assets/bosses/atakhan/idle.webp');
    assert.deepEqual(calls[1].slice(2,6),[384,288,384,288]);
  }finally{globalThis.Image=original;}
});

test('missing death timestamp still animates; scripted bridge retreat never uses a death sprite',()=>{
  const e=boss({dead:true});
  assert.deepEqual(atakhanDrawingFrame(e,5),{name:'death',frame:0});
  assert.deepEqual(atakhanDrawingFrame(e,5.8),{name:'death',frame:5});
  const original=globalThis.Image;
  class MockImage { complete=true;naturalWidth=1152;naturalHeight=576;src=''; }
  globalThis.Image=MockImage as any;
  const images:string[]=[];
  const ctx=new Proxy({globalAlpha:1,drawImage(img:MockImage){images.push(img.src)},createRadialGradient(){return {addColorStop(){}}}},{
    get(target,prop){return prop in target?(target as any)[prop]:()=>{}}
  }) as any;
  try{
    const dead=boss({dead:true,retreatTime:10,x:10,y:10,facing:1});
    drawAtakhanRetreat(ctx,dead,10.4,1000,0,700,false);
    assert.match(images.pop()!,/dissolve\.webp$/);
    images.length=0;drawAtakhanRetreat(ctx,dead,12.5,1000,0,700,false);assert.deepEqual(images,[]);
    dead.bridgeSkirmish=true;
    drawAtakhanRetreat(ctx,dead,11.6,1000,0,700,true);
    assert.match(images.pop()!,/pounce\.webp$/);
  }finally{globalThis.Image=original;}
});

test('Atakhan defeat uses exactly eight transparent smoke frames without an opaque JPEG background',async()=>{
 const {ATAKHAN_DISSOLVE_SRC,ATAKHAN_DISSOLVE_SECONDS,atakhanDissolveFrame,drawAtakhanDissolve}=await import('../src/game/systems/atakhanDeathVisual');
 assert.deepEqual(spriteImageHeader(readFileSync('public'+ATAKHAN_DISSOLVE_SRC)),{width:1536,height:768,alpha:true,lossless:false,format:'webp'});
 assert.equal(ATAKHAN_DISSOLVE_SECONDS,2.4);
 assert.equal(atakhanDissolveFrame(-.01),undefined);assert.equal(atakhanDissolveFrame(2.4),undefined);
 const original=globalThis.Image;class MockImage{complete=true;naturalWidth=1536;naturalHeight=768;src='';}
 globalThis.Image=MockImage as any;
 const frames:number[][]=[];
 const ctx={save(){},restore(){},scale(x:number,y:number){assert.equal(x,-1);assert.equal(y,1)},drawImage(img:MockImage,x:number,y:number,w:number,h:number){assert.equal(img.src,ATAKHAN_DISSOLVE_SRC);frames.push([x,y,w,h]);}} as any;
 try{
  for(let i=0;i<8;i++){const age=(i+.5)*2.4/8;assert.equal(atakhanDissolveFrame(age),i);assert.equal(drawAtakhanDissolve(ctx,96,age),true);}
  drawAtakhanDissolve(ctx,96,2.4);
  assert.deepEqual(frames,Array.from({length:8},(_,i)=>[i%4*384,Math.floor(i/4)*384,384,384]));
 }finally{globalThis.Image=original;}
});

test('actual Dev kills dissolve even in forest, whereas bridge and campaign forest retreats stay alive',async()=>{
 const {isAtakhanScriptedEscape}=await import('../src/game/systems/atakhanStory');
 assert.equal(isAtakhanScriptedEscape(boss(),'ionia_forest',true),false);
 assert.equal(isAtakhanScriptedEscape(boss(),'ionia_forest',false),true);
 assert.equal(isAtakhanScriptedEscape(boss({bridgeSkirmish:true}),'ionia_bridge',true),true);
 assert.equal(isAtakhanScriptedEscape(boss(),'ionia_atakhan_camp',false),false);
});
