import {FINAL_ZAAHEN_CINEMATIC as SCENE} from '../src/game/systems/finalAtakhanCinematicTiming';
import {atakhanDrawingFrame} from '../src/game/systems/atakhanRenderer';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS} from '../src/game/worldData';
import {getExpToNext} from '../src/game/systems/experienceCurve';
import {getNearbyInteraction,handleEnemyDeath} from '../src/game/systems/quests';
import {damageEnemy,damagePlayer} from '../src/game/systems/combat';
import {getOpeningHint} from '../src/game/systems/hudSnapshot';
import {beginAtakhanAttack,selectAtakhanTarget,ATAKHAN_RINGS} from '../src/game/systems/atakhanCombat';
import {FINAL_ATAKHAN_REGION as id,FINAL_ATAKHAN_START_X,FINAL_ATAKHAN_LIMIT_SECONDS,FINAL_ALLY_IDS,damageFinalAtakhanAlly,finalAtakhanHpFloor,type FinalAllyId} from '../src/game/systems/finalAtakhan';
import {loadSaveData} from '../src/game/save';
import {atakhanRendStacks} from '../src/game/systems/atakhanRend';
const region=REGIONS[id],noop=()=>{},dt=1/60;
const position=(s:any,x:number,y=region.groundY)=>Object.assign(s.player,{x:x-s.player.w/2,y:y-s.player.h,vx:0,vy:0,onGround:true});
function withGame(fn:(e:any,s:any)=>void){
 const old={window:globalThis.window,Image:globalThis.Image,localStorage:globalThis.localStorage},muted=soundFX.isMuted(),storage=new Map<string,string>();
 Object.assign(globalThis,{window:{innerWidth:390,innerHeight:844,addEventListener:noop,removeEventListener:noop},Image:class{},localStorage:{getItem:(k:string)=>storage.get(k)??null,setItem:(k:string,v:string)=>storage.set(k,v),removeItem:(k:string)=>storage.delete(k)}});
 soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:390,clientHeight:844,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{e.startNewGame();const s=e.state;Object.assign(s.save,{level:25,expToNext:getExpToNext(25),gold:3456,questIndex:6,borderSkirmishCleared:true,spiritFallsCleared:true,templeBellsSolved:true,bridgeAtakhanCleared:true,bossesDefeated:['boss_azakana','boss_yone'], unlockedRegions:['ionia_village','ionia_border_gate','rest_noxus',id]});s.recalcPlayerStats(true);e.loadRegion(id);fn(e,s);}
 finally{e.destroy();soundFX.setMuted(muted);Object.assign(globalThis,old);}
}
function talk(e:any,s:any,n:number){position(s,region.npcs[n].x);e.triggerSkillFromUi('INTERACT');}
function startFight(e:any,s:any){talk(e,s,0);talk(e,s,1);position(s,FINAL_ATAKHAN_START_X);e.triggerSkillFromUi('INTERACT');assert.ok(s.finalAtakhan);return s.finalAtakhan;}
function advance(e:any,sec:number){for(let i=0;i<Math.ceil(sec/dt);i++)e.update(dt);}
const killPlayer=(s:any,f:any)=>damagePlayer(s,s.player.maxHp*100,'skill',f.enemy.name,'execute','true',false,false,undefined,false,f.enemy);

test('mobile F event requires both dialogues; clear HUD/trigger, current boss and allies, no ordinary bridge flags, cannot win with enormous damage or leave during combat',()=>withGame((e,s)=>{
 position(s,FINAL_ATAKHAN_START_X);e.triggerSkillFromUi('INTERACT');assert.equal(s.finalAtakhan,undefined);
 talk(e,s,0);talk(e,s,0);assert.equal(s.finalAtakhanBriefings.length,1);
 position(s,FINAL_ATAKHAN_START_X);assert.match(getNearbyInteraction(s).prompt!,/Yunara và Xin Zhao/);e.triggerSkillFromUi('INTERACT');assert.equal(s.finalAtakhan,undefined);
 talk(e,s,1);assert.match(getOpeningHint(s)!,/Đi sang phải/);position(s,FINAL_ATAKHAN_START_X);assert.match(getNearbyInteraction(s).prompt!,/\[F\]/);e.triggerSkillFromUi('INTERACT');
 const f=s.finalAtakhan,boss=f.enemy;assert.equal(s.bridgeAssist,undefined);assert.deepEqual(Object.keys(f.allies),FINAL_ALLY_IDS);assert.equal(boss.kind,'boss_azakana');assert.equal(s.save.bridgeAtakhanCleared,true);
 assert.equal(e.travelToRegion('ionia_village'),false);
 const before=s.save.gold,exp=s.save.exp,kills=s.save.totalKills;
 damageEnemy(s,boss,1e12,false,false,'force','skill','true',d=>handleEnemyDeath(s,d));
 assert.equal(boss.hp,finalAtakhanHpFloor(boss));assert.equal(boss.dead,false);
 handleEnemyDeath(s,boss);assert.equal(boss.dead,false);assert.ok(boss.hp>0);assert.equal(s.save.gold,before);assert.equal(s.save.exp,exp);assert.equal(s.save.totalKills,kills);
 assert.equal(s.gameState,'PLAYING');assert.equal(f.phase,'fight');
}));

