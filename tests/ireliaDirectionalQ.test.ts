import assert from 'node:assert/strict';
import {test} from 'node:test';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS} from '../src/game/worldData';
import {sampleIreliaQVisual} from '../src/game/systems/ireliaQVisual';
import {intersectsSolidTerrain} from '../src/game/systems/skillTerrain';
import {updateEnemies} from '../src/game/systems/enemies';
import {updateChampionBot} from '../src/game/champions/championBotRunner';

function withDev(run:(e:YasuoGameEngine,s:any)=>void){
 const old={window:globalThis.window,Image:globalThis.Image},mute=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop},Image:class{}});
 soundFX.setMuted(true);
 const e=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{e.startDevMode();e.selectDevUnit('irelia');e.setDevPanelOpen(false);run(e,(e as any).state);}
 finally{e.destroy();soundFX.setMuted(mute);Object.assign(globalThis,old);}
}
function place(unit:any,x:number,foot:number){Object.assign(unit,{x:x-unit.w/2,y:foot-unit.h,onGround:true,vx:0,vy:0});}
function prep(s:any){
 s.dev.noCooldown=false;s.dev.enemyAiActive=true;
 const p=s.player,t=s.enemies[0];p.cdQ=0;
 Object.assign(t,{isDummy:false,hp:10000,maxHp:10000,ireliaMarkTimer:3});
 s.enemies=[t];return {p,t};
}
test('player Q aims straight up to marked enemy overhead, renders upward and resets Q without clipping terrain',()=>withDev((e,s)=>{
 const {p,t}=prep(s);
 place(p,365,700);place(t,365,560);p.facing=-1;
 const startX=p.x+p.w/2,startFloor=p.y+p.h;const hp=t.hp;
 e.triggerSkillFromUi('Q');
 assert.equal(p.x+p.w/2,startX);
 assert.ok(p.y+p.h<560);
 assert.equal(t.ireliaMarkTimer,0);assert.ok(t.hp<hp);assert.equal(p.cdQ,0);
 assert.equal(intersectsSolidTerrain(REGIONS.ionia_village,p),false);
 const q=s.allyChampion.ireliaQVisual;
 assert.equal(q.fromFloor,startFloor);assert.equal(q.floor,p.y+p.h);
 const mid=sampleIreliaQVisual(q,s.time+.09)!;assert.ok(mid.floor<startFloor&&mid.floor>q.floor);assert.equal(mid.x,startX);
 assert.ok(mid.angle<0);
 // Real physics must drop onto the solid/one-way top after the Q.
 for(let i=0;i<90;i++)(e as any).update(1/60);
 assert.equal(p.y+p.h,560);assert.equal(p.onGround,true);
}));
test('Q diagonally follows locked unmarked target and does not reset; normal Q range remains 300px',()=>withDev((e,s)=>{
 const {p,t}=prep(s);place(p,430,700);place(t,725,470);t.ireliaMarkTimer=0;p.facing=1;
 s.rangedBasicTargetUid=t.uid;const before=t.hp;e.triggerSkillFromUi('Q');
 assert.equal(t.hp,before,'diagonal beyond 300 center distance misses');
 p.cdQ=0;place(p,470,700);place(t,655,470);
 e.triggerSkillFromUi('Q');assert.ok(t.hp<before);assert.ok(p.cdQ>0);
 assert.ok(p.x+p.w/2>655);assert.ok(p.y+p.h<470);assert.equal(intersectsSolidTerrain(REGIONS.ionia_village,p),false);
}));
test('Q downward onto grounded target hits but does not enter ground; targeted Q phases through a solid elevated wall without clipping',()=>withDev((e,s)=>{
 const {p,t}=prep(s);
 place(p,365,560);place(t,365,700);
 e.triggerSkillFromUi('Q');assert.ok(t.hp<10000);assert.equal(p.cdQ,0);
 assert.ok(p.y+p.h<=700);assert.equal(intersectsSolidTerrain(REGIONS.ionia_village,p),false);
 e.loadRegion('ionia_wind_temple');
 const target=s.enemies[0];Object.assign(target,{isDummy:false,hp:10000,maxHp:10000,ireliaMarkTimer:3});
 place(p,660,700);place(target,810,645);
 p.cdQ=0;s.enemies=[target];p.facing=1;
 e.triggerSkillFromUi('Q');
 assert.ok(target.hp<10000);assert.equal(target.ireliaMarkTimer,0);assert.equal(p.cdQ,0);
 assert.ok(p.x>=715);assert.equal(intersectsSolidTerrain(REGIONS.ionia_wind_temple,p),false);
}));
test('Irelia bot follows a marked target vertically using Q rather than horizontal hitbox or fake ground reset',()=>withDev((engine,s)=>{
 engine.selectDevUnit('irelia_bot');engine.setDevPanelOpen(false);
 const e=s.enemies[0],p=s.player;
 place(e,365,700);place(p,365,560);
 const bot=e.bot;bot.cooldowns={q:0,w:10,e:10,r:10,basic:10};bot.thinkDelay=0;
 const before=p.hp;
 // Initialize actual AI, then mark the player as if E/R hit.
 updateEnemies(s,1/60);bot.ionian.marked=3;bot.thinkDelay=0;
 for(let i=0;i<40&&!bot.ionian.visual.ireliaQVisual;i++){
  s.time+=1/60;p.invulnTimer=0;updateEnemies(s,1/60);
 }
 const q=bot.ionian.visual.ireliaQVisual;
 assert.ok(q);assert.ok(q.fromFloor>q.floor);assert.ok(p.hp<before);assert.equal(bot.cooldowns.q,0);
 assert.equal(bot.ionian.marked,0);assert.equal(intersectsSolidTerrain(REGIONS.ionia_village,e),false);
}));
test('Irelia Q reaches an actual Targon crystal guard standing on the raised solid step',()=>withDev((engine,s)=>{
 engine.loadRegion('targon_summit');
 const p=s.player,t=s.enemies.find((e:any)=>e.kind==='targon_star_construct');
 assert.ok(t,'real crystal guard spawn');
 s.enemies=[t];s.dev.enemyAiActive=false;p.cdQ=0;p.facing=1;
 place(p,570-p.w/2-2,720);place(t,601,650);
 t.ireliaMarkTimer=3;s.rangedBasicTargetUid=t.uid;
 const hp=t.hp;engine.triggerSkillFromUi('Q');
 assert.ok(t.hp<hp,'the crystal guard must actually take damage');
 assert.equal(t.ireliaMarkTimer,0);assert.equal(p.cdQ,0);
 assert.ok(p.x>=570);assert.ok(!intersectsSolidTerrain(REGIONS.targon_summit,p));
 for(let i=0;i<90;i++)(engine as any).update(1/60);
 assert.equal(p.y+p.h,650);assert.ok(p.onGround);
}));
test('a target beyond the locked temple bell gate cannot grant a terrain-phasing Q hit',()=>withDev((engine,s)=>{
 engine.loadRegion('ionia_wind_temple');const {p,t}=prep(s);
 s.save.templeBellsSolved=false;s.templeBellStep=0;
 place(p,1840,750);place(t,1970,750);p.facing=1;s.rangedBasicTargetUid=t.uid;
 const hp=t.hp;engine.triggerSkillFromUi('Q');
 assert.equal(t.hp,hp);assert.equal(t.ireliaMarkTimer,3);assert.ok(p.cdQ>0);
 assert.ok(p.x+p.w<=1920+1e-6);
 s.save.templeBellsSolved=true;p.cdQ=0;place(p,1840,750);engine.triggerSkillFromUi('Q');
 assert.ok(t.hp<hp);assert.equal(p.cdQ,0);
}));
test('native Irelia bot can Q across a solid uphill step to a marked target',()=>withDev((engine,s)=>{
 engine.selectDevUnit('irelia_bot');engine.setDevPanelOpen(false);engine.loadRegion('ionia_wind_temple');
 // Loading terrain can replace dev enemies, so select the native bot after the region changes.
 engine.selectDevUnit('irelia_bot');engine.setDevPanelOpen(false);
 const e=s.enemies.find((u:any)=>u.bot?.champion==='irelia'),p=s.player;
 assert.ok(e);s.enemies=[e];
 place(e,715-e.w/2-2,700);place(p,805,645);
 e.facing=1;const bot=e.bot;bot.cooldowns={q:0,w:10,e:10,r:10,basic:10};bot.thinkDelay=0;
 s.dev.enemyAiActive=true;const before=p.hp;
 updateChampionBot(s,e,bot,1/60);bot.ionian.marked=3;bot.thinkDelay=0;
 for(let i=0;i<40&&!bot.ionian.visual.ireliaQVisual;i++){
  s.time+=1/60;p.invulnTimer=0;updateChampionBot(s,e,bot,1/60);
 }
 assert.ok(bot.ionian.visual.ireliaQVisual);assert.ok(p.hp<before);
 assert.equal(bot.cooldowns.q,0);assert.equal(bot.ionian.marked,0);
 assert.ok(!intersectsSolidTerrain(REGIONS.ionia_wind_temple,e));
}));

