import {test} from 'node:test';
import assert from 'node:assert/strict';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {fireYunaraBasic,castYunaraSkill,tickYunara,updateYunaraBot} from '../src/game/champions/yunaraCombat';
import {updateAllyChampionCombat} from '../src/game/champions/ioniaAlliesCombat';
import {updateProjectiles} from '../src/game/systems/projectiles';
import {spawnEnemyFromTemplate} from '../src/game/systems/enemies';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
import {GameHud} from '../src/components/GameHud';
import {renderToStaticMarkup} from 'react-dom/server';
import {createElement} from 'react';
import {getChampionCritChance} from '../src/game/systems/combat';
import {CHAMPION_NAMES,YUNARA_ICONS,CHAMPION_PORTRAITS} from '../src/game/worldData';
import {readFileSync} from 'node:fs';
const noop=()=>{};
function game(fn:(e:any,s:any)=>void){
 const old={window:globalThis.window,Image:globalThis.Image};const muted=soundFX.isMuted();
 Object.assign(globalThis,{window:{innerWidth:1333,innerHeight:869,matchMedia:()=>({matches:false}),addEventListener:noop,removeEventListener:noop},Image:class{}});soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:1333,clientHeight:869,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{e.startDevMode();e.selectDevUnit('yunara');e.selectDevUnit('yasuo_bot');e.setDevConfig({noCooldown:false,godMode:false,enemyAiActive:false});const s=e.state;s.dev.panelOpen=false;s.player.invulnTimer=0;s.enemies=s.enemies.filter((x:any)=>x.bot);s.save.ioniaGear={};s.recalcPlayerStats(true);fn(e,s);}finally{e.destroy();soundFX.setMuted(muted);Object.assign(globalThis,old);}
}
function place(p:any,x:number){Object.assign(p,{x,y:700-p.h,vx:0,vy:0,onGround:true,facing:1})}
function land(s:any){for(let i=0;i<65&&s.projectiles.length;i++)updateProjectiles(s,1/60)}
test('Yunara uses real ranged basic, obtains stacks on impact, Q gated then splashes one time',()=>game((eng,s)=>{
 const p=s.player,e=s.enemies[0];place(p,900);place(e,1100);e.hp=e.maxHp=100000;s.rangedBasicTargetUid=e.uid;
 castYunaraSkill(s,'Q');assert.equal(s.allyChampion.yunaraQRemaining??0,0);
 for(let i=0;i<4;i++){p.basicAttackCooldown=0;fireYunaraBasic(s);assert.equal(s.projectiles.length,1);land(s);if(i===2){castYunaraSkill(s,'Q');assert.equal(s.allyChampion.yunaraQRemaining??0,0);}}
 assert.equal(s.allyChampion.yunaraStacks,4);
 castYunaraSkill(s,'Q');assert.equal(s.allyChampion.yunaraQRemaining,4);assert.equal(s.allyChampion.yunaraStacks,0);
 spawnEnemyFromTemplate(s,-1,'wasteland_stalker',1120,700,0,2000);const other=s.enemies.at(-1);other.hp=other.maxHp=100000;place(other,1120);
 const old=other.hp;p.basicAttackCooldown=0;fireYunaraBasic(s);land(s);assert.ok(other.hp<old);
 assert.equal(s.allyChampion.yunaraStacks,0);tickYunara(s,4);assert.equal(s.allyChampion.yunaraQRemaining,0);
}));
test('Yunara W slow and R transforms W/E and reduces existing cooldowns',()=>game((eng,s)=>{
 const p=s.player,e=s.enemies[0];place(p,900);place(e,1100);e.hp=e.maxHp=100000;s.rangedBasicTargetUid=e.uid;
 castYunaraSkill(s,'W');assert.equal(s.projectiles[0].yunaraSlow,.35);land(s);assert.equal(e.hextechSlow.strength,.35);
 castYunaraSkill(s,'E');assert.equal(s.allyChampion.moveBoostTimer,2);
 castYunaraSkill(s,'R');assert.equal(s.allyChampion.yunaraRRemaining,15);assert.equal(p.cdW,1.6);assert.ok(Math.abs(p.cdE-1.4)<1e-6);
 p.cdW=0;castYunaraSkill(s,'W');assert.equal(s.projectiles.at(-1).piercing,true);assert.equal(s.projectiles.at(-1).yunaraSlow,.5);
 p.cdE=0;castYunaraSkill(s,'E');assert.equal(p.dashingTimer,.18);assert.ok(Math.abs(p.dashVx*.18)<=150);
 p.cdW=5;tickYunara(s,15);assert.equal(s.allyChampion.yunaraRRemaining,0);assert.equal(p.cdW,1);
}));
test('Yunara bot spawns, real abilities fire, High loadout mana and official icons are available',()=>game((eng,s)=>{
 eng.selectDevUnit('yunara_bot');const bot=s.enemies.find((e:any)=>e.bot);const b=bot.bot;p(s.player,900);p(bot,1100);
 function p(b:any,x:number){place(b,x)}
 s.dev.panelOpen=false;s.dev.enemyAiActive=true;assert.equal(b.champion,'yunara');assert.equal(bot.resource.kind,'mana');
 b.thinkDelay=0;updateYunaraBot(s,bot,b,1/60);assert.equal(b.ionian.visual.yunaraRRemaining,15);
 b.thinkDelay=0;b.ionian.visual.actionTimer=0;b.cooldowns.w=0;updateYunaraBot(s,bot,b,1/60);assert.equal(s.projectiles.at(-1).yunaraSlow,.5);
 assert.equal(CHAMPION_NAMES.yunara,'Yunara');for(const src of [...Object.values(YUNARA_ICONS),CHAMPION_PORTRAITS.yunara])assert.equal(readFileSync('public'+src).subarray(1,4).toString(),'PNG');
 const html=renderToStaticMarkup(createElement(GameHud,{hud:buildHudSnapshot(s)} as any));assert.ok(html.includes(YUNARA_ICONS.q));
}));

