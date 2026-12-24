import assert from 'node:assert/strict';
import {test} from 'node:test';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {computeChampionStats} from '../src/game/systems/combat';
import {updateKarmaBlasts,KARMA_R_RADIUS,KARMA_R_WARNING_SECONDS,KARMA_R_STUN_SECONDS} from '../src/game/champions/karmaMantraBlast';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
import {updateIonianBot} from '../src/game/champions/ionianBot';

function fixture(run:(engine:any,s:any)=>void){
 const before={window:globalThis.window,Image:globalThis.Image},noop=()=>{},muted=soundFX.isMuted();
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop},Image:class{}});
 soundFX.setMuted(true);const engine:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{engine.startDevMode();engine.setDevConfig({level:30,godMode:false,noCooldown:false});engine.selectDevUnit('karma');engine.setDevPanelOpen(false);run(engine,engine.state);}
 finally{engine.destroy();soundFX.setMuted(muted);Object.assign(globalThis,before);}
}
test('Karma R has 14s CD, 25 MP, independent Mantra, fixed zone and exact base+AP damage',()=>fixture((engine,s)=>{
 const p=s.player,template=s.enemies[0];
 p.x=950;const mk=(uid:number,x:number,isBoss=false)=>({...template,uid,x,y:p.y+p.h-template.h,hp:5000,maxHp:5000,dead:false,isDummy:false,dummyHealth:undefined,isBoss,bot:undefined,onGround:true,stunTimer:0});
 const target=mk(100,p.x+180),inside=mk(101,p.x+260),boss=mk(102,p.x+100,true);
 s.enemies=[target,inside,boss];s.rangedBasicTargetUid=target.uid;
 Object.assign(s.allyChampion,{karmaMantra:true,karmaMantraStacks:3});
 const mana=p.resource.current,ap=computeChampionStats(s.save.level,'karma',s.save.ioniaGear,s.save.darkSealStacks,s.save.mejaiStacks).magicPower;
 engine.triggerSkillFromUi('R');
 assert.equal(p.cdR,14);assert.equal(p.resource.current,mana-25);assert.equal(buildHudSnapshot(s).allyChampion?.karmaMantraStacks,3);
 const zone=s.karmaBlasts[0];assert.equal(zone.kind,'r');assert.equal(zone.x,target.x+target.w/2);assert.equal(zone.radius,KARMA_R_RADIUS);assert.equal(zone.remaining,KARMA_R_WARNING_SECONDS);assert.equal(zone.damage,50+ap*.3);
 target.x+=400;const bossX=boss.x,insideX=inside.x;
 updateKarmaBlasts(s,.649);assert.equal(inside.hp,5000);assert.equal(zone.x,p.x+180+target.w/2);
 updateKarmaBlasts(s,.001);assert.equal(s.karmaBlasts.length,0);assert.equal(target.hp,5000);
 assert.equal(inside.hp,5000-Math.round(50+ap*.3));assert.notEqual(inside.x,insideX);assert.ok(Math.abs(inside.x+inside.w/2-zone.x)<=2);assert.equal(inside.stunTimer,KARMA_R_STUN_SECONDS);
 assert.equal(boss.hp,5000-Math.round(50+ap*.3));assert.equal(boss.x,bossX);assert.equal(boss.stunTimer,0);
 assert.equal(p.cdR,14);assert.equal(s.allyChampion.karmaMantraStacks,3);
 updateKarmaBlasts(s,1);assert.equal(inside.hp,5000-Math.round(50+ap*.3));
}));
test('Karma R rejects empty or distant target, without mana/CD or Mantra changes',()=>fixture((engine,s)=>{
 const p=s.player,enemy=s.enemies[0],mana=p.resource.current;
 s.enemies=[];engine.triggerSkillFromUi('R');assert.equal(p.cdR,0);assert.equal(p.resource.current,mana);assert.equal(s.allyChampion.karmaMantraStacks,0);
 s.enemies=[enemy];enemy.x=p.x+600;engine.triggerSkillFromUi('R');assert.equal(p.cdR,0);assert.equal(p.resource.current,mana);
}));
test('production Karma bot casts independent fixed R and can miss its moving target',()=>fixture((engine,s)=>{
 engine.selectDevUnit('karma_bot');engine.setDevPanelOpen(false);const e=s.enemies[0],p=s.player,b=e.bot;
 e.x=p.x-130;e.y=p.y+p.h-e.h;e.onGround=true;p.vx=0;p.invulnTimer=0;
 b.thinkDelay=0;Object.assign(b.cooldowns,{basic:20,q:20,w:20,e:20,r:0});
 updateIonianBot(s,e,b,'karma',.016);assert.equal(b.cooldowns.r,14);assert.equal(b.ionian.visual.karmaMantraStacks,0);
 const r=s.karmaBlasts.find((x:any)=>x.kind==='r');assert.ok(r?.hostile);assert.equal(r.x,p.x+p.w/2);
 p.x+=500;const hp=p.hp;updateKarmaBlasts(s,.65);assert.equal(p.hp,hp);assert.equal(s.duelStunTimer??0,0);
}));
