import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS} from '../src/game/worldData';
import {spawnEnemyFromTemplate} from '../src/game/systems/enemies';
import {damageEnemy,damagePlayer} from '../src/game/systems/combat';
import {createBridgeAllies} from '../src/game/systems/bridgeEncounter';
import {createInitialAllyChampionState,getAllyChampionCooldowns,updateAllyChampionCombat,tryCastAllyChampionSkill} from '../src/game/champions/ioniaAlliesCombat';
import {updateIonianBot} from '../src/game/champions/ionianBot';
import {selectShenPose} from '../src/game/systems/shenSprites';
import {drawPlayableIonianChampion} from '../src/game/systems/ioniaAlliesRenderer';
import {previewPlayer} from '../src/game/systems/animationPreview';
import {SHEN_W_DOME_SRC} from '../src/game/systems/shenRefugeVisual';
import {spriteImageHeader} from './helpers/spriteImageHeader';

function withEngine(run:(engine:YasuoGameEngine,s:any)=>void){
  const w=globalThis.window,img=globalThis.Image,muted=soundFX.isMuted(),noop=()=>{};
  Object.assign(globalThis,{window:{addEventListener:noop,removeEventListener:noop,innerWidth:1280,innerHeight:720},Image:class{}});
  soundFX.setMuted(true);
  const engine=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
  try {engine.startDevMode();const s=(engine as any).state;s.dev.noCooldown=false;s.dev.godMode=false;s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.save.currentRegion='ionia_village';run(engine,s);}
  finally {engine.destroy();soundFX.setMuted(muted);Object.assign(globalThis,{window:w,Image:img});}
}

test('Shen solo R takes 18s, grants no free W; basic attacks and skills hit, CC cancels',()=>withEngine((e,s)=>{
  e.selectDevUnit('shen');s.dev.noCooldown=false;
  const p=s.player,v=s.allyChampion;
  s.enemies=[];s.save.currentRegion='ionia_village';
  Object.assign(p,{x:500,y:REGIONS.ionia_village.groundY-p.h,onGround:true,hp:1000,maxHp:2000,invulnTimer:0,cdW:4});
  v.shenDomeTimer=0;v.shenBlade={x:200,y:0,hits:new Set()};
  e.triggerSkillFromUi('R');
  assert.equal(p.cdR,18);assert.equal(p.maxCdR,18);assert.equal(p.cdW,4);
  assert.equal(v.shenDomeTimer,0);assert.equal(v.shenR.until-s.time,2.5);
  const hp=p.hp;
  assert.ok(damagePlayer(s,100,'basic')!>0);assert.ok(p.hp<hp);
  p.invulnTimer=0;assert.ok(damagePlayer(s,100,'skill')!>0);assert.ok(p.hp<hp);
  assert.equal(selectShenPose(p,v).kind,'r','damage itself does not interrupt R pose');
  p.invulnTimer=0;v.shenDomeTimer=1.5;v.shenBlade={x:p.x+p.w/2,y:p.y+p.h/2,hits:new Set()};
  assert.equal(damagePlayer(s,100,'basic'),0,'actual W still protects Shen during R');v.shenDomeTimer=0;
  const x=p.x;s.duelStunTimer=.6;s.time+=.2;updateAllyChampionCombat(s,.2);
  assert.equal(v.shenR,undefined);assert.equal(p.x,x);
  p.invulnTimer=0;
  assert.ok(damagePlayer(s,80,'basic')!>0,'basic attacks resume after interrupt');
  assert.notEqual(selectShenPose(p,v).kind,'r');
  assert.equal(p.cdW,4);
}));

test('Shen ally R remains 14s and has no solo dome; a basic attack still hits Shen',()=>withEngine((e,s)=>{
  e.selectDevUnit('shen');s.dev.noCooldown=false;
  const p=s.player,v=s.allyChampion;
  Object.assign(p,{hp:1000,maxHp:2000,invulnTimer:0});
  const allies=createBridgeAllies(p.x,p.y+p.h,s.time);
  s.bridgeAssist={opened:true,allies,enemy:s.enemies[0]};
  tryCastAllyChampionSkill(s,'R');
  assert.equal(p.cdR,14);assert.equal(p.maxCdR,14);
  assert.equal(v.shenR?.soloRoll,undefined);
  assert.ok(damagePlayer(s,100,'basic')!>0);
  assert.equal(selectShenPose(p,v).kind,'r');
}));