test('Yunara crit bonus is one physical plus magic strike; Wind Wall blocks and cannot grant stacks',()=>game((eng,s)=>{
 const p=s.player,e=s.enemies[0];place(p,900);place(e,1100);e.hp=e.maxHp=100000;s.rangedBasicTargetUid=e.uid;
 const rand=Math.random;try{Math.random=()=>0;fireYunaraBasic(s);const proj=s.projectiles[0];assert.equal(proj.yunaraBasic.critical,true);assert.ok(proj.yunaraBasic.magic>proj.damage*.2);
 s.windWalls.push({x:1000,y:550,w:30,h:160,facing:-1,life:5,maxLife:5,owner:e});land(s);assert.equal(s.allyChampion.yunaraStacks??0,0);
 s.windWalls=[];p.basicAttackCooldown=0;fireYunaraBasic(s);land(s);assert.equal(s.allyChampion.yunaraStacks,1);
 }finally{Math.random=rand;}
}));
test('empowered Yunara E cannot cross temple uphill wall using real physics',()=>game((eng,s)=>{
 eng.loadRegion('ionia_wind_temple');s.enemies=[];s.dev.panelOpen=false;
 const p=s.player;place(p,650);castYunaraSkill(s,'R');castYunaraSkill(s,'E');for(let i=0;i<20;i++)eng.update(1/60);
 assert.ok(p.x+p.w<=715+.01);assert.equal(p.y+p.h,700);
}));

import {selectYunaraPose,YUNARA_SPRITES,YUNARA_MAX_STACKS,YUNARA_HURT_DURATION} from '../src/game/champions/yunaraVisual';
import {spriteImageHeader} from './helpers/spriteImageHeader';
test('all Yunara sheets select animation-specific frames; final death pose stays fixed',()=>{
 const b={onGround:true,vx:0,vy:0,hitFlashTimer:0,defeatTimer:0},v={actionTimer:0,actionDuration:.3,actionKind:'none',hurtAnimTimer:0};
 assert.deepEqual(selectYunaraPose(b,v,0),{pose:'idle',frame:0});
 assert.deepEqual(selectYunaraPose({...b,vx:100},v,.2),{pose:'run',frame:2});
 assert.deepEqual([-630,-400,-100,0,300].map(vy=>selectYunaraPose({...b,onGround:false,vy},v,0).frame),[0,1,2,3,4]);
 assert.deepEqual(selectYunaraPose(b,{...v,actionKind:'basic',actionTimer:.18},0),{pose:'basic',frame:2});
 assert.deepEqual(selectYunaraPose(b,{...v,hurtAnimTimer:YUNARA_HURT_DURATION/2},0),{pose:'hurt',frame:2});
 assert.deepEqual(selectYunaraPose({...b,defeatTimer:5},v,0),{pose:'defeat',frame:4});
 assert.equal(YUNARA_MAX_STACKS,4);
 for(const s of Object.values(YUNARA_SPRITES)){
  const data=readFileSync('public'+s.src);
  const header=spriteImageHeader(data);
  assert.equal(header.width,s.w*s.frames);assert.equal(header.height,s.h);assert.ok(header.alpha);
 }
});
test('Yunara basic releases at third animation frame rather than on first frame',()=>game((eng,s)=>{
 const p=s.player,e=s.enemies[0];place(p,900);place(e,1100);s.rangedBasicTargetUid=e.uid;fireYunaraBasic(s);
 const proj=s.projectiles[0],x=proj.x,life=proj.life;assert.ok(proj.yunaraLaunchDelay>0);
 updateProjectiles(s,.04);assert.equal(proj.x,x);assert.equal(proj.life,life);
 updateProjectiles(s,.12);assert.equal(proj.yunaraLaunchDelay,0);assert.ok(proj.x>x);
}));

