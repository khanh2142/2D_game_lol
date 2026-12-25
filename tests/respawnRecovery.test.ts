import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {GameRecovery} from '../src/components/GameRecovery';
import {getCachedImage,releaseCachedImages,trimCachedImages,cachedImageBytes} from '../src/game/systems/imageCache';
import {regionImageSources,trimRegionImages} from '../src/game/systems/regionImageCache';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {damagePlayer} from '../src/game/systems/combat';
import {REGIONS} from '../src/game/worldData';

test('region transition releases old imagery while preserving shared new-region textures',()=>{
 const old=globalThis.Image;Object.assign(globalThis,{Image:class{src='';complete=true;naturalWidth=1024;naturalHeight=1024}});
 try{
  const prev=regionImageSources('ixtal_mistwood'),next=regionImageSources('ionia_village');
  const oldBg=REGIONS.ixtal_mistwood.bgImage,newBg=REGIONS.ionia_village.bgImage;
  const beforeOld=getCachedImage(oldBg),beforeNew=getCachedImage(newBg);
  assert.ok(beforeOld&&beforeNew);
  trimRegionImages('ixtal_mistwood','ionia_village',390);
  assert.notEqual(getCachedImage(oldBg),beforeOld);
  assert.equal(getCachedImage(newBg),beforeNew);
  releaseCachedImages([...prev,...next]);
 }finally{Object.assign(globalThis,{Image:old});}
});
test('decoded image budget evicts least-used images and retains protected destination',()=>{
 const old=globalThis.Image;Object.assign(globalThis,{Image:class{src='';complete=true;naturalWidth=2048;naturalHeight=2048}});
 const urls=Array.from({length:8},(_,i)=>'test-memory-budget-'+i);
 try{
  const first=getCachedImage(urls[0]),last=getCachedImage(urls[7]);for(const u of urls.slice(1,7))getCachedImage(u);
  getCachedImage(urls[7]);trimCachedImages(64*1024*1024,new Set([urls[7]]));
  assert.ok(cachedImageBytes()<=64*1024*1024);assert.equal(getCachedImage(urls[7]),last);assert.notEqual(getCachedImage(urls[0]),first);
 }finally{releaseCachedImages(urls);Object.assign(globalThis,{Image:old});}
});
test('error UI offers reload without requiring deleting save or clicking New Game',()=>{
 const markup=renderToStaticMarkup(createElement(GameRecovery));
 assert.match(markup,/role="alert"/);assert.match(markup,/Tải lại game/);assert.match(markup,/bản lưu gần nhất/);
});
test('full campaign death-respawn from Ixtal clears old shadow/region state, centers camera and preserves progress',()=>{
 const w=globalThis.window,img=globalThis.Image,m=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:390,innerHeight:844,addEventListener:noop,removeEventListener:noop},Image:class{}});soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:390,clientHeight:844,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{
  e.startNewGame();const s=e.state;
  Object.assign(s.save,{level:70,exp:2000,expToNext:177576,gold:7000,questIndex:13,questKills:2,currentRegion:'ionia_village',unlockedRegions:['ionia_village','ixtal_mistwood'],campaignChampion:'zed',firstPotionGranted:true});
  s.recalcPlayerStats(true);e.loadRegion('ixtal_mistwood');s.zed.shadows=[{x:1500,y:300,life:4,maxLife:4,kind:'w'}];s.zed.rShadow={x:1800,y:100,life:3,maxLife:3,kind:'r'};
  const player=s.player;player.invulnTimer=0;damagePlayer(s,1e8,'basic','Sói Hắc Ám','normal','true');
  for(let i=0;i<70;i++)e.update(1/60);
  assert.equal(s.gameState,'GAME_OVER');const gold=s.save.gold,exp=s.save.exp;
  e.respawnInVillage();
  assert.equal(s.gameState,'PLAYING');assert.equal(s.save.currentRegion,'ionia_village');assert.equal(player.hp,player.maxHp);
  assert.equal(s.zed.shadows.length,0);assert.equal(s.zed.rShadow,null);assert.ok(player.onGround&&player.jumpsLeft===2);
  assert.equal(s.save.level,70);assert.equal(s.save.gold,gold);assert.equal(s.save.exp,exp);assert.equal(s.save.questIndex,13);assert.equal(s.save.questKills,2);
  assert.equal(s.save.deathGoldPouch?.regionId,'ixtal_mistwood');assert.ok(s.cameraX<600);
 }finally{e.destroy();soundFX.setMuted(m);Object.assign(globalThis,{window:w,Image:img});}
});