test('Shen bot starts actual solo R at 18s and takes basic attacks until CC interrupts',()=>withEngine((e,s)=>{
  e.selectDevUnit('shen_bot');
  s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.save.currentRegion='ionia_village';
  const p=s.player,botEnemy=s.enemies[0],b=botEnemy.bot;
  const floor=REGIONS.ionia_village.groundY;
  Object.assign(botEnemy,{x:850,y:floor-botEnemy.h,onGround:true,hp:botEnemy.maxHp*.25,vx:0,vy:0});
  Object.assign(p,{x:900,y:floor-p.h,onGround:true,vx:0,vy:0,invulnTimer:0});
  Object.assign(b.cooldowns,{r:0,q:99,w:99,e:99,basic:99});b.thinkDelay=0;
  updateIonianBot(s,botEnemy,b,'shen',.01);assert.equal(b.ionian.cast.move,'r');assert.equal(b.cooldowns.r,18);
  s.time+=.35;updateIonianBot(s,botEnemy,b,'shen',.35);
  const v=b.ionian.visual;
  assert.equal(v.shenRBot.until-s.time,2.5);
  assert.equal(v.shenDomeTimer,0);
  const health=botEnemy.hp;
  assert.ok(damageEnemy(s,botEnemy,60,false,false,'A','basic')>0);assert.ok(botEnemy.hp<health);
  assert.ok(damageEnemy(s,botEnemy,60,false,false,'Q','skill')>0);
  assert.equal(selectShenPose({...botEnemy,defeatTimer:0},v).kind,'r');
  botEnemy.stunTimer=.5;s.time+=.1;updateIonianBot(s,botEnemy,b,'shen',.1);
  assert.equal(v.shenRBot,undefined);
  assert.ok(damageEnemy(s,botEnemy,60,false,false,'A','basic')>0);
  assert.equal(b.cooldowns.w,99,'R never consumes W');
}));

