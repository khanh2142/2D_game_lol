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
import {resolvePracticeConfig,PRACTICE_DEFAULT_CONFIG,changePracticeGear,legalPracticeGear} from '../src/game/systems/practiceMode';
import {getNearbyInteraction,handleEnemyDeath,hideDevCombatNpcs,tryInteract} from '../src/game/systems/quests';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
import {equippedGearIds,gearCount} from '../src/game/systems/ioniaGear';
import {computeChampionStats} from '../src/game/systems/combat';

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
test('practice config validates level, one footwear slot, five general slots, and custom stackable items',()=>{
 const cfg=resolvePracticeConfig({...PRACTICE_DEFAULT_CONFIG,level:30});
 assert.equal(equippedGearIds(cfg.player.gear).length,6);assert.equal(equippedGearIds(cfg.opponent.gear).length,6);
 const invalid=legalPracticeGear({longSword:99,mejai:true,bootsSilver:true,bootsImmortal:true},30);
 assert.equal(equippedGearIds(invalid).length<=6,true);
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
 handleEnemyDeath(s,s.enemies[0]);assert.equal(s.gameState,'VICTORY');assert.equal(hideDevCombatNpcs(s),true);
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
 assert.equal((html.match(/data-practice-champion=/g)||[]).length,12);
 assert.equal((html.match(/data-practice-preset=/g)||[]).length,6);
 assert.match(html,/aria-label="Cấp độ chung"[^>]*value="30"/);
});
test('practice HUD lacks map/potions/dev panel, outcome is the practice rematch instead of campaign victory',()=>withEngine((e,s)=>{
 e.startPracticeMode(PRACTICE_DEFAULT_CONFIG);const hud=buildHudSnapshot(s);
 const html=renderToStaticMarkup(createElement(GameHud,{hud} as ComponentProps<typeof GameHud>));
 assert.doesNotMatch(html,/Bản đồ Runeterra \(M\)/);assert.doesNotMatch(html,/data-quest-badge/);
 const result=renderToStaticMarkup(createElement(GameModals,{hud,gameState:'VICTORY',activeModal:null} as ComponentProps<typeof GameModals>));
 assert.match(result,/data-practice-result="win"/);assert.match(result,/>Đấu lại<\/button>/);assert.doesNotMatch(result,/Chinh Phục Runeterra/);
}));
