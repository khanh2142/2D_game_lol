import {FINAL_ZAAHEN_CINEMATIC as SCENE} from '../src/game/systems/finalAtakhanCinematicTiming';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {DevPanel} from '../src/components/DevPanel';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {DEV_BOSS_SCENARIOS,DEV_FINAL_ATAKHAN_SCENARIO} from '../src/game/systems/devBossScenarios';
import {getCampaignBossSpawnStats,isCampaignBossKind} from '../src/game/systems/encounterBalance';
import {BRIDGE_ATTACK_AT,BRIDGE_FIGHT_X} from '../src/game/systems/bridgeEncounter';
import {BRIDGE_INTEGRITY_MAX,BRIDGE_PHASE_SCENE_SECONDS} from '../src/game/systems/bridgeBossPhases';
import {damageEnemy} from '../src/game/systems/combat';
import {handleEnemyDeath} from '../src/game/systems/quests';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
import {REGIONS} from '../src/game/worldData';
import {ATAKHAN_OUTRO_SEC} from '../src/game/systems/atakhanStory';

function withEngine(run:(engine:any,s:any,storage:Map<string,string>)=>void){
 const windowBefore=globalThis.window,imageBefore=globalThis.Image,storageBefore=globalThis.localStorage,mute=soundFX.isMuted(),noop=()=>{};
 const storage=new Map<string,string>();
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop},Image:class{},localStorage:{getItem:(k:string)=>storage.get(k)??null,setItem:(k:string,v:string)=>storage.set(k,v),removeItem:(k:string)=>storage.delete(k)}});
 soundFX.setMuted(true);
 const engine:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{engine.startNewGame();engine.startDevMode();run(engine,engine.state,storage);}
 finally{engine.destroy();soundFX.setMuted(mute);Object.assign(globalThis,{window:windowBefore,Image:imageBefore,localStorage:storageBefore});}
}
function advance(engine:any,seconds:number){
 for(let i=0;i<Math.ceil(seconds*60);i++)engine.update(1/60);
}
test('Dev reenacts real Cầu Gió intro at level 3, allies, phased HP floors, bridge collapse, retry and no Campaign save writes',()=>withEngine((e,s,storage)=>{
 const campaign=JSON.stringify([...storage]);assert.equal(e.startDevBossScenario('boss_azakana'),true);
 assert.equal(s.save.currentRegion,'ionia_bridge');assert.equal(s.save.level,3);
 assert.equal(s.dev.godMode,false);assert.equal(s.dev.noCooldown,false);assert.equal(s.dev.panelOpen,false);
 const fight=s.bridgeAssist;assert.ok(fight);assert.equal(s.enemies.length,1);assert.equal(fight.enemy.kind,'boss_azakana');
 assert.ok(s.player.x+s.player.w/2>=BRIDGE_FIGHT_X);
 assert.deepEqual(Object.keys(fight.allies),['irelia','shen','karma']);assert.equal(fight.phase,1);
 assert.equal(fight.bridgeIntegrity,BRIDGE_INTEGRITY_MAX);assert.equal(fight.opened,false);
 assert.equal(fight.enemy.maxHp,getCampaignBossSpawnStats('ionia_bridge','boss_azakana',3,s.player.maxHp).hp);
 assert.equal(damageEnemy(s,fight.enemy,9999,false,false),0);
 e.setDevPanelOpen(true);const time=s.time;advance(e,2);assert.equal(s.time,time);
 e.setDevPanelOpen(false);advance(e,BRIDGE_ATTACK_AT+.15);assert.equal(fight.opened,true);
 assert.equal(buildHudSnapshot(s).bridgeEncounter?.phase,1);
 const hit=()=>damageEnemy(s,fight.enemy,fight.enemy.maxHp*10,false,false,'Test','skill','true',x=>handleEnemyDeath(s,x));
 hit();advance(e,.25);assert.equal(fight.phase,2);assert.ok(fight.phaseScene);
 advance(e,BRIDGE_PHASE_SCENE_SECONDS+.25);
 hit();advance(e,.25);assert.equal(fight.phase,3);assert.ok(fight.phaseScene);
 advance(e,BRIDGE_PHASE_SCENE_SECONDS+.25);
 hit();assert.equal(fight.enemy.dead,true);advance(e,ATAKHAN_OUTRO_SEC+.3);
 assert.equal(s.dev.bossScenarioCompleted,true);assert.equal(s.save.trialCards??0,0);assert.equal(s.save.bridgeAtakhanPendingRewardLevel,undefined);
 assert.equal(JSON.stringify([...storage]),campaign);
 e.startDevBossScenario('boss_azakana');assert.notEqual(s.bridgeAssist,fight);assert.equal(s.bridgeAssist.phase,1);assert.equal(s.dev.bossScenarioCompleted,false);
 advance(e,BRIDGE_ATTACK_AT+.15);s.bridgeAssist.bridgeIntegrity=.001;advance(e,.1);assert.ok(s.bridgeAssist.collapse);
 advance(e,1.4);assert.equal(s.gameState,'GAME_OVER');
 e.respawnInVillage();assert.equal(s.gameState,'PLAYING');assert.equal(s.save.currentRegion,'ionia_bridge');assert.equal(s.bridgeAssist.phase,1);assert.equal(s.player.hp,s.player.maxHp);
 assert.equal(JSON.stringify([...storage]),campaign);
 e.leaveDevBossScenario();assert.equal(s.save.currentRegion,'ionia_village');assert.equal(s.dev.bossScenarioId,undefined);
 assert.equal(JSON.stringify([...storage]),campaign);
}));

