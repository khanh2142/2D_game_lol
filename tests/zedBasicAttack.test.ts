import assert from 'node:assert/strict';
import {test} from 'node:test';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {tryBasicAttackZed,createZedState} from '../src/game/champions/zedCombat';
import {updateZedBot,createZedBotState} from '../src/game/champions/zedBot';
import {computeChampionStats,computePlayerDefense,damageAfterResistance,computeOutgoingDamage,computeIncomingDamage} from '../src/game/systems/combat';
import {getChampionBasicAttackTime} from '../src/game/worldData';
import {createInitialAllyChampionState} from '../src/game/champions/ioniaAlliesCombat';

function fixture(player:'zed'|'shen'|'yasuo',bot:'zed_bot'|'shen_bot'|'yasuo_bot',run:(s:any,e:any)=>void,roll=.99){
 const before={window:globalThis.window,Image:globalThis.Image},random=Math.random,noop=()=>{},muted=soundFX.isMuted();
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop},Image:class{}});
 Math.random=()=>roll;soundFX.setMuted(true);
 const engine:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,
 {onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{
  engine.startDevMode();engine.selectDevUnit(player);engine.selectDevUnit(bot);engine.setDevConfig({level:30,godMode:false,enemyAiActive:true,noCooldown:false});
  const s=engine.state,p=s.player,e=s.enemies[0];s.dev.panelOpen=false;s.dev.godMode=false;s.dev.enemyAiActive=true;
  s.save.ioniaGear=undefined;s.zed=createZedState();s.yone.shield=0;
  e.bot.devGear=undefined;e.bot.shield=0;e.bot.level=30;e.armor=100;e.magicResist=0;e.maxHp=1000;e.hp=400;e.x=800;e.y=700-e.h;
  p.x=e.x+e.w/2-p.w/2-60;p.y=700-p.h;p.facing=1;p.hp=400;p.maxHp=1000;p.invulnTimer=0;p.basicAttackCooldown=0;p.attackAnimTimer=0;p.dashingTimer=0;p.ultTimer=0;
  s.enemies=[e];e.bot.thinkDelay=0;e.bot.cooldowns={basic:0,q:99,w:99,e:99,r:99};if(bot==='zed_bot')e.bot.zed=createZedBotState();
  run(s,e);
 }finally{engine.destroy();soundFX.setMuted(muted);Math.random=random;Object.assign(globalThis,before);}
}

test('player Zed uses level-scaled AD and standard A interval, physical basic and separate noncrit magic passive in one log',()=>fixture('zed','yasuo_bot',(s,e)=>{
 const p=s.player,atk=computeChampionStats(30,'zed').attack;
 const physical=damageAfterResistance(Math.round(atk*.72),100),before=e.hp;
 tryBasicAttackZed(s);
 assert.equal(e.hp,before-physical-60);
 assert.equal(p.basicAttackCooldown,getChampionBasicAttackTime('zed',30));
 assert.equal(s.zed.passiveCooldowns.get(e.uid),10);
 const logs=s.dev.damageLogs.filter((x:any)=>x.sourceChampion==='zed'&&x.hitType==='basic');
 assert.equal(logs.length,1);assert.deepEqual(logs[0].damageSplit,{physical,magic:60});
 const hp=e.hp;tryBasicAttackZed(s);assert.equal(e.hp,hp,'cannot spam A');
 p.basicAttackCooldown=0;p.attackAnimTimer=0;
 tryBasicAttackZed(s);assert.equal(e.hp,hp-physical);assert.equal(s.dev.damageLogs[0].damageSplit,undefined,'passive cooldown is per target');
}));

test('critical Zed A crits only physical portion; passive magic is fixed at 6% max HP',()=>fixture('zed','yasuo_bot',(s,e)=>{
 const atk=computeChampionStats(30,'zed').attack;
 tryBasicAttackZed(s);
 const log=s.dev.damageLogs[0];
 assert.deepEqual(log.damageSplit,{physical:damageAfterResistance(Math.round(atk*.72*1.3),100),magic:60});
},0));