import {ireliaQAttackRatio} from '../src/game/champions/ireliaSkillBalance';
import {ireliaQOnHitDamage} from '../src/game/systems/ireliaQOnHit';
import {computeChampionStats,damageAfterResistance} from '../src/game/systems/damageMath';
import {getChampionQCooldown} from '../src/game/championData';
import {getEnemyOffense} from '../src/game/systems/encounterBalance';
import {updateIonianBot} from '../src/game/champions/ionianBot';

test('Q bonus is half persistent on-hit, base Guinsoo only, 4.5% current HP and cap 100 on monsters',()=>{
 const gear={ruinedKing:true,recurveBow:true,guinsoo:true,witsEnd:true,nashorsTooth:true,statikkShiv:true};
 assert.equal(ireliaQAttackRatio(false),1.2);assert.equal(ireliaQAttackRatio(true),1.26);
 assert.equal(getChampionQCooldown('irelia',1),4);assert.equal(getChampionQCooldown('irelia',30),4);
 assert.deepEqual(ireliaQOnHitDamage(gear,100,2000,true),{physical:97.5,magic:50});
 assert.deepEqual(ireliaQOnHitDamage(gear,100,10000,false),{physical:107.5,magic:50});
 assert.deepEqual(ireliaQOnHitDamage({statikkShiv:true,krakenSlayer:true},100,2000,true),{physical:0,magic:0});
});

