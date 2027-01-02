import {test} from 'node:test';
import assert from 'node:assert/strict';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {castXinSkill,fireXinBasic,tickXinPlayer,updateXinBot,xinState,XIN_R_RADIUS,xinDistance} from '../src/game/champions/xinzhaoCombat';
import {damageEnemy,damagePlayer} from '../src/game/systems/combat';
import {updateEnemies} from '../src/game/systems/enemies';
import {updateProjectiles,updateTornadoes} from '../src/game/systems/projectiles';
import {REGIONS} from '../src/game/worldData';
import {updatePlayerPhysics} from '../src/game/systems/physics';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
import {GameHud} from '../src/components/GameHud';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {XIN_ICONS,CHAMPION_NAMES,CHAMPION_PORTRAITS} from '../src/game/worldData';
import {XIN_W_TIMING,XIN_W_RANGE} from '../src/game/champions/xinzhaoTiming';
import {XIN_SPRITES,XIN_Q_GLOW,selectXinPose,xinSpearGlows,xinIdleFrame} from '../src/game/champions/xinzhaoVisual';
import {spriteImageHeader} from './helpers/spriteImageHeader';
import {readFileSync} from 'node:fs';
import {TRIAL_CHAMPIONS} from '../src/game/systems/championTrial';
const noop=()=>{};
function game(fn:(e:any,s:any)=>void){
 const old={window:globalThis.window,Image:globalThis.Image};const muted=soundFX.isMuted();
 Object.assign(globalThis,{window:{innerWidth:1333,innerHeight:869,matchMedia:()=>({matches:false}),addEventListener:noop,removeEventListener:noop},Image:class{}});
 soundFX.setMuted(true);
 const eng:any=new YasuoGameEngine({clientWidth:1333,clientHeight:869,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{eng.startDevMode();eng.selectDevUnit('xinzhao');eng.selectDevUnit('yasuo_bot');eng.setDevConfig({noCooldown:false,godMode:false,enemyAiActive:false});const s=eng.state;s.dev.panelOpen=false;s.player.invulnTimer=0;s.enemies=s.enemies.filter((x:any)=>x.bot);s.save.ioniaGear={};s.recalcPlayerStats(true);fn(eng,s);}
 finally{eng.destroy();soundFX.setMuted(muted);Object.assign(globalThis,old);}
}
function place(p:any,x:number,y=700){Object.assign(p,{x,y:y-p.h,vx:0,vy:0,onGround:true,facing:1});}
function setup(s:any,dist=65){const p=s.player,e=s.enemies[0];place(p,900);place(e,900+dist);e.hp=e.maxHp=50000;s.rangedBasicTargetUid=e.uid;return {p,e,v:s.allyChampion};}
test('Xin Zhao is playable, mana-based, transformable and has official five icons and 67 model frames',()=>game((eng,s)=>{
 assert.equal(s.getChampion(),'xinzhao');assert.equal(s.player.resource.kind,'mana');assert.ok(TRIAL_CHAMPIONS.includes('xinzhao'));assert.equal(CHAMPION_NAMES.xinzhao,'Xin Zhao');
 for(const path of [...Object.values(XIN_ICONS),CHAMPION_PORTRAITS.xinzhao])assert.equal(readFileSync('public'+path).subarray(1,4).toString(),'PNG');
 const portrait=readFileSync('public'+CHAMPION_PORTRAITS.xinzhao);assert.equal(portrait.readUInt32BE(16),300);assert.equal(portrait.readUInt32BE(20),300);
 assert.equal(Object.values(XIN_SPRITES).reduce((n,d)=>n+d.frames,0),67);
 for(const d of Object.values(XIN_SPRITES)){const h=spriteImageHeader(readFileSync('public'+d.src));assert.deepEqual([h.width,h.height,h.alpha],[d.w*d.cols,d.h*Math.ceil(d.frames/d.cols),true]);}
 const html=renderToStaticMarkup(createElement(GameHud,{hud:buildHudSnapshot(s)} as any));assert.ok(html.includes(XIN_ICONS.q));assert.match(html,/data-xin-passive-stacks/);
}));
test('P stacks only on landed basics, third strike adds damage and heals',()=>game((eng,s)=>{
 const {p,e,v}=setup(s);p.hp=p.maxHp*.5;const oldHp=p.hp;
 for(let i=0;i<2;i++){p.basicAttackCooldown=0;fireXinBasic(s);assert.equal(xinState(v).passive,i+1);}
 place(e,1250);p.basicAttackCooldown=0;fireXinBasic(s);assert.equal(xinState(v).passive,2);
 place(e,965);p.basicAttackCooldown=0;fireXinBasic(s);assert.equal(xinState(v).passive,0);assert.ok(p.hp>oldHp);
}));
test('Q resets basic, consumes precisely three attacks and knocks up third; W/E/R cooldowns reduced',()=>game((eng,s)=>{
 const {p,e,v}=setup(s);p.basicAttackCooldown=.7;p.cdW=p.cdE=p.cdR=6;
 castXinSkill(s,'Q');assert.equal(p.basicAttackCooldown,0);assert.equal(xinState(v).qStacks,3);
 for(let i=0;i<3;i++){p.basicAttackCooldown=0;fireXinBasic(s);assert.equal(xinState(v).qStacks,2-i);assert.equal(xinState(v).qVisualStrike,i+1);assert.equal(selectXinPose(p,v,0).frame,i*4);if(i<2)assert.equal(e.airborneTimer,0);}
 assert.ok(e.airborneTimer>0);assert.deepEqual([p.cdW,p.cdE,p.cdR],[3,3,3]);
}));
test('W has separate sweep and delayed thrust that marks and slows; E extends only to marked target',()=>game((eng,s)=>{
 const {p,e,v}=setup(s,280);const before=e.hp;
 place(e,p.x+p.w/2+XIN_W_RANGE-5);castXinSkill(s,'E');assert.equal(p.cdE,9);const free=xinState(v).pending;assert.ok(free?.kind==='e'&&free.targetUid===undefined);
 for(let i=0;i<14;i++){tickXinPlayer(s,1/60);updatePlayerPhysics(s,1/60);}assert.equal(e.hp,before);assert.equal(xinState(v).eSpeedRemaining,0);place(p,900);place(e,p.x+p.w/2+XIN_W_RANGE-5);p.cdE=0;p.resource.current=p.resource.max;
 castXinSkill(s,'W');assert.equal(e.hp,before);
 tickXinPlayer(s,.26);assert.equal(e.hp,before);tickXinPlayer(s,.01);assert.ok(e.hp<before);assert.equal(xinState(v).challengeUid,e.uid);assert.equal(e.hextechSlow.strength,.5);
 place(e,1290);castXinSkill(s,'E');assert.ok(p.dashingTimer>0);
 for(let i=0;i<20;i++){tickXinPlayer(s,1/60);updatePlayerPhysics(s,1/60);}
 assert.ok(p.x>1100);assert.ok(xinState(v).eSpeedRemaining>0);assert.equal(e.hextechSlow.strength,.3);
}));
test('E cannot dash through solid wall/locked temple gate, and does not spend mana on unreachable target',()=>game((eng,s)=>{
 eng.loadRegion('ionia_wind_temple');
 const p=s.player,e=s.enemies.find((x:any)=>!x.dead);assert.ok(e);place(p,650);place(e,820);s.rangedBasicTargetUid=e.uid;
 const mp=p.resource.current;castXinSkill(s,'E');assert.equal(p.resource.current,mp);assert.equal(p.dashingTimer,0);
}));
test('R challenges, shoves unchallenged targets, blocks outside champion damage only and expires',()=>game((eng,s)=>{
 const {p,e,v}=setup(s,85);const start=e.x;castXinSkill(s,'R');assert.equal(e.x,start);assert.ok(e.airborneTimer>0&&e.vy<0);for(let i=0;i<20;i++)updateEnemies(s,1/60);assert.ok(e.x>start&&xinDistance(p,e)>XIN_R_RADIUS);assert.equal(xinState(v).rRemaining,4);
 p.invulnTimer=0;place(e,p.x+XIN_R_RADIUS+80);const hp=p.hp;
 assert.equal(damagePlayer(s,100,'skill','Bot Yasuo','normal','physical',false,false,undefined,false,e),null);assert.equal(p.hp,hp);
 place(e,p.x+65);p.invulnTimer=0;assert.ok((damagePlayer(s,100,'skill','Bot Yasuo','normal','physical',false,false,undefined,false,e)??0)>0);
 tickXinPlayer(s,4);place(e,p.x+300);p.invulnTimer=0;assert.ok((damagePlayer(s,100,'skill','Bot Yasuo','normal','physical',false,false,undefined,false,e)??0)>0);
}));
test('R preserves challenged target inside ring and Q/R expire/reset correctly',()=>game((eng,s)=>{
 const {p,e,v}=setup(s);castXinSkill(s,'W');tickXinPlayer(s,.27);assert.ok(isXinChallengeMarked(xinState(v),e.uid));const old=e.x;castXinSkill(s,'R');assert.equal(e.x,old);assert.equal(e.airborneTimer,0);assert.equal(e.knockbackMotion,undefined);
 castXinSkill(s,'Q');tickXinPlayer(s,5);assert.equal(xinState(v).qStacks,0);assert.equal(xinState(v).rRemaining,0);
}));
test('Xin bot uses R, W, E and Q and blocks ranged incoming when active',()=>game((eng,s)=>{
 eng.selectDevUnit('xinzhao_bot');const e=s.enemies.find((x:any)=>x.bot?.champion==='xinzhao');assert.ok(e);const p=s.player,b=e.bot;
 place(e,1100);place(p,1030);s.dev.enemyAiActive=true;s.dev.panelOpen=false;b.thinkDelay=0;
 updateXinBot(s,e,b,1/60);const v=b.ionian.visual,st=xinState(v);assert.equal(st.rRemaining,4);
 place(p,700);const hp=e.hp;assert.equal(damageEnemy(s,e,100,false,false),0);assert.equal(e.hp,hp);
 place(p,1030);assert.ok(damageEnemy(s,e,100,false,false)>0);
 p.invulnTimer=0;st.rRemaining=0;b.cooldowns.r=99;b.thinkDelay=0;v.actionTimer=0;b.cooldowns.w=0;
 updateXinBot(s,e,b,1/60);assert.equal(st.pending?.kind,'w');updateXinBot(s,e,b,.27);assert.equal(st.challengeUid,-1);
 p.invulnTimer=0;place(p,720);b.cooldowns.w=99;b.cooldowns.e=0;b.thinkDelay=0;v.actionTimer=0;
 updateXinBot(s,e,b,1/60);assert.equal(st.pending?.kind,'e');for(let i=0;i<15;i++)updateXinBot(s,e,b,1/60);assert.ok(st.eSpeedRemaining>0);
 b.cooldowns.e=99;b.cooldowns.q=0;b.thinkDelay=0;v.actionTimer=0;updateXinBot(s,e,b,1/60);assert.equal(st.qStacks,3);
}));
test('animation atlas uses independent states and final death frame remains fixed',()=>{
 const b:any={onGround:true,vx:0,vy:0,hitFlashTimer:0,defeatTimer:0},v={actionKind:'none',actionTimer:0,actionDuration:.3,hurtAnimTimer:0};
 assert.deepEqual(selectXinPose(b,v,0),{pose:'idle',frame:0});assert.equal(selectXinPose({...b,vx:120},v,.3).pose,'run');assert.equal(selectXinPose({...b,onGround:false},v,.1).pose,'jump');assert.equal(selectXinPose(b,{...v,actionKind:'basic',actionTimer:.1},0).pose,'basic');assert.equal(selectXinPose(b,{...v,hurtAnimTimer:.2},0).pose,'hurt');assert.deepEqual(selectXinPose({...b,defeatTimer:8},v,0),{pose:'defeat',frame:4});
});

test('Xin Zhao six-frame idle matches Yasuo/Yone 6 fps cadence and loops',()=>{
 assert.deepEqual(Array.from({length:6},(_,i)=>xinIdleFrame((i+.5)/6)),[0,1,2,3,4,5]);
 assert.equal(xinIdleFrame(1.01),0);assert.equal(xinIdleFrame(-1),0);
 assert.equal(XIN_SPRITES.idle.frames,6);assert.equal(XIN_SPRITES.idle.cols,3);
});

import {drawXinModel,drawXinRIcons,sampleXinRIcons,XIN_R_ORBIT_ICON,drawXinRBoundary,XIN_R_RING} from '../src/game/champions/xinzhaoVisual';
import {releaseCachedImages} from '../src/game/systems/imageCache';
test('Xin idle renderer reads the correct cell of the 3x2 atlas',()=>{
 const old=globalThis.Image, paths=Object.values(XIN_SPRITES).map(x=>x.src);
 releaseCachedImages(paths);
 Object.assign(globalThis,{Image:class{complete=true;naturalWidth=1664;src=''}});
 const calls:any[][]=[];const ctx={save:noop,restore:noop,translate:noop,scale:noop,drawImage:(...a:any[])=>calls.push(a)} as unknown as CanvasRenderingContext2D;
 const b:any={x:100,y:100,w:42,h:94,onGround:true,vx:0,vy:0,facing:1,defeatTimer:0,hitFlashTimer:0},v={actionKind:'none',actionTimer:0,actionDuration:.3,hurtAnimTimer:0};
 try{
  drawXinModel(ctx,b,v,.42);drawXinModel(ctx,b,v,.88);
  assert.deepEqual(calls.map(c=>c.slice(1,5)),[[832,0,416,240],[832,240,416,240]]);
 }finally{releaseCachedImages(paths);Object.assign(globalThis,{Image:old});}
});

test('Xin skill poses: independent Q strikes, W sweep/thrust at 270ms, E dash and R sweep',()=>{
 const b:any={onGround:true,vx:0,vy:0,hitFlashTimer:0,defeatTimer:0};
 const xin:any={qStacks:3,qRemaining:5,qVisualStrike:1};
 const v={actionKind:'basic',actionTimer:.32,actionDuration:.32,hurtAnimTimer:0,xin};
 for(let strike=1;strike<=3;strike++){
  xin.qVisualStrike=strike;
  for(let cell=0;cell<4;cell++){
   v.actionTimer=.32*(1-(cell+.5)/4);
   assert.deepEqual(selectXinPose(b,v,0),{pose:'qAttack',frame:(strike-1)*4+cell});
  }
  v.actionTimer=.0001;assert.equal(selectXinPose(b,v,0).frame,strike*4-1);
 }
 assert.equal(selectXinPose(b,{...v,actionKind:'q'},0).pose,'idle');
 assert.deepEqual(selectXinPose(b,{...v,actionKind:'w',actionDuration:.54,actionTimer:.39},0),{pose:'w',frame:5});
 assert.deepEqual(selectXinPose(b,{...v,actionKind:'w',actionDuration:.54,actionTimer:.27},0),{pose:'w',frame:10});
 assert.equal(selectXinPose(b,{...v,actionKind:'e'},0).pose,'e');
 assert.equal(selectXinPose(b,{...v,actionKind:'r'},0).pose,'r');
});
test('12-frame Q atlas renders each strike row in order at original scale for both facings',()=>{
 const old=globalThis.Image, paths=[...Object.values(XIN_SPRITES).map(x=>x.src),XIN_Q_GLOW.src];
 releaseCachedImages(paths);
 Object.assign(globalThis,{Image:class{complete=true;naturalWidth=2048;src=''}});
 const calls:any[][]=[],scales:number[][]=[];
 const ctx={save:noop,restore:noop,translate:noop,scale:(...a:number[])=>scales.push(a),drawImage:(...a:any[])=>calls.push(a)} as unknown as CanvasRenderingContext2D;
 const b:any={x:100,y:100,w:42,h:94,onGround:true,vx:0,vy:0,facing:1,defeatTimer:0};
 const xin:any={qStacks:2,qRemaining:4,qVisualStrike:1};
 const v={actionKind:'basic',actionTimer:.32,actionDuration:.32,hurtAnimTimer:0,xin};
 try{
  for(const facing of [1,-1]){
   b.facing=facing;
   for(let strike=1;strike<=3;strike++){
    xin.qVisualStrike=strike;xin.qStacks=3-strike;
    for(let cell=0;cell<4;cell++){
     calls.length=0;scales.length=0;v.actionTimer=.32*(1-(cell+.5)/4);
     drawXinModel(ctx,b,v,1);
     assert.equal(calls.length,1,'baked spear light is not drawn twice');
     assert.deepEqual(calls[0].slice(1,5),[cell*512,(strike-1)*288,512,288]);
     assert.deepEqual(scales,[[facing,1]]);
     assert.equal(calls[0][7],512*(98/240));
     assert.equal(calls[0][8],288*(98/240));
    }
   }
  }
 }finally{releaseCachedImages(paths);Object.assign(globalThis,{Image:old});}
});

test('Q spear light uses supplied 4-frame strip and stops on expiry, spending third charge or death',()=>{
 const old=globalThis.Image, paths=[...Object.values(XIN_SPRITES).map(x=>x.src),XIN_Q_GLOW.src];
 releaseCachedImages(paths);
 Object.assign(globalThis,{Image:class{complete=true;naturalWidth=1536;src=''}});
 const calls:any[][]=[];const ctx={save:noop,restore:noop,translate:noop,scale:noop,rotate:noop,createRadialGradient:()=>({addColorStop:noop}),fillRect:noop,drawImage:(...a:any[])=>calls.push(a)} as unknown as CanvasRenderingContext2D;
 const b:any={x:100,y:100,w:42,h:94,onGround:true,vx:0,vy:0,facing:-1,defeatTimer:0},xin:any={qStacks:3,qRemaining:5},v={actionKind:'none',actionTimer:0,actionDuration:.3,hurtAnimTimer:0,xin};
 try{
  const h=spriteImageHeader(readFileSync('public'+XIN_Q_GLOW.src));assert.deepEqual([h.width,h.height,h.alpha],[512,48,true]);
  for(let i=0;i<4;i++){calls.length=0;drawXinModel(ctx,b,v,(i+.2)/12);assert.equal(calls.length,2);assert.equal(calls[1][1],i*128);}
  b.vx=100;calls.length=0;drawXinModel(ctx,b,v,.1);assert.equal(calls.length,2);
  xin.qStacks=0;calls.length=0;drawXinModel(ctx,b,v,.1);assert.equal(calls.length,1);
  xin.qStacks=3;xin.qRemaining=0;assert.equal(xinSpearGlows(b,v),false);
  xin.qRemaining=5;b.defeatTimer=1;assert.equal(xinSpearGlows(b,v),false);
 }finally{releaseCachedImages(paths);Object.assign(globalThis,old);}
});

test('Xin voice follows landed basic, Q3, delayed W hit, valid E and R, never Q activation or miss',()=>game((eng,s)=>{
 const {p,e}=setup(s);
 const original=soundFX.playXinVoice;const calls:string[]=[];
 soundFX.playXinVoice=(cue,owner='player')=>{calls.push(owner+':'+cue);};
 try {
  fireXinBasic(s);assert.deepEqual(calls,['player:basic']);
  castXinSkill(s,'Q');assert.equal(calls.length,1);
  for(let i=0;i<3;i++){p.basicAttackCooldown=0;fireXinBasic(s);}
  assert.deepEqual(calls,['player:basic','player:q']);
  place(e,1140);castXinSkill(s,'W');assert.equal(calls.length,2);
  tickXinPlayer(s,.27);assert.equal(calls.at(-1),'player:w');
  castXinSkill(s,'E');assert.equal(calls.at(-1),'player:e');
  for(let i=0;i<20;i++){tickXinPlayer(s,1/60);updatePlayerPhysics(s,1/60);}
  castXinSkill(s,'R');assert.equal(calls.at(-1),'player:r');
  const count=calls.length;place(e,1800);p.basicAttackCooldown=0;fireXinBasic(s);
  assert.equal(calls.length,count);
 }finally{soundFX.playXinVoice=original;}
}));

test('Xin W uses all 12 cells with sweep before 270ms and thrust afterward',()=>{
 const body:any={onGround:true,vx:0,vy:0,hitFlashTimer:0,defeatTimer:0};
 const v={actionKind:'w',actionDuration:.54,actionTimer:.54,hurtAnimTimer:0};
 for(let i=0;i<10;i++){v.actionTimer=.54-(i+.5)*.027;assert.deepEqual(selectXinPose(body,v,0),{pose:'w',frame:i});}
 v.actionTimer=.54-.27;assert.deepEqual(selectXinPose(body,v,0),{pose:'w',frame:10});
 v.actionTimer=.54-.44;assert.deepEqual(selectXinPose(body,v,0),{pose:'w',frame:11});
});



import {sampleXinWSpirit,drawXinWSpirit,XIN_W_SPIRIT_ATLAS} from '../src/game/champions/xinzhaoWVisual';
import {ALLY_CHAMPION_SKILLS} from '../src/game/champions/ionianChampionCatalog';
test('W spirit thrust still commits once at 270ms with no detached projectile',()=>game((eng,s)=>{
 const {p,e}=setup(s,240);const before=e.hp,proj=s.projectiles.length,arcs=s.slashArcs.length;
 castXinSkill(s,'W');tickXinPlayer(s,.26);assert.equal(e.hp,before);
 tickXinPlayer(s,.01);assert.ok(e.hp<before);
 assert.equal(s.projectiles.length,proj);assert.equal(s.slashArcs.length,arcs);
 const after=e.hp;tickXinPlayer(s,.27);assert.equal(e.hp,after);
}));
test('new 310px W reach hits an overlapping target edge and rejects an enemy just beyond it',()=>game((eng,s)=>{
 const {p,e}=setup(s,240);assert.equal(XIN_W_RANGE,310);
 for(const [offset,hit] of [[-1,true],[1,false]] as const){
  place(e,p.x+p.w/2+XIN_W_RANGE+offset);p.cdW=0;const hp=e.hp;
  castXinSkill(s,'W');tickXinPlayer(s,.27);assert.equal(e.hp<hp,hit);
 }
 assert.match(ALLY_CHAMPION_SKILLS.xinzhao.skills.find(s=>s.key==='W')!.detail,/0,27s đâm 310px/);
}));
test('W spirit spear reaches 310px at commit and fades in place without retracting',()=>{
 const t=XIN_W_TIMING;
 for(const i of [10,11]){
  assert.equal(sampleXinWSpirit(i,t.thrust-.02,XIN_W_RANGE),undefined);
  const full=sampleXinWSpirit(i,t.thrust,XIN_W_RANGE)!;
  assert.equal(full.tip,310);assert.ok(full.start>40&&full.start<65&&full.alpha<1);
  const fade=sampleXinWSpirit(i,t.thrust+.15,XIN_W_RANGE)!;assert.equal(fade.tip,310);assert.ok(fade.alpha<full.alpha);
  const end=sampleXinWSpirit(i,t.action,XIN_W_RANGE)!;assert.equal(end.tip,310);assert.equal(end.alpha,0);
 }
 assert.equal(sampleXinWSpirit(9,t.thrust,XIN_W_RANGE),undefined);
});
test('W renderer paints the translucent spirit then the unchanged physical frame in both directions',()=>{
 const calls:string[]=[];const facings:number[]=[];const old=globalThis.Image;
 const paths=[...Object.values(XIN_SPRITES).map(x=>x.src),XIN_W_SPIRIT_ATLAS.src];releaseCachedImages(paths);
 Object.assign(globalThis,{Image:class{complete=true;naturalWidth=2048;src=''}});
 const ctx={globalAlpha:1,save:noop,restore:noop,translate:noop,scale:(x:number)=>facings.push(x),
  drawImage:(im:any)=>calls.push(im.src===XIN_W_SPIRIT_ATLAS.src?'spirit':'original physical frame')} as unknown as CanvasRenderingContext2D;
 const b:any={x:100,y:100,w:42,h:94,onGround:true,vx:0,vy:0,facing:1,defeatTimer:0,hitFlashTimer:0};
 const v={actionKind:'w',actionDuration:.54,actionTimer:.27,hurtAnimTimer:0};
 try{
  drawXinModel(ctx,b,v,0);drawXinModel(ctx,{...b,facing:-1},v,0);
  assert.deepEqual(facings,[1,-1]);assert.deepEqual(calls,['spirit','spirit','original physical frame','spirit','spirit','original physical frame']);
 }finally{releaseCachedImages(paths);Object.assign(globalThis,{Image:old});}
});

import {XIN_CHALLENGE_ICON,isXinChallengeMarked,drawXinChallengeOnEnemy,drawXinChallengeOnPlayer,drawXinChallengeRange} from '../src/game/systems/xinChallengeVisual';
test('W marks only the farthest living enemy actually hit along the thrust; expiry and replacement are respected',()=>game((eng,s)=>{
 const {p,e,v}=setup(s,240);
 const near={...e,uid:e.uid+1000,bot:undefined,hp:50000,maxHp:50000};
 const outside={...e,uid:e.uid+1001,bot:undefined,hp:50000,maxHp:50000};
 place(near,p.x+160);place(outside,p.x+p.w/2+XIN_W_RANGE+8);s.enemies=[e,near,outside];
 const old=e.hp;
 castXinSkill(s,'W');tickXinPlayer(s,.27);
 assert.ok(e.hp<old&&near.hp<50000);assert.equal(outside.hp,50000);
 const state=xinState(v);assert.equal(state.challengeUid,e.uid);
 assert.ok(isXinChallengeMarked(state,e.uid));assert.ok(!isXinChallengeMarked(state,near.uid));assert.ok(!isXinChallengeMarked(state,outside.uid));
 place(e,p.x+p.w/2+XIN_W_RANGE+25);p.cdW=0;castXinSkill(s,'W');tickXinPlayer(s,.27);
 assert.ok(isXinChallengeMarked(state,near.uid));assert.ok(!isXinChallengeMarked(state,e.uid));
 tickXinPlayer(s,3.01);assert.ok(!isXinChallengeMarked(state,near.uid));
}));
test('official Challenge icon is drawn above only the marked target and not after expiry or death',()=>game((eng,s)=>{
 const {p,e}=setup(s);
 const calls:any[][]=[];const icon={} as CanvasImageSource;
 const ctx={save:noop,restore:noop,drawImage:(...a:any[])=>calls.push(a)} as unknown as CanvasRenderingContext2D;
 const mark={challengeUid:e.uid,challengeRemaining:3};
 drawXinChallengeOnEnemy(ctx,e,mark,icon);assert.equal(calls.length,1);assert.ok(calls[0][2]<e.y-55);
 drawXinChallengeOnEnemy(ctx,e,{challengeUid:e.uid+1,challengeRemaining:3},icon);
 drawXinChallengeOnEnemy(ctx,e,{...mark,challengeRemaining:0},icon);
 drawXinChallengeOnEnemy(ctx,{...e,dead:true},mark,icon);assert.equal(calls.length,1);
 eng.selectDevUnit('xinzhao_bot');const bot=s.enemies.find((x:any)=>x.bot?.champion==='xinzhao');assert.ok(bot);
 bot.bot.ionian??={visual:{},marked:0,tether:0};Object.assign(xinState(bot.bot.ionian.visual),{challengeUid:-1,challengeRemaining:3});
 drawXinChallengeOnPlayer(ctx,p,[bot],0,icon);assert.equal(calls.length,2);assert.ok(calls[1][2]<p.y-50);
 const h=spriteImageHeader(readFileSync('public'+XIN_CHALLENGE_ICON));assert.deepEqual([h.width,h.height,h.alpha],[96,96,true]);
 const wh=spriteImageHeader(readFileSync('public'+XIN_W_SPIRIT_ATLAS.src));assert.deepEqual([wh.width,wh.height,wh.alpha],[1152,192,true]);
}));

test('R launches unmarked enemies upward and outward over frames; expired mark does not exempt, live mark does',()=>game((eng,s)=>{
 const {p,e,v}=setup(s,24);
 const left={...e,uid:1010,bot:undefined},markedEnemy={...e,uid:1011,bot:undefined};
 place(left,p.x-24);place(markedEnemy,p.x+60);s.enemies=[e,left,markedEnemy];
 const st=xinState(v);st.challengeUid=markedEnemy.uid;st.challengeRemaining=3;
 const first=e.x,firstLeft=left.x,ground=e.y,markX=markedEnemy.x;
 castXinSkill(s,'R');assert.equal(e.x,first);assert.equal(left.x,firstLeft);assert.equal(markedEnemy.x,markX);
 assert.ok(e.vy<0&&left.vy<0&&e.airborneTimer>=.55&&!markedEnemy.knockbackMotion);
 updateEnemies(s,1/60);assert.ok(e.x>first&&e.y<ground&&left.x<firstLeft);assert.ok(xinDistance(p,e)<XIN_R_RADIUS);
 for(let i=0;i<19;i++)updateEnemies(s,1/60);
 assert.ok(e.x+p.w/2>p.x+XIN_R_RADIUS);assert.ok(xinDistance(p,left)>XIN_R_RADIUS);assert.equal(e.knockbackMotion,undefined);
 p.cdR=0;p.resource.current=p.resource.max;place(markedEnemy,p.x+60);st.rRemaining=0;st.challengeRemaining=0;st.challengeUid=markedEnemy.uid;
 castXinSkill(s,'R');assert.ok(markedEnemy.knockbackMotion);
}));
test('R throw stops at solid wall without teleporting, still lifts the target',()=>game((eng,s)=>{
 const {p,e}=setup(s,25);const region=REGIONS[s.save.currentRegion as keyof typeof REGIONS],old=region.platforms;
 const wallX=e.x+e.w+35,start=e.x;region.platforms=[...old,{x:wallX,y:p.y-140,w:20,h:220,oneWay:false}];
 try{castXinSkill(s,'R');assert.equal(e.x,start);for(let i=0;i<30;i++){updateEnemies(s,1/60);assert.ok(e.x+e.w<=wallX+1e-6);}
 assert.ok(e.x>start&&Math.abs(e.x+e.w-wallX)<1e-5);}
 finally{region.platforms=old;}
}));
test('Bot R launches the player over time and honors live challenge',()=>game((eng,s)=>{
 eng.selectDevUnit('xinzhao_bot');const e=s.enemies.find((x:any)=>x.bot?.champion==='xinzhao'),p=s.player,b=e.bot;place(e,950);place(p,970);p.invulnTimer=0;b.thinkDelay=0;s.dev.enemyAiActive=true;s.dev.panelOpen=false;
 const start=p.x;updateXinBot(s,e,b,1/60);assert.equal(p.x,start);assert.ok(p.knockbackMotion&&p.vy<0&&s.duelKnockup>0);
 for(let i=0;i<20;i++)updatePlayerPhysics(s,1/60);assert.ok(xinDistance(e,p)>XIN_R_RADIUS);
 const st=xinState(b.ionian.visual);st.rRemaining=0;st.challengeUid=-1;st.challengeRemaining=3;b.cooldowns.r=0;b.thinkDelay=0;b.ionian.visual.actionTimer=0;place(p,970);p.invulnTimer=0;s.duelKnockup=0;
 updateXinBot(s,e,b,1/60);assert.equal(p.knockbackMotion,undefined);assert.equal(p.y+p.h,700);
}));
function shot(x:number,y:number,vx:number,fromPlayer:boolean,owner?:any){return {x,y,vx,vy:0,radius:5,damage:100,color:'#fff',glowColor:'#fff',fromPlayer,owner,life:2,style:'arrow',isSkill:true};}
test('R ring intercepts inbound enemy projectiles and tornadoes at rim even across a long frame; inside shots and expired rings pass',()=>game((eng,s)=>{
 const {p,e,v}=setup(s,280);const x=p.x+p.w/2,y=p.y+p.h/2,st=xinState(v);st.rRemaining=4;const hp=p.hp;
 s.projectiles=[shot(x+220,y,-3000,false,e)];updateProjectiles(s,.04);assert.equal(s.projectiles.length,0);assert.equal(p.hp,hp);
 s.tornadoes=[{x:x+220,y,vx:-3000,radius:12,life:1,damage:100,hitIds:new Set(),rotation:0,owner:e}];updateTornadoes(s,.04);assert.equal(s.tornadoes.length,0);assert.equal(p.hp,hp);
 s.projectiles=[shot(x+70,y,-20,false,e)];updateProjectiles(s,1/60);assert.equal(s.projectiles.length,1);
 st.rRemaining=0;s.projectiles=[shot(x+220,y,-3000,false,e)];updateProjectiles(s,.04);assert.equal(s.projectiles.length,1);
}));
test('Bot R intercepts player projectiles and tornadoes only while active; never blocks outgoing shots',()=>game((eng,s)=>{
 eng.selectDevUnit('xinzhao_bot');const e=s.enemies.find((x:any)=>x.bot?.champion==='xinzhao'),p=s.player,b=e.bot;place(p,650);place(e,950);b.thinkDelay=0;updateXinBot(s,e,b,1/60);
 const st=xinState(b.ionian.visual);st.rRemaining=4;const x=e.x+e.w/2,y=e.y+e.h/2,hp=e.hp;
 s.projectiles=[shot(x-220,y,3000,true)];updateProjectiles(s,.04);assert.equal(s.projectiles.length,0);assert.equal(e.hp,hp);
 s.tornadoes=[{x:x-220,y,vx:3000,radius:12,life:1,damage:100,hitIds:new Set(),rotation:0}];updateTornadoes(s,.04);assert.equal(s.tornadoes.length,0);assert.equal(e.hp,hp);
 s.projectiles=[shot(x+40,y,100,false,e)];updateProjectiles(s,.1);assert.equal(s.projectiles.length,1);
}));

test('E accelerates and decelerates smoothly across real physics frames, lands once and retains range',()=>game((eng,s)=>{
 const {p,e,v}=setup(s,240);const first=p.x;const hp=e.hp;castXinSkill(s,'E');
 const xs=[p.x];for(let i=0;i<13;i++){tickXinPlayer(s,1/60);updatePlayerPhysics(s,1/60);xs.push(p.x);}
 const steps=xs.slice(1).map((x,i)=>x-xs[i]);assert.ok(steps[0]>0&&steps[0]<steps[4]);assert.ok(steps[9]<steps[4]);assert.ok(steps.every(x=>x>=-1e-6&&x<60));
 assert.ok(p.x>first+100&&Math.abs(e.x+e.w/2-(p.x+p.w/2))<=52);assert.ok(e.hp<hp);const after=e.hp;tickXinPlayer(s,.2);assert.equal(e.hp,after);
 const v0={...v,actionKind:'e',actionDuration:.29,actionTimer:.29-.09};assert.equal(selectXinPose(p,v0,0).frame,2);
 assert.equal(selectXinPose(p,{...v0,actionTimer:.29-.19},0).frame,3);
}));

test('E free-cast moves full 260px in either facing, spends mana and cooldown, no damage or attack-speed buff',()=>game((eng,s)=>{
 const {p,e,v}=setup(s,600);const originalHP=e.hp;
 for(const facing of [1,-1] as const){
  place(p,900);p.facing=facing;p.cdE=0;p.resource.current=p.resource.max;const mana=p.resource.current;const start=p.x;
  castXinSkill(s,'E');assert.equal(p.cdE,9);assert.equal(p.resource.current,mana-50);assert.equal(p.x,start);
  for(let i=0;i<14;i++){tickXinPlayer(s,1/60);updatePlayerPhysics(s,1/60);}
  assert.ok(Math.abs(p.x-start-260*facing)<1e-6);assert.equal(e.hp,originalHP);assert.equal(xinState(v).eSpeedRemaining,0);
 }
}));
test('E targets enemy above or below within 2D range and lands smoothly without a second hit',()=>game((eng,s)=>{
 const {p,e,v}=setup(s,135);place(e,1035,530);const startY=p.y,hp=e.hp;castXinSkill(s,'E');
 const st=xinState(v);assert.ok(st.pending?.kind==='e'&&st.pending.targetUid===e.uid&&st.pending.destY<p.y);
 updatePlayerPhysics(s,1/60);assert.ok(p.y<startY&&p.y>st.pending.destY);
 for(let i=0;i<13;i++){tickXinPlayer(s,1/60);updatePlayerPhysics(s,1/60);}
 assert.ok(xinDistance(p,e)<100);assert.ok(e.hp<hp&&st.eSpeedRemaining>0);
 const after=e.hp;tickXinPlayer(s,.1);assert.equal(e.hp,after);
}));
test('E free dash stops at wall yet consumes mana and CD',()=>game((eng,s)=>{
 const {p,e}=setup(s,600);const r=REGIONS[s.save.currentRegion as keyof typeof REGIONS],old=r.platforms,wallX=p.x+p.w+70,mana=p.resource.current;
 r.platforms=[...old,{x:wallX,y:p.y-100,w:20,h:220,oneWay:false}];
 try{castXinSkill(s,'E');assert.equal(p.resource.current,mana-50);assert.equal(p.cdE,9);for(let i=0;i<14;i++){tickXinPlayer(s,1/60);updatePlayerPhysics(s,1/60);assert.ok(p.x+p.w<=wallX+1e-6);}}
 finally{r.platforms=old;}
}));
test('Bot E travels to an elevated target using the same vector without applying challenge',()=>game((eng,s)=>{
 eng.selectDevUnit('xinzhao_bot');const e=s.enemies.find((x:any)=>x.bot?.champion==='xinzhao'),b=e.bot,p=s.player;
 place(e,900);place(p,1040,525);s.dev.panelOpen=false;s.dev.enemyAiActive=true;p.invulnTimer=0;b.thinkDelay=0;b.cooldowns.r=b.cooldowns.w=99;
 const oldY=e.y;updateXinBot(s,e,b,1/60);const st=xinState(b.ionian.visual);assert.ok(st.pending?.kind==='e');
 for(let i=0;i<12;i++)updateXinBot(s,e,b,1/60);
 assert.ok(e.y<oldY&&xinDistance(e,p)<100);assert.equal(st.challengeUid,undefined);assert.ok(st.eSpeedRemaining>0);
}));


test('Xin challenge only comes from W thrust; normal attacks, Q and E never create or refresh it',()=>game((_eng,s)=>{
 const {p,e,v}=setup(s);const st=xinState(v);
 fireXinBasic(s);assert.equal(st.challengeUid,undefined);
 castXinSkill(s,'Q');p.basicAttackCooldown=0;fireXinBasic(s);assert.equal(st.challengeUid,undefined);
 st.qStacks=0;st.qRemaining=0;p.cdE=0;castXinSkill(s,'E');
 for(let i=0;i<14;i++){tickXinPlayer(s,1/60);updatePlayerPhysics(s,1/60);}
 assert.ok(st.eSpeedRemaining>0);assert.equal(st.challengeUid,undefined);
 place(p,900);place(e,965);p.cdW=0;p.dashingTimer=0;p.resource.current=p.resource.max;
 castXinSkill(s,'W');assert.equal(st.challengeUid,undefined);tickXinPlayer(s,.27);assert.ok(isXinChallengeMarked(st,e.uid));
 tickXinPlayer(s,1);const time=st.challengeRemaining;assert.ok(time<3);
 p.basicAttackCooldown=0;fireXinBasic(s);assert.equal(st.challengeRemaining,time);
 p.cdQ=0;castXinSkill(s,'Q');p.basicAttackCooldown=0;fireXinBasic(s);assert.equal(st.challengeRemaining,time);
 tickXinPlayer(s,time+.01);assert.equal(st.challengeUid,undefined);
}));
test('Xin bot normal/Q attacks never create challenge and W thrust remains the only source',()=>game((eng,s)=>{
 eng.selectDevUnit('xinzhao_bot');const e=s.enemies.find((x:any)=>x.bot?.champion==='xinzhao'),b=e.bot,p=s.player;
 place(e,1100);place(p,1030);s.dev.panelOpen=false;s.dev.enemyAiActive=true;p.invulnTimer=0;
 b.cooldowns.r=b.cooldowns.w=b.cooldowns.e=b.cooldowns.q=99;b.cooldowns.basic=0;b.thinkDelay=0;
 updateXinBot(s,e,b,1/60);const v=b.ionian.visual,st=xinState(v);assert.equal(st.challengeUid,undefined);
 v.actionTimer=0;b.thinkDelay=0;b.cooldowns.q=0;
 updateXinBot(s,e,b,1/60);assert.equal(st.qStacks,3);
 v.actionTimer=0;b.thinkDelay=0;b.cooldowns.basic=0;b.cooldowns.q=99;p.invulnTimer=0;
 updateXinBot(s,e,b,1/60);assert.equal(st.challengeUid,undefined);
 v.actionTimer=0;b.thinkDelay=0;b.cooldowns.w=0;p.invulnTimer=0;
 updateXinBot(s,e,b,1/60);assert.equal(st.pending?.kind,'w');assert.equal(st.challengeUid,undefined);
 updateXinBot(s,e,b,.27);assert.equal(st.challengeUid,-1);
}));


test('W challenge E-range ring follows Xin Zhao, uses actual 430px radius and only live marked targets',()=>game((_eng,s)=>{
 const {p,e,v}=setup(s,200);const st=xinState(v);
 const circles:any[][]=[],styles:string[]=[],dashes:number[][]=[];
 const ctx:any={save:noop,restore:noop,beginPath:noop,strokeStyle:'',lineWidth:0,setLineDash:(value:number[])=>dashes.push(value),arc:(...a:any[])=>circles.push(a),stroke(){styles.push(this.strokeStyle)}};
 drawXinChallengeRange(ctx,p,st,e);assert.equal(circles.length,0);
 castXinSkill(s,'W');tickXinPlayer(s,.27);assert.ok(isXinChallengeMarked(st,e.uid));
 drawXinChallengeRange(ctx,p,st,e,11);assert.deepEqual(circles[0],[p.x+p.w/2,p.y+p.h/2+11,430,0,Math.PI*2]);assert.deepEqual(dashes[0],[8,9]);
 drawXinChallengeRange(ctx,p,st,e,0,false,false);assert.equal(circles.length,1);
 p.x+=40;place(e,p.x+500);drawXinChallengeRange(ctx,p,st,e);
 assert.deepEqual(circles[1],[p.x+p.w/2,p.y+p.h/2,430,0,Math.PI*2]);assert.notEqual(styles[0],styles[1]);
 drawXinChallengeRange(ctx,p,st,{...e,dead:true});drawXinChallengeRange(ctx,p,st,{...e,uid:e.uid+1});drawXinChallengeRange(ctx,{...p,hp:0},st,e);
 assert.equal(circles.length,2);
 tickXinPlayer(s,3.01);drawXinChallengeRange(ctx,p,st,e);assert.equal(circles.length,2);
 drawXinChallengeRange(ctx,e,{challengeUid:-1,challengeRemaining:2},{...p,uid:-1},0,true);assert.equal(circles.length,3);assert.match(styles[2],/251,113,133/);
}));


test('R draws two nearby Demacia icons on opposite sides, one back and one front, only during live R',()=>{
 const b={x:100,y:100,w:42,h:94,defeatTimer:0};
 const calls:any[][]=[],alphas:number[]=[],stack:number[]=[];
 const ctx:any={globalAlpha:1,save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()!},drawImage(...a:any[]){calls.push(a);alphas.push(this.globalAlpha)}};
 const icon={} as CanvasImageSource,remaining=3.8;
 const orbs=sampleXinRIcons(remaining);assert.equal(orbs.length,2);assert.ok(Math.abs(orbs[0].x+orbs[1].x)<1e-6&&Math.abs(orbs[0].y+orbs[1].y)<1e-6);assert.ok(orbs.every(o=>Math.hypot(o.x,o.y)<=37.01));
 assert.notEqual(orbs[0].front,orbs[1].front);
 drawXinRIcons(ctx,b,remaining,false,icon);assert.equal(calls.length,1);drawXinRIcons(ctx,b,remaining,true,icon);assert.equal(calls.length,2);
 assert.deepEqual(alphas,[.84,1]);assert.ok(calls.every(a=>a[0]===icon));assert.equal(ctx.globalAlpha,1);
 assert.notDeepEqual(sampleXinRIcons(remaining-.2),orbs);
 for(const [i,o] of sampleXinRIcons(remaining-1.25).entries())assert.ok(Math.hypot(o.x-orbs[i].x,o.y-orbs[i].y)<1e-6);
 drawXinRIcons(ctx,b,0,true,icon);drawXinRIcons(ctx,{...b,defeatTimer:1},remaining,false,icon);assert.equal(calls.length,2);
 assert.equal(readFileSync('public'+XIN_R_ORBIT_ICON).subarray(1,4).toString(),'PNG');
});


test('R outer ring uses the provided 6-frame atlas rather than gold outline, with unchanged combat radius',()=>{
 const art={} as CanvasImageSource,calls:any[][]=[],positions:any[][]=[];
 const ctx:any={save:noop,restore:noop,translate:(...p:any[])=>positions.push(p),drawImage:(...args:any[])=>calls.push(args),arc(){throw Error('fallback ring must not draw with asset')}};
 for(const remaining of Array.from({length:6},(_,i)=>4-(i+.25)/12))drawXinRBoundary(ctx,100,200,remaining,art);
 assert.equal(calls.length,6);assert.ok(positions.every(p=>p[0]===100&&p[1]===200));assert.equal(new Set(calls.map(c=>c[1]+':'+c[2])).size,6);
 assert.ok(calls.every(c=>c[0]===art&&c[7]===XIN_R_RADIUS*2*1.09));
 drawXinRBoundary(ctx,100,200,0,art);assert.equal(calls.length,6);
 const header=spriteImageHeader(readFileSync('public'+XIN_R_RING.src));assert.deepEqual([header.width,header.height,header.alpha],[960,288,true]);
});

test('Xin three Q strikes dispatch distinct original cast and impact sound cues',()=>game((_eng,s)=>{
 const {p}=setup(s);const casts:string[]=[],hits:string[]=[];
 const originalSfx=soundFX.playIonianSfx,originalImpact=soundFX.playIonianImpact;
 try{
  soundFX.playIonianSfx=(_champion,cue)=>{casts.push(cue);};
  soundFX.playIonianImpact=(_champion,cue)=>{hits.push(cue);return true;};
  castXinSkill(s,'Q');
  for(let i=0;i<3;i++){p.basicAttackCooldown=0;fireXinBasic(s);}
  assert.deepEqual(casts,['q','xinQ1','xinQ2','xinQ3']);
  assert.deepEqual(hits,['xinQ1Hit','xinQ2Hit','xinQ3Hit']);
 }finally{soundFX.playIonianSfx=originalSfx;soundFX.playIonianImpact=originalImpact;}
}));

test('Xin bot uses the extended W reach against a target beyond old 260px',()=>game((eng,s)=>{
 eng.selectDevUnit('xinzhao_bot');const e=s.enemies.find((x:any)=>x.bot?.champion==='xinzhao'),p=s.player,b=e.bot;
 place(e,900);place(p,1190);p.invulnTimer=0;s.dev.enemyAiActive=true;s.dev.panelOpen=false;
 b.cooldowns.r=99;b.cooldowns.q=99;b.cooldowns.e=99;b.cooldowns.w=0;b.thinkDelay=0;
 const old=p.hp;updateXinBot(s,e,b,1/60);assert.equal(b.cooldowns.w,7);
 b.ionian.visual.actionTimer=0;updateXinBot(s,e,b,.27);
 assert.ok(p.hp<old);assert.equal(xinState(b.ionian.visual).challengeUid,-1);
}));
