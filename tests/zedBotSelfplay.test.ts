import assert from 'node:assert/strict';
import {test} from 'node:test';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {updateZedBot,tickZedBot,createZedBotState} from '../src/game/champions/zedBot';
import {damageEnemy,damageDevBotPlayer} from '../src/game/systems/combat';
import {updateProjectiles} from '../src/game/systems/projectiles';
import {HARD_DEV_ZED_BOT_POLICY} from '../src/game/championBot';
import {duel,baseline,STYLES,CHAMPS} from '../scripts/selfplay-arena';

function withZedBot(run:(s:any,e:any,b:any,z:any)=>void){
 const before={window:globalThis.window,Image:globalThis.Image},noop=()=>{},muted=soundFX.isMuted();
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop},Image:class{}});
 soundFX.setMuted(true);
 const engine:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,
  {onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{
  engine.startDevMode();engine.setDevConfig({level:30});engine.selectDevUnit('irelia');engine.selectDevUnit('zed_bot');
  const s=engine.state,p=s.player,e=s.enemies[0],b=e.bot;
  s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
  p.hp=p.maxHp=5000;p.x=950;p.y=700-p.h;p.onGround=true;p.invulnTimer=0;
  e.x=750;e.y=700-e.h;e.onGround=true;e.hp=e.maxHp=5000;b.thinkDelay=0;b.cooldowns={basic:0,q:0,w:0,e:0,r:0};
  b.zedPolicy=HARD_DEV_ZED_BOT_POLICY;b.zed=createZedBotState();
  run(s,e,b,b.zed);
 }finally{engine.destroy();soundFX.setMuted(muted);Object.assign(globalThis,before);}
}

test('Zed bot places W, launches real shadow Qs, respects first-hit immunity and allows same-cast multi-hit',()=>withZedBot((s,e,b,z)=>{
 const p=s.player;
 b.cooldowns.r=16; b.cooldowns.e=5.5;
 updateZedBot(s,e,b,1/60);
 assert.equal(z.shadows.length,1); assert.equal(z.shadows[0].kind,'w'); assert.equal(b.cooldowns.w,9);
 z.animation=undefined;b.thinkDelay=0;
 updateZedBot(s,e,b,1/60);
 assert.equal(b.cooldowns.q,4.2); assert.equal(s.projectiles.length,2);
 assert.equal(s.projectiles[0].hitIds,s.projectiles[1].hitIds);
 for(const q of s.projectiles)Object.assign(q,{x:p.x+p.w/2,y:p.y+p.h/2,vx:0,vy:0});
 const before=p.hp;updateProjectiles(s,1/60);
 const hits=s.dev.damageLogs.filter((x:any)=>x.sourceChampion==='zed'&&x.action==='Q'&&x.hpDamage>0);
 assert.equal(hits.length,2);assert.ok(p.hp<before);assert.ok(hits.every((x:any)=>x.damageKind==='physical'));
 // New cast must not inherit accepted-hit privilege from the previous set.
 z.animation=undefined;b.thinkDelay=0;b.cooldowns.q=0;p.invulnTimer=.4;
 // AI respects i-frames, so first create projectiles in a legal window.
 p.invulnTimer=0;updateZedBot(s,e,b,1/60);
 for(const q of s.projectiles)Object.assign(q,{x:p.x+p.w/2,y:p.y+p.h/2,vx:0,vy:0});
 p.invulnTimer=.4;const protectedHp=p.hp;updateProjectiles(s,1/60);
 assert.equal(p.hp,protectedHp);
}));

test('Zed bot R records HP damage once, grants brief immunity, returns to shadow, detonates once',()=>withZedBot((s,e,b,z)=>{
 const p=s.player;
 b.cooldowns.w=9;
 updateZedBot(s,e,b,1/60);
 assert.ok(z.rShadow);assert.ok(z.mark);assert.equal(z.mark.remaining,3);assert.equal(b.cooldowns.r,16);
 assert.equal(z.invulnerableUntil,s.time+.65);
 const hp=e.hp;
 assert.equal(damageEnemy(s,e,100,false,false,'test','skill'),0);assert.equal(e.hp,hp);
 s.time+=1;
 const markBefore=z.mark.recordedDamage;
 const hit=damageDevBotPlayer(s,e,100,'skill','Bot Zed (E)','normal','physical');
 assert.equal(z.mark.recordedDamage,markBefore+hit!);
 // Force an intelligent retreat to a farther R shadow while the target attacks.
 z.animation=undefined;b.thinkDelay=0;z.mark.remaining=.25;p.attackAnimTimer=.2;p.invulnTimer=0;
 const shadowX=z.rShadow.x, cooldown=b.cooldowns.r;
 updateZedBot(s,e,b,1/60);
 assert.equal(z.rReturned,true);assert.equal(b.cooldowns.r,cooldown);assert.ok(Math.abs(e.x+e.w/2-shadowX)<5);
 const oldLogs=s.dev.damageLogs.filter((x:any)=>x.sourceChampion==='zed'&&x.action==='R').length;
 tickZedBot(s,e,b,.3);assert.equal(z.mark,undefined);
 const newLogs=s.dev.damageLogs.filter((x:any)=>x.sourceChampion==='zed'&&x.action==='R').length;
 assert.equal(newLogs,oldLogs+1);
 tickZedBot(s,e,b,.3);assert.equal(s.dev.damageLogs.filter((x:any)=>x.sourceChampion==='zed'&&x.action==='R').length,newLogs);
}));

test('Zed bot E hits once from overlapping shadows; forced taunt only uses basic',()=>withZedBot((s,e,b,z)=>{
 const p=s.player;e.x=p.x-50;e.y=p.y;b.cooldowns.w=9;b.cooldowns.q=4.2;b.cooldowns.r=16;
 const point={x:p.x+p.w/2,y:p.y+p.h/2};
 z.shadows.push({...point,life:4.5,maxLife:4.5,kind:'w'},{...point,life:3.75,maxLife:3.75,kind:'r'});
 const before=p.hp;updateZedBot(s,e,b,1/60);assert.ok(p.hp<before);
 assert.equal(b.cooldowns.e,5.5);assert.equal(s.dev.damageLogs.filter((x:any)=>x.sourceChampion==='zed'&&x.action==='E').length,1);
 z.animation=undefined;b.thinkDelay=0;b.cooldowns.e=0;b.cooldowns.q=0;p.invulnTimer=0;e.shenTauntedUntil=s.time+1;
 updateZedBot(s,e,b,1/60);
 assert.equal(b.cooldowns.e,0);assert.equal(b.cooldowns.q,0);assert.ok(b.cooldowns.basic>0);
}));

test('selfplay includes Zed, records native player and defender abilities, and replays deterministically',()=>{
 assert.ok(CHAMPS.includes('zed'));
 const run=()=>duel('zed','zed',STYLES[3],baseline('zed'),1123,true,{level:30,stock:0});
 const a=run();assert.deepEqual(a,run());
 for(const move of ['KeyW','KeyR','KeyE','KeyQ','KeyA'])assert.ok(a.events.some(e=>e.side==='challenger'&&e.action===move&&e.accepted!==false),move);
 for(const move of ['R','E','Q1','BASIC'])assert.ok(a.events.some(e=>e.side==='defender'&&e.action===move),move);
 assert.ok(a.damage.hits.some(x=>x.sourceChampion==='zed'&&x.action==='R'));
});
