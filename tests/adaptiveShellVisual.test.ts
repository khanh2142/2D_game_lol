import {test} from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {ADAPTIVE_SHELL_SRC,ADAPTIVE_SHELL_CELL,sampleAdaptiveShell,drawAdaptiveShell} from '../src/game/systems/adaptiveShellVisual';
import {armAdaptiveShell,tickAdaptiveShell,adaptiveShellActive,type AdaptiveShellState} from '../src/game/systems/adaptiveShell';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {releaseCachedImages} from '../src/game/systems/imageCache';

test('Adaptive shell VFX forms on actual 4s activation, pulses, follows wearer and disappears when buff expires, dead or unequipped',()=>{
 const body={x:100,y:500,w:42,h:68,hp:100,adaptiveShell:undefined as AdaptiveShellState|undefined},gear={jaksho:true};
 const sample=(t:number)=>sampleAdaptiveShell(body,adaptiveShellActive(gear,body.adaptiveShell),t);
 assert.equal(sample(0),null);armAdaptiveShell(body,gear,1);
 tickAdaptiveShell(body,gear,3.9,4.9);assert.equal(sample(4.9),null);
 tickAdaptiveShell(body,gear,.1,5);assert.equal(sample(5)?.frame,0);
 assert.equal(sample(5.11)?.frame,1);assert.equal(sample(5.25)?.frame,2);
 armAdaptiveShell(body,gear,5.3);assert.ok(sample(7));
 const a=sample(7)!;body.x+=20;assert.equal(sample(7)?.x,a.x+20);
 assert.ok(a.w<=body.w*1.7);assert.ok(a.h<=body.h*.43);
 assert.ok(a.y>=body.y&&a.y+a.h<=body.y+body.h*.55);
 assert.equal(sampleAdaptiveShell(body,false,7),null);
 body.hp=0;assert.equal(sample(7),null);body.hp=100;
 tickAdaptiveShell(body,gear,5,10.4);assert.equal(sample(10.4),null);
});

test('Adaptive shell draws one compact shared atlas frame and never draws if not active',()=>{
 assert.ok(statSync('public'+ADAPTIVE_SHELL_SRC).size<100000);
 assert.ok(!regionImageSources('ionia_village').has(ADAPTIVE_SHELL_SRC));
 const old=globalThis.Image,draws:number[][]=[];
 releaseCachedImages([ADAPTIVE_SHELL_SRC]);Object.assign(globalThis,{Image:class{complete=true;naturalWidth=576;naturalHeight=144;src=''}});
 const ctx={globalAlpha:1,save(){},restore(){},drawImage(_i:any,...args:number[]){draws.push(args)}} as unknown as CanvasRenderingContext2D;
 const b={x:100,y:500,w:42,h:68,hp:100,adaptiveShell:{remaining:5,elapsed:4,armedAt:1}};
 try {
  drawAdaptiveShell(ctx,b,false,5);assert.equal(draws.length,0);
  drawAdaptiveShell(ctx,b,true,5.25);assert.equal(draws.length,1);
  assert.deepEqual(draws[0].slice(0,4),[2*ADAPTIVE_SHELL_CELL.width,0,ADAPTIVE_SHELL_CELL.width,ADAPTIVE_SHELL_CELL.height]);
 } finally {Object.assign(globalThis,{Image:old});releaseCachedImages([ADAPTIVE_SHELL_SRC]);}
});
