import assert from 'node:assert/strict';
import {test} from 'node:test';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {DARIUS,addDariusBleed,beginDariusMove,dariusAttack,dariusConeHits,dariusPullPathClear,dariusQZone,tickDariusKit} from '../src/game/champions/dariusKit';
import {sampleDariusSweep} from '../src/game/champions/dariusVisual';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
import {REGIONS} from '../src/game/worldData';
import {updateEnemies} from '../src/game/systems/enemies';
const dt=1/120;
function fixture(run:(engine:any,s:any,e:any)=>void){
 const before={window:globalThis.window,Image:globalThis.Image},noop=()=>{},muted=soundFX.isMuted();Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop},Image:class{}});
 soundFX.setMuted(true);const engine:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{engine.startDevMode();engine.selectDevUnit('karma');engine.selectDevUnit('boss_darius');engine.setDevConfig({godMode:false,noCooldown:false,enemyAiActive:true,level:30});engine.setDevPanelOpen(false);
 const s=engine.state,p=s.player,e=s.enemies[0],ground=REGIONS[s.save.currentRegion as keyof typeof REGIONS].groundY;
 e.x=900;e.y=ground-e.h;e.onGround=true;p.x=e.x+e.w/2-p.w/2+125;p.y=ground-p.h;p.onGround=true;
 p.hp=p.maxHp=5000;p.invulnTimer=0;s.enemies=[e];e.atk=100;e.hp=1000;e.maxHp=2000;
 run(engine,s,e);}finally{engine.destroy();soundFX.setMuted(muted);Object.assign(globalThis,before);}
}
const step=(s:any,e:any,seconds:number)=>{for(let t=0;t<seconds-1e-8;t+=dt)updateEnemies(s,dt);};
test('Darius Q separate handle/blade and full-angle E; sweep progresses',()=>{
 const at={x:0,y:0};assert.equal(dariusQZone(at,{x:50,y:0}),'inner');assert.equal(dariusQZone(at,{x:130,y:0}),'outer');assert.equal(dariusQZone(at,{x:0,y:-110}),undefined);
 assert.equal(dariusConeHits(at,-Math.PI/2,{x:0,y:-200}),true);assert.equal(dariusConeHits(at,-Math.PI/2,{x:180,y:0}),false);
 const t=DARIUS.q.windup;assert.equal(sampleDariusSweep(0),0);assert.ok(sampleDariusSweep(t)>0&&sampleDariusSweep(t)<sampleDariusSweep(t+.2));
});
test('native Darius Q outer physical, heals and stacks; inner weaker without heal/stack',()=>fixture((_engine,s,e)=>{
 const p=s.player;assert.equal(e.kind,'boss_darius');assert.ok(e.darius);
 assert.equal(beginDariusMove(s,e,'q'),true);step(s,e,.64);assert.equal(s.dev.totalDamageTaken,0);
 step(s,e,.03);assert.equal(e.darius.bleedStacks,1);assert.equal(e.hp,1080);
 const outer=s.dev.damageLogs.find((x:any)=>x.action==='Q');assert.equal(outer.damageKind,'physical');assert.equal(outer.rawDamage,140);
 e.darius.action=undefined;e.darius.cooldowns.q=0;e.darius.bleedStacks=0;e.darius.bleedRemaining=0;p.invulnTimer=0;p.x=e.x+e.w/2-p.w/2+50;
 assert.equal(beginDariusMove(s,e,'q'),true);step(s,e,.66);assert.equal(e.darius.bleedStacks,0);assert.equal(e.hp,1080);const inner=s.dev.damageLogs.find((x:any)=>x.action==='Q');assert.equal(inner.rawDamage,70);
}));
test('bleed caps at 5, physical ticks once/s, full AD bonus and expiry',()=>fixture((_engine,s,e)=>{
 const st=e.darius;for(let i=0;i<7;i++)addDariusBleed(st);
 assert.equal(st.bleedStacks,5);assert.equal(dariusAttack(100,st),125);assert.equal(buildHudSnapshot(s).dariusBleedStacks,5);
 tickDariusKit(s,e,.99);assert.equal(s.dev.totalDamageTaken,0);tickDariusKit(s,e,.01);
 const tick=s.dev.damageLogs[0];assert.equal(tick.damageKind,'physical');assert.equal(tick.rawDamage,75);
 tickDariusKit(s,e,4);assert.equal(st.bleedStacks,0);assert.equal(dariusAttack(100,st),100);
 assert.equal(s.dev.damageLogs.filter((x:any)=>x.sourceName.includes('Xuất Huyết')).length,5);
}));
test('W physical empowered basic resets AA, slows and stacks',()=>fixture((_engine,s,e)=>{
 const p=s.player;p.x=e.x+e.w/2-p.w/2+80;e.darius.cooldowns.basic=1;
 assert.equal(beginDariusMove(s,e,'w'),true);assert.equal(e.darius.cooldowns.basic,0);
 step(s,e,.31);assert.equal(e.darius.bleedStacks,1);assert.ok(s.dariusSlowUntil>s.time);
 const w=s.dev.damageLogs[0];assert.equal(w.rawDamage,115);assert.equal(w.damageKind,'physical');assert.equal(w.hitType,'basic');
}));
test('E locked cone can miss; one-way traversal and solid blocking',()=>fixture((_engine,s,e)=>{
 const p=s.player,ground=e.y+e.h;p.x=e.x+e.w/2-p.w/2;p.y=ground-140-p.h;
 assert.equal(beginDariusMove(s,e,'e'),true);p.x+=200;step(s,e,.51);assert.equal(e.darius.action.pull,undefined);assert.equal(s.dev.totalDamageTaken,0);
 e.darius.action=undefined;e.darius.cooldowns.e=0;p.x=e.x+e.w/2-p.w/2;p.y=ground-140-p.h;
 const region=REGIONS[s.save.currentRegion as keyof typeof REGIONS],to={x:p.x+60,y:ground-p.h};
 const oneWay={...region,platforms:[{x:p.x-50,y:ground-140,w:200,h:22,oneWay:true}]};
 const solid={...region,platforms:[{x:p.x-50,y:ground-100,w:200,h:22,oneWay:false}]};
 assert.equal(dariusPullPathClear(oneWay as any,p,to),true);assert.equal(dariusPullPathClear(solid as any,p,to),false);
 assert.equal(beginDariusMove(s,e,'e'),true);step(s,e,.51);assert.ok(e.darius.action.pull);const y=p.y;
 step(s,e,.36);assert.ok(p.y>y+100);assert.ok((s.duelStunTimer??0)>=.4-1e-5);assert.equal(s.dev.totalDamageTaken,0);
}));
test('R true damage, stacks increase damage, reset on kill only and recovery',()=>fixture((_engine,s,e)=>{
 const p=s.player;for(let i=0;i<5;i++)addDariusBleed(e.darius);
 assert.equal(beginDariusMove(s,e,'r'),true);step(s,e,.66);const r=s.dev.damageLogs.find((x:any)=>x.action==='R');
 assert.ok(r);assert.equal(r.damageKind,'true');assert.equal(r.rawDamage,188);assert.ok(e.darius.cooldowns.r>17);
 e.darius.action=undefined;e.darius.cooldowns.r=0;e.darius.bleedTickRemaining=1;p.invulnTimer=0;p.hp=20;p.x=e.x+e.w/2-p.w/2+80;
 assert.equal(beginDariusMove(s,e,'r'),true);step(s,e,.65);assert.equal(p.hp,0);assert.equal(e.darius.cooldowns.r,0);
 assert.equal(beginDariusMove(s,e,'r'),false);
}));
test('native boss AI chooses Q instead of generic leap, campaign uses same state',()=>fixture((engine,s,e)=>{
 const p=s.player;p.x=e.x+e.w/2-p.w/2+105;updateEnemies(s,dt);assert.equal(e.darius.action?.move,'q');
 engine.travelToRegion('noxus_bastion');const boss=s.enemies.find((x:any)=>x.kind==='boss_darius');assert.ok(boss?.darius);
}));
test('full engine E pulls a standing target down from a real Noxus one-way platform',()=>fixture((engine,s,_e)=>{
 engine.travelToRegion('noxus_bastion');const boss=s.enemies.find((x:any)=>x.kind==='boss_darius');assert.ok(boss);s.enemies=[boss];
 const p=s.player,region=REGIONS.noxus_bastion,platform=region.platforms.find(x=>x.oneWay)!;
 const x=platform.x+platform.w/2;Object.assign(p,{x:x-p.w/2,y:platform.y-p.h,onGround:true,vx:0,vy:0,invulnTimer:0,hp:5000,maxHp:5000});
 Object.assign(boss,{x:x-boss.w/2,y:region.groundY-boss.h,onGround:true,vx:0,vy:0});s.dev.panelOpen=false;s.dev.enemyAiActive=true;
 assert.equal(beginDariusMove(s,boss,'e'),true);
 for(let i=0;i<105;i++)engine.update(dt);
 assert.ok(p.y+p.h>=region.groundY-4,'pulled through platform to ground');assert.ok(s.duelStunTimer>.25);assert.equal(s.dev.totalDamageTaken,0);
}));

