import {updateChampionBot} from '../src/game/champions/championBotRunner';
import {updateAllyChampionCombat} from '../src/game/champions/ioniaAlliesCombat';
import {updatePlayerPhysics} from '../src/game/systems/physics';
import {ZAAHEN_VFX,sampleZaahenVfx,zaahenVfxFrame,drawZaahenVfx} from '../src/game/champions/zaahenVfx';
import {championBodySize} from '../src/game/champions/championBody';
import {resolvePracticeConfig} from '../src/game/systems/practiceMode';
import {ZAAHEN_SKILL_TIMING,zaahenActionDuration,zaahenRVisualLift,ZAAHEN_R_VISUAL_HEIGHT,ZAAHEN_R_RISE,ZAAHEN_R_HOLD,ZAAHEN_R_HOVER_END} from "../src/game/champions/zaahenTiming";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {GameHud} from "../src/components/GameHud";
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {fireZaahenBasic,castZaahenSkill,tickZaahenPlayer,updateZaahenBot,zaahenState,ZAAHEN_MAX_STACKS,ZAAHEN_STACK_WINDOW,ZAAHEN_REVIVE_DURATION,zaahenBonusAD} from '../src/game/champions/zaahenCombat';
import {damagePlayer,damageEnemy} from '../src/game/systems/combat';
import {advanceKnockback} from '../src/game/systems/knockbackMotion';
import {handleEnemyDeath} from '../src/game/systems/quests';
import {ZAAHEN_ICONS,CHAMPION_PORTRAITS} from '../src/game/worldData';
import {ZAAHEN_IDLE,ZAAHEN_SPRITES,selectZaahenPose,drawZaahenModel} from '../src/game/champions/zaahenVisual';
import {spriteImageHeader} from './helpers/spriteImageHeader';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
import {TRIAL_CHAMPIONS} from '../src/game/systems/championTrial';
const noop=()=>{};
function game(fn:(e:any,s:any)=>void){
 const old={window:globalThis.window,Image:globalThis.Image},muted=soundFX.isMuted();
 Object.assign(globalThis,{window:{innerWidth:1333,innerHeight:869,matchMedia:()=>({matches:false}),addEventListener:noop,removeEventListener:noop},Image:class{}});
 soundFX.setMuted(true);
 const eng:any=new YasuoGameEngine({clientWidth:1333,clientHeight:869,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{eng.startDevMode();eng.selectDevUnit('zaahen');eng.selectDevUnit('yasuo_bot');eng.setDevConfig({noCooldown:false,godMode:false,enemyAiActive:false});const s=eng.state;s.dev.panelOpen=false;s.player.invulnTimer=0;s.enemies=s.enemies.filter((x:any)=>x.bot);s.save.ioniaGear={};s.recalcPlayerStats(true);fn(eng,s);}
 finally{eng.destroy();soundFX.setMuted(muted);Object.assign(globalThis,old);}
}
function place(b:any,x:number){Object.assign(b,{x,y:700-b.h,vx:0,vy:0,onGround:true,facing:1});}
function setup(s:any,dist=65){const p=s.player,e=s.enemies[0];place(p,900);place(e,900+dist);e.hp=e.maxHp=50000;return {p,e,v:s.allyChampion};}
test('Zaahen is selectable with mana, official icon PNGs, exact user portrait and authored six-cell idle',()=>game((_eng,s)=>{
 assert.equal(s.getChampion(),'zaahen');assert.equal(s.player.resource.kind,'mana');assert.ok(TRIAL_CHAMPIONS.includes('zaahen'));
 for(const path of [...Object.values(ZAAHEN_ICONS),CHAMPION_PORTRAITS.zaahen])assert.equal(readFileSync('public'+path).subarray(1,4).toString(),'PNG');
 const portrait=readFileSync('public'+CHAMPION_PORTRAITS.zaahen);assert.equal(portrait.readUInt32BE(16),300);
 const art=spriteImageHeader(readFileSync('public'+ZAAHEN_IDLE.src));assert.deepEqual([art.width,art.height,art.alpha],[672,480,true]);
}));
test('Q double strike and heal, followed by free recast and knockup',()=>game((_eng,s)=>{
 const {p,e,v}=setup(s);p.hp=p.maxHp*.5;let hp=p.hp,enemyHp=e.hp,mana=p.resource.current;
 castZaahenSkill(s,'Q');assert.equal(zaahenState(v).qPhase,1);assert.equal(p.resource.current,mana-25);
 fireZaahenBasic(s);assert.equal(zaahenState(v).qPhase,2);assert.equal(zaahenState(v).stacks,2);assert.ok(e.hp<enemyHp&&p.hp>hp);
 castZaahenSkill(s,'Q');assert.equal(zaahenState(v).qPhase,3);assert.equal(p.resource.current,mana-25);
 fireZaahenBasic(s);assert.equal(zaahenState(v).qPhase,0);assert.ok(e.airborneTimer>0);
}));
test('W thrust delays, pulls continuously, E free dash hits on arrival, R heals actual damage',()=>game((_eng,s)=>{
 const {p,e,v}=setup(s,210);const initial=e.hp;castZaahenSkill(s,'W');tickZaahenPlayer(s,.2);assert.equal(e.hp,initial);
 tickZaahenPlayer(s,.08);assert.ok(e.hp<initial);assert.ok(e.knockbackMotion);assert.equal(e.stunTimer,.25);let x=e.x;advanceKnockback(s,e,.12);assert.ok(e.x<x);
 place(p,900);place(e,1100);let before=e.hp;castZaahenSkill(s,'E');tickZaahenPlayer(s,.12);assert.ok(p.x>900&&p.x<1080);tickZaahenPlayer(s,.12);assert.ok(e.hp<before);assert.equal(p.x,1080);
 p.hp=p.maxHp*.4;const old=p.hp;place(e,1160);castZaahenSkill(s,'R');tickZaahenPlayer(s,zaahenState(v).pending!.duration);assert.ok(p.hp>old);
}));
test('Determination grants bonus AD, full stack revives once with cooldown, then normal death',()=>game((_eng,s)=>{
 const {p,e,v}=setup(s);for(let i=0;i<ZAAHEN_MAX_STACKS;i++){p.basicAttackCooldown=0;fireZaahenBasic(s);}
 const a=zaahenState(v);assert.equal(a.stacks,ZAAHEN_MAX_STACKS);assert.equal(zaahenBonusAD(a),32);assert.equal(buildHudSnapshot(s).allyChampion?.zaahenStacks,8);
 p.hp=1;p.invulnTimer=0;damagePlayer(s,99999,'skill','test','normal','true',false,false,undefined,false,e);assert.ok(p.hp>0);assert.equal(a.reviveCd,60);assert.equal(a.stacks,0);
 tickZaahenPlayer(s,1.3);p.hp=1;p.invulnTimer=0;damagePlayer(s,99999,'skill','test','normal','true',false,false,undefined,false,e);assert.equal(p.hp,0);
}));
test('Bot Zaahen spawns with six-item high build and can revive with full stacks',()=>game((eng,s)=>{
 eng.setDevConfig({botGearPreset:'high'});eng.selectDevUnit('zaahen_bot');const e=s.enemies.find((e:any)=>e.bot?.champion==='zaahen');assert.ok(e);const p=s.player,b=e.bot;place(p,1000);place(e,900);s.dev.panelOpen=false;
 b.cooldowns.w=99;b.cooldowns.e=99;b.cooldowns.r=99;b.thinkDelay=0;updateZaahenBot(s,e,b,.01);
 const a=zaahenState(b.ionian.visual);a.stacks=ZAAHEN_MAX_STACKS;a.stackTime=5;e.hp=1;damageEnemy(s,e,99999,false,false,'test','skill','true',(x)=>handleEnemyDeath(s,x));assert.ok(e.hp>0);assert.equal(e.dead,false);assert.equal(a.reviveCd,60);
}));

test('Zaahen Q uses distinct original SFX for two attack phases and impact events',()=>game((_eng,s)=>{
 const {p}=setup(s);const casts:string[]=[],hits:string[]=[];
 const originalSfx=soundFX.playIonianSfx,originalHit=soundFX.playIonianImpact;
 try{
  soundFX.playIonianSfx=(_champ,cue)=>{casts.push(cue)};
  soundFX.playIonianImpact=(_champ,cue)=>{hits.push(cue);return true;};
  castZaahenSkill(s,'Q');fireZaahenBasic(s);castZaahenSkill(s,'Q');p.basicAttackCooldown=0;fireZaahenBasic(s);
  assert.deepEqual(casts,['q','zaahenQStrike','zaahenQ2','zaahenQ2Strike']);
  assert.deepEqual(hits,['basicHit','zaahenQStrikeHit','zaahenQ2Hit']);
 }finally{soundFX.playIonianSfx=originalSfx;soundFX.playIonianImpact=originalHit;}
}));

test('Q status tracks all three phases and expires',()=>game((_eng,s)=>{
 const {p}=setup(s);
 const render=()=>renderToStaticMarkup(createElement(GameHud,{hud:buildHudSnapshot(s)} as any));
 assert.doesNotMatch(render(),/data-zaahen-q-status/);
 castZaahenSkill(s,'Q');assert.match(render(),/data-zaahen-q-status="1"/);
 assert.match(render(),/data-status-effects="player" class="grid[^"]*grid-cols-\[repeat\(auto-fill,1\.5rem\)\][^"]*auto-rows-\[1\.5rem\]/);
 assert.match(render(),/class="relative block h-6 w-6 overflow-hidden border border-amber-400" data-zaahen-q-status="1"/);assert.equal(buildHudSnapshot(s).allyChampion?.zaahenQRemaining,4);
 fireZaahenBasic(s);assert.match(render(),/data-zaahen-q-status="2"/);
 castZaahenSkill(s,'Q');assert.match(render(),/data-zaahen-q-status="3"/);p.basicAttackCooldown=0;
 fireZaahenBasic(s);assert.doesNotMatch(render(),/data-zaahen-q-status/);
}));

test('all authored Zaahen atlases stay transparent, same scale, and correct pose selection',()=>{
 for(const [name,def] of Object.entries(ZAAHEN_SPRITES)){const art=spriteImageHeader(readFileSync('public'+def.src));assert.deepEqual([art.width,art.height,art.alpha],[def.w*def.cols,def.h*Math.ceil(def.frames/def.cols),true],name);}
 const b={x:0,y:0,w:44,h:96,vx:0,vy:0,defeatTimer:0,onGround:true,facing:1 as const};const v:any={actionTimer:0,actionDuration:.32,actionKind:'none',hurtAnimTimer:0};
 assert.equal(selectZaahenPose(b,v,0).pose,'idle');assert.equal(selectZaahenPose({...b,vx:200},v,0).pose,'run');assert.equal(selectZaahenPose({...b,onGround:false,vy:-350},v,0).pose,'jump');
 v.actionKind='basic';v.actionTimer=.2;v.zaahen={basicVariant:0};assert.equal(selectZaahenPose(b,v,0).pose,'attack1');
 v.zaahen.basicVariant=1;assert.equal(selectZaahenPose(b,v,0).pose,'attack2');v.hurtAnimTimer=.2;assert.equal(selectZaahenPose(b,v,0).pose,'hurt');assert.equal(selectZaahenPose({...b,defeatTimer:.8},v,0).pose,'die');
});

test('Q1 and Q2 visual spans are separate, W/E/R contact matches combat timing and all eight frames finish',()=>{
 const body={x:0,y:0,w:44,h:96,vx:0,vy:0,defeatTimer:0,onGround:true,facing:1 as const};
 const visual:any={actionKind:'basic',actionTimer:.32,actionDuration:.32,zaahen:{qVisualStrike:1}};
 for(let i=0;i<4;i++){visual.actionTimer=.32-(i+.1)*.08;assert.deepEqual(selectZaahenPose(body,visual,0),{pose:'q',frame:i});}
 visual.zaahen.qVisualStrike=2;for(let i=0;i<4;i++){visual.actionTimer=.32-(i+.1)*.08;assert.deepEqual(selectZaahenPose(body,visual,0),{pose:'q',frame:i+4});}
 for(const kind of ['w','e','r'] as const){const t=ZAAHEN_SKILL_TIMING[kind];visual.actionKind=kind;visual.actionDuration=zaahenActionDuration(kind);
  visual.actionTimer=visual.actionDuration-.001;assert.equal(selectZaahenPose(body,visual,0).frame,0);
  visual.actionTimer=visual.actionDuration-t.impact+.00001;assert.equal(selectZaahenPose(body,visual,0).frame,t.impactFrame-1);
  visual.actionTimer=visual.actionDuration-t.impact-.00001;assert.equal(selectZaahenPose(body,visual,0).frame,t.impactFrame);
  visual.actionTimer=.001;assert.equal(selectZaahenPose(body,visual,0).frame,7);
 }
});

test('R preview rises, holds at apex, and descends at the ground-impact frame',()=>{
 const impact=ZAAHEN_SKILL_TIMING.r.impact, apex=ZAAHEN_R_RISE;
 assert.equal(zaahenRVisualLift(0),0);
 assert.equal(zaahenRVisualLift(apex),ZAAHEN_R_VISUAL_HEIGHT);
 assert.ok(ZAAHEN_R_VISUAL_HEIGHT>=100);
 assert.ok(zaahenRVisualLift(apex*.5)>0);
 assert.equal(zaahenRVisualLift(ZAAHEN_R_HOVER_END-.01),ZAAHEN_R_VISUAL_HEIGHT);
 assert.ok(zaahenRVisualLift((ZAAHEN_R_HOVER_END+impact)/2)<ZAAHEN_R_VISUAL_HEIGHT);
 assert.equal(zaahenRVisualLift(impact),0);
 assert.equal(zaahenRVisualLift(impact+.18),0);
});

import {releaseCachedImages} from '../src/game/systems/imageCache';

test('R renderer actually uses the lift with a loaded atlas and restores the floor at impact',()=>{
 const oldImage=globalThis.Image,src=ZAAHEN_SPRITES.r.src;
 globalThis.Image=class {complete=true;naturalWidth=1280;} as unknown as typeof Image;
 releaseCachedImages([src,ZAAHEN_VFX.r.src]);
 const b={x:10,y:50,w:44,h:96,vx:0,vy:0,defeatTimer:0,onGround:true,facing:1 as const};
 const translations:number[][]=[];
 const ctx={save:noop,restore:noop,translate:(...args:number[])=>translations.push(args),scale:noop,drawImage:noop,globalAlpha:1} as unknown as CanvasRenderingContext2D;
 const duration=zaahenActionDuration('r'),impact=ZAAHEN_SKILL_TIMING.r.impact;
 try{
  for(const elapsed of [0,impact*.6,impact+.001]){
   drawZaahenModel(ctx,b,{actionTimer:duration-elapsed,actionDuration:duration,actionKind:'r'},0);
  }
  assert.deepEqual(translations,[[32,146],[32,146],[32,146],[32,42],[32,146],[32,146]]);
 }finally{releaseCachedImages([src,ZAAHEN_VFX.r.src]);globalThis.Image=oldImage;}
});

test('Zaahen model hitbox is 10% larger for player and opponent, with stable feet and center on form change',()=>game((eng,s)=>{
 const p=s.player;
 const size=championBodySize('zaahen'),base=championBodySize('yasuo');
 assert.deepEqual(size,{w:42,h:75});assert.deepEqual([p.w,p.h],[size.w,size.h]);
 place(p,920);const cx=p.x+p.w/2,feet=p.y+p.h;
 eng.selectDevUnit('yasuo');
 assert.deepEqual([p.w,p.h,p.x+p.w/2,p.y+p.h],[base.w,base.h,cx,feet]);
 eng.selectDevUnit('zaahen');
 assert.deepEqual([p.w,p.h,p.x+p.w/2,p.y+p.h],[size.w,size.h,cx,feet]);
 eng.selectDevUnit('zaahen_bot');
 const bot=s.enemies.find((e:any)=>e.bot?.champion==='zaahen');
 assert.deepEqual([bot.w,bot.h],[size.w,size.h]);
 eng.startPracticeMode(resolvePracticeConfig({level:30,player:{champion:'zaahen',preset:'custom',gear:{}},opponent:{champion:'zaahen',preset:'custom',gear:{}}}));
 assert.deepEqual([s.player.w,s.player.h,s.enemies[0].w,s.enemies[0].h],[size.w,size.h,size.w,size.h]);
}));

test('Zaahen authored VFX atlases have alpha, correct split Q phases, and W/E/R impact frames',()=>{
 for(const def of Object.values(ZAAHEN_VFX)){
  const art=spriteImageHeader(readFileSync('public'+def.src));
  assert.deepEqual([art.width,art.height,art.alpha],[1280,640,true]);
 }
 const body={x:10,y:50,w:42,h:75,defeatTimer:0,facing:1 as const};
 const base={actionDuration:.32,actionTimer:.32,actionKind:'basic'};
 const a=sampleZaahenVfx(body,{...base,zaahen:{qVisualStrike:1}}),b=sampleZaahenVfx(body,{...base,zaahen:{qVisualStrike:2}});
 assert.equal(a?.frame,0);assert.equal(b?.frame,4);assert.equal(b?.y,125);
 for(const skill of ['w','e','r'] as const){
  const {impact}=ZAAHEN_SKILL_TIMING[skill],duration=zaahenActionDuration(skill),index=skill==='w'?3:4;
  assert.equal(zaahenVfxFrame(skill,0),0);assert.equal(zaahenVfxFrame(skill,impact-.00001),index-1);
  assert.equal(zaahenVfxFrame(skill,impact),index);assert.equal(zaahenVfxFrame(skill,duration-.001),7);
 }
 const pending={kind:'r',toX:120,facing:-1 as const};
 const r=sampleZaahenVfx(body,{actionKind:'r',actionDuration:.73,actionTimer:.4,zaahen:{pending}});
 assert.equal(r?.x,141);assert.equal(r?.y,125);assert.equal(r?.facing,-1);
 assert.equal(sampleZaahenVfx({...body,defeatTimer:.1},base),undefined);
 assert.equal(sampleZaahenVfx(body,{...base,actionKind:'none'}),undefined);
});

test('authored W VFX uses the expected atlas cell and flips without changing world origin',()=>{
 const src=ZAAHEN_VFX.w.src,old=globalThis.Image;
 globalThis.Image=class{complete=true;naturalWidth=1280;} as unknown as typeof Image;
 releaseCachedImages([src]);
 const moves:number[][]=[],scales:number[][]=[],draws:any[][]=[];
 const ctx={save:noop,restore:noop,translate:(...v:number[])=>moves.push(v),scale:(...v:number[])=>scales.push(v),drawImage:(...args:any[])=>draws.push(args)} as unknown as CanvasRenderingContext2D;
 try{
  const body={x:100,y:200,w:42,h:75,defeatTimer:0,facing:-1 as const};
  const sample=sampleZaahenVfx(body,{actionKind:'w',actionTimer:.18,actionDuration:.45})!;
  assert.equal(sample.frame,3);
  assert.equal(drawZaahenVfx(ctx,sample),true);
  assert.deepEqual(moves,[[121,237.5]]);assert.deepEqual(scales,[[-1,1]]);
  assert.deepEqual(draws[0].slice(1,5),[960,0,320,320]);
 }finally{releaseCachedImages([src]);globalThis.Image=old;}
});

test('R cast while falling: rises, holds 0.15s physically, then hits only when feet meet actual ground',()=>game((_eng,s)=>{
 const {p,e,v}=setup(s);place(p,50);p.y=240;p.vy=620;p.onGround=false;place(e,160);
 const hp=e.hp;castZaahenSkill(s,'R');const flight=zaahenState(v).pending!.flight!;
 assert.ok(flight.duration>ZAAHEN_SKILL_TIMING.r.impact);assert.equal(flight.landY+p.h,700);
 updateAllyChampionCombat(s,.30);updatePlayerPhysics(s,.30);assert.equal(p.y,flight.apexY);assert.equal(p.onGround,false);
 assert.equal(ZAAHEN_R_HOLD,.15);const apex=p.y;updateAllyChampionCombat(s,.10);updatePlayerPhysics(s,.10);assert.equal(p.y,apex);assert.equal(e.hp,hp);
 const vfx=sampleZaahenVfx(p,v)!;assert.equal(vfx.y,700);
 updateAllyChampionCombat(s,flight.duration-.41);updatePlayerPhysics(s,.01);assert.equal(p.onGround,false);assert.equal(e.hp,hp);
 updateAllyChampionCombat(s,.02);updatePlayerPhysics(s,.02);assert.equal(p.y+p.h,700);assert.equal(p.onGround,true);assert.ok(e.hp<hp);
 const after=e.hp;updateAllyChampionCombat(s,.3);assert.equal(e.hp,after);
}));
test('R lands on the first real platform under the intended destination, not through it',()=>game((_eng,s)=>{
 const {p,v}=setup(s);place(p,640);p.y=260;p.onGround=false;
 castZaahenSkill(s,'R');const flight=zaahenState(v).pending!.flight!;
 assert.equal(flight.landY+p.h,470);
 tickZaahenPlayer(s,flight.duration);assert.equal(p.y+p.h,470);assert.equal(p.onGround,true);
}));
test('E dash frames 1–4 retain facing and sweep frames 5–8 reverse toward the front',()=>{
 for(const facing of [1,-1] as const){
  const body={x:10,y:50,w:42,h:75,defeatTimer:0,facing};
  const duration=zaahenActionDuration('e');
  for(let i=0;i<8;i++){
   const t=i<4?(i+.1)*.24/4:.24+(i-4+.1)*.18/4;
   const vfx=sampleZaahenVfx(body,{actionKind:'e',actionDuration:duration,actionTimer:duration-t})!;
   assert.equal(vfx.frame,i);assert.equal(vfx.facing,i<4?facing:-facing);
  }
 }
});

test('bot R shares actual held apex and damage only on landing',()=>game((eng,s)=>{
 eng.selectDevUnit('zaahen_bot');s.dev.panelOpen=false;const p=s.player,e=s.enemies.find((x:any)=>x.bot?.champion==='zaahen'),b=e.bot;
 place(p,790);place(e,900);p.invulnTimer=0;b.thinkDelay=0;b.cooldowns.r=0;e.resource.current=e.resource.max;
 const hp=p.hp;updateZaahenBot(s,e,b,.01);
 const z=zaahenState(b.ionian.visual),flight=z.pending!.flight!;
 updateZaahenBot(s,e,b,.30);assert.equal(e.y,flight.apexY);
 updateZaahenBot(s,e,b,.10);assert.equal(e.y,flight.apexY);assert.equal(p.hp,hp);assert.equal(e.onGround,false);
 updateZaahenBot(s,e,b,flight.duration-.39);assert.equal(e.y+e.h,700);assert.equal(e.onGround,true);assert.ok(p.hp<hp);
}));

test('Zaahen passive uses the same top-right amber stack badge as Irelia, with no zero badge',()=>game((eng,s)=>{
 const {v}=setup(s);const render=()=>renderToStaticMarkup(createElement(GameHud,{hud:buildHudSnapshot(s)} as any));
 const s0=render();assert.match(s0,/data-zaahen-stacks="0"[^>]*><img[^>]*\/><\/span>/);
 zaahenState(v).stacks=8;
 const pattern=/data-status-stack="" class="absolute right-0 top-0 z-10 bg-slate-900 text-\[8px\] leading-none text-amber-200">8<\/span>/;
 assert.match(render(),pattern);
 eng.selectDevUnit('zaahen_bot');const e=s.enemies.find((x:any)=>x.bot?.champion==='zaahen');s.dev.panelOpen=false;
 updateZaahenBot(s,e,e.bot,.01);zaahenState(e.bot.ionian.visual).stacks=8;
 assert.match(render(),/data-zaahen-stacks="8"[\s\S]*?data-status-stack=""/);
}));

test('real player engine expires Determination after 5 seconds without a new hit, even with Dev no cooldown',()=>game((eng,s)=>{
 const {p,e,v}=setup(s);s.dev.noCooldown=true;
 fireZaahenBasic(s);const a=zaahenState(v);assert.equal(a.stacks,1);assert.equal(a.stackTime,ZAAHEN_STACK_WINDOW);
 place(e,1700);s.hitstopTimer=0;
 for(let i=0;i<30;i++)eng.update(.1);
 assert.equal(a.stacks,1);assert.ok(a.stackTime<2.01&&a.stackTime>1.9);
 const markup=renderToStaticMarkup(createElement(GameHud,{hud:buildHudSnapshot(s)} as any));assert.match(markup,/data-zaahen-stacks="1"[^>]*>[\s\S]*?data-status-countdown/);
 for(let i=0;i<20;i++)eng.update(.1);
 assert.equal(a.stacks,0);assert.equal(a.stackTime,0);assert.equal(zaahenBonusAD(a),0);
 assert.equal(buildHudSnapshot(s).allyChampion?.zaahenStackRemaining,0);
}));
test('another attack refreshes all Determination stacks for 5s, and bot time is exposed and expires',()=>game((eng,s)=>{
 const {p,e,v}=setup(s);fireZaahenBasic(s);const a=zaahenState(v);tickZaahenPlayer(s,4.9);
 p.basicAttackCooldown=0;fireZaahenBasic(s);assert.equal(a.stacks,2);assert.equal(a.stackTime,5);tickZaahenPlayer(s,5);assert.equal(a.stacks,0);
 eng.selectDevUnit('zaahen_bot');s.dev.panelOpen=false;const bot=s.enemies.find((x:any)=>x.bot?.champion==='zaahen');place(p,1300);place(bot,1700);
 updateZaahenBot(s,bot,bot.bot,.01);const b=zaahenState(bot.bot.ionian.visual);b.stacks=8;b.stackTime=5;
 updateZaahenBot(s,bot,bot.bot,2);assert.equal(b.stacks,8);assert.equal(buildHudSnapshot(s).activeBoss?.zaahenStackRemaining,3);
 updateZaahenBot(s,bot,bot.bot,3);assert.equal(b.stacks,0);assert.equal(b.stackTime,0);
}));

test('R centers over the locked nearby target despite opposite facing; no homing after cast and free cast keeps facing',()=>game((eng,s)=>{
 const {p,e,v}=setup(s);place(p,900);place(e,820);p.facing=1;s.rangedBasicTargetUid=e.uid;
 castZaahenSkill(s,'R');const flight=zaahenState(v).pending!.flight!;
 assert.equal(flight.apexX+p.w/2,e.x+e.w/2);assert.equal(p.facing,-1);assert.ok(flight.apexY+p.h<=e.y);
 const targetX=flight.apexX;e.x-=30;
 tickZaahenPlayer(s,flight.duration);assert.equal(p.x,targetX);
 p.cdR=0;place(p,900);place(e,1300);p.facing=1;
 castZaahenSkill(s,'R');assert.equal(zaahenState(v).pending!.flight!.apexX,1010);
}));

test('Determination continues to expire when bot uses a platform route',()=>game((eng,s)=>{
 eng.selectDevUnit('zaahen_bot');s.dev.panelOpen=false;const e=s.enemies.find((x:any)=>x.bot?.champion==='zaahen'),b=e.bot;
 updateZaahenBot(s,e,b,.01);const z=zaahenState(b.ionian.visual);z.stacks=4;z.stackTime=5;
 updateChampionBot(s,e,b,2,true);assert.equal(z.stackTime,3);
 updateChampionBot(s,e,b,3,true);assert.equal(z.stacks,0);
}));

test('separate revive status uses actual cooldown, while respawn reverses the six death frames',()=>game((_eng,s)=>{
 const {p,v,e}=setup(s);const render=()=>renderToStaticMarkup(createElement(GameHud,{hud:buildHudSnapshot(s)} as any));
 const a=zaahenState(v);a.stacks=8;a.stackTime=5;assert.match(render(),/data-zaahen-revive="ready"/);
 p.hp=1;p.invulnTimer=0;damagePlayer(s,99999,'skill','test','normal','true',false,false,undefined,false,e);
 assert.match(render(),/data-zaahen-revive="cooldown"[\s\S]*?data-status-countdown/);assert.equal(a.reviveCd,60);
 const frames=[];
 for(let i=0;i<6;i++){a.reviving=ZAAHEN_REVIVE_DURATION*(1-(i+.1)/6);frames.push(selectZaahenPose(p,v,0).frame);}
 assert.deepEqual(frames,[5,4,3,2,1,0]);
 a.reviving=0;tickZaahenPlayer(s,3);assert.equal(a.reviveCd,57);
 tickZaahenPlayer(s,57);assert.match(render(),/data-zaahen-revive="ready"/);
 const death=[];for(let i=0;i<6;i++)death.push(selectZaahenPose({...p,defeatTimer:.8*(i+.1)/6},v,0).frame);
 assert.deepEqual(death,[0,1,2,3,4,5]);
}));


test('Zaahen bot uses supplied training approach and think interval without changing the baseline',()=>game((eng,s)=>{
 eng.selectDevUnit('zaahen_bot');const e=s.enemies.find((e:any)=>e.bot?.champion==='zaahen'),p=s.player,b=e.bot;
 place(e,900);place(p,983);s.dev.panelOpen=false;
 Object.assign(b.cooldowns,{basic:99,q:99,w:99,e:99,r:99});
 b.thinkDelay=0;updateZaahenBot(s,e,b,.01);
 assert.equal(b.thinkDelay,.1);assert.ok(e.vx>0);
 b.ionian.policy={approach:95,retreat:0,think:.13,prioritizeGapClose:true};b.thinkDelay=0;
 updateZaahenBot(s,e,b,.01);assert.equal(b.thinkDelay,.13);assert.equal(e.vx,0);
 b.ionian.policy={...b.ionian.policy,approach:65,think:.065};b.thinkDelay=0;
 updateZaahenBot(s,e,b,.01);assert.equal(b.thinkDelay,.065);assert.ok(e.vx>0);
}));

test('Zaahen heal floating text rounds decimal HP while restoring precise health',()=>game((_eng,s)=>{
 const {p}=setup(s);p.maxHp=5000;p.hp=4918.24;
 castZaahenSkill(s,'Q');fireZaahenBasic(s);
 assert.equal(p.hp,p.maxHp,'fractional missing HP is restored exactly');
 assert.ok(s.floatingTexts.some((t:any)=>t.text==='+82'),'display is rounded, not +81.760000000000...');
}));

test('Zaahen W stuns only a landed eligible target, reduced by tenacity; Mercurial prevents control',()=>game((_eng,s)=>{
 const {p,e}=setup(s,210);e.bot.devGear.gear={sterak:true};castZaahenSkill(s,'W');tickZaahenPlayer(s,.28);
 assert.ok(Math.abs(e.stunTimer-.20)<1e-8);
 e.stunTimer=0;e.knockbackMotion=undefined;e.mercurial={readyAt:s.time+45,immuneUntil:s.time+1,untargetableUntil:s.time+.75};
 p.cdW=0;place(p,900);place(e,1110);const hp=e.hp;castZaahenSkill(s,'W');tickZaahenPlayer(s,.28);assert.ok(e.hp<hp);assert.equal(e.stunTimer,0);assert.equal(e.knockbackMotion,undefined);
 e.mercurial=undefined;p.cdW=0;place(e,1450);castZaahenSkill(s,'W');tickZaahenPlayer(s,.28);assert.equal(e.stunTimer,0);
}));
test('Zaahen bot W applies same stun to player on actual hit',()=>game((eng,s)=>{
 eng.selectDevUnit('zaahen_bot');const e=s.enemies.find((x:any)=>x.bot?.champion==='zaahen')!,b=e.bot!,p=s.player;
 place(e,900);place(p,1080);s.dev.panelOpen=false;s.dev.enemyAiActive=true;p.invulnTimer=0;
 s.save.ioniaGear={};b.cooldowns.r=99;b.cooldowns.w=0;b.cooldowns.e=99;b.cooldowns.q=99;b.cooldowns.basic=99;b.thinkDelay=0;
 updateZaahenBot(s,e,b,.01);assert.equal(b.ionian.visual.zaahen.pending?.kind,'w');updateZaahenBot(s,e,b,.28);
 assert.equal(s.duelStunTimer,.25);assert.ok(p.knockbackMotion);
}));
