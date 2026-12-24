import {YasuoGameEngine} from '../src/game/engine';
import {tryBasicAttackYone,updateYoneCombat} from '../src/game/champions/yoneCombat';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { soundFX } from '../src/game/audio';
import { BOT_MOVES } from '../src/game/championBot';
import { damagePlayer } from '../src/game/systems/combat';
import type { GameEngineContext } from '../src/game/systems/context';
import { CHAMPION_BASE_STATS } from '../src/game/worldData';
import { YONE_MOVES,yoneBasicStrikeDamage } from '../src/game/yone';

test('Yone swords scale with their own stat, without changing skill damage', () => {
  assert.equal(YONE_MOVES.slashLeft.strike.multiplier, 0.74);
  assert.equal(YONE_MOVES.slashRight.strike.multiplier, 0.74);
  assert.equal(BOT_MOVES.yone.basic?.power, 0.78);
  assert.equal(YONE_MOVES.w.strike.multiplier, 1.05);
  assert.equal(yoneBasicStrikeDamage(100,300,false),74);
  assert.ok(Math.abs(yoneBasicStrikeDamage(100,300,true)-133.2)<1e-9);
  assert.ok(Math.abs(yoneBasicStrikeDamage(300,100,true)-162.8)<1e-9);
  assert.ok(Math.abs(yoneBasicStrikeDamage(100,300,true,.78)-140.4)<1e-9);
  assert.ok(Math.abs(yoneBasicStrikeDamage(100,0,true)-44.4)<1e-9);
  assert.equal(yoneBasicStrikeDamage(100,100,true),74);
});

test('a magic critical basic attack uses magic resistance and keeps its magic color', () => {
  const mutableStats = CHAMPION_BASE_STATS as { armor: number; magicResist: number };
  const original = { armor: mutableStats.armor, magicResist: mutableStats.magicResist };
  const mute = soundFX.isMuted();
  soundFX.setMuted(true);
  try {
    mutableStats.armor = 100;
    mutableStats.magicResist = 20;
    const player = { x: 0, y: 0, w: 38, h: 68, maxHp: 1000, hp: 1000, invulnTimer: 0, passiveCd: 10 };
    const ctx = {
      player, time: 0, getChampion: () => 'yasuo', save: { level: 1 }, gameState: 'PLAYING',
      yone: { shield: 0, shieldTimer: 0 }, dev: { isDevMode: true, godMode: false, damageLogs: [], logUid: 0 },
      floatingTexts: [], particles: [], shakeTimer: 0, shakeIntensity: 0,
    } as unknown as GameEngineContext;
    assert.equal(damagePlayer(ctx, 130, 'basic', 'Yone', 'normal', 'magic', true), 113);
    assert.equal(player.hp, 887);
    assert.match(ctx.dev.damageLogs[0].note, /Chí mạng phép/);
    assert.equal(ctx.floatingTexts[0].critical, true);
    assert.equal(ctx.floatingTexts[0].color, '#5ab9ff');
  } finally {
    Object.assign(CHAMPION_BASE_STATS, original);
    soundFX.setMuted(mute);
  }
});

test('Yone actual basic strike increases from AP gear only on magic sword',()=>{
 const old={window:globalThis.window,Image:globalThis.Image},muted=soundFX.isMuted(),rand=Math.random,noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop,matchMedia:()=>({matches:false})},Image:class{}});soundFX.setMuted(true);Math.random=()=>.999;
 const eng:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{
   eng.startDevMode();eng.selectDevUnit('yone');eng.selectDevUnit('dummy');const s=eng.state;
   s.dev.panelOpen=false;s.dev.enemyAiActive=false;const p=s.player,e=s.enemies.find((e:{isDummy?:boolean})=>e.isDummy);
   e.x=p.x+48;e.y=p.y;e.dummyHealth.hp=e.dummyHealth.maxHp=10000;
   const strike=(right:boolean)=>{
     p.basicAttackCooldown=0;p.facing=1;s.yone.action=null;s.yone.nextSlashRight=right;
     const before=e.dummyHealth.hp;tryBasicAttackYone(s);updateYoneCombat(s,.2);return before-e.dummyHealth.hp;
   };
   s.save.ioniaGear={};const left=strike(false),right=strike(true);assert.ok(left>0&&right>0);
   s.save.ioniaGear={oldBook:5};assert.equal(strike(false),left);assert.ok(Math.abs(strike(true)-right-29.6)<=1);
   s.save.ioniaGear={longSword:5};assert.ok(strike(false)>left);assert.ok(strike(true)>right);
 }finally{eng.destroy();soundFX.setMuted(muted);Math.random=rand;Object.assign(globalThis,old);}
});
