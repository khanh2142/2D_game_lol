import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BATTLE_MUSIC_TRACKS,SWIFT_STRIKE_TRACK_PATHS,IONIA_EXPLORATION_TRACK,SWIFT_STRIKE_SEGMENTS,chooseBattleTrack} from '../src/game/battleMusic';
import {battleMusicScene,backgroundMusicScene} from '../src/game/systems/battleMusicScene';
import {SoundFXEngine} from '../src/game/audio';

test('seven Swift Strike cues exactly cover the first loop, and next selection avoids repeat',()=>{
 assert.deepEqual(SWIFT_STRIKE_SEGMENTS,[[0,183],[183,364],[364,539],[539,701],[701,870],[870,1050],[1050,1237]]);
 assert.equal(SWIFT_STRIKE_TRACK_PATHS.length,7);
 assert.equal(BATTLE_MUSIC_TRACKS.length,0);
 for(let previous=0;previous<7;previous++)for(let i=0;i<10;i++)assert.notEqual(chooseBattleTrack(previous,()=>i/10,SWIFT_STRIKE_TRACK_PATHS),previous);
});
test('only real boss fights, Dev solo and practice get battle music; story cutscenes are silent',()=>{
 const e={uid:20,isBoss:true,hp:100,dead:false,bossEngaged:false};
 const ctx:any={gameState:'PLAYING',player:{hp:100},dev:{isDevMode:false},enemies:[e]};
 assert.equal(battleMusicScene(ctx),undefined);
 e.bossEngaged=true;assert.deepEqual(battleMusicScene(ctx),{key:'boss:20',paused:false});
 ctx.gameState='PAUSED';assert.deepEqual(battleMusicScene(ctx),{key:'boss:20',paused:true});
 ctx.gameState='PLAYING';e.dead=true;assert.equal(battleMusicScene(ctx),undefined);
 ctx.dev={isDevMode:true,practice:{},enemyAiActive:true,panelOpen:false};
 ctx.enemies=[{uid:44,bot:{},hp:50,dead:false}];
 assert.deepEqual(battleMusicScene(ctx),{key:'practice:44',paused:false});
 ctx.dev.practiceEnding={};assert.equal(battleMusicScene(ctx),undefined);
 ctx.dev.practiceEnding=undefined;ctx.dev.practice=undefined;
 assert.deepEqual(battleMusicScene(ctx),{key:'dev:44',paused:false});
 ctx.dev.panelOpen=true;assert.deepEqual(battleMusicScene(ctx),{key:'dev:44',paused:true});
 ctx.dev.panelOpen=false;ctx.finalAtakhan={phase:'fight',enemy:e};
 assert.deepEqual(battleMusicScene(ctx),{key:'final:20',paused:false});
 ctx.finalAtakhan.phase='reveal';assert.equal(battleMusicScene(ctx),undefined);
});
test('music reuses one media element, loops selected track, preserves pause, clears on exit and honors volume',()=>{
 let audio:any;let playCount=0;
 class FakeAudio{
  src='';paused=true;volume=1;loop=false;preload='';currentTime=0;
  constructor(){audio=this;}
  pause(){this.paused=true;}
  play(){this.paused=false;playCount++;return Promise.resolve();}
  load(){this.currentTime=0;}
  removeAttribute(name:string){if(name==='src')this.src='';}
 }
 const previous=Object.getOwnPropertyDescriptor(globalThis,'Audio');
 Object.defineProperty(globalThis,'Audio',{configurable:true,value:FakeAudio});
 try{
 const s=new SoundFXEngine();s.setVolume(.5);assert.equal(s.getChannelVolume('music'),.20);
 s.setBattleMusicScene({key:'map:ionia',paused:false,kind:'map'});const first=audio.src;
 assert.equal(first,IONIA_EXPLORATION_TRACK);assert.equal(audio.loop,true);assert.equal(audio.volume,.1);assert.equal(playCount,1);
 s.setBattleMusicScene({key:'map:ionia',paused:false,kind:'map'});assert.equal(playCount,1);
 audio.currentTime=12;s.setBattleMusicScene({key:'map:ionia',paused:true,kind:'map'});assert.equal(audio.paused,true);assert.equal(audio.currentTime,12);
 s.setBattleMusicScene({key:'map:ionia',paused:false,kind:'map'});assert.equal(audio.currentTime,12);assert.equal(playCount,2);
 s.setMuted(true);assert.equal(audio.paused,true);s.setMuted(false);assert.equal(audio.paused,false);
 s.resetBattleMusicEncounter();assert.equal(audio.src,first);assert.equal(audio.paused,false);
 s.setBattleMusicScene({key:'two',paused:false});assert.equal(audio.src,'','no placeholder or missing track requested');
 s.stopBattleMusic();assert.equal(audio.src,'');assert.equal(audio.paused,true);
 }finally{if(previous)Object.defineProperty(globalThis,'Audio',previous);else Reflect.deleteProperty(globalThis,'Audio');}
});


test('Ionia map music continues across normal maps, stops for boss, cutscene, practice and other regions',()=>{
 const ctx:any={gameState:'PLAYING',player:{hp:100},dev:{isDevMode:false},enemies:[],save:{currentRegion:'ionia_village'}};
 assert.deepEqual(backgroundMusicScene(ctx),{key:'map:ionia',kind:'map',paused:false});
 ctx.save.currentRegion='ionia_forest';assert.equal(backgroundMusicScene(ctx)?.key,'map:ionia');
 ctx.gameState='PAUSED';assert.equal(backgroundMusicScene(ctx)?.paused,true);
 ctx.gameState='PLAYING';ctx.enemies=[{uid:20,isBoss:true,hp:100,dead:false,bossEngaged:true}];assert.equal(backgroundMusicScene(ctx),undefined);
 ctx.enemies=[];ctx.finalAtakhan={phase:'reveal',enemy:{uid:20}};assert.equal(backgroundMusicScene(ctx),undefined);
 ctx.finalAtakhan=undefined;ctx.dev.practice={};assert.equal(backgroundMusicScene(ctx),undefined);
 ctx.dev.practice=undefined;ctx.save.currentRegion='noxus_bastion';assert.equal(backgroundMusicScene(ctx),undefined);
});
