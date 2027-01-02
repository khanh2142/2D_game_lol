import {ACTIVE_CHAMPIONS} from '../src/game/championAvailability';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createElement,type ComponentProps} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {TitleScreen} from '../src/components/TitleScreen';
import {PracticeSetup} from '../src/components/PracticeSetup';
import {GameModals} from '../src/components/GameModals';
import {GameHud} from '../src/components/GameHud';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {createInitialSave,loadSaveData,writeSaveData} from '../src/game/save';
import {resolvePracticeConfig,PRACTICE_DEFAULT_CONFIG,changePracticeGear,legalPracticeGear,PRACTICE_RESULT_DELAY} from '../src/game/systems/practiceMode';
import {getNearbyInteraction,handleEnemyDeath,hideDevCombatNpcs,tryInteract} from '../src/game/systems/quests';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
import {equippedGearIds,gearCount,IONIA_EQUIPMENT_CAPACITY} from '../src/game/systems/ioniaGear';
import {CHAMPION_NAMES} from '../src/game/worldData';
import {computeChampionStats,damagePlayer,damageEnemy} from '../src/game/systems/combat';

function withEngine(run:(e:any,s:any,stored:Map<string,string>)=>void){
 const before={window:globalThis.window,Image:globalThis.Image,localStorage:globalThis.localStorage};
 const stored=new Map<string,string>(),noop=()=>{},muted=soundFX.isMuted();
 Object.defineProperty(globalThis,'localStorage',{configurable:true,writable:true,value:{getItem:(k:string)=>stored.get(k)??null,setItem:(k:string,v:string)=>stored.set(k,v),removeItem:(k:string)=>stored.delete(k)}});
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop,matchMedia:()=>({matches:false})},Image:class{}});
 soundFX.setMuted(true);
 const save=createInitialSave();save.gold=12345;save.level=22;writeSaveData(save);
 const e:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,
  {onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{run(e,e.state,stored);}finally{e.destroy();soundFX.setMuted(muted);Object.assign(globalThis,before);}
}
test('practice config validates level, one footwear slot, six general slots, and custom stackable items',()=>{
 const cfg=resolvePracticeConfig({...PRACTICE_DEFAULT_CONFIG,level:30});
 assert.equal(equippedGearIds(cfg.player.gear).length,IONIA_EQUIPMENT_CAPACITY);assert.equal(equippedGearIds(cfg.opponent.gear).length,IONIA_EQUIPMENT_CAPACITY);
 const invalid=legalPracticeGear({longSword:99,mejai:true,bootsSilver:true,bootsImmortal:true},30);
 assert.equal(equippedGearIds(invalid).length<=IONIA_EQUIPMENT_CAPACITY,true);
 assert.equal(Object.keys(legalPracticeGear({mejai:true,longSword:2},1)).length,0);
 let g=changePracticeGear({},'longSword',30);g=changePracticeGear(g,'longSword',30);assert.equal(gearCount(g,'longSword'),2);
 g=changePracticeGear(g,'longSword',30,true);assert.equal(gearCount(g,'longSword'),1);
 g=changePracticeGear(g,'bootsSilver',30);g=changePracticeGear(g,'bootsImmortal',30);assert.equal(g.bootsSilver,undefined);assert.equal(g.bootsImmortal,true);
});
test('practice enters one isolated champion duel, hides NPCs and locks Dev, portals, and bag mutations',()=>withEngine((e,s,stored)=>{
 const before=[...stored];
 const config=resolvePracticeConfig({level:30,player:{champion:'karma',preset:'custom',gear:{mejai:true}},opponent:{champion:'irelia',preset:'custom',gear:{eclipse:true,doranBlade:true,bootsImmortal:true}}});
 e.startPracticeMode(config);
 assert.equal(s.dev.practice.player.champion,'karma');assert.equal(s.dev.isDevMode,true);assert.equal(s.dev.panelOpen,false);
 assert.equal(s.dev.enemyAiActive,true);assert.equal(s.dev.godMode,false);assert.equal(s.dev.noCooldown,false);
 assert.equal(s.getChampion(),'karma');assert.equal(s.enemies.length,1);assert.equal(s.enemies[0].bot.champion,'irelia');
 assert.deepEqual(s.enemies[0].bot.devGear.gear,config.opponent.gear);
 assert.equal(s.save.mejaiStacks,25);assert.equal(s.player.maxHp,computeChampionStats(30,'karma',config.player.gear,0,25).maxHp);
 assert.equal(s.save.hpPotions,0);assert.equal(s.save.manaPotions,0);assert.equal(s.enemies[0].bot.hpPotions,0);
 assert.deepEqual(s.save.ioniaGearStored,{});
 assert.equal(hideDevCombatNpcs(s),true);assert.deepEqual(getNearbyInteraction(s),{prompt:null,npcId:null});
 assert.equal(e.travelToRegion('ionia_forest'),false);
 tryInteract(s);assert.equal(s.save.currentRegion,'ionia_village');
 e.setDevConfig({level:99,godMode:true,noCooldown:true,enemyAiActive:false});
 e.setDevPanelOpen(true);e.selectDevUnit('yasuo');e.spawnDevSelectedEnemy();e.clearDevEnemies();
 assert.equal(s.save.level,30);assert.equal(s.dev.godMode,false);assert.equal(s.dev.enemyAiActive,true);assert.equal(s.dev.panelOpen,false);assert.equal(s.getChampion(),'karma');assert.equal(s.enemies.length,1);
 assert.equal(e.actOnBag('mejai','unequip').ok,false);
 s.persistSave();assert.deepEqual([...stored],before);
 const snapshot=buildHudSnapshot(s);assert.equal(snapshot.isPracticeMode,true);assert.equal(snapshot.practiceOpponent,'irelia');
 handleEnemyDeath(s,s.enemies[0]);assert.equal(s.gameState,'PLAYING'); e.update(PRACTICE_RESULT_DELAY);assert.equal(s.gameState,'VICTORY');assert.equal(hideDevCombatNpcs(s),true);
 assert.deepEqual([...stored],before);
 e.respawnInVillage();assert.equal(s.gameState,'PLAYING');assert.equal(s.enemies.length,1);assert.equal(s.enemies[0].dead,false);assert.equal(s.save.mejaiStacks,25);assert.equal(s.player.hp,s.player.maxHp);
 s.player.hp=0;e.setGameState('GAME_OVER');assert.equal(s.save.mejaiStacks,12);
 e.respawnInVillage();assert.equal(s.save.mejaiStacks,25);assert.equal(s.gameState,'PLAYING');
 e.setGameState('TITLE_MENU');assert.equal(s.dev.practice,undefined);assert.equal(s.dev.isDevMode,false);
 assert.equal(loadSaveData()?.gold,12345);assert.equal(loadSaveData()?.level,22);assert.deepEqual([...stored],before);
 e.startDevMode();assert.equal(s.dev.practice,undefined);assert.equal(s.dev.panelOpen,true);
}));
test('practice title exposes player-facing menu and only discreet icon for Dev; setup offers both sides and three presets',()=>{
 const title=renderToStaticMarkup(createElement(TitleScreen,{existingSave:null,muted:true} as ComponentProps<typeof TitleScreen>));
 assert.match(title,/>Luyện Tập<\/button>/);assert.doesNotMatch(title,/>Chế Độ Dev<\/button>/);assert.match(title,/data-title-dev-icon=""[^>]*aria-label="Dev"/);
 const html=renderToStaticMarkup(createElement(PracticeSetup,{onStart:()=>{},onClose:()=>{}}));
 assert.equal((html.match(/data-practice-champion=/g)||[]).length,ACTIVE_CHAMPIONS.length*2);
 assert.equal((html.match(/data-practice-preset=/g)||[]).length,6);
 assert.doesNotMatch(html,/data-practice-champion="zed"/);
 assert.match(html,/aria-label="Cấp độ chung"[^>]*value="30"/);
});
test('practice HUD lacks map/potions/dev panel, outcome is the practice rematch instead of campaign victory',()=>withEngine((e,s)=>{
 e.startPracticeMode(PRACTICE_DEFAULT_CONFIG);const hud=buildHudSnapshot(s);
 const html=renderToStaticMarkup(createElement(GameHud,{hud} as ComponentProps<typeof GameHud>));
 assert.doesNotMatch(html,/Bản đồ Runeterra \(M\)/);assert.doesNotMatch(html,/data-quest-badge/);
 const result=renderToStaticMarkup(createElement(GameModals,{hud,gameState:'VICTORY',activeModal:null} as ComponentProps<typeof GameModals>));
 assert.match(result,/data-practice-result="win"/);assert.match(result,/data-practice-combat-recap/);assert.match(result,/<details data-practice-combat-log/);assert.match(result,/Chi tiết giao tranh/);assert.match(result,/>Đấu lại<\/button>/);assert.doesNotMatch(result,/Chinh Phục Runeterra/);
}));

