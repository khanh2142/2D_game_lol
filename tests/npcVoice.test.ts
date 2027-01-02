import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {npcVoiceUrl,npcVoiceUrlsForRegion} from '../src/game/npcVoiceAssets';
import manifest from '../src/game/npcVoiceManifest.json';
import {SoundFXEngine} from '../src/game/audio';
import {REGIONS} from '../src/game/worldData';
import type {NpcId,RegionId} from '../src/game/types';

test('every named NPC instance maps to exactly its own packaged voice, Ogg and AAC exist',()=>{
 let total=0;const unique=new Set<string>();
 for(const region of Object.values(REGIONS)){
  for(const npc of region.npcs){
   const url=npcVoiceUrl(region.id,npc.id);assert.ok(url,region.id+'/'+npc.id);
   assert.equal(url,manifest.champions[npc.name as keyof typeof manifest.champions],npc.name);
   assert.ok(existsSync('public'+url));assert.ok(existsSync('public'+url.replace(/\.ogg$/,'.m4a')));
   assert.equal(readFileSync('public'+url).subarray(0,4).toString(),'OggS');
   assert.equal(readFileSync('public'+url.replace(/\.ogg$/,'.m4a')).subarray(4,8).toString(),'ftyp');
   unique.add(url);total++;
  }
 }
 assert.equal(total,60);assert.equal(unique.size,58);
 assert.match(npcVoiceUrl('ionia_village','merchant_hayun')!,/kennen/);
 assert.match(npcVoiceUrl('rest_noxus','merchant_hayun')!,/draven/);
 assert.equal(npcVoiceUrl('rest_zaun','merchant_hayun'),undefined);
 assert.equal(npcVoiceUrl('ionia_village','unknown' as NpcId),undefined);
 assert.equal(npcVoiceUrlsForRegion('rest_zaun').length,2);
});

test('NPC voice preloads local current-region clips and plays once via voice bus, cancels on close',async t=>{
 const fetched:string[]=[],started:number[]=[];let stops=0;
 class Gain {gain={value:1};connect(){}disconnect(){}}
 class Source extends EventTarget {buffer={length:0,numberOfChannels:1};connect(){}disconnect(){}start(){started.push(this.buffer.length)}stop(){stops++;this.dispatchEvent(new Event('ended'))}}
 class Context {state='running';destination={};resume(){return Promise.resolve()}createGain(){return new Gain()}createBufferSource(){return new Source()}async decodeAudioData(b:ArrayBuffer){return{length:b.byteLength,numberOfChannels:1}}}
 const w=Object.getOwnPropertyDescriptor(globalThis,'window'),a=Object.getOwnPropertyDescriptor(globalThis,'Audio');
 Object.defineProperty(globalThis,'window',{configurable:true,value:{AudioContext:Context}});
 Object.defineProperty(globalThis,'Audio',{configurable:true,value:class{constructor(){throw Error('decoded voice should not require media fallback')}}});
 t.mock.method(globalThis,'fetch',async (url:string)=>{fetched.push(url);return{ok:true,arrayBuffer:async()=>new ArrayBuffer(128)}});
 try{
  const sound=new SoundFXEngine(),urls=npcVoiceUrlsForRegion('ionia_village');
  await sound.prepareNpcVoices(urls);
  assert.deepEqual(new Set(fetched),new Set(urls));assert.equal(fetched.length,4);
  assert.equal(await sound.playNpcVoice(npcVoiceUrl('ionia_village','merchant_hayun')!),true);assert.equal(started.length,1);
  sound.cancelNpcVoice();assert.equal(stops,1);
  assert.equal(await sound.playNpcVoice('https://example.com/sfx.ogg'),false);
  const camp=npcVoiceUrlsForRegion('ionia_atakhan_camp');assert.equal(camp.length,3);
  const zaahen=npcVoiceUrl('ionia_atakhan_camp','atakhan_zaahen')!;assert.match(zaahen,/zaahen/);assert.ok(existsSync('public'+zaahen));assert.ok(existsSync('public'+zaahen.replace(/\.ogg$/,'.m4a')));
  await sound.prepareNpcVoices(camp);
  assert.ok(camp.every(url=>fetched.includes(url)));
  assert.equal(await sound.playNpcVoice(camp[0]),true);assert.equal(started.length,2);
  sound.cancelNpcVoice();
  assert.equal(await sound.playNpcVoice('/assets/audio/yunara/game-audio/wVoice-0.ogg'),false,'only authored NPC clips');
  sound.setMuted(true);assert.equal(await sound.playNpcVoice(urls[0]),false);assert.equal(started.length,2);
 }finally{if(w)Object.defineProperty(globalThis,'window',w);else Reflect.deleteProperty(globalThis,'window');if(a)Object.defineProperty(globalThis,'Audio',a);else Reflect.deleteProperty(globalThis,'Audio');}
});
