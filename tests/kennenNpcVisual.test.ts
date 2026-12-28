import assert from 'node:assert/strict';
import {test} from 'node:test';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {REGIONS} from '../src/game/worldData';
import {drawKennenModel,KENNEN_SPRITE_SRC} from '../src/game/systems/kennenModel';
import {drawVillageShopkeeper} from '../src/game/systems/ioniaAlliesRenderer';
import {releaseCachedImages} from '../src/game/systems/imageCache';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {raceDialogue} from '../src/game/systems/kennenRace';
import {buildQuestJournal} from '../src/game/systems/questJournal';
import {createInitialSave} from '../src/game/save';
import type {HudSnapshot} from '../src/game/types';

function recordingCanvas(){
 let depth=0;const calls:{key:PropertyKey,args:unknown[]}[]=[];
 const ctx=new Proxy({} as CanvasRenderingContext2D,{get(_,key){return (...args:unknown[])=>{calls.push({key,args});if(key==='save')depth++;if(key==='restore')depth--;};},set(){return true;}});
 return {ctx,calls,depth:()=>depth};
}
test('Kennen model shares grounded anchor and facing with the racer, moving stride differs from idle',()=>{
 const old=globalThis.Image;
 releaseCachedImages([KENNEN_SPRITE_SRC]);
 Object.assign(globalThis,{Image:class{complete=true;naturalWidth=209;naturalHeight=320;src=''}});
 try{
  const idle=recordingCanvas(),run=recordingCanvas();
  drawKennenModel(idle.ctx,420,700,-1,.5);drawKennenModel(run.ctx,420,700,1,.5,true);
  assert.deepEqual(idle.calls.find(x=>x.key==='translate')?.args,[420,700]);
  assert.deepEqual(idle.calls.find(x=>x.key==='scale')?.args,[-1,1]);
  const sprite=idle.calls.find(x=>x.key==='drawImage')!;
  assert.ok(sprite);assert.equal(sprite.args[2],-72);assert.equal(sprite.args[4],72);
  assert.ok(run.calls.some(x=>x.key==='rotate'));
  assert.equal(idle.depth(),0);assert.equal(run.depth(),0);
 }finally{Object.assign(globalThis,{Image:old});releaseCachedImages([KENNEN_SPRITE_SRC]);}
});
test('Ionia former shop is Kennen, same location, no old model shipped or preloaded',()=>{
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_hayun')!;
 assert.equal(npc.name,'Kennen');assert.equal(npc.x,420);assert.equal(npc.y,700);
 assert.ok(!REGIONS.ionia_village.npcs.some(n=>n.name==='Hayun'));
 assert.equal(existsSync('public/assets/npc/hayun.webp'),false);
 assert.ok(!regionImageSources('ionia_village').has('/assets/npc/hayun.webp'));
 assert.ok(regionImageSources('ionia_village').has(KENNEN_SPRITE_SRC));
 assert.ok(regionImageSources('ionia_kennen_race').has(KENNEN_SPRITE_SRC));
 assert.ok(!regionImageSources('ionia_forest').has(KENNEN_SPRITE_SRC));
 assert.equal(readFileSync('public'+KENNEN_SPRITE_SRC).subarray(8,12).toString(),'WEBP');
 assert.ok(statSync('public'+KENNEN_SPRITE_SRC).size<40000);
 const {ctx,calls,depth}=recordingCanvas();assert.equal(drawVillageShopkeeper(ctx,npc,500,1),true);
 assert.ok(calls.some(c=>c.key==='fillText'&&c.args[0]==='Kennen'));assert.equal(depth(),0);
 const dialogue=raceDialogue({level:10,ioniaGear:{bootsSilver:true}},npc.id)!;assert.match(dialogue,/Ta sẽ chờ/);
 const journal=buildQuestJournal({...createInitialSave(),kennenRaceAccepted:true,level:10} as unknown as HudSnapshot);
 assert.ok(journal.pending.some(q=>q.title.includes('Đường Đua Lôi Ảnh')&&q.giver==='Kennen'));
});