test('allies autonomously fight; both can be selected/struck by Atakhan skill zones and homing shots',()=>withGame((e,s)=>{
 const f=startFight(e,s),boss=f.enemy;
 position(s,1280);boss.x=1790;boss.vx=0;boss.attackCooldown=999;
 f.allies.yunara.x=1470;f.allies.xinzhao.x=1695;
 const hp=boss.hp;
 advance(e,2.3);
 assert.ok(boss.hp<hp,'party really damages boss');
 assert.ok(f.allies.yunara.attackCooldown>0||f.allies.yunara.attackTimer>0);
 assert.ok(f.allies.xinzhao.attackCooldown>0||f.allies.xinzhao.attackTimer>0);
 // Direct current skill resolution with actual update loop. Set only one ally
 // nearest, distinct from the player and the other ally.
 f.allies.yunara.x=1450;f.allies.xinzhao.x=boss.x-95;
 const xinHp=f.allies.xinzhao.hp,target=selectAtakhanTarget(s,boss);assert.equal(target?.allyId,'xinzhao');
 beginAtakhanAttack(s,boss,'cleave',target!);boss.atakhanAction.elapsed=boss.atakhanAction.windup-.001;f.allies.xinzhao.fleeUntil=0;advance(e,.03);assert.ok(f.allies.xinzhao.hp<xinHp,'cleave damages Xin');
 f.allies.yunara.x=boss.x-260;f.allies.xinzhao.x=2120;
 const yunHp=f.allies.yunara.hp;
 const a=f.allies.yunara;
 beginAtakhanAttack(s,boss,'volley',{kind:'ally',allyId:'yunara',x:a.x+a.w/2,y:a.y+a.h/2,bottomY:a.y+a.h,dist:260});
 advance(e,1.6);assert.ok(a.hp<yunHp,'volley homes toward and damages Yunara');
}));