test('player Zed shield-only strike consumes passive once and Shen W blocks both components without consumption',()=>{
 fixture('zed','yasuo_bot',(s,e)=>{
  e.bot.shield=1000;const before=e.hp;
  tryBasicAttackZed(s);assert.equal(e.hp,before);assert.ok(e.bot.shield<1000);
  assert.equal(s.zed.passiveCooldowns.get(e.uid),10);assert.equal(s.dev.damageLogs.length,1);
 });
 fixture('zed','shen_bot',(s,e)=>{
  e.bot.ionian={visual:createInitialAllyChampionState(),marked:0,tether:0};e.bot.ionian.visual.shenDomeTimer=2;e.bot.ionian.visual.shenBlade={x:e.x+e.w/2,y:e.y+e.h/2};
  const before=e.hp;tryBasicAttackZed(s);assert.equal(e.hp,before);
  assert.equal(s.zed.passiveCooldowns.has(e.uid),false);assert.match(s.dev.damageLogs[0].note,/Bảo Hộ/);
 });
});

test('native Dev Zed bot resolves one physical+magic basic, shields/blocks once, story path unchanged',()=>{
 fixture('yasuo','zed_bot',(s,e)=>{
  const p=s.player,atk=e.atk*.72,armor=computePlayerDefense(30,'physical','yasuo'),mr=computePlayerDefense(30,'magic','yasuo');
  e.bot.zed.mark={remaining:3,recordedDamage:0};
  const physical=damageAfterResistance(atk,armor),magic=damageAfterResistance(60,mr);
  updateZedBot(s,e,e.bot,1/60);
  assert.equal(p.hp,400-physical-magic);
  assert.equal(e.bot.cooldowns.basic,getChampionBasicAttackTime('zed',30));
  assert.equal(e.bot.zed.passiveUntil,s.time+10);
  const log=s.dev.damageLogs[0];assert.deepEqual(log.damageSplit,{physical,magic});
  assert.equal(e.bot.zed.mark.recordedDamage,physical+magic,'actual HP recorded only once');
  assert.equal(s.dev.damageLogs.length,1);
 });
 fixture('shen','zed_bot',(s,e)=>{
  const p=s.player;s.allyChampion.shenDomeTimer=2;s.allyChampion.shenBlade={x:p.x+p.w/2,y:p.y+p.h/2};
  updateZedBot(s,e,e.bot,1/60);
  assert.equal(p.hp,400);assert.equal(e.bot.zed.passiveUntil,0);assert.equal(s.dev.damageLogs.length,1);
 });
 fixture('yasuo','zed_bot',(s,e)=>{
  s.dev.isDevMode=false;const p=s.player,raw=e.atk*.78+60;
  updateZedBot(s,e,e.bot,1/60);
  assert.equal(p.hp,400-damageAfterResistance(raw,computePlayerDefense(30,'magic','yasuo')),'story uses prior formula');
 });
});

test('mixed basic pays one combined shield and Irelia guard budget, never crits magic bonus',()=>{
 const o=computeOutgoingDamage({rawDamage:100,forceCrit:true,hitType:'basic',kind:'physical',armorPenActive:false,targetResistance:0,bonusMagicDamage:60,bonusMagicResistance:0,bot:{champion:'irelia',level:1,shield:15,passiveCd:0,ireliaWHolding:true}});
 assert.equal(o.shieldAbsorbed,15);assert.equal(o.finalDamage,23);assert.equal(o.damageSplit!.physical+o.damageSplit!.magic,23);
 const i=computeIncomingDamage({rawAtk:130,hitType:'basic',kind:'crit',defense:0,bonusMagicDamage:60,bonusMagicDefense:0,champion:'irelia',passiveCd:0,yoneShield:15,ireliaWHolding:true});
 assert.equal(i.finalDamage,23);assert.equal(i.shieldAbsorbed,15);
});

test('Zed mixed basic restores omnivamp from one combined damage event and triggers Eclipse once',()=>fixture('zed','yasuo_bot',(s,e)=>{
 s.save.ioniaGear={doranBlade:true,eclipse:true};const p=s.player;
 const atk=computeChampionStats(30,'zed',s.save.ioniaGear).attack;
 const expected=damageAfterResistance(Math.round(atk*.72),100)+60;
 tryBasicAttackZed(s);
 assert.ok(Math.abs(p.hp-(400+expected*.025))<1e-8);
 assert.equal(s.eclipse.shield,60);assert.equal(s.eclipse.readyAt,s.time+7);
 assert.equal(s.dev.damageLogs.length,1);
}));
