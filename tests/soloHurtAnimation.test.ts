import assert from 'node:assert/strict';
import {test} from 'node:test';
import {YasuoGameEngine} from '../src/game/engine';
import {updateIonianBot} from '../src/game/champions/ionianBot';
import {soundFX} from '../src/game/audio';
import {damageEnemy,damagePlayer,allowSoloHurtAnimation,SOLO_HURT_ANIM_COOLDOWN} from '../src/game/systems/combat';

test('hurt animation cooldown is independent per actor and does not affect non-duels',()=>{
 const a:{hurtAnimReadyAt?:number}={},b:{hurtAnimReadyAt?:number}={};
 assert.equal(allowSoloHurtAnimation(a,1,true),true);
 assert.equal(allowSoloHurtAnimation(a,1.4,true),false);
 assert.equal(allowSoloHurtAnimation(b,1.4,true),true);
 assert.equal(allowSoloHurtAnimation(a,1+SOLO_HURT_ANIM_COOLDOWN,true),true);
 assert.equal(allowSoloHurtAnimation(a,1.9,false),true);
 assert.equal(allowSoloHurtAnimation(a,1.92,false),true);
});

test('solo consecutive real damage still lowers health and records log, without restarting player/bot hurt',()=>{
 const w=globalThis.window,img=globalThis.Image,muted=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{addEventListener:noop,removeEventListener:noop,innerWidth:1280,innerHeight:720},Image:class{}});
 soundFX.setMuted(true);
 const e=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{
  e.startDevMode();e.selectDevUnit('yunara');e.selectDevUnit('xinzhao_bot');
  const s=(e as any).state;s.dev.noCooldown=false;s.dev.godMode=false;s.dev.panelOpen=false;s.dev.enemyAiActive=true;
  const p=s.player,b=s.enemies.find((x:any)=>x.bot),pv=s.allyChampion;
  assert.ok(b);updateIonianBot(s,b,b.bot,'xinzhao',.01);const bv=b.bot.ionian.visual;p.hp=10000;p.maxHp=10000;b.hp=10000;b.maxHp=10000;p.invulnTimer=0;
  const start=s.time;
  const hit=()=>{
   p.invulnTimer=0;
   const hp=p.hp,bhp=b.hp;
   assert.ok(damagePlayer(s,120,'skill','Bot','normal','true',false,true)!>0);
   assert.ok(damageEnemy(s,b,120,false,false,'Q','skill','true')>0);
   assert.ok(p.hp<hp);assert.ok(b.hp<bhp);
  };
  hit();assert.ok(pv.hurtAnimTimer>0);assert.ok(bv.hurtAnimTimer>0);
  assert.equal(p.hurtAnimReadyAt,start+.8);assert.equal(b.hurtAnimReadyAt,start+.8);
  s.time=start+.2;pv.hurtAnimTimer=.1;bv.hurtAnimTimer=.1;p.hitFlashTimer=0;b.hitFlashTimer=0;
  const logs=s.dev.damageLogs.length;
  hit();assert.equal(pv.hurtAnimTimer,.1);assert.equal(bv.hurtAnimTimer,.1);assert.equal(p.hitFlashTimer,0);assert.equal(b.hitFlashTimer,0);
  assert.ok(s.dev.damageLogs.length>=logs+2);
  s.time=start+.8;pv.hurtAnimTimer=0;bv.hurtAnimTimer=0;hit();
  assert.ok(pv.hurtAnimTimer>.1);assert.ok(bv.hurtAnimTimer>.1);
  e.resetDevPlayerState();assert.equal(p.hurtAnimReadyAt,undefined);assert.equal(b.hurtAnimReadyAt,undefined);
 }finally{e.destroy();soundFX.setMuted(muted);Object.assign(globalThis,{window:w,Image:img});}
});
