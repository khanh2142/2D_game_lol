import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { GameHud } from '../src/components/GameHud';
import { YasuoGameEngine } from '../src/game/engine';
import { soundFX } from '../src/game/audio';
import { buildHudSnapshot } from '../src/game/systems/hudSnapshot';
import { spawnEnemyFromTemplate } from '../src/game/systems/enemies';
import type { HudSnapshot } from '../src/game/types';

function withTargets(fn: (engine:any,s:any,getHud:()=>HudSnapshot)=>void) {
 const old={window:globalThis.window,Image:globalThis.Image},muted=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop,matchMedia:()=>({matches:false})},Image:class{}});
 soundFX.setMuted(true);
 let latest:HudSnapshot;
 const engine:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop}),getBoundingClientRect:()=>({width:1280,height:720,left:0,top:0})} as any,{onHudUpdate:(hud:HudSnapshot)=>{latest=hud;},onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try {
  engine.startDevMode();
  const s=engine.state;
  s.dev.panelOpen=false;s.enemies=[];s.cameraX=0;s.cameraY=0;s.getViewportSize=()=>({viewW:1280,viewH:720});
  Object.assign(s.player,{x:100,y:440});
  for(const [kind,x] of [['boss_darius',240],['wasteland_stalker',380],['karma_bot',540]] as const){
   spawnEnemyFromTemplate(s,-1,kind,x,500,0,1200);
  }
  engine.setAutoAttackOnFocus(false);
  fn(engine,s,()=>latest);
 } finally {engine.destroy();soundFX.setMuted(muted);Object.assign(globalThis,old);}
}

test('PC backquote and mobile cycle publish the exact selected monster, champion, and boss HUD without hitting',()=>withTargets((engine,s,getHud)=>{
 const [boss,monster,champion]=s.enemies;
 boss.stunTimer=1.5;monster.hp=33;champion.hp=82;
 assert.equal(buildHudSnapshot(s).activeBoss?.uid,boss.uid);
 const key=()=>engine.handleKeyDown({code:'Backquote',repeat:false,preventDefault(){}});
 key();assert.equal(s.rangedBasicTargetUid,monster.uid);assert.equal(getHud().activeBoss?.uid,monster.uid);
 assert.equal(getHud().activeBoss?.hp,33);assert.equal(getHud().activeBoss?.crowdControl,null);
 engine.cycleBasicTarget();assert.equal(getHud().activeBoss?.uid,champion.uid);assert.equal(getHud().activeBoss?.champion,'karma');
 assert.equal(getHud().activeBoss?.hp,82);assert.equal(getHud().activeBoss?.resource?.kind,'mana');
 const html=renderToStaticMarkup(createElement(GameHud,{hud:getHud()} as any));
 assert.equal((html.match(new RegExp('data-opponent-avatar="'+champion.uid+'"','g'))??[]).length,2);
 assert.doesNotMatch(html,new RegExp('data-opponent-avatar="'+boss.uid+'"'));
 key();assert.equal(getHud().activeBoss?.uid,boss.uid);assert.equal(getHud().activeBoss?.crowdControl,'stunned');
}));

test('direct touch selection immediately changes HUD; invalid lock falls back to nearby boss',()=>withTargets((engine,s,getHud)=>{
 const [boss,monster,champion]=s.enemies;
 const touch=(e:any)=>engine.handleAttackPointer({button:0,isPrimary:true,pointerType:'touch',clientX:e.x+e.w/2,clientY:e.y+e.h/2,preventDefault(){}});
 touch(champion);assert.equal(getHud().activeBoss?.uid,champion.uid);
 touch(monster);assert.equal(getHud().activeBoss?.uid,monster.uid);
 monster.dead=true;assert.equal(buildHudSnapshot(s).activeBoss?.uid,boss.uid);
 monster.dead=false;monster.x=1400;assert.equal(buildHudSnapshot(s).activeBoss?.uid,boss.uid);
 // A visible target beyond the old 720px HUD radius is still selected.
 monster.x=1050;s.rangedBasicTargetUid=monster.uid;assert.equal(buildHudSnapshot(s).activeBoss?.uid,monster.uid);
}));