test('Actual full-build Irelia Q applies 50% on-hit as one strike, no crit or attack counters; marks reset',()=>withDev((engine,s)=>{
 engine.selectDevUnit('dummy');engine.setDevConfig({level:30,noCooldown:false,enemyAiActive:false,godMode:false});engine.setDevPanelOpen(false);
 const p=s.player,t=s.enemies[0],gear={ruinedKing:true,guinsoo:true,witsEnd:true,deathDance:true,sterak:true,statikkShiv:true,bootsImmortal:true};
 s.save.ioniaGear=gear;Object.assign(t,{armor:100,magicResist:100,ireliaMarkTimer:3});
 t.dummyHealth={hp:2000,maxHp:2000,recoveryTimer:0};
 s.allyChampion.ireliaPassiveStacks=4;s.allyChampion.ireliaPassiveRemaining=6;
 p.hp=800;p.maxHp=3000;p.resource.current=p.resource.max;
 p.ruinedKingHits=2;p.energizedCharge=100;s.guinsoo={stacks:4,expiresAt:s.time+9,fullHits:2};s.krakenHits=2;
 place(p,400,700);place(t,535,700);p.facing=1;p.cdQ=0;
 const before=p.hp,originalRandom=Math.random;Math.random=()=>0;
 try{engine.triggerSkillFromUi('Q');}finally{Math.random=originalRandom;}
 const stats=computeChampionStats(30,'irelia',gear);
 const base=Math.round((stats.attack+24)*ireliaQAttackRatio(true));
 const extra=ireliaQOnHitDamage(gear,stats.magicPower,2000,true);
 const physical=damageAfterResistance(base,100)+damageAfterResistance(extra.physical,100),magic=damageAfterResistance(extra.magic,100);
 const hits=s.dev.damageLogs.filter((x:any)=>x.sourceName.includes('Q Đâm Kiếm'));
 assert.equal(hits.length,1);assert.equal(hits[0].rawDamage,Math.round((stats.attack+24)*ireliaQAttackRatio(true)+extra.physical+extra.magic));
 assert.equal(hits[0].finalDamage,physical+magic);
 assert.deepEqual(hits[0].damageSplit,{physical,magic});
 assert.match(hits[0].note,/Thường/);assert.equal(t.dummyHealth.hp,2000-physical-magic);
 assert.equal(t.ireliaMarkTimer,0);assert.equal(p.cdQ,0);
 assert.ok(p.hp>before,'half lifesteal heals, even without killing');
 assert.equal(p.ruinedKingHits,2);assert.equal(p.energizedCharge,100);assert.equal(s.guinsoo.fullHits,2);assert.equal(s.krakenHits,2);
 // The follow-up Q on a surviving unmarked target now pays full 4s cooldown.
 engine.triggerSkillFromUi('Q');assert.equal(p.cdQ,4);
}));