test('Yunara passive icon displays actual 0 to 4 stacks in player HUD',()=>game((eng,s)=>{
 for(const stacks of [0,1,2,3,4]){
  s.allyChampion.yunaraStacks=stacks;
  const html=renderToStaticMarkup(createElement(GameHud,{hud:buildHudSnapshot(s)} as any));
  assert.ok(html.includes('data-yunara-passive-stacks="'+stacks+'"'));
 }
}));
test('Yunara voices play on legal skill cast and projectile release, not windup',()=>game((eng,s)=>{
 const old=soundFX.playIonianCue, calls:string[]=[];
 soundFX.playIonianCue=(champ,cue)=>{if(champ==='yunara')calls.push(cue);};
 try{
  const p=s.player,e=s.enemies[0];place(p,900);place(e,1100);s.rangedBasicTargetUid=e.uid;
  castYunaraSkill(s,'Q');assert.deepEqual(calls,[]);
  fireYunaraBasic(s);assert.deepEqual(calls,[]);updateProjectiles(s,.12);assert.deepEqual(calls,['basic']);
  s.allyChampion.yunaraStacks=4;castYunaraSkill(s,'Q');castYunaraSkill(s,'W');castYunaraSkill(s,'E');castYunaraSkill(s,'R');assert.deepEqual(calls,['basic','q','w','e','r']);
  p.cdW=0;p.cdE=0;castYunaraSkill(s,'W');castYunaraSkill(s,'E');assert.deepEqual(calls,['basic','q','w','e','r','yunaraW2','yunaraE2']);
 }finally{soundFX.playIonianCue=old;}
}));

import {drawYunaraOrbGlow,yunaraOrbGlowMode,YUNARA_ORB_CENTERS,drawYunaraBody,drawYunaraRunTrail,yunaraE2Pose} from '../src/game/champions/yunaraVisual';
test('Yunara bead glow is driven by live Q or R timers, with R priority and no defeat glow',()=>{
 assert.equal(yunaraOrbGlowMode(0,{}),null);
 assert.equal(yunaraOrbGlowMode(0,{yunaraQRemaining:1}), 'q');
 assert.equal(yunaraOrbGlowMode(0,{yunaraQRemaining:1,yunaraRRemaining:2}), 'r');
 assert.equal(yunaraOrbGlowMode(0,{yunaraQRemaining:0,yunaraRRemaining:0}),null);
 assert.equal(yunaraOrbGlowMode(.1,{yunaraQRemaining:1,yunaraRRemaining:2}),null);
});
test('Yunara halos use existing bead centers in every live atlas frame, and never add beads to death',()=>{
 const height=94,scale=height/232;
 for(const [pose,frames] of Object.entries(YUNARA_ORB_CENTERS)){
  const p=pose as keyof typeof YUNARA_ORB_CENTERS,def=YUNARA_SPRITES[p];
  assert.equal(frames.length,def.frames);
  for(const [i,points] of frames.entries()){
   assert.ok(points.length>=2&&points.length<=4);
   const actual:number[][]=[],radii:number[]=[],colors:string[]=[];
   const ctx={save:noop,restore:noop,fillRect:noop,createRadialGradient:(x:number,y:number,_r:number,_x:number,_y:number,r:number)=>{
    actual.push([x,y]);radii.push(r);return {addColorStop:(_n:number,c:string)=>colors.push(c)};
   }} as unknown as CanvasRenderingContext2D;
   drawYunaraOrbGlow(ctx,p,i,height,'q',0);
   assert.deepEqual(actual,points.map(([x,y])=>[(x-def.w/2)*scale,(y-def.h)*scale]));
   assert.ok(radii.every(r=>r<9));
   const q=colors[0];colors.length=0;actual.length=0;
   drawYunaraOrbGlow(ctx,p,i,height,'r',0);
   assert.notEqual(colors[0],q);assert.equal(actual.length,points.length);
  }
 }
 drawYunaraOrbGlow({} as CanvasRenderingContext2D,'defeat',0,height,'r',0);
});