test('every authored boss has a scenario at its real map spawn with campaign-scaled stats and no generic mobs',()=>withEngine((e,s,storage)=>{
 const original=JSON.stringify([...storage]);
 const ids=DEV_BOSS_SCENARIOS.map(x=>x.id);assert.equal(new Set(ids).size,ids.length);assert.ok(ids.length>=13);
 for(const scenario of DEV_BOSS_SCENARIOS.filter(x=>x.spawnIndex>=0)){
  assert.ok(e.startDevBossScenario(scenario.id),scenario.id);
  const map=REGIONS[scenario.regionId],spawn=map.spawns[scenario.spawnIndex],boss=s.enemies[0];
  assert.equal(s.save.currentRegion,scenario.regionId);assert.equal(s.save.level,scenario.recommendedLevel);
  assert.equal(s.enemies.length,1);assert.equal(boss.kind,scenario.id);assert.equal(boss.x+boss.w/2,spawn.x);assert.equal(boss.y+boss.h,spawn.y);
  assert.ok(isCampaignBossKind(spawn.kind));
  assert.equal(boss.maxHp,getCampaignBossSpawnStats(map.id,spawn.kind,s.save.level,s.player.maxHp).hp);
  assert.ok(map.platforms.some(p=>s.player.x>=p.x&&s.player.x+s.player.w<=p.x+p.w&&s.player.y+s.player.h===p.y));
  assert.equal(e.travelToRegion('ionia_village'),false);
  handleEnemyDeath(s,boss);advance(e,.1);assert.equal(s.dev.bossScenarioCompleted,true);
  e.startDevBossScenario(scenario.id);assert.equal(s.enemies.length,1);assert.equal(s.enemies[0].dead,false);
  assert.equal(s.dev.bossScenarioCompleted,false);assert.equal(JSON.stringify([...storage]),original);
 }
 e.setGameState('TITLE_MENU');assert.equal(s.dev.isDevMode,false);assert.equal(s.dev.bossScenarioId,undefined);
 assert.equal(s.save.currentRegion,'wasteland_prologue');assert.equal(s.save.level,1);
}));

test('Dev panel exposes the boss catalog and Atakhan entry alongside generic sandbox tools',()=>withEngine((_e,s)=>{
 const noop=()=>{};
 const html=renderToStaticMarkup(createElement(DevPanel,{hud:buildHudSnapshot(s),onSelectUnit:noop,onStartBossScenario:()=>true,onLeaveBossScenario:noop,onSpawnUnit:noop,onSpawnPracticeLine:noop,onClearUnits:noop,onTriggerAttack:noop,onSelectAnimation:noop,onUpdateConfig:noop,onResetPlayer:noop,onClearLogs:noop,onPanelVisibilityChange:noop,onExitDevMode:noop}));
 assert.doesNotMatch(html,/title="Thoát về Menu Chính"|<span>Thoát<\/span>/);assert.match(html,/aria-label="Thu gọn bảng Dev"/);
 assert.match(html,/Kịch bản Boss/);assert.match(html,/Atakhan · Cầu Gió Ionia/);assert.match(html,/Atakhan – Zaahen/);assert.match(html,/Bắt đầu kịch bản/);
 for(const sc of DEV_BOSS_SCENARIOS)assert.ok(html.includes('value="'+sc.id+'"'));
}));

