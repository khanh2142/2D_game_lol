import assert from 'node:assert/strict';
import {test} from 'node:test';
import {existsSync} from 'node:fs';
import {atakhanAudioPreload} from '../src/game/atakhanAudio';
import {SoundFXEngine} from '../src/game/audio';
test('all selected Atakhan voice and effects have local Ogg and AAC assets, no music',()=>{
 for(const channel of ['voice','sfx'] as const){
  const urls=atakhanAudioPreload(channel);assert.equal(urls.length,channel==='voice'?13:14);
  for(const url of urls){assert.ok(existsSync('public'+url),url);assert.ok(existsSync('public'+url.replace('.ogg','.m4a')),url);}
 }
});
test('Atakhan voice and SFX use separate sliders and rotate without immediate repeats',()=>{
 const heard:{src:string,volume:number}[]=[];
 class AudioMock{readyState=3;paused=true;ended=false;error=null;currentTime=0;volume=1;preload='';constructor(public src:string){}canPlayType(){return 'probably'}load(){}play(){heard.push({src:this.src,volume:this.volume});this.paused=false;this.ended=true;return Promise.resolve()}pause(){this.paused=true}}
 const prior=Object.getOwnPropertyDescriptor(globalThis,'Audio');Object.defineProperty(globalThis,'Audio',{configurable:true,value:AudioMock});
 try{
  const s=new SoundFXEngine();s.setVolume(1);s.setChannelVolume('sfx',.4);s.setChannelVolume('voice',.6);
  assert.equal(s.playAtakhanVoice('aggro'),true);assert.equal(s.playAtakhanVoice('aggro'),true);
  assert.equal(s.playAtakhanSfx('claw'),true);assert.equal(s.playAtakhanSfx('claw'),true);
  assert.deepEqual(heard.map(v=>v.src.split('/').at(-1)),['vo_aggro_1.ogg','vo_aggro_2.ogg','sfx_claw_1.ogg','sfx_claw_2.ogg']);
  assert.ok(heard.slice(0,2).every(v=>v.volume===.6));assert.ok(heard.slice(2).every(v=>Math.abs(v.volume-.3)<1e-8));
  s.setChannelVolume('voice',0);assert.equal(s.playAtakhanVoice('death'),false);assert.equal(s.playAtakhanSfx('hit'),true);
  s.setMuted(true);assert.equal(s.playAtakhanSfx('hit'),false);assert.equal(heard.length,5);
 }finally{if(prior)Object.defineProperty(globalThis,'Audio',prior);else Reflect.deleteProperty(globalThis,'Audio');}
});