for(const pre of [[],['yunara'],['xinzhao'],['yunara','xinzhao']] as FinalAllyId[][]){
 test('scripted defeat + reveal exactly once, initial downed: '+(pre.join(',')||'none'),()=>withGame((e,s)=>{
  const f=startFight(e,s);const before=JSON.stringify({gold:s.save.gold,exp:s.save.exp,level:s.save.level,kills:s.save.totalKills,bosses:s.save.bossesDefeated,quest:s.save.questIndex,pouch:s.save.deathGoldPouch,card:s.save.trialCards});
  for(const ally of pre)damageFinalAtakhanAlly(s,ally,1e12,'true');
  killPlayer(s,f);assert.equal(s.player.hp,0);advance(e,.1);
  assert.equal(f.phase,'fall');assert.equal(s.gameState,'PLAYING');assert.deepEqual(f.remainingFalls,FINAL_ALLY_IDS.filter(id=>!pre.includes(id)));
  const downedAt=Object.fromEntries(pre.map(id=>[id,f.allies[id].defeatAge]));
  advance(e,2.3);
  assert.equal(f.phase,'reveal');assert.equal(f.revealCount,1);
  assert.deepEqual(f.fallOrder,[...pre,...FINAL_ALLY_IDS.filter(id=>!pre.includes(id))]);
  for(const ally of FINAL_ALLY_IDS)assert.equal(f.allies[ally].hp,0);
  for(const id of pre)assert.ok(f.allies[id].defeatAge>=downedAt[id]);
  advance(e,.8);assert.equal(atakhanDrawingFrame(f.enemy,s.time).name,'idle');
  assert.ok(Math.abs(f.enemy.x+f.enemy.w/2-s.player.x-s.player.w/2)>=140,'boss staged away from prone player');
  assert.ok(Math.abs(f.enemy.x+f.enemy.w/2-f.allies.xinzhao.x-f.allies.xinzhao.w/2)>=140,'boss staged clear of Xin');
  const pose=atakhanDrawingFrame(f.enemy,s.time);advance(e,.4);assert.equal(atakhanDrawingFrame(f.enemy,s.time).name,'idle');assert.notEqual(atakhanDrawingFrame(f.enemy,s.time).frame,pose.frame);
  advance(e,SCENE.impact+.1-f.sceneAge);assert.equal(f.enemy.dead,true);assert.equal(f.enemy.hp,0);assert.equal(f.phase,'reveal');
  const where=s.player.x;
  advance(e,SCENE.revivePeak-.08-f.sceneAge);assert.equal(s.player.hp,0);
  advance(e,.12);assert.equal(f.revivedPlayer,true);assert.equal(s.player.hp,s.player.maxHp);assert.equal(s.player.x,where);assert.equal(s.player.defeatTimer,0);assert.equal(f.allies.yunara.hp,f.allies.yunara.maxHp);assert.equal(f.phase,'reveal');
  advance(e,SCENE.end+.1-f.sceneAge);
  assert.equal(f.phase,'aftermath');assert.equal(f.revealCount,1);
  assert.equal(s.gameState,'PLAYING');assert.equal(s.player.hp,s.player.maxHp);assert.equal(s.player.x,region.spawnX);
  assert.equal(s.enemies.length,0);assert.ok(e.getNpcDialogue('atakhan_yunara'));assert.ok(e.getNpcDialogue('atakhan_zaahen'));assert.equal(e.getNpcDialogue('atakhan_xinzhao'),null);assert.equal(JSON.stringify({gold:s.save.gold,exp:s.save.exp,level:s.save.level,kills:s.save.totalKills,bosses:s.save.bossesDefeated,quest:s.save.questIndex,pouch:s.save.deathGoldPouch,card:s.save.trialCards}),before);
  const save=loadSaveData()!;assert.equal(save.currentRegion,id);assert.ok(!('finalAtakhan' in save));assert.equal(save.finalAtakhanCleared,true);assert.equal(f.allies.yunara.hp,f.allies.yunara.maxHp);assert.deepEqual(save.bossesDefeated,s.save.bossesDefeated);
  const back=region.portals[0];position(s,back.x);e.triggerSkillFromUi('INTERACT');assert.equal(s.save.currentRegion,'ionia_border_gate');assert.equal(s.finalAtakhan,undefined);
  e.loadRegion(id);assert.equal(s.finalAtakhan,undefined);assert.equal(s.finalAtakhanBriefings,undefined);assert.equal(s.save.finalAtakhanCleared,true);assert.equal(e.getNpcDialogue('atakhan_xinzhao'),null);assert.ok(e.getNpcDialogue('atakhan_yunara'));assert.ok(e.getNpcDialogue('atakhan_zaahen'));position(s,region.npcs[1].x);assert.equal(getNearbyInteraction(s).npcId,'atakhan_zaahen');e.triggerSkillFromUi('INTERACT');assert.equal(loadSaveData()!.darkinQuestStarted,true);position(s,FINAL_ATAKHAN_START_X);e.triggerSkillFromUi('INTERACT');assert.equal(s.finalAtakhan,undefined,'completed story cannot restart');
 }));
}
test('extreme-survival build reaches scripted deadline, not Game Over, and reload returns entry safely',()=>withGame((e,s)=>{
 const f=startFight(e,s);f.enemy.attackCooldown=999;f.elapsed=FINAL_ATAKHAN_LIMIT_SECONDS-.01;s.player.hp=s.player.maxHp;
 advance(e,.05);assert.equal(f.phase,'fall');assert.equal(s.player.hp,0);assert.equal(s.gameState,'PLAYING');
 const save=loadSaveData()!;assert.equal(save.currentRegion,id);
 s.save=save;s.recalcPlayerStats(true);e.loadRegion(save.currentRegion);assert.equal(s.finalAtakhan,undefined);assert.equal(s.player.hp,s.player.maxHp);
 assert.ok(startFight(e,s));
}));
test('one resolved area strike can down all three in the same tick; no duplicate defeat animation or extra cầm cự',()=>withGame((e,s)=>{
 const f=startFight(e,s),boss=f.enemy;
 boss.x=1660;boss.y=region.groundY-boss.h;boss.onGround=true;boss.atk=100000;
 position(s,1760);s.player.hp=1;
 for(const ally of FINAL_ALLY_IDS){f.allies[ally].x=1760;f.allies[ally].hp=1;f.allies[ally].attackTimer=0;}
 beginAtakhanAttack(s,boss,'cleave',{kind:'player',x:1760,y:region.groundY-40,bottomY:region.groundY,dist:80});
 boss.atakhanAction.elapsed=boss.atakhanAction.windup-.001;
 advance(e,.08);assert.equal(s.player.hp,0);assert.ok(FINAL_ALLY_IDS.every(id=>f.allies[id].hp===0));
 assert.deepEqual(f.remainingFalls,[]);advance(e,.55);assert.equal(f.phase,'reveal');assert.equal(f.revealCount,1);assert.equal(f.fallOrder.length,2);
}));
test('deferred true damage before main physics takes special finale path, never ordinary death gold or Game Over',()=>withGame((e,s)=>{
 const f=startFight(e,s);const gold=s.save.gold;
 s.player.hp=1;s.player.vowDebt=[{amount:200,nextIn:0,ticks:1,source:{name:f.enemy.name}}];
 advance(e,.05);assert.equal(f.phase,'fall');assert.equal(s.gameState,'PLAYING');assert.equal(s.save.gold,gold);assert.equal(s.save.deathGoldPouch,undefined);
}));