import {YUNARA_VFX,drawYunaraProjectile,yunaraProjectileVfx,yunaraCastVfx,drawYunaraCastVfx,yunaraVfxFrame,yunaraWSpinPose} from '../src/game/systems/yunaraVfx';
import {YUNARA_W2,yunaraW2Touches} from '../src/game/champions/yunaraW2';
import {releaseCachedImages} from '../src/game/systems/imageCache';
test('Yunara VFX atlases have transparent frames and a small transfer size',()=>{
 let bytes=0;
 for(const [kind,def] of Object.entries(YUNARA_VFX)){
  const data=readFileSync('public'+def.src),h=spriteImageHeader(data);
  assert.equal(h.width,def.w*(kind==='w2'||kind==='w'?4:3));assert.equal(h.height,def.h*2);assert.ok(h.alpha);bytes+=data.length;
 }
 assert.ok(bytes<400000); assert.deepEqual([0,.17,.34,.51,.67,.84,1].map(yunaraVfxFrame),[0,1,2,3,4,5,5]);
});
test('actual projectile renderer selects basic/W/W2 without changing travel or collision geometry',()=>game((eng,s)=>{
 const p=s.player,e=s.enemies[0];place(p,900);place(e,1100);s.rangedBasicTargetUid=e.uid;
 fireYunaraBasic(s);const a=s.projectiles.at(-1);assert.equal(yunaraProjectileVfx(a),'basic');
 assert.equal(drawYunaraProjectile({} as CanvasRenderingContext2D,a,0),true); // hidden windup
 castYunaraSkill(s,'W');const w=s.projectiles.at(-1);assert.equal(yunaraProjectileVfx(w),'w');
 castYunaraSkill(s,'R');p.cdW=0;castYunaraSkill(s,'W');const w2=s.projectiles.at(-1);assert.equal(yunaraProjectileVfx(w2),'w2');
 assert.deepEqual([a.radius,w.radius,w2.radius],[9,16,18]);
 const oldImage=globalThis.Image;
 const calls:any[][]=[];
 Object.assign(globalThis,{Image:class{complete=true;naturalWidth=720;src=''}});
 releaseCachedImages(Object.values(YUNARA_VFX).map(v=>v.src));
 const alpha:number[]=[],stack:number[]=[];
 const ctx={save(this:{globalAlpha:number}){stack.push(this.globalAlpha);},restore(this:{globalAlpha:number}){this.globalAlpha=stack.pop()!;},translate:noop,rotate:noop,globalAlpha:1,drawImage(this:{globalAlpha:number},...args:any[]){calls.push(args);alpha.push(this.globalAlpha);}} as unknown as CanvasRenderingContext2D;
 try{
  for(const proj of [a,w,w2]){proj.yunaraLaunchDelay=0;const snapshot={...proj};assert.equal(drawYunaraProjectile(ctx,proj,.15),true);assert.deepEqual(proj,snapshot);}
  assert.equal(calls.length,4);assert.deepEqual(calls.map(x=>x.slice(3,5)),[[112,112],[144,144],[144,144],[448,64]]);
  assert.deepEqual(calls[1],calls[2]);assert.deepEqual(alpha,[1,1,.45,1]);assert.equal(ctx.globalAlpha,1);
 }finally{releaseCachedImages(Object.values(YUNARA_VFX).map(v=>v.src));Object.assign(globalThis,{Image:oldImage});}
}));
test('Q/E/R cast VFX is transient, follows real skill state, and never displays on defeat',()=>game((eng,s)=>{
 const v=s.allyChampion,p=s.player;v.yunaraStacks=4;castYunaraSkill(s,'Q');assert.equal(yunaraCastVfx(v,0),'q');
 assert.equal(yunaraCastVfx(v,1),undefined);
 castYunaraSkill(s,'R');assert.equal(yunaraCastVfx(v,0),'r');
 p.facing=-1;castYunaraSkill(s,'E');assert.equal(yunaraCastVfx(v,0),'e');assert.equal(v.yunaraEVisualFacing,-1);
 v.actionTimer=0;assert.equal(yunaraCastVfx(v,0),undefined);
 assert.equal(drawYunaraCastVfx({} as CanvasRenderingContext2D,v,1,1),false);
}));