test('practice victory waits 1.2 seconds, preserves finishing pose and freezes damage/input before result',()=>withEngine((e,s)=>{
 e.startPracticeMode(PRACTICE_DEFAULT_CONFIG);const bot=s.enemies[0],p=s.player;
 damageEnemy(s,bot,1e7,false,true,'Q','skill','true',x=>handleEnemyDeath(s,x));
 assert.equal(bot.dead,true);assert.notEqual(bot.practiceDefeatedAt,undefined);assert.equal(s.gameState,'PLAYING');
 const hp=p.hp,logs=s.dev.damageLogs.length,cd=p.cdQ;
 e.triggerSkillFromUi('Q');assert.equal(p.cdQ,cd);assert.equal(damagePlayer(s,1e7,'skill','late','normal','true'),null);
 e.setGameState('PAUSED');assert.equal(s.gameState,'PLAYING');
 e.update(1);assert.equal(s.gameState,'PLAYING');assert.equal(p.hp,hp);assert.equal(s.dev.damageLogs.length,logs);
 e.update(.2);assert.equal(s.gameState,'VICTORY');
 e.respawnInVillage();assert.equal(s.dev.practiceEnding,undefined);assert.equal(s.enemies[0].dead,false);assert.equal(s.dev.damageLogs.length,0);
}));
test('practice defeat shows death pose before result and rejects late attacks',()=>withEngine((e,s)=>{
 e.startPracticeMode(PRACTICE_DEFAULT_CONFIG);const bot=s.enemies[0],p=s.player; p.invulnTimer=0;
 damagePlayer(s,1e7,'skill','Bot R','normal','true');assert.equal(p.hp,0);
 const hp=bot.hp,logs=s.dev.damageLogs.length;assert.equal(damageEnemy(s,bot,1e7,false,true,'late','skill','true',x=>handleEnemyDeath(s,x)),0);
 assert.equal(bot.hp,hp);assert.equal(s.dev.damageLogs.length,logs);
 // Advance through hitstop and normal render ticks, not a synthetic direct popup call.
 for(let i=0;i<54;i++)e.update(1/60);assert.equal(s.gameState,'PLAYING');assert.ok(p.defeatTimer>0);
 for(let i=0;i<40&&s.gameState==='PLAYING';i++)e.update(1/60);assert.equal(s.gameState,'GAME_OVER');
 const html=renderToStaticMarkup(createElement(GameModals,{hud:buildHudSnapshot(s),gameState:'GAME_OVER',activeModal:null} as ComponentProps<typeof GameModals>));
 assert.match(html,/data-practice-combat-recap/);assert.match(html,/<details data-practice-combat-log/);assert.match(html,/data-dev-log-id/);
}));