test('real Dev Mode default settings, keyboard F talks and starts the same finale without Campaign flags; restores sandbox flags',()=>withGame((e,s)=>{
 const realCampaign=loadSaveData();e.startDevMode();e.setDevConfig({regionId:id});e.setDevPanelOpen(false);
 assert.equal(s.dev.isDevMode,true);assert.equal(s.save.borderSkirmishCleared,false);assert.equal(s.dev.godMode,true);assert.equal(s.dev.enemyAiActive,false);
 assert.equal(s.enemies.length,0,'camp has no sandbox target');
 const keyF=()=>{e.handleKeyDown({code:'KeyF',key:'f',preventDefault:noop,repeat:false});advance(e,dt);e.handleKeyUp({code:'KeyF'});};
 position(s,region.npcs[0].x);keyF();assert.equal(s.finalAtakhanBriefings.length,1);
 position(s,region.npcs[1].x);keyF();assert.equal(s.finalAtakhanBriefings.length,2);assert.match(getOpeningHint(s)!,/Đi sang phải/);
 position(s,FINAL_ATAKHAN_START_X);assert.match(getNearbyInteraction(s).prompt!,/F/);keyF();
 const f=s.finalAtakhan;assert.ok(f);assert.equal(s.enemies.length,1);assert.equal(s.dev.godMode,false);assert.equal(s.dev.enemyAiActive,true);
 killPlayer(s,f);advance(e,SCENE.end+3);assert.equal(f.phase,'aftermath');assert.equal(s.gameState,'PLAYING');assert.equal(s.dev.godMode,true);assert.equal(s.dev.enemyAiActive,false);
 assert.deepEqual(loadSaveData(),realCampaign,'Dev never saves to Campaign');
}));