test('Darius AI exploits available outer Q instead of pulling a target already in its strongest ring',()=>fixture((_engine,s,e)=>{
 const p=s.player;const start=e.x+e.w/2;
 p.x=start-p.w/2+135;
 updateEnemies(s,dt);
 assert.equal(e.darius.action?.move,'q');
 step(s,e,DARIUS.q.windup+.03);
 assert.equal(e.darius.bleedStacks,1);
 assert.ok(e.hp>1000);
 assert.equal(e.darius.cooldowns.e,0,'E stays available for an escaping target');
}));

test('Darius AI uses basic then W to reset, and backs away for outer Q while both close tools recharge',()=>fixture((_engine,s,e)=>{
 const p=s.player,origin=e.x+e.w/2;
 p.x=origin-p.w/2+48;
 updateEnemies(s,dt);assert.equal(e.darius.action?.move,'basic');
 step(s,e,DARIUS.basic.windup+DARIUS.basic.recovery+.04);
 assert.equal(e.darius.action?.move,'w','W follows first basic');
 assert.equal(e.darius.cooldowns.basic,0,'W actually resets basic cooldown');
 // Isolate spacing while melee attacks are cooling down.
 e.darius.action=undefined;e.darius.cooldowns.basic=2;e.darius.cooldowns.w=2;e.darius.cooldowns.q=0;
 e.darius.cooldowns.e=4;e.aiState='chase';p.x=origin-p.w/2+48;
 let chosen:any;
 for(let i=0;i<90;i++){updateEnemies(s,dt);if(e.darius.action){chosen=e.darius.action;break;}}
 assert.ok(chosen,'Darius eventually attacks');
 assert.equal(chosen.move,'q');
 assert.ok(e.x+e.w/2<origin-15,'Darius backed into safe spacing');
 assert.equal(dariusQZone(chosen.origin,chosen.target),'outer');
}));