test('W normal keeps spinning after impact, slows its own travel, pulses at most 4 times and expands at exact range',()=>game((eng,s)=>{
 const p=s.player,e=s.enemies[0];place(p,900);place(e,1110);e.hp=e.maxHp=100000;s.rangedBasicTargetUid=e.uid;
 castYunaraSkill(s,'W');const orb=s.projectiles[0],startX=orb.x,startY=orb.y,initialHP=e.hp;
 for(let i=0;i<100&&e.hp===initialHP;i++){s.time+=1/60;updateProjectiles(s,1/60);}
 assert.ok(e.hp<initialHP&&s.projectiles.includes(orb)&&orb.yunaraWOrb);
 const beforeX=orb.x,beforeHP=e.hp;
 for(let i=0;i<15;i++){s.time+=1/60;updateProjectiles(s,1/60);}
 assert.ok(orb.x-beforeX<690*.25);assert.ok(e.hp<beforeHP);
 for(let i=0;i<300&&!orb.yunaraWOrb.expanded;i++){s.time+=1/60;updateProjectiles(s,1/60);}
 assert.ok(orb.yunaraWOrb.expanded&&s.projectiles.includes(orb));assert.ok(Math.abs(Math.hypot(orb.x-startX,orb.y-startY)-460)<1e-6);
 const endpoint=orb.x;place(e,endpoint-e.w/2);const before=e.hp;
 for(let i=0;i<58;i++){s.time+=1/60;updateProjectiles(s,1/60);}
 assert.equal(orb.x,endpoint);assert.ok(orb.yunaraWOrb.hits.get(e.uid)<=4);assert.ok(e.hp<=before);
 for(let i=0;i<5;i++)updateProjectiles(s,1/60);assert.ok(!s.projectiles.includes(orb));
}));
test('W at empty maximum range leaves a one-second damage zone which enemies can enter and dodge',()=>game((eng,s)=>{
 const p=s.player,e=s.enemies[0];place(p,900);place(e,1750);e.hp=e.maxHp=100000;s.rangedBasicTargetUid=undefined;p.facing=1;
 castYunaraSkill(s,'W');const orb=s.projectiles[0];
 for(let i=0;i<55&&!orb.yunaraWOrb.expanded;i++)updateProjectiles(s,1/60);
 assert.ok(orb.yunaraWOrb.expanded);const old=e.hp;place(e,orb.x-e.w/2);
 for(let i=0;i<17;i++){s.time+=1/60;updateProjectiles(s,1/60);}assert.ok(e.hp<old);
 place(e,orb.x+170);const after=e.hp;for(let i=0;i<60;i++){s.time+=1/60;updateProjectiles(s,1/60);}assert.equal(e.hp,after);assert.ok(!s.projectiles.includes(orb));
}));
test('Bot normal W is same persistent orb and W2 remains ordinary piercing beam',()=>game((eng,s)=>{
 eng.selectDevUnit('yunara_bot');const e=s.enemies.find((x:any)=>x.bot?.champion==='yunara'),p=s.player,b=e.bot;place(p,900);place(e,1100);p.invulnTimer=0;s.dev.panelOpen=false;s.dev.enemyAiActive=true;b.cooldowns.r=99;b.thinkDelay=0;
 updateYunaraBot(s,e,b,1/60);const orb=s.projectiles.at(-1);assert.ok(orb?.yunaraWOrb&&orb.owner===e);
 const old=p.hp;for(let i=0;i<60;i++){s.time+=1/60;updateProjectiles(s,1/60);}assert.ok(p.hp<old);assert.ok(orb.yunaraWOrb.hits.get(-1)>0);
 b.ionian.visual.yunaraRRemaining=15;b.cooldowns.w=0;b.thinkDelay=0;b.ionian.visual.actionTimer=0;updateYunaraBot(s,e,b,1/60);
 const beam=s.projectiles.at(-1);assert.ok(beam.piercing);assert.equal(beam.yunaraWOrb,undefined);
}));

test('R lights the full live sprite silhouette continuously, Q and expired/defeated stay normal',()=>{
 const sprite={} as CanvasImageSource;
 for(const [mode,pose,expected] of [['r','idle',3],['r','run',3],['r','jump',3],['r','basic',3],['q','idle',1],[null,'idle',1],['r','defeat',1]] as const){
  const calls:any[]=[],stack:any[]=[];
  const ctx:any={globalAlpha:1,shadowColor:'transparent',shadowBlur:0,globalCompositeOperation:'source-over',
   save(){stack.push({globalAlpha:this.globalAlpha,shadowColor:this.shadowColor,shadowBlur:this.shadowBlur,globalCompositeOperation:this.globalCompositeOperation});},
   restore(){Object.assign(this,stack.pop());},
   drawImage(...args:any[]){calls.push({args,shadowColor:this.shadowColor,shadowBlur:this.shadowBlur,blend:this.globalCompositeOperation,alpha:this.globalAlpha});}};
  drawYunaraBody(ctx,sprite,pose,0,94,mode,7.4);
  assert.equal(calls.length,expected);
  if(expected===3){assert.match(calls[0].shadowColor,/169,85,255/);assert.match(calls[1].shadowColor,/255,222,139/);assert.equal(calls[2].blend,'screen');assert.ok(calls[2].alpha<.25);assert.deepEqual(calls[0].args,calls[1].args);assert.deepEqual(calls[1].args,calls[2].args);}
  assert.equal(ctx.shadowBlur,0);assert.equal(ctx.globalAlpha,1);assert.equal(ctx.globalCompositeOperation,'source-over');assert.equal(stack.length,0);
 }
});