import {soloPlayerVitals,drawSoloPlayerVitals} from '../src/game/systems/soloOverheadVitals';
import {YONE_COOLDOWNS} from '../src/game/yone';
import {BOT_MOVES} from '../src/game/championBot';
import {tryCastYoneSkill} from '../src/game/champions/yoneCombat';
test('Solo player overhead vitals are live health, resource and shields, off outside champion duel',()=>withEngine((e,s)=>{
 assert.equal(soloPlayerVitals(s),undefined);
 e.startPracticeMode({level:30,player:{champion:'karma',preset:'none',gear:{}},opponent:{champion:'yone',preset:'none',gear:{}}});
 const p=s.player;p.hp=p.maxHp*.5;p.resource.current=p.resource.max*.25;s.yone.shield=100;
 const v=soloPlayerVitals(s);assert.ok(v);assert.equal(v.hp,p.hp);assert.equal(v.maxHp,p.maxHp);assert.equal(v.shield,100);assert.equal(v.resource?.kind,'mana');assert.equal(v.resource?.current,p.resource.current);
 e.startPracticeMode({level:30,player:{champion:'yone',preset:'none',gear:{}},opponent:{champion:'karma',preset:'none',gear:{}}});
 assert.equal(soloPlayerVitals(s)?.resource,undefined);
 e.startDevMode();e.selectDevUnit('shen');e.selectDevUnit('yone_bot');assert.equal(soloPlayerVitals(s)?.resource?.kind,'energy');
 e.selectDevUnit('dummy');assert.equal(soloPlayerVitals(s),undefined);
}));
test('Solo overhead bars: same 48×5 size, accurate HP/shield and MP, no MP for resource-less champion, follows head',()=>{
 const fills:{color:string;rect:number[]}[]=[];const ctx:any={fillStyle:'',save:()=>{},restore:()=>{},fillRect(...rect:number[]){fills.push({color:this.fillStyle,rect});}};
 const body={x:100,y:200,w:40,hp:50};
 drawSoloPlayerVitals(ctx,body,{hp:50,maxHp:100,shield:25,resource:{kind:'mana',current:25,max:100}},'karma',10);
 assert.ok(fills.some(x=>x.color==='#22c55e'&&x.rect.join(',')==='96,194,24,4'));
 assert.ok(fills.some(x=>x.color==='#38bdf8'&&x.rect.join(',')==='96,201,12,5'));
 assert.ok(fills.some(x=>x.color==='#f8fafc'&&x.rect.join(',')==='96,198,12,1'));
 fills.length=0;drawSoloPlayerVitals(ctx,body,{hp:50,maxHp:100,shield:0},'yone');
 assert.equal(fills.length,2);assert.equal(fills[1].rect.join(','),'96,184,24,5');
 fills.length=0;drawSoloPlayerVitals(ctx,{...body,hp:0},{hp:0,maxHp:100,shield:0},'yone');assert.equal(fills.length,0);
});
test('Yone and Yasuo R have 16 second base cooldown for player and bot',()=>withEngine((e,s)=>{
 e.startPracticeMode({level:30,player:{champion:'yone',preset:'none',gear:{}},opponent:{champion:'yone',preset:'none',gear:{}}});
 assert.equal(YONE_COOLDOWNS.R,16);assert.equal(BOT_MOVES.yone.r?.cooldown,16);assert.equal(BOT_MOVES.yasuo.r?.cooldown,16);assert.equal(s.player.maxCdR,16);
 s.player.cdR=0;s.player.onGround=true;tryCastYoneSkill(s,'R');assert.equal(s.player.cdR,16);
}));

