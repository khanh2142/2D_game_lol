import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {SoundFXEngine} from '../src/game/audio';
import {voiceVariantOrder,LOCAL_VOICE_COUNTS} from '../src/game/voiceVariants';
import {championClipUrl} from '../src/game/audioAssets';
import type {ChampionKind} from '../src/game/types';

test('voice rotation visits every recording and never returns the last twice',()=>{
 for(const count of [2,3,5,12,26]){
  let last:number|undefined;const visited=new Set<number>();
  for(let i=0;i<3*count;i++){const next=voiceVariantOrder(count,last)[0];assert.notEqual(next,last);visited.add(next);last=next;}
  assert.equal(visited.size,count);
 }
 assert.deepEqual(voiceVariantOrder(1,0),[0]);
});

test('every declared voice variant has Ogg and AAC files, without duplicates within a cue',()=>{
 for(const [champion,cues] of Object.entries(LOCAL_VOICE_COUNTS)) for(const [cue,count] of Object.entries(cues)){
  const bytes=new Set<string>();
  for(let i=0;i<count;i++){
   const url=championClipUrl(champion as ChampionKind,cue,i);
   const file=readFileSync('public'+url);
   assert.equal(file.subarray(0,4).toString(),'OggS');
   assert.equal(readFileSync('public'+url.replace('.ogg','.m4a')).subarray(4,8).toString(),'ftyp');
   bytes.add(file.toString('base64'));
  }
  assert.equal(bytes.size,count,champion+':'+cue);
 }
});

test('actual media playback rotates original voices, including both previously single-clip and old packs',()=>{
 const plays:string[]=[];
 class FakeAudio {
  readyState=4;currentTime=0;error=null;paused=true;ended=false;volume=1;
  constructor(public src:string){}
  canPlayType(){return 'probably';} load(){} pause(){this.paused=true;}
  play(){plays.push(this.src);this.paused=false;return Promise.resolve();}
 }
 const original=Object.getOwnPropertyDescriptor(globalThis,'Audio');
 Object.defineProperty(globalThis,'Audio',{configurable:true,value:FakeAudio});
 try{
  const engine=new SoundFXEngine();
  for(let i=0;i<6;i++)engine.playIonianCue('xinzhao','r');
  const xin=plays.filter(u=>u.includes('/xinzhao/')&&u.includes('rVoice'));
  // explicit priority on the selected champion allows repeated calls, but clips alternate.
  assert.equal(xin.length,6);
  assert.equal(new Set(xin).size,2);
  for(let i=1;i<xin.length;i++)assert.notEqual(xin[i],xin[i-1]);
  engine.preloadChampionGameAudio('yasuo');
  for(let i=0;i<4;i++)engine.playYasuoVoice('rVoice',true);
  const ys=plays.filter(u=>u.includes('/yasuo/')&&u.includes('rVoice'));
  assert.equal(ys.length,4);
  for(let i=1;i<ys.length;i++)assert.notEqual(ys[i],ys[i-1]);
 }finally{if(original)Object.defineProperty(globalThis,'Audio',original);else Reflect.deleteProperty(globalThis,'Audio');}
});