test('W2 warns without damage, locks the aim, then pierces two enemies and never hits either twice',()=>game((eng,s)=>{
 const p=s.player,e=s.enemies[0];place(p,900);place(e,1050);e.hp=e.maxHp=100000;
 spawnEnemyFromTemplate(s,-1,'wasteland_stalker',1300,700,0,2000);
 const other=s.enemies.at(-1);place(other,1300);other.hp=other.maxHp=100000;s.rangedBasicTargetUid=e.uid;
 castYunaraSkill(s,'R');p.cdW=0;castYunaraSkill(s,'W');const beam=s.projectiles.at(-1),x=beam.x,y=beam.y,life=beam.life;
 assert.equal(beam.yunaraW2.windupLeft,.16);assert.ok(Math.abs(Math.hypot(beam.vx,beam.vy)-2600)<1e-6);assert.equal(beam.life,YUNARA_W2.range/2600);
 updateProjectiles(s,.08);assert.equal(beam.x,x);assert.equal(beam.y,y);assert.equal(beam.life,life);assert.equal(e.hp,e.maxHp);
 p.x+=80;p.facing=-1;updateProjectiles(s,.08);assert.equal(beam.x,x);
 updateProjectiles(s,.30);assert.ok(e.hp<e.maxHp);assert.ok(other.hp<other.maxHp);assert.equal(beam.hitIds.size,2);
 const h1=e.hp,h2=other.hp;updateProjectiles(s,.2);assert.equal(e.hp,h1);assert.equal(other.hp,h2);
 assert.ok(!s.projectiles.includes(beam));assert.ok(Math.abs(Math.hypot(beam.x-x,beam.y-y)-YUNARA_W2.range)<1e-6);
}));
test('W2 shoots horizontally in facing direction, ignores elevated target, and Wind Wall blocks it',()=>game((_eng,s)=>{
 const p=s.player,e=s.enemies[0];place(p,1100);p.facing=-1;place(e,850);e.y-=100;e.hp=e.maxHp=100000;s.rangedBasicTargetUid=e.uid;
 castYunaraSkill(s,'R');castYunaraSkill(s,'W');const beam=s.projectiles.at(-1);
 assert.equal(beam.vx,-2600);assert.equal(beam.vy,0);assert.equal(beam.homing,undefined);const old=e.hp;
 s.windWalls.push({x:1000,y:350,w:30,h:350,facing:1,life:5,maxLife:5,owner:e});
 updateProjectiles(s,.08);assert.ok(s.projectiles.includes(beam));
 updateProjectiles(s,.18);assert.ok(!s.projectiles.includes(beam));assert.equal(e.hp,old);
 assert.equal(yunaraW2Touches(0,0,100,100,2,{x:20,y:70,w:5,h:5}),false);
 assert.equal(yunaraW2Touches(0,0,100,100,2,{x:48,y:48,w:5,h:5}),true);
}));
test('W2 renderer warning and continuous laser stay anchored at cast origin',()=>game((_eng,s)=>{
 const p=s.player,e=s.enemies[0];place(p,1100);place(e,850);e.y-=80;s.rangedBasicTargetUid=e.uid;
 castYunaraSkill(s,'R');castYunaraSkill(s,'W');const beam=s.projectiles.at(-1);
 const oldImage=globalThis.Image,calls:any[][]=[],coords:any[][]=[],angles:number[]=[],beams:any[][]=[];
 Object.assign(globalThis,{Image:class{complete=true;naturalWidth=1792;src=''}});
 releaseCachedImages([YUNARA_VFX.w2.src]);
 const ctx={save:noop,restore:noop,translate:(...x:any[])=>coords.push(x),rotate:(a:number)=>angles.push(a),globalAlpha:1,drawImage:(...args:any[])=>calls.push(args),fillRect:(...args:any[])=>beams.push(args),createLinearGradient:()=>({addColorStop:noop})} as unknown as CanvasRenderingContext2D;
 try{
  drawYunaraProjectile(ctx,beam,0);assert.equal(calls.length,1);assert.equal(calls[0][7],570);
  const origin=[beam.x,beam.y];updateProjectiles(s,.19);calls.length=0;coords.length=0;angles.length=0;
  drawYunaraProjectile(ctx,beam,.19);
  assert.equal(calls.length,1);assert.deepEqual(coords[0],origin);
  assert.ok(angles.every(a=>a===Math.atan2(beam.vy,beam.vx)));
  assert.equal(calls[0][7],570);assert.equal(beams.length,3);const start=20/448*570;assert.ok(beams.every(b=>Math.abs(b[0]-start)<1e-6&&Math.abs(b[2]-(Math.abs(beam.x-origin[0])-start))<1e-6));
 }finally{releaseCachedImages([YUNARA_VFX.w2.src]);Object.assign(globalThis,{Image:oldImage});}
}));
test('bot W2 strikes player one time but projectile keeps travelling after contact',()=>game((eng,s)=>{
 eng.selectDevUnit('yunara_bot');const bot=s.enemies.find((x:any)=>x.bot?.champion==='yunara'),p=s.player,b=bot.bot;place(p,900);place(bot,1100);p.invulnTimer=0;s.dev.panelOpen=false;s.dev.enemyAiActive=true;b.cooldowns.r=99;b.thinkDelay=0;updateYunaraBot(s,bot,b,1/60);assert.ok(s.projectiles.at(-1)?.yunaraWOrb);s.projectiles.length=0;b.ionian.visual.yunaraRRemaining=15;b.cooldowns.w=0;b.thinkDelay=0;b.ionian.visual.actionTimer=0;
 updateYunaraBot(s,bot,b,1/60);const beam=s.projectiles.at(-1);assert.ok(beam.yunaraW2);const before=p.hp;
 for(let i=0;i<16;i++){s.time+=1/60;updateProjectiles(s,1/60);}
 assert.ok(p.hp<before);assert.ok(beam.hitIds.has(-1));assert.ok(s.projectiles.includes(beam));
 const after=p.hp;for(let i=0;i<20;i++){s.time+=1/60;updateProjectiles(s,1/60);}
 assert.equal(p.hp,after);assert.ok(!s.projectiles.includes(beam));
}));


