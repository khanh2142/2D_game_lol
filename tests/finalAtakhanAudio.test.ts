import assert from 'node:assert/strict';
import {test} from 'node:test';
import {SoundFXEngine,XIN_DISSOLVE_SFX,GUARDIAN_ANGEL_REVIVE_SFX} from '../src/game/audio';

test('first finale preloads native Zaahen cast, slam, hit and summon before a player selects Zaahen',async t=>{
 const fetched:string[]=[],played:number[]=[];
 const urls=[...['r','zaahenRSlam','rHit','zaahenRevive'].map(x=>'/assets/audio/zaahen/sfx/'+x+'-sfx.ogg'),XIN_DISSOLVE_SFX,GUARDIAN_ANGEL_REVIVE_SFX];
 class Gain {gain={value:1};connect(){}disconnect(){}}
 class Source extends EventTarget {buffer={length:0,numberOfChannels:1};connect(){}disconnect(){}start(){played.push(this.buffer.length);}stop(){this.dispatchEvent(new Event('ended'));}}
 class Ctx {state='running';destination={};resume(){return Promise.resolve();}createGain(){return new Gain();}createBufferSource(){return new Source();}async decodeAudioData(data:ArrayBuffer){return {length:data.byteLength,numberOfChannels:1};}}
 t.mock.method(globalThis,'fetch',async(url:string)=>{fetched.push(url);return {ok:true,arrayBuffer:async()=>new ArrayBuffer(urls.includes(url)?101+urls.indexOf(url):200)};});
 const beforeW=Object.getOwnPropertyDescriptor(globalThis,'window'),beforeA=Object.getOwnPropertyDescriptor(globalThis,'Audio');
 Object.defineProperty(globalThis,'window',{configurable:true,value:{AudioContext:Ctx}});
 Object.defineProperty(globalThis,'Audio',{configurable:true,value:class{constructor(){throw Error('decoded path should not need media');}}});
 try{
  const sound=new SoundFXEngine();
  sound.setVolume(1);sound.setChannelVolume('sfx',1);sound.setChannelVolume('voice',0);
  await sound.prepareFinalZaahenAudio();
  assert.deepEqual(fetched,urls);
  let fallback=0;
  for(const cue of ['zaahenRevive','r','zaahenRSlam','rHit'] as const)sound.playFinalZaahenCue(cue,()=>fallback++);
  sound.playCinematicPetals();sound.playCinematicRevive();assert.deepEqual(played,[104,101,102,103,105,106]);assert.equal(fallback,0);assert.deepEqual(fetched,urls);
  await sound.prepareFinalZaahenAudio();assert.deepEqual(fetched,urls);
  sound.setMuted(true);sound.playFinalZaahenCue('r',()=>fallback++);sound.playCinematicPetals();sound.playGuardianAngelRevive();assert.equal(played.length,6);assert.equal(fallback,0);
 }finally{if(beforeW)Object.defineProperty(globalThis,'window',beforeW);else Reflect.deleteProperty(globalThis,'window');if(beforeA)Object.defineProperty(globalThis,'Audio',beforeA);else Reflect.deleteProperty(globalThis,'Audio');}
});

test('while native decode is pending on first play, finale cue uses an already-ready local media clip instead of silent playback',async t=>{
 const heard:string[]=[];
 class Gain {gain={value:1};connect(){}disconnect(){}}
 class Ctx {state='running';destination={};resume(){return Promise.resolve();}createGain(){return new Gain();}async decodeAudioData(){return {length:1,numberOfChannels:1};}}
 class MockAudio {readyState=3;paused=true;ended=false;error=null;currentTime=0;volume=1;preload='';constructor(public src:string){}canPlayType(){return 'probably';}load(){}play(){heard.push(this.src);return Promise.resolve();}pause(){}}
 let finish!:()=>void;
 const pending=new Promise<void>(r=>finish=r);
 t.mock.method(globalThis,'fetch',async()=>{await pending;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1)};});
 const beforeW=Object.getOwnPropertyDescriptor(globalThis,'window'),beforeA=Object.getOwnPropertyDescriptor(globalThis,'Audio');
 Object.defineProperty(globalThis,'window',{configurable:true,value:{AudioContext:Ctx}});Object.defineProperty(globalThis,'Audio',{configurable:true,value:MockAudio});
 try{
  const sound=new SoundFXEngine();sound.setVolume(1);sound.setChannelVolume('sfx',1);sound.setChannelVolume('voice',0);
  const prep=sound.prepareFinalZaahenAudio();
  let fallback=0;sound.playFinalZaahenCue('r',()=>fallback++);sound.playFinalZaahenCue('zaahenRSlam',()=>fallback++);
  sound.playCinematicPetals();sound.playCinematicRevive();assert.deepEqual(heard,['/assets/audio/zaahen/sfx/r-sfx.ogg','/assets/audio/zaahen/sfx/zaahenRSlam-sfx.ogg',XIN_DISSOLVE_SFX,GUARDIAN_ANGEL_REVIVE_SFX]);assert.equal(fallback,0);
  finish();await prep;assert.equal(heard.length,4,'no stale delayed impact');
 }finally{finish?.();if(beforeW)Object.defineProperty(globalThis,'window',beforeW);else Reflect.deleteProperty(globalThis,'window');if(beforeA)Object.defineProperty(globalThis,'Audio',beforeA);else Reflect.deleteProperty(globalThis,'Audio');}
});

test('cold Atakhan defeat SFX is preloaded, plays as one synchronized clip, obeys mute and never starts late',async t=>{
 const fetched:string[]=[],heard:string[]=[];
 class Gain{gain={value:1};connect(){}disconnect(){}}
 class Ctx{state='running';destination={};resume(){return Promise.resolve()}createGain(){return new Gain()}async decodeAudioData(){return{length:1,numberOfChannels:1}}}
 class MockAudio{readyState=3;paused=true;ended=false;error=null;currentTime=0;volume=1;preload='';constructor(public src:string){}canPlayType(){return 'probably'}load(){}play(){heard.push(this.src);return Promise.resolve()}pause(){}}
 let finish!:()=>void;const pending=new Promise<void>(r=>finish=r);
 t.mock.method(globalThis,'fetch',async(url:string)=>{fetched.push(url);await pending;return{ok:true,arrayBuffer:async()=>new ArrayBuffer(1)}})
 const beforeW=Object.getOwnPropertyDescriptor(globalThis,'window'),beforeA=Object.getOwnPropertyDescriptor(globalThis,'Audio');
 Object.defineProperty(globalThis,'window',{configurable:true,value:{AudioContext:Ctx}});
 Object.defineProperty(globalThis,'Audio',{configurable:true,value:MockAudio});
 try{
  const sound=new SoundFXEngine();sound.setVolume(1);sound.setChannelVolume('sfx',1);
  const prep=sound.prepareAtakhanDefeatAudio();sound.playAtakhanDefeat();
  assert.deepEqual(heard,['/assets/audio/atakhan/defeat.ogg']);
  finish();await prep;assert.deepEqual(fetched,['/assets/audio/atakhan/defeat.ogg']);assert.equal(heard.length,1);
  sound.setMuted(true);sound.playAtakhanDefeat();assert.equal(heard.length,1);
 }finally{finish?.();if(beforeW)Object.defineProperty(globalThis,'window',beforeW);else Reflect.deleteProperty(globalThis,'window');if(beforeA)Object.defineProperty(globalThis,'Audio',beforeA);else Reflect.deleteProperty(globalThis,'Audio');}
});