import {getChampionQCooldown} from '../src/game/championData';
import {damageAfterResistance} from '../src/game/systems/damageMath';
import {triggerShenPassive} from '../src/game/champions/shenKit';
test('Shen P uses 25 + 4% HP, without changing passive cooldown or duration',()=>{
 const state:any={shenPassiveCd:0};const grants:number[][]=[];
 triggerShenPassive(state,2000,(amount,seconds)=>grants.push([amount,seconds]));
 assert.deepEqual(grants,[[105,2]]);assert.equal(state.shenPassiveCd,10);
 triggerShenPassive(state,2000,(amount,seconds)=>grants.push([amount,seconds]));assert.equal(grants.length,1);
});
test('Yasuo Q1/Q2 scale with real attack speed and have a hard cooldown floor',()=>withEngine((e,s)=>{
 e.startPracticeMode({level:30,player:{champion:'yasuo',preset:'none',gear:{}},opponent:{champion:'yasuo',preset:'none',gear:{}}});
 assert.ok(getChampionQCooldown('yasuo',30)<1.25);
 assert.equal(getChampionQCooldown('yasuo',30,{},2),.65);
 s.save.ioniaGear={dagger:6,caulfield:true};
 const expected=getChampionQCooldown('yasuo',30,s.save.ioniaGear);
 assert.ok(expected<getChampionQCooldown('yasuo',30));
 s.dev.panelOpen=false;s.dev.noCooldown=false;s.player.cdQ=0;
 e.triggerSkillFromUi('Q');assert.equal(s.player.cdQ,expected);
 assert.equal(buildHudSnapshot(s).cdQ,expected);
 e.updateCooldowns(.1);assert.ok(Math.abs(s.player.cdQ-(expected-.1))<1e-8);
 s.player.cdQ=0;s.player.qStacks=2;s.player.qStackTimer=8;
 e.triggerSkillFromUi('Q');assert.equal(s.player.cdQ,1.25);
 assert.equal(s.player.yasuoQAttackSpeedCooldown,false);
}));
test('Yasuo armor penetration affects physical armor rather than crit or magic; both HUD timers display',()=>withEngine((e,s)=>{
 e.startPracticeMode({level:30,player:{champion:'yasuo',preset:'none',gear:{}},opponent:{champion:'yasuo',preset:'none',gear:{}}});
 const p=s.player,b=s.enemies[0],bot=b.bot;
 s.dev.panelOpen=false;s.dev.godMode=false;p.invulnTimer=0;
 b.x=p.x+75;b.armor=100;b.magicResist=100;
 const hit=(kind:'physical'|'magic')=>{b.hp=b.maxHp;bot.shield=0;bot.shieldTimer=0;bot.passiveCd=99;b.resource.current=0;return damageEnemy(s,b,100,false,false,'Test','skill',kind,undefined,false,{allowRandomCrit:false});};
 assert.equal(hit('physical'),damageAfterResistance(100,100));
 p.armorPenTimer=5;bot.armorPenTimer=4;
 assert.equal(hit('physical'),damageAfterResistance(100,80));
 assert.equal(hit('magic'),damageAfterResistance(100,100));
 const hud=buildHudSnapshot(s);
 assert.equal(hud.yasuoArmorPenRemaining,5);assert.equal(hud.activeBoss?.yasuoArmorPenRemaining,4);
 const html=renderToStaticMarkup(createElement(GameHud,{hud} as ComponentProps<typeof GameHud>));
 assert.ok((html.match(/data-skill-buff="yasuo-r-armor-pen"/g)??[]).length>=2);
 assert.match(html,/data-skill-buff="yasuo-r-armor-pen"[\s\S]*?data-status-countdown=""[^>]*>4,0<\/span>/);
 assert.match(html,/data-skill-buff="yasuo-r-armor-pen"[\s\S]*?data-status-countdown=""[^>]*>5,0<\/span>/);
 e.updateCooldowns(5);assert.equal(buildHudSnapshot(s).yasuoArmorPenRemaining,0);
}));