test('Irelia bot actual marked Q uses the same damage ratio/on-hit and does not advance counters',()=>withDev((engine,s)=>{
 engine.selectDevUnit('irelia_bot');engine.setDevConfig({level:30,noCooldown:false,enemyAiActive:true,godMode:false});engine.setDevPanelOpen(false);
 const p=s.player,e=s.enemies[0],bot=e.bot;
 const gear={ruinedKing:true,guinsoo:true,witsEnd:true,deathDance:true,sterak:true,statikkShiv:true,bootsImmortal:true};
 s.save.ioniaGear={};bot.devGear.gear=gear;
 place(e,400,700);place(p,550,700);
 p.hp=p.maxHp=2000;p.invulnTimer=0;s.yone.shield=0;
 Object.assign(bot.cooldowns,{q:0,w:99,e:99,r:99,basic:99});bot.thinkDelay=0;
 updateIonianBot(s,e,bot,'irelia',.01);
 bot.ionian.marked=3;bot.ionian.visual.ireliaPassiveStacks=4;bot.ionian.visual.ireliaPassiveRemaining=6;
 e.ruinedKingHits=2;e.energizedCharge=100;bot.devGear.guinsoo={stacks:4,expiresAt:s.time+9,fullHits:2};
 const attack=e.atk+24,ap=getEnemyOffense(e,'magic'),extra=ireliaQOnHitDamage(gear,ap,p.hp,true);
 for(let i=0;i<40&&!bot.ionian.visual.ireliaQVisual;i++){s.time+=1/60;p.invulnTimer=0;updateIonianBot(s,e,bot,'irelia',1/60);}
 const hits=s.dev.damageLogs.filter((x:any)=>x.direction==='incoming'&&x.sourceName.endsWith('· Q'));
 assert.equal(hits.length,1);assert.equal(hits[0].rawDamage,Math.round(attack*ireliaQAttackRatio(true)+extra.physical+extra.magic));
 assert.ok(hits[0].damageSplit?.magic>0);
 assert.equal(bot.cooldowns.q,0);assert.equal(bot.ionian.marked,0);
 assert.equal(e.ruinedKingHits,2);assert.equal(e.energizedCharge,100);assert.equal(bot.devGear.guinsoo.fullHits,2);
}));