test('normal level 16–30 player confronts Atakhan through multiple casts while allies use role-specific skills before eventual defeat',()=>{
 for(const level of [16,25,30])withGame((e,s)=>{
  s.save.level=level;s.recalcPlayerStats(true);
  const f=startFight(e,s),p=s.player;let casts=0,playerHits=0,lastAction:any,lastHp=p.hp;
  // Real game inputs: move to melee range, hold basic attacks and cast Q.
  for(let i=0;i<3601&&f.phase==='fight';i++){
   const gap=f.enemy.x+f.enemy.w/2-p.x-p.w/2;
   if(i%6===0){e.setTouchKey('ArrowRight',gap>95);e.setTouchKey('ArrowLeft',gap< -95);e.setTouchKey('KeyA',true);if(p.cdQ<=0&&Math.abs(gap)<150)e.triggerSkillFromUi('Q');}
   e.update(dt);
   if(f.enemy.atakhanAction&&f.enemy.atakhanAction!==lastAction){casts++;lastAction=f.enemy.atakhanAction;}
   if(p.hp<lastHp)playerHits++;lastHp=p.hp;
  }
  assert.ok(f.elapsed>=19&&f.elapsed<=60.05,'Lv'+level+' believable fight '+f.elapsed.toFixed(2)+'s');
  assert.ok(casts>=7);assert.ok(playerHits>=5);assert.equal(f.phase,'fall');
  assert.ok(f.enemy.hp<f.enemy.maxHp);assert.ok(f.enemy.hp>=finalAtakhanHpFloor(f.enemy));
  for(const ally of FINAL_ALLY_IDS){
   for(const action of ['q','w','r','basic'])assert.ok(f.allies[ally].casts[action]>0,ally+' uses '+action);
  }
  console.log('Finale AI Lv'+level+': '+f.elapsed.toFixed(1)+'s, '+casts+' boss casts, '+playerHits+' sustained hits; both allies used Q/W/R; mobility E when threatened');
 });
});
test('a normal boss claw cannot delete the full party at once; telegraph-aware allies step clear when they have time',()=>withGame((e,s)=>{
 const f=startFight(e,s),b=f.enemy,p=s.player;
 b.x=1600;b.y=region.groundY-b.h;b.vx=0;b.attackCooldown=999;
 position(s,1700);
 for(const id of FINAL_ALLY_IDS){const a=f.allies[id];a.x=1700;a.fleeUntil=0;a.attackTimer=0;}
 const hp=p.hp,old=f.allies.xinzhao.hp;
 beginAtakhanAttack(s,b,'cleave',{kind:'player',x:1700,y:p.y+p.h/2,bottomY:region.groundY,dist:60});
 b.atakhanAction.elapsed=b.atakhanAction.windup-.001;advance(e,.03);
 assert.ok(p.hp>hp*.76&&p.hp<hp);assert.ok(f.allies.xinzhao.hp>old*.76&&f.allies.xinzhao.hp<old);
 assert.ok(f.allies.yunara.hp>0);assert.equal(f.phase,'fight');
 // A fresh, fully telegraphed claw grants time to move, not invulnerability.
 position(s,1250);const a=f.allies.yunara;a.x=1700;a.hp=a.maxHp;a.fleeUntil=0;a.attackTimer=0;a.hitTimer=0;
 b.x=1600;b.y=region.groundY-b.h;
 beginAtakhanAttack(s,b,'cleave',{kind:'ally',allyId:'yunara',x:a.x+a.w/2,y:a.y+a.h/2,bottomY:region.groundY,dist:90});
 const from=a.x;advance(e,.85);
 assert.ok(Math.abs(a.x-from)>35,'ally visibly moves to evade');
 assert.equal(a.hp,a.maxHp,'successful dodge avoids the actual locked damage box');
}));

test('final beast energy and shrinking ring apply real hit stacks to nearby allies and Yunara uses E to escape pressure',()=>withGame((e,s)=>{
 const f=startFight(e,s),b=f.enemy,y=f.allies.yunara,x=f.allies.xinzhao;
 b.x=1600;b.y=region.groundY-b.h;b.vx=0;b.attackCooldown=999;
 position(s,1250);y.x=b.x+100;y.hitTimer=0;y.attackTimer=0;y.cd.e=0;
 advance(e,.05);assert.ok(y.casts.e>0,'Yunara uses mobility when boss closes in');
 y.x=b.x+260;y.hitTimer=3;y.fleeUntil=0;x.x=1300;x.hitTimer=3;
 const yh=y.hp;
 beginAtakhanAttack(s,b,'energy',{kind:'ally',allyId:'yunara',x:y.x+y.w/2,y:y.y+y.h/2,bottomY:region.groundY,dist:260});
 advance(e,1.05);assert.ok(y.hp<yh);assert.ok(atakhanRendStacks(y,s.time)>=5);
 // Force the next ring contact by placing Xin at the first outer band,
 // without time to evade. Other actor is in the safe interior.
 b.x=1600;x.x=b.x+b.w/2-ATAKHAN_RINGS.startRadius-x.w/2;x.hitTimer=1;x.fleeUntil=0;
 y.x=b.x+b.w/2;y.hitTimer=1;const old=x.hp;
 beginAtakhanAttack(s,b,'rings');b.atakhanAction.elapsed=b.atakhanAction.windup-.001;
 advance(e,.025);assert.ok(x.hp<old);assert.ok(atakhanRendStacks(x,s.time)>=5);
}));

