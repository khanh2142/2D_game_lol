import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spriteImageHeader} from './helpers/spriteImageHeader';
import type {AtakhanAction,EnemyEntity,Projectile} from '../src/game/types';
import {ATAKHAN_BEAST_ATLASES,ATAKHAN_BEAST_SPRITE_URLS,beastAtakhanCastFrame,drawBeastAtakhanAttack,beastRingVisualGeometry,beastProjectileFrame,drawBeastAtakhanProjectile,beastRendFrame,drawBeastAtakhanRend} from '../src/game/systems/atakhanBeastVisual';
import {drawAtakhanSprite,drawAtakhanAttack} from '../src/game/systems/atakhanRenderer';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {ATAKHAN_ENERGY,ATAKHAN_RINGS,atakhanRingRadius,atakhanRingZones,atakhanEnergyOrigin} from '../src/game/systems/atakhanCombat';
const action=(fields:Partial<AtakhanAction>={}):AtakhanAction=>({kind:'cleave',beast:true,elapsed:0,windup:.7,facing:1,originX:500,originY:700,angle:0,zones:[{x:500,y:598,w:170,h:102}],enraged:false,resolved:false,...fields});
const boss=(fields:Partial<EnemyEntity>={})=>({kind:'boss_azakana',h:96,w:76,dead:false,onGround:true,vx:0,vy:0,aiState:'patrol',hitFlashTimer:0,...fields} as EnemyEntity);
function fakeCanvas(){
 const calls:{kind:string;args:any[]}[]=[];
 const record=(kind:string)=>(...args:any[])=>calls.push({kind,args});
 const ctx=new Proxy({globalAlpha:1,measureText(){return {width:100}},createRadialGradient(){return {addColorStop(){}}},drawImage:record('drawImage'),translate:record('translate'),scale:record('scale'),rotate:record('rotate'),fillRect:record('fillRect'),strokeRect:record('strokeRect'),save:record('save'),restore:record('restore'),setLineDash:record('setLineDash'),moveTo:record('moveTo'),lineTo:record('lineTo')},{
   get(obj,key){return key in obj?(obj as any)[key]:()=>{};}
 }) as unknown as CanvasRenderingContext2D;
 return {ctx,calls,images:()=>calls.filter(c=>c.kind==='drawImage').map(c=>c.args)};
}
function withImages(fn:()=>void){
 const original=globalThis.Image;
 class MockImage{complete=true;naturalWidth=1280;naturalHeight=640;src='';}
 globalThis.Image=MockImage as any;
 try{fn()}finally{globalThis.Image=original;}
}
test('seven optimized, alpha-bearing beast atlases retain exact dimensions, frame grids and anchors',()=>{
 assert.equal(ATAKHAN_BEAST_SPRITE_URLS.length,7);
 let total=0;
 for(const a of Object.values(ATAKHAN_BEAST_ATLASES)){
  const bytes=readFileSync('public'+a.src);total+=bytes.length;
  const h=spriteImageHeader(bytes);
  assert.equal(h.format,'webp');assert.equal(h.alpha,true);
  assert.equal(h.width,a.cols*a.w);assert.equal(h.height,Math.ceil(a.frames/a.cols)*a.h);
  assert.equal(a.anchors.length,a.frames);
  assert.ok(a.anchors.every(([x,y])=>x>=0&&x<=a.w&&y>=0&&y<=a.h));
 }
 assert.equal(total,1258964);
});
test('new claw model and slash use the impact frame in locked zone, bridge still draws only old artwork',()=>withImages(()=>{
 const a=action({elapsed:.7,resolved:true}),e=boss({atakhanAction:a});
 const c=fakeCanvas();drawAtakhanSprite(c.ctx,e,10);drawAtakhanAttack(c.ctx,e);
 const imgs=c.images();
 assert.match(imgs[0][0].src,/beast\/claw-anim\.webp$/);assert.deepEqual(imgs[0].slice(1,5),[0,288,384,288]);
 assert.match(imgs[1][0].src,/beast\/claw-vfx\.webp$/);assert.deepEqual(imgs[1].slice(1,5),[0,320,320,320]);
 assert.ok(c.calls.some(c=>c.kind==='translate'&&c.args[0]===585&&c.args[1]===649));
 assert.ok(c.calls.some(c=>c.kind==='scale'&&c.args[0]===-1));
 const legacy=fakeCanvas();a.beast=false;
 drawAtakhanSprite(legacy.ctx,e,10);drawAtakhanAttack(legacy.ctx,e);
 assert.equal(legacy.images().length,1);assert.match(legacy.images()[0][0].src,/atakhan\/claw\.webp$/);
}));
test('energy and ring model frames match channel pulses and final recovery',()=>withImages(()=>{
 for(const kind of ['energy','rings'] as const){
  const spec=kind==='energy'?ATAKHAN_ENERGY:ATAKHAN_RINGS;
  const a=action({kind,windup:.5,channelDuration:spec.channelDuration,elapsed:.49,pulseIndex:0,resolved:false});
  assert.deepEqual(beastAtakhanCastFrame(a),{pose:kind==='energy'?'energy':'ring',frame:2});
  for(let i=0;i<spec.count;i++){
   a.elapsed=a.windup+spec.channelDuration*i/spec.count;a.pulseIndex=i+1;
   assert.equal(beastAtakhanCastFrame(a)?.frame,3);
   const c=fakeCanvas();drawAtakhanSprite(c.ctx,boss({atakhanAction:a}),10);
   const img=c.images()[0];assert.match(img[0].src,kind==='energy'?/energy-cast/:/ring-cast/);
   assert.equal(img[1],0);assert.equal(img[2],kind==='energy'?330:288);
  }
  a.resolved=true;a.elapsed+=.4;assert.equal(beastAtakhanCastFrame(a)?.frame,5);
 }
}));
test('each ring uses its actual pulse index, anchor, collision band radius and a flat ground projection',()=>withImages(()=>{
 let previous=Infinity;
 for(let i=0;i<8;i++){
  const radius=atakhanRingRadius(i),width=ATAKHAN_RINGS.width;
  const {sx,sy}=beastRingVisualGeometry(i,radius,width);
  assert.ok(radius<previous);previous=radius;assert.ok(sy<sx);
  const a=action({kind:'rings',windup:.5,channelDuration:2.75,elapsed:.5+2.75*i/8,pulseIndex:i+1,ringRadius:radius,ringWidth:width,resolved:true,zones:[]});
  const c=fakeCanvas();assert.equal(drawBeastAtakhanAttack(c.ctx,boss({atakhanAction:a})),true);
  const img=c.images()[0];assert.match(img[0].src,/beast\/rings\.webp$/);
  assert.deepEqual(img.slice(1,5),[(i%4)*320,Math.floor(i/4)*320,320,320]);
  assert.equal(img[5]+160*sx,500);
  assert.ok(Math.abs(img[6]+ATAKHAN_BEAST_ATLASES.rings.anchors[i][1]*sy-697)<1e-6);
 }
 const warning=fakeCanvas();
 const a=action({kind:'rings',windup:.5,elapsed:.2,pulseIndex:0,nextPulseAt:.5,ringRadius:420,ringWidth:70,zones:atakhanRingZones(500,700,0),resolved:false});
 drawBeastAtakhanAttack(warning.ctx,boss({atakhanAction:a}));
 assert.deepEqual(warning.calls.filter(c=>c.kind==='strokeRect').map(c=>c.args),a.zones.map(z=>[z.x,z.y,z.w,z.h]));
}));
test('all four real projectile identities select distinct two-frame streams and orient along motion',()=>withImages(()=>{
 for(let i=0;i<4;i++){
  const p={atakhanEnergyShot:true,atakhanEnergyIndex:i,x:333,y:444,vx:-5,vy:5,radius:13} as Projectile;
  assert.equal(beastProjectileFrame(p,0),i*2);assert.equal(beastProjectileFrame(p,1/16),i*2+1);
  const c=fakeCanvas();assert.equal(drawBeastAtakhanProjectile(c.ctx,p,1/16),true);
  assert.deepEqual(c.calls.find(c=>c.kind==='translate')?.args,[333,444]);
  assert.ok(Math.abs(c.calls.find(c=>c.kind==='rotate')?.args[0]-Math.atan2(5,-5))<1e-6);
  assert.deepEqual(c.images()[0].slice(1,5),[((i*2+1)%4)*288,Math.floor((i*2+1)/4)*288,288,288]);
 }
 const c=fakeCanvas();assert.equal(drawBeastAtakhanProjectile(c.ctx,{} as Projectile,0),false);assert.equal(c.calls.length,0);
}));
test('passive overlay uses live 1–50 stacks, removes on expiration and does not render on defeated targets',()=>withImages(()=>{
 assert.deepEqual([1,9,18,26,35,50].map(beastRendFrame),[0,0,2,3,4,5]);
 const body={x:70,y:100,w:45,h:70,hp:100,atakhanRend:{stacks:50,expiresAt:4}};
 const c=fakeCanvas();assert.equal(drawBeastAtakhanRend(c.ctx,body,3),true);
 assert.deepEqual(c.images()[0].slice(1,5),[512,256,256,256]);
 const gone=fakeCanvas();assert.equal(drawBeastAtakhanRend(gone.ctx,body,4),false);
 body.hp=0;assert.equal(drawBeastAtakhanRend(gone.ctx,body,3),false);assert.equal(gone.calls.length,0);
}));

test('camp keeps all beast assets in the regional cache without loading them for the original Wind Bridge',()=>{
 const camp=regionImageSources('ionia_atakhan_camp'),bridge=regionImageSources('ionia_bridge');
 for(const url of ATAKHAN_BEAST_SPRITE_URLS){assert.ok(camp.has(url),url);assert.equal(bridge.has(url),false,url);}
});

test('energy telegraph starts at the shared actual mouth origin and matches the locked travel direction',()=>withImages(()=>{
 const a=action({kind:'energy',facing:-1,angle:Math.PI,elapsed:.3,windup:.5,zones:[]});
 const c=fakeCanvas();drawBeastAtakhanAttack(c.ctx,boss({atakhanAction:a}));
 const {x,y}=atakhanEnergyOrigin(a.originX,a.originY,a.facing,96);
 assert.deepEqual(c.calls.find(c=>c.kind==='moveTo')?.args,[x,y]);
 assert.deepEqual(c.calls.find(c=>c.kind==='lineTo')?.args,[x+Math.cos(a.angle)*ATAKHAN_ENERGY.range,y+Math.sin(a.angle)*ATAKHAN_ENERGY.range]);
}));
