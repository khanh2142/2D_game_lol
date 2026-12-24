import assert from 'node:assert/strict';
import {test} from 'node:test';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {tryCastYoneSkill,beginYoneRecall,clearYoneCombat} from '../src/game/champions/yoneCombat';
import {knockupEnemy,knockupDuelPlayer,Q3_STUN_DURATION} from '../src/game/systems/combat';
import {YONE_MOVES,YONE_Q3_KNOCKUP_SECONDS,YONE_Q3_R_BUFFER_SECONDS} from '../src/game/yone';
import {updateChampionBot} from '../src/game/champions/championBotRunner';

const dt=1/120;
function fixture(level:number,run:(e:any,s:any,target:any)=>void){
 const before={window:globalThis.window,Image:globalThis.Image},noop=()=>{},muted=soundFX.isMuted();
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop},Image:class{}});
 soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,
 {onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{
  e.startDevMode();e.selectDevUnit('yone');e.selectDevUnit('irelia_bot');e.setDevConfig({level,enemyAiActive:false,noCooldown:false,godMode:false});
  e.setDevPanelOpen(false);
  const s=e.state,p=s.player,target=s.enemies[0];
  p.x=950;p.facing=1;p.vx=0;p.qStacks=2;p.qStackTimer=8;p.cdQ=p.cdR=0;p.invulnTimer=0;
  target.x=p.x+125;target.y=p.y+p.h-target.h;target.vx=0;target.hp=target.maxHp=10000;
  run(e,s,target);
 }finally{e.destroy();soundFX.setMuted(muted);Object.assign(globalThis,before);}
}
function stepUntil(e:any,condition:()=>boolean,seconds=2){for(let i=0;i<seconds/dt&&!condition();i++)e.update(dt);assert.ok(condition(),'condition not reached');}
const lock=(s:any)=>Math.max(s.yone.q3Recovery,s.yone.action?.kind==='q3'?s.yone.action.duration-s.yone.action.elapsed:0);
for(const level of [1,30]){
 test('Lv'+level+' landed Q3 buffers R during final .2s without cancelling action or recovery',()=>fixture(level,(e,s,target)=>{
  e.triggerSkillFromUi('Q');
  stepUntil(e,()=>Boolean(s.yone.q3Followup));
  assert.ok(target.airborneTimer>=YONE_Q3_KNOCKUP_SECONDS-dt*2);
  assert.ok(lock(s)>YONE_Q3_R_BUFFER_SECONDS);
  e.triggerSkillFromUi('R');assert.equal(s.yone.q3Followup.queued,false);
  stepUntil(e,()=>lock(s)<=.17);
  const t=s.time;e.triggerSkillFromUi('R');assert.equal(s.yone.q3Followup.queued,true);
  assert.notEqual(s.yone.action?.kind,'r');assert.equal(s.player.cdR,0);
  stepUntil(e,()=>s.yone.action?.kind==='r');
  assert.ok(s.time-t>=.15);assert.equal(s.yone.action.elapsed,0);
  assert.equal(s.yone.q3Recovery,0);assert.equal(s.yone.q3Followup,undefined);
  const rStart=s.time;
  stepUntil(e,()=>s.dev.damageLogs.some((l:any)=>l.action==='R'));
  assert.ok(s.time-rStart>=YONE_MOVES.r.strike.at-dt);
  assert.equal(YONE_MOVES.r.strike.at,.55);
 }));
}

test('miss, dead target, stun, reset and E recall cannot trigger buffered R',()=>fixture(30,(e,s,target)=>{
 const start=()=>{clearYoneCombat(s);s.player.qStacks=2;s.player.qStackTimer=8;s.player.cdQ=s.player.cdR=0;s.player.x=950;s.player.facing=1;
  target.x=1075;target.dead=false;target.hp=10000;target.y=s.player.y+s.player.h-target.h;target.airborneTimer=0;target.suspendedTimer=0;s.duelStunTimer=0;s.duelKnockup=0;s.duelStunnedUntilLanding=false;
  e.triggerSkillFromUi('Q');};
 target.x=1600;e.triggerSkillFromUi('Q');stepUntil(e,()=>s.yone.q3Recovery>0);
 stepUntil(e,()=>lock(s)<=.17);e.triggerSkillFromUi('R');assert.equal(s.yone.q3Followup,undefined);
 stepUntil(e,()=>lock(s)<=0);assert.equal(s.player.cdR,0);
 for(const invalidate of ['dead','stun','reset','recall']){
  start();stepUntil(e,()=>Boolean(s.yone.q3Followup));stepUntil(e,()=>lock(s)<=.17);tryCastYoneSkill(s,'R');assert.equal(s.yone.q3Followup.queued,true,invalidate);
  if(invalidate==='dead')target.dead=true;
  if(invalidate==='stun')s.duelStunTimer=.5;
  if(invalidate==='reset')clearYoneCombat(s);
  if(invalidate==='recall'){s.yone.spirit={x:s.player.x,y:s.player.y,facing:1,remaining:3,damage:new Map()};beginYoneRecall(s);}
  for(let i=0;i<90;i++)e.update(dt);
  assert.equal(s.player.cdR,0,invalidate);
  assert.equal(s.yone.q3Followup,undefined,invalidate);
 }
}));

test('shared default knockup remains .75, Yone bot Q3 only uses .85',()=>fixture(30,(e,s,target)=>{
 assert.equal(Q3_STUN_DURATION,.75);knockupEnemy(s,target);assert.equal(target.airborneTimer,.75);
 knockupDuelPlayer(s);assert.equal(s.duelKnockup,.75);
 e.selectDevUnit('yone_bot');const b=s.enemies[0].bot,enemy=s.enemies[0],p=s.player;
 s.duelKnockup=0;p.invulnTimer=0;s.duelStunnedUntilLanding=false;s.dev.enemyAiActive=true;s.dev.panelOpen=false;p.hp=p.maxHp=10000;
 enemy.x=p.x-100;enemy.y=p.y+p.h-enemy.h;enemy.onGround=p.onGround=true;b.thinkDelay=0;
 b.qStacks=2;b.qTimer=8;b.cooldowns.q=0;
 updateChampionBot(s,enemy,b,dt);assert.equal(b.action?.move,'q3');
 for(let i=0;i<60&&s.duelKnockup<=0;i++)updateChampionBot(s,enemy,b,dt);
 assert.equal(s.duelKnockup,.85);
}));