test('Darius holds R at weak nonlethal HP threshold, spends five stacks, and locks the actual leap target',()=>fixture((_engine,s,e)=>{
 const p=s.player,origin=e.x+e.w/2;
 p.hp=500;p.maxHp=5000;p.x=origin-p.w/2+135;
 updateEnemies(s,dt);assert.equal(e.darius.action?.move,'q','25% threshold alone is not a kill estimate');
 e.darius.action=undefined;e.darius.cooldowns.q=0;e.darius.cooldowns.r=0;e.aiState='chase';p.hp=5000;
 for(let i=0;i<5;i++)addDariusBleed(e.darius);
 updateEnemies(s,dt);assert.equal(e.darius.action?.move,'r');
 const locked=e.darius.action.target.x;
 p.x=origin-p.w/2-110;
 step(s,e,DARIUS.r.windup+.01);
 assert.ok(e.x+e.w/2>origin,'leap committed towards the telegraph instead of retargeting');
 assert.equal(e.darius.action.target.x,locked);
 assert.equal(s.dev.damageLogs.filter((log:any)=>log.action==='R').length,0,'player can evade R');
}));

test('Darius campaign uses a real platform route when E is unavailable instead of pacing beneath a reachable ledge',()=>fixture((engine,s,_e)=>{
 engine.travelToRegion('noxus_bastion');
 const boss=s.enemies.find((x:any)=>x.kind==='boss_darius');assert.ok(boss);
 s.dev.isDevMode=false;s.dev.panelOpen=false;s.enemies=[boss];
 const p=s.player,region=REGIONS.noxus_bastion,platform=region.platforms.find(x=>x.oneWay&&region.groundY-x.y<=170)!;
 const x=platform.x+platform.w/2;
 Object.assign(p,{x:x-p.w/2,y:platform.y-p.h,onGround:true,vx:0,vy:0,invulnTimer:0,hp:5000,maxHp:5000});
 Object.assign(boss,{x:x-boss.w/2,y:region.groundY-boss.h,onGround:true,vx:0,vy:0,bossEngaged:true});
 boss.darius.cooldowns.e=9;
 let lifted=false,landed=false;
 for(let i=0;i<180;i++){
  engine.update(dt);
  if(boss.y+boss.h<region.groundY-40)lifted=true;
  if(boss.onGround&&Math.abs(boss.y+boss.h-platform.y)<3){landed=true;break;}
 }
 assert.ok(lifted,'common navigation jumps toward the actual upper platform');
 assert.ok(landed,'Darius reaches the platform rather than freezing below');
}));