test('Shen allied bot and campaign ally configuration retain the 14s R',()=>withEngine((e,s)=>{
  e.selectDevUnit('shen_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;
  const p=s.player,enemy=s.enemies[0],b=enemy.bot,floor=REGIONS.ionia_village.groundY;
  Object.assign(enemy,{x:850,y:floor-enemy.h,onGround:true,hp:enemy.maxHp*.7});
  Object.assign(p,{x:900,y:floor-p.h,onGround:true,invulnTimer:0});
  spawnEnemyFromTemplate(s,-1,'karma_bot',1200,floor,0,REGIONS.ionia_village.width);
  const ally=s.enemies.find((candidate:any)=>candidate!==enemy&&candidate.bot);
  assert.ok(ally);ally.hp=ally.maxHp*.3;
  Object.assign(b.cooldowns,{r:0,q:99,w:99,e:99,basic:99});b.thinkDelay=0;
  updateIonianBot(s,enemy,b,'shen',.01);assert.equal(b.ionian.cast.move,'r');assert.equal(b.cooldowns.r,14);
  s.time+=.35;updateIonianBot(s,enemy,b,'shen',.35);
  const v=b.ionian.visual;
  assert.equal(v.shenRBot?.uid,ally.uid);
  assert.equal(v.shenRBot?.soloRoll,undefined);assert.ok(ally.bot.shield>0);
  assert.ok(damageEnemy(s,enemy,60,false,false,'A','basic')>0);
  assert.equal(getAllyChampionCooldowns('shen',30,true).R,14);
  assert.equal(getAllyChampionCooldowns('shen',30).R,18);
}));

test('solo R renders no free dome while keeping R pose through hits; actual W still draws',()=>{
  const old=globalThis.Image;
  class TestImage{complete=true;src='';get naturalWidth(){return spriteImageHeader(readFileSync('public'+this.src)).width;}get naturalHeight(){return spriteImageHeader(readFileSync('public'+this.src)).height;}}
  globalThis.Image=TestImage as unknown as typeof Image;
  const images:Array<{src:string,args:number[]}>=[];
  const noop=()=>{};
  const ctx=new Proxy({globalAlpha:1},{get(t,k){if(k==='globalAlpha')return t.globalAlpha;if(k==='drawImage')return (im:TestImage,...args:number[])=>images.push({src:im.src,args});if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>({addColorStop:noop});return noop;},set(t,k,v){if(k==='globalAlpha')t.globalAlpha=v;return true;}}) as unknown as CanvasRenderingContext2D;
  try{
    const p={...previewPlayer('idle',0,1,1),x:100,y:200,hitFlashTimer:.16};
    const v=createInitialAllyChampionState();
    Object.assign(v,{actionKind:'r',actionDuration:2.5,actionTimer:1.5,hurtAnimTimer:.2,shenR:{soloRoll:0,until:2.5},shenBlade:{x:800,y:500,hits:new Set()}});
    drawPlayableIonianChampion(ctx,'shen',p,v,0,1);
    const dome=images.filter(x=>x.src===SHEN_W_DOME_SRC);
    assert.equal(dome.length,0);
    assert.ok(images.some(x=>x.src.endsWith('/remodel/r.webp')));
    assert.ok(!images.some(x=>x.src.endsWith('/remodel/hit.webp')));
    // Same behavior for bot and no dome during allied channel.
    images.length=0;v.shenR=undefined;v.shenRBot={soloRoll:0,until:2.5};
    drawPlayableIonianChampion(ctx,'shen',p,v,0,1);
    assert.equal(images.filter(x=>x.src===SHEN_W_DOME_SRC).length,0);
    images.length=0;v.shenDomeTimer=1.2;
    drawPlayableIonianChampion(ctx,'shen',p,v,0,1);
    assert.equal(images.filter(x=>x.src===SHEN_W_DOME_SRC).length,2,'a separately cast W is still rendered');
    v.shenDomeTimer=0;
    images.length=0;v.shenRBot={uid:42,until:2.75};
    drawPlayableIonianChampion(ctx,'shen',p,v,0,1);
    assert.equal(images.filter(x=>x.src===SHEN_W_DOME_SRC).length,0);
    assert.equal(selectShenPose({...p,defeatTimer:.1},v).kind,'defeat');
  }finally{globalThis.Image=old;}
});


test('Shen W has 8.5s base cooldown for player and actual bot casts, retaining 1.5s refuge',()=>withEngine((e,s)=>{
  e.selectDevUnit('shen');
  s.dev.noCooldown=false;
  assert.equal(getAllyChampionCooldowns('shen',30).W,8.5);
  assert.equal(getAllyChampionCooldowns('shen',30,true).W,8.5);
  assert.equal(s.player.maxCdW,8.5);
  e.triggerSkillFromUi('W');
  assert.equal(s.player.cdW,8.5);
  assert.equal(s.allyChampion.shenDomeTimer,1.5);
  const resource=s.player.resource.current;
  e.triggerSkillFromUi('W');
  assert.equal(s.player.resource.current,resource,'cannot recast before cooldown');
  e.selectDevUnit('shen_bot');
  s.dev.panelOpen=false;s.dev.enemyAiActive=true;
  const p=s.player,enemy=s.enemies[0],b=enemy.bot,floor=REGIONS.ionia_village.groundY;
  Object.assign(enemy,{x:850,y:floor-enemy.h,onGround:true,hp:enemy.maxHp,vx:0,vy:0});
  Object.assign(p,{x:900,y:floor-p.h,onGround:true,vx:0,vy:0,attackAnimTimer:.3,invulnTimer:0});
  Object.assign(b.cooldowns,{w:0,q:99,e:99,r:99,basic:99});b.thinkDelay=0;
  updateIonianBot(s,enemy,b,'shen',.01);
  assert.equal(b.ionian.cast?.move,'w');
  assert.equal(b.cooldowns.w,8.5);
}));