test('cutscene plays the Atakhan defeat clip once at the actual R impact, never during the retreat or revival',t=>withGame((e,s)=>{
 const cue=t.mock.method(soundFX,'playAtakhanDefeat',()=>{});
 const f=startFight(e,s);killPlayer(s,f);advance(e,3);assert.equal(f.phase,'reveal');
 advance(e,SCENE.impact-.04-f.sceneAge);assert.equal(cue.mock.callCount(),0);assert.equal(f.enemy.dead,false);
 advance(e,.1);assert.equal(cue.mock.callCount(),1);assert.equal(f.enemy.dead,true);
 advance(e,SCENE.end+.1-f.sceneAge);assert.equal(cue.mock.callCount(),1);assert.equal(f.revivedPlayer,true);assert.equal(s.gameState,'PLAYING');
}));

test('skip is offered only during reveal and settles the same Campaign outcome without playing stale sounds',t=>withGame((e,s)=>{
 const defeat=t.mock.method(soundFX,'playAtakhanDefeat',()=>{}),revive=t.mock.method(soundFX,'playCinematicRevive',()=>{});
 assert.equal(e.skipFinalCutscene(),false);
 const f=startFight(e,s);assert.equal(e.skipFinalCutscene(),false);
 killPlayer(s,f);advance(e,3);assert.equal(f.phase,'reveal');
 const gold=s.save.gold;
 assert.equal(e.skipFinalCutscene(),true);assert.equal(f.phase,'aftermath');assert.equal(s.player.hp,s.player.maxHp);
 assert.equal(s.save.finalAtakhanCleared,true);assert.equal(loadSaveData()!.finalAtakhanCleared,true);assert.equal(s.save.gold,gold);
 assert.equal(f.allies.yunara.hp,f.allies.yunara.maxHp);assert.equal(e.getNpcDialogue('atakhan_xinzhao'),null);
 assert.equal(defeat.mock.callCount(),0);assert.equal(revive.mock.callCount(),0);assert.equal(e.skipFinalCutscene(),false);
}));

test('postTalk faces the actual speaker and revival and petal sound fire once',t=>withGame((e,s)=>{
 const petals=t.mock.method(soundFX,'playCinematicPetals',()=>{}),revive=t.mock.method(soundFX,'playCinematicRevive',()=>{});
 const f=startFight(e,s);killPlayer(s,f);advance(e,3);
 advance(e,SCENE.farewellEnd-.06-f.sceneAge);assert.equal(petals.mock.callCount(),0);
 advance(e,.12);assert.equal(petals.mock.callCount(),1);
 advance(e,SCENE.reviveEnd+3-f.sceneAge);
 const side=s.player.x+s.player.w/2>1690?-1:1;
 assert.equal(s.player.facing,side);
 advance(e,SCENE.reviveEnd+6-f.sceneAge);
 assert.equal(s.player.facing,-side);assert.equal(petals.mock.callCount(),1);assert.equal(revive.mock.callCount(),1);
}));

test('Atakhan growls regularly through farewell and reveal, roars during summon and is silent after R or skip',t=>withGame((e,s)=>{
 const cue=t.mock.method(soundFX,'playAtakhanSfx',()=>true);
 const f=startFight(e,s);killPlayer(s,f);advance(e,3);assert.equal(f.phase,'reveal');
 const count=(key:string)=>cue.mock.calls.filter(c=>c.arguments[0]===key).length;
 const already=SCENE.bossGrowls.filter(at=>at<=f.sceneAge).length;
 assert.equal(count('growl'),already);
 for(const at of SCENE.bossGrowls.filter(at=>at>f.sceneAge)){
  advance(e,at+.04-f.sceneAge);
  assert.equal(count('growl'),SCENE.bossGrowls.filter(t=>t<=f.sceneAge).length);
 }
 assert.equal(count('growl'),6);assert.equal(count('roar'),1);
 advance(e,SCENE.end+.1-f.sceneAge);assert.equal(count('growl'),6);assert.equal(count('roar'),1);
}));