test('Zed is hidden from practice and Dev selection while legacy campaign save stays intact',()=>withEngine((e,s)=>{
 const cfg=resolvePracticeConfig({level:30,player:{champion:'zed',preset:'none',gear:{}},opponent:{champion:'zed',preset:'none',gear:{}}});
 assert.equal(cfg.player.champion,'yasuo');assert.equal(cfg.opponent.champion,'irelia');
 s.save.campaignChampion='zed';s.save.metChampions=['zed'];assert.equal(s.getChampion(),'yasuo');assert.equal(s.save.campaignChampion,'zed');
 e.startDevMode();e.selectAvailableDevUnit('zed');assert.equal(s.getChampion(),'yasuo');
 e.selectAvailableDevUnit('zed_bot');assert.ok(!s.enemies.some((x:any)=>x.bot?.champion==='zed'));
 e.selectAvailableDevUnit('irelia');assert.equal(s.getChampion(),'irelia');
}));

test('practice result has reselect on win/loss, opens original configuration and restarts without leaving the duel',()=>withEngine((e,s,stored)=>{
 const saveBefore=[...stored];
 const config:import('../src/game/systems/practiceMode').PracticeConfig={level:27,player:{champion:'irelia',preset:'custom',gear:{ruinedKing:true,bootsImmortal:true}},opponent:{champion:'shen',preset:'high',gear:{}}};
 e.startPracticeMode(config);
 for(const state of ['VICTORY','GAME_OVER','PAUSED'] as const){
  e.setGameState(state);
  const html=renderToStaticMarkup(createElement(GameModals,{hud:buildHudSnapshot(s),gameState:state,activeModal:null,onChoosePractice:()=>{}} as ComponentProps<typeof GameModals>));
  assert.equal(html.includes('data-practice-reselect=""'),state!=='PAUSED');
  assert.match(html,/>Đấu lại<\/button>/);
 }
 e.setGameState('VICTORY');
 const prior=e.getPracticeConfig();assert.equal(prior.level,27);assert.equal(prior.player.champion,'irelia');assert.equal(prior.opponent.champion,'shen');assert.equal(prior.player.gear.ruinedKing,true);
 const html=renderToStaticMarkup(createElement(PracticeSetup,{initialConfig:prior,onStart:()=>{},onClose:()=>{}}));
 assert.match(html,/aria-label="Cấp độ chung"[^>]*value="27"/);
 assert.match(html,/data-practice-champion="irelia"[^>]*aria-label="Bạn: Irelia"[^>]*aria-pressed="true"/);
 assert.match(html,/data-practice-champion="shen"[^>]*aria-label="Bot: Shen"[^>]*aria-pressed="true"/);
 prior.player.gear.ruinedKing=false;assert.equal(e.getPracticeConfig().player.gear.ruinedKing,true,'setup edits a clone, not the previous round');
 assert.equal(s.gameState,'VICTORY');
 e.startPracticeMode({...prior,level:30,player:{champion:'yunara',preset:'none',gear:{}},opponent:{champion:'zaahen',preset:'none',gear:{}}});
 assert.equal(s.gameState,'PLAYING');assert.equal(s.getChampion(),'yunara');assert.equal(s.enemies[0].bot.champion,'zaahen');
 assert.equal(s.player.hp,s.player.maxHp);assert.equal(s.dev.damageLogs.length,0);assert.deepEqual([...stored],saveBefore);
}));

