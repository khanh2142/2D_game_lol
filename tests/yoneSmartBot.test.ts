import assert from 'node:assert/strict';
import {test} from 'node:test';
import {chooseBotMove,createChampionBot,HARD_DEV_YONE_BOT_POLICY,PREVIOUS_HARD_DEV_YONE_BOT_POLICY,BOT_MOVES} from '../src/game/championBot';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {safeYoneSpiritAnchor,updateChampionBot,yoneBotEchoLethal} from '../src/game/champions/championBotRunner';
import {YONE_E_ECHO_RATIO} from '../src/game/yone';

const sense={distance:65,height:0,opponentAirborne:false,opponentKnockedUp:false,opponentAttacking:false,opponentInvuln:0,projectileInbound:false,executeReady:false,healthRatio:1,safeDashLane:true,safeSpiritAnchor:true};
test('hard Yone weaves a safe basic, prioritizes Q3 and confirmed R, and shields threats',()=>{
 const b=createChampionBot('yone',30);b.yonePolicy=HARD_DEV_YONE_BOT_POLICY;
 b.cooldowns.q=.6;
 assert.equal(chooseBotMove(b,sense),'basic');
 assert.equal(chooseBotMove(b,{...sense,threatSoon:true}),'w');
 b.cooldowns.q=0;b.qStacks=2;assert.equal(chooseBotMove(b,sense),'q3');
 assert.equal(chooseBotMove(b,{...sense,opponentKnockedUp:true,opponentAirborne:true}),'r');
 assert.equal(chooseBotMove(b,{...sense,opponentControlTime:BOT_MOVES.yone.r!.at+.01}),'r');
});
test('discretionary E requires safe ground, a viable combo and target availability',()=>{
 const b=createChampionBot('yone',30);b.yonePolicy=HARD_DEV_YONE_BOT_POLICY;b.cooldowns.q=.3;
 const far={...sense,distance:180};
 assert.equal(chooseBotMove(b,far),'e');
 assert.equal(chooseBotMove(b,{...far,safeSpiritAnchor:false}),undefined);
 assert.equal(chooseBotMove(b,{...far,safeDashLane:false}),undefined);
 assert.equal(chooseBotMove(b,{...far,opponentInvuln:1}),undefined);
 b.cooldowns.q=b.cooldowns.w=b.cooldowns.r=2;
 assert.equal(chooseBotMove(b,far),undefined);
 b.yonePolicy=PREVIOUS_HARD_DEV_YONE_BOT_POLICY;
 assert.equal(chooseBotMove(b,far),'e');
});

test('production Dev Yone recalls from actual recorded lethal echo, accounting for shields and W',()=>{
 const before={window:globalThis.window,Image:globalThis.Image},noop=()=>{},muted=soundFX.isMuted();
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop},Image:class{}});
 soundFX.setMuted(true);
 const engine:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{
  engine.startDevMode();engine.setDevConfig({level:30});engine.selectDevUnit('irelia');engine.selectDevUnit('yone_bot');
  const s=engine.state,p=s.player,e=s.enemies[0],b=e.bot;
  s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
  assert.equal(b.yonePolicy,HARD_DEV_YONE_BOT_POLICY);
  p.hp=300;p.maxHp=1000;p.invulnTimer=0;
  b.thinkDelay=0;b.spirit={x:e.x,y:e.y,facing:e.facing,remaining:3,damage:320/YONE_E_ECHO_RATIO};
  assert.equal(yoneBotEchoLethal(s,b),true);
  s.yone.shield=100;assert.equal(yoneBotEchoLethal(s,b),false);
  s.yone.shield=0;s.allyChampion.ireliaWHold=1;assert.equal(yoneBotEchoLethal(s,b),false);
  s.allyChampion.ireliaWHold=undefined;
  p.invulnTimer=.2;assert.equal(yoneBotEchoLethal(s,b),false);
  p.invulnTimer=0;
  updateChampionBot(s,e,b,1/60);
  assert.equal(b.action?.move,'recall');
  // A grounded-only safety check cannot approve an airborne anchor.
  e.onGround=false;assert.equal(safeYoneSpiritAnchor(s,e,1),false);
 }finally{engine.destroy();soundFX.setMuted(muted);Object.assign(globalThis,before);}
});