test('normal W uses all eight two-bead orbit frames with continuous fractional rotation',()=>{
 for(let index=0;index<8;index++){
  const angle=(index+.25)*Math.PI/4,pose=yunaraWSpinPose(angle/13);
  assert.equal(pose.index,index);assert.ok(Math.abs(pose.remainder-Math.PI/16)<1e-6);
 }
 const loop=yunaraWSpinPose(Math.PI*2/13);assert.equal(loop.index,0);assert.ok(loop.remainder<1e-6);
});


test('Yunara E speed status uses actual 2s timer and disappears when expired; R stays',()=>game((_eng,s)=>{
 const p=s.player;
 const markup=()=>renderToStaticMarkup(createElement(GameHud,{hud:buildHudSnapshot(s)} as any));
 assert.doesNotMatch(markup(),/data-skill-buff="yunara-e"/);
 castYunaraSkill(s,'E');let html=markup();
 assert.match(html,/data-skill-buff="yunara-e"[\s\S]*?data-status-countdown=""[^>]*>2,0</);
 assert.match(html,/\+28% tốc chạy/);
 updateAllyChampionCombat(s,.7);html=markup();
 assert.match(html,/data-skill-buff="yunara-e"[\s\S]*?data-status-countdown=""[^>]*>1,3</);
 updateAllyChampionCombat(s,1.3);assert.doesNotMatch(markup(),/data-skill-buff="yunara-e"/);
 castYunaraSkill(s,'R');p.cdE=0;castYunaraSkill(s,'E');html=markup();
 assert.doesNotMatch(html,/data-skill-buff="yunara-e"/);assert.match(html,/Siêu Phàm/);
}));
test('Yunara bot E speed status exposes the actual enemy buff timer',()=>game((eng,s)=>{
 eng.selectDevUnit('yunara_bot');const bot=s.enemies.find((e:any)=>e.bot?.champion==='yunara'),b=bot.bot;
 place(s.player,900);place(bot,1040);s.dev.panelOpen=false;s.player.invulnTimer=0;s.dev.enemyAiActive=true;b.cooldowns.r=99;b.cooldowns.w=99;b.thinkDelay=0;b.cooldowns.e=0;
 updateYunaraBot(s,bot,b,1/60);s.rangedBasicTargetUid=bot.uid;
 const hud=buildHudSnapshot(s);
 assert.equal(hud.activeBoss?.yunaraESpeedRemaining,2);
 assert.match(renderToStaticMarkup(createElement(GameHud,{hud} as any)),/data-status-effects="enemy"[\s\S]*?data-skill-buff="yunara-e"/);
 b.ionian.visual.moveBoostTimer=0;assert.doesNotMatch(renderToStaticMarkup(createElement(GameHud,{hud:buildHudSnapshot(s)} as any)),/data-skill-buff="yunara-e"/);
}));