test('death cam only exposes recording after outcome and clears on rematch without changing campaign save or combat result',()=>withEngine((e,s,stored)=>{
 const initial=[...stored];
 e.startPracticeMode(PRACTICE_DEFAULT_CONFIG);
 const source={width:640,height:360} as HTMLCanvasElement;
 const mockFrame=()=>({width:0,height:0,getContext:()=>({drawImage:()=>{}})} as unknown as HTMLCanvasElement);
 e.practiceReplay.makeCanvas=mockFrame;
 for(let i=0;i<12;i++){e.practiceReplay.advance(.1);e.practiceReplay.capture(source);}
 assert.equal(e.getPracticeReplay().length,0);
 const bot=s.enemies[0];damageEnemy(s,bot,1e7,false,true,'Q','skill','true',x=>handleEnemyDeath(s,x));
 e.update(PRACTICE_RESULT_DELAY);assert.equal(s.gameState,'VICTORY');
 const hp=s.player.hp,logs=s.dev.damageLogs.length;
 assert.equal(e.getPracticeReplay().length,12);
 const html=renderToStaticMarkup(createElement(GameModals,{hud:buildHudSnapshot(s),gameState:'VICTORY',activeModal:null,getPracticeReplay:()=>e.getPracticeReplay()} as ComponentProps<typeof GameModals>));
 assert.match(html,/data-practice-death-cam/);
 assert.equal(s.player.hp,hp);assert.equal(s.dev.damageLogs.length,logs);assert.deepEqual([...stored],initial);
 e.respawnInVillage();assert.equal(e.getPracticeReplay().length,0);
 assert.equal(e.practiceReplay.snapshot().length,0);assert.equal(s.gameState,'PLAYING');
}));

test('engine animation loop records rendered practice frames, stops at pause/result and forces final pose frame',()=>withEngine((e,s)=>{
 const oldRaf=globalThis.requestAnimationFrame,oldCancel=globalThis.cancelAnimationFrame;
 let tick:FrameRequestCallback|undefined;
 globalThis.requestAnimationFrame=(cb)=>{tick=cb;return 1;};globalThis.cancelAnimationFrame=()=>{};
 try{
  e.practiceReplay.makeCanvas=()=>({width:0,height:0,getContext:()=>({drawImage:()=>{}})} as unknown as HTMLCanvasElement);
  let renders=0;e.render=()=>{renders++;};
  e.startPracticeMode(PRACTICE_DEFAULT_CONFIG);e.startLoop();
  let now=performance.now();const advance=(n:number)=>{for(let i=0;i<n;i++){now+=1000/60;tick!(now);}};
  advance(30);const captured=e.practiceReplay.snapshot().length;
  assert.ok(captured>=5&&captured<=10);assert.equal(renders,30);
  e.setGameState('PAUSED');advance(30);assert.equal(e.practiceReplay.snapshot().length,captured);
  e.setGameState('PLAYING');advance(15);assert.ok(e.practiceReplay.snapshot().length>captured);
  const enemy=s.enemies[0];damageEnemy(s,enemy,1e7,false,true,'Q','skill','true',x=>handleEnemyDeath(s,x));
  for(let i=0;i<100&&s.gameState==='PLAYING';i++)advance(1);
  assert.equal(s.gameState,'VICTORY');const final=e.getPracticeReplay();
  assert.ok(final.length>captured);const end=final.at(-1)!.time;
  advance(30);assert.equal(e.getPracticeReplay().at(-1)!.time,end);
  e.setGameState('TITLE_MENU');assert.equal(e.practiceReplay.snapshot().length,0);
 }finally{e.rafId=null;globalThis.requestAnimationFrame=oldRaf;globalThis.cancelAnimationFrame=oldCancel;}
}));