test('Atakhan – Zaahen optional cutscene entry launches actual final defeat immediately, lets the scene linger, pauses/replays/returns without Campaign writes',()=>withEngine((e,s,storage)=>{
 const campaign=JSON.stringify([...storage]);
 assert.equal(e.startDevBossScenario(DEV_FINAL_ATAKHAN_SCENARIO,true),true);
 const first=s.finalAtakhan;
 assert.ok(first);assert.equal(first.phase,'fall');assert.equal(s.save.currentRegion,'ionia_atakhan_camp');
 assert.equal(s.player.hp,0);assert.equal(s.bridgeAssist,undefined);assert.equal(s.gameState,'PLAYING');
 assert.equal(s.dev.bossScenarioId,DEV_FINAL_ATAKHAN_SCENARIO);assert.equal(s.dev.panelOpen,false);
 assert.equal(s.dev.godMode,false);assert.equal(s.dev.timeScale,1);
 assert.equal(s.enemies.length,1);assert.equal(s.enemies[0],first.enemy);
 assert.deepEqual(first.remainingFalls,['yunara','xinzhao']);assert.equal(first.elapsed,0);
 assert.equal(e.travelToRegion('ionia_village'),false);
 advance(e,2.3);assert.equal(first.phase,'reveal');assert.equal(first.revealCount,1);
 e.setDevPanelOpen(true);const age=first.sceneAge;advance(e,10);assert.equal(first.sceneAge,age);
 e.setDevPanelOpen(false);advance(e,4);assert.equal(first.phase,'reveal','two lines and R have not completed');assert.equal(first.enemy.dead,false);
 advance(e,SCENE.impact+.1-first.sceneAge);assert.equal(first.phase,'reveal');assert.equal(first.enemy.dead,true);assert.equal(first.enemy.hp,0);advance(e,SCENE.end+.1-first.sceneAge);assert.equal(first.phase,'aftermath');assert.equal(s.dev.bossScenarioCompleted,true);assert.equal(s.player.hp,s.player.maxHp);assert.equal(s.gameState,'PLAYING');assert.equal(s.enemies.length,0);
 assert.equal(first.allies.yunara.hp,first.allies.yunara.maxHp);assert.ok(e.getNpcDialogue('atakhan_yunara'));assert.ok(e.getNpcDialogue('atakhan_zaahen'));assert.equal(e.getNpcDialogue('atakhan_xinzhao'),null);
 assert.equal(JSON.stringify([...storage]),campaign);
 e.resetDevPlayerState();const second=s.finalAtakhan;
 assert.notEqual(second,first);assert.equal(second.phase,'fall');assert.equal(second.revealCount,0);assert.equal(s.dev.bossScenarioCompleted,false);
 e.leaveDevBossScenario();assert.equal(s.save.currentRegion,'ionia_village');assert.equal(s.finalAtakhan,undefined);assert.equal(s.dev.bossScenarioId,undefined);assert.equal(s.player.hp,s.player.maxHp);
 assert.equal(JSON.stringify([...storage]),campaign);
}));

test('Atakhan – Zaahen default opens playable beast finale immediately, preserves champion and gear, pauses and replays normal fight',()=>withEngine((e,s,storage)=>{
 const campaign=JSON.stringify([...storage]);
 e.selectDevUnit('irelia');
 s.save.ioniaGear={longSword:1};
 assert.equal(e.startDevBossScenario(DEV_FINAL_ATAKHAN_SCENARIO),true);
 const f=s.finalAtakhan;
 assert.ok(f);assert.equal(f.phase,'fight');assert.equal(f.elapsed,0);
 assert.equal(s.player.hp,s.player.maxHp);assert.equal(s.dev.champion,'irelia');
 assert.equal(s.save.ioniaGear.longSword,1);assert.equal(s.save.level,16);
 assert.equal(s.dev.godMode,false);assert.equal(s.dev.noCooldown,false);assert.equal(s.dev.enemyAiActive,true);
 assert.equal(s.dev.bossScenarioCutsceneOnly,false);assert.equal(s.enemies[0],f.enemy);assert.equal(s.bridgeAssist,undefined);
 assert.ok(f.allies.yunara.hp>0);assert.ok(f.allies.xinzhao.hp>0);
 const noop=()=>{};
 const html=renderToStaticMarkup(createElement(DevPanel,{hud:buildHudSnapshot(s),onSelectUnit:noop,onStartBossScenario:()=>true,onLeaveBossScenario:noop,onSpawnUnit:noop,onSpawnPracticeLine:noop,onClearUnits:noop,onTriggerAttack:noop,onSelectAnimation:noop,onUpdateConfig:noop,onResetPlayer:noop,onClearLogs:noop,onPanelVisibilityChange:noop,onExitDevMode:noop}));
 // The collapsed panel opens on demand; actual button handlers dispatch
 // default start vs explicit cutscene preview, tested through engine above.
 assert.match(html,/Mở Bảng Dev/);
 e.setDevPanelOpen(true);advance(e,1);assert.equal(f.elapsed,0);
 e.setDevPanelOpen(false);advance(e,1);assert.equal(f.phase,'fight');assert.ok(f.elapsed>.9);
 e.resetDevPlayerState();assert.notEqual(s.finalAtakhan,f);assert.equal(s.finalAtakhan.phase,'fight');
 assert.equal(e.startDevBossScenario(DEV_FINAL_ATAKHAN_SCENARIO,true),true);assert.equal(s.finalAtakhan.phase,'fall');
 assert.equal(e.startDevBossScenario(DEV_FINAL_ATAKHAN_SCENARIO),true);assert.equal(s.finalAtakhan.phase,'fight');
 e.leaveDevBossScenario();assert.equal(s.dev.bossScenarioCutsceneOnly,undefined);assert.equal(s.finalAtakhan,undefined);
 assert.equal(JSON.stringify([...storage]),campaign);
}));