test('E run trail uses exactly two prior frames behind live movement, no trail on idle, defeat or expiry',()=>{
 const sprite={} as CanvasImageSource,calls:any[][]=[],alpha:number[]=[],stack:number[]=[];
 const ctx:any={globalAlpha:1,save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()!},drawImage(...args:any[]){calls.push(args);alpha.push(this.globalAlpha)}};
 const body={onGround:true,vx:250,facing:1 as const,defeatTimer:0};
 drawYunaraRunTrail(ctx,sprite,'run',4,94,body,2);
 assert.equal(calls.length,2);assert.deepEqual(alpha,[.12,.26]);assert.equal(ctx.globalAlpha,1);
 const width=94*256/232;assert.ok(calls[0][5]+width/2<calls[1][5]+width/2&&calls[1][5]+width/2<0);
 assert.deepEqual(calls.map(x=>x[1]),[2*256,3*256]);
 calls.length=0;drawYunaraRunTrail(ctx,sprite,'run',4,94,{...body,vx:-250},2);assert.ok(calls[0][5]+width/2>0);
 calls.length=0;for(const [pose,b,time] of [['idle',body,2],['run',{...body,vx:0},2],['run',{...body,defeatTimer:1},2],['run',body,0]] as const)drawYunaraRunTrail(ctx,sprite,pose,4,94,b,time);
 assert.equal(calls.length,0);
});
test('E2 switches to forward leaning run pose during dash and recovers without affecting ordinary E',()=>game((_eng,s)=>{
 const p=s.player,v=s.allyChampion;
 castYunaraSkill(s,'E');assert.equal(v.yunaraE2Visual,false);assert.equal(yunaraE2Pose(v),undefined);
 castYunaraSkill(s,'R');p.cdE=0;castYunaraSkill(s,'E');
 assert.equal(v.yunaraE2Visual,true);assert.equal(selectYunaraPose(p,v,0).pose,'run');
 updateAllyChampionCombat(s,.09);assert.ok(yunaraE2Pose(v)!.lean>.2);
 updateAllyChampionCombat(s,.2);assert.equal(yunaraE2Pose(v),undefined);
}));

test('W2 does not turn toward a locked target behind Yunara or aim up and normal W still aims',()=>game((_eng,s)=>{
 const p=s.player,e=s.enemies[0];place(p,1100);place(e,850);e.y-=100;s.rangedBasicTargetUid=e.uid;
 castYunaraSkill(s,'W');const orb=s.projectiles.at(-1);assert.ok(orb.vx<0&&orb.vy<0);
 p.facing=1;castYunaraSkill(s,'R');p.cdW=0;castYunaraSkill(s,'W');const beam=s.projectiles.at(-1);
 assert.equal(p.facing,1);assert.equal(beam.vx,2600);assert.equal(beam.vy,0);assert.equal(beam.homing,undefined);
}));

test('Yunara Q uses the official colored icon only when ready or empowered, both desktop and mobile',()=>game((_eng,s)=>{
 const p=s.player;const v=s.allyChampion;
 const qButton=()=>{const html=renderToStaticMarkup(createElement(GameHud,{hud:buildHudSnapshot(s)} as any));const button=html.match(/<button[^>]*data-skill-hotkey="Q"[\s\S]*?<\/button>/);assert.ok(button);return button[0]};
 v.yunaraStacks=3;p.cdQ=0;assert.ok(qButton().includes(YUNARA_ICONS.q+'"'));assert.ok(!qButton().includes(YUNARA_ICONS.qReady));
 v.yunaraStacks=4;assert.ok(qButton().includes(YUNARA_ICONS.qReady));assert.ok(!qButton().includes('disabled=""'));
 p.cdQ=1;assert.ok(qButton().includes(YUNARA_ICONS.q+'"'));p.cdQ=0;
 castYunaraSkill(s,'Q');assert.ok(qButton().includes(YUNARA_ICONS.qReady));assert.equal(v.yunaraStacks,0);
 tickYunara(s,4);assert.ok(qButton().includes(YUNARA_ICONS.q+'"'));
}));
