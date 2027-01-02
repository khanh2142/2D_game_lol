import {applyGrievousWounds,grievousRemaining,grievousSource} from '../src/game/systems/grievousWounds';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS,ENEMY_TEMPLATES} from '../src/game/worldData';
import {damageDevBotPlayer,damageEnemy,computeChampionStats} from '../src/game/systems/combat';
import {botGearDefense,botMoveSpeed,botCrowdControlScale,botJumpSpeedScale,botSkillCooldownScale,tickBotManaGear,createDevBotGear} from '../src/game/systems/devBotGear';
import {ioniaGearBonus,equippedGearCount} from '../src/game/systems/ioniaGear';
import {updateChampionBot} from '../src/game/champions/championBotRunner';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
import {GameHud,statusEffectGearIds} from '../src/components/GameHud';
import {DevPanel,devEnemyAvatar,ENEMY_UNIT_ORDER} from '../src/components/DevPanel';
import {existsSync,readFileSync} from 'node:fs';
import {IONIA_GEAR,gearCount,equippedGearIds,IONIA_GEAR_IDS,isStackableGear,ownedGearCount,QUICK_ITEM_CAPACITY,IONIA_EQUIPMENT_CAPACITY} from '../src/game/systems/ioniaGear';
import {GameModals} from '../src/components/GameModals';
import {createChampionBot} from '../src/game/championBot';
function withEngine(fn:(engine:any,s:any)=>void){
 const old={window:globalThis.window,Image:globalThis.Image},muted=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop,matchMedia:()=>({matches:false})},Image:class{}});soundFX.setMuted(true);
 const eng:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{eng.startDevMode();fn(eng,eng.state);}finally{eng.destroy();soundFX.setMuted(muted);Object.assign(globalThis,old);}
}
const spawn=(eng:any,s:any,id:string)=>{eng.selectDevUnit(id+'_bot');s.dev.panelOpen=false;return s.enemies.find((e:any)=>e.bot)};
test('all five Dev champion bots equip legal distinct builds with own stats and 99 HP / mana stock',()=>withEngine((eng,s)=>{
 for(const champ of ['yasuo','yone','irelia','shen','karma'] as const){
  const e=spawn(eng,s,champ),g=e.bot.devGear.gear,base=computeChampionStats(s.save.level,champ),bonus=ioniaGearBonus(g);
  assert.equal(equippedGearCount(g),3);assert.equal(e.hp,base.maxHp+bonus.maxHp);assert.equal(e.atk,Math.round(base.attack*.84)+bonus.attack);assert.equal(e.magicPower,base.magicPower+bonus.magicPower);
  assert.equal(e.bot.hpPotions,99);assert.equal(e.bot.devGear.mpPotions,champ==='karma'||champ==='irelia'?99:0);
  assert.equal(botMoveSpeed(e),ENEMY_TEMPLATES[e.kind as keyof typeof ENEMY_TEMPLATES].speed+25);
  const hud=buildHudSnapshot(s);assert.equal(hud.activeBoss?.devGear?.length,3);assert.equal(hud.activeBoss?.hpPotions,99);
 }
 assert.equal(createChampionBot('karma',30).devGear,undefined,'campaign bot has no dev build');
 assert.deepEqual(createDevBotGear('shen',1).gear,{});
 assert.deepEqual(createDevBotGear('shen',3).gear,{doran:true,boots:true});
}));
test('resets refill bots/player, level change adjusts real bot equipment rather than copying player HP',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('karma');const e=spawn(eng,s,'shen');assert.equal(s.save.hpPotions,99);assert.equal(s.save.manaPotions,99);
 s.save.hpPotions=20;s.save.manaPotions=30;e.bot.hpPotions=1;
 eng.resetDevPlayerState();assert.equal(s.save.hpPotions,99);assert.equal(s.save.manaPotions,99);assert.equal(e.bot.hpPotions,99);
 eng.setDevConfig({level:3});assert.deepEqual(e.bot.devGear.gear,{doran:true,boots:true});assert.equal(e.maxHp,computeChampionStats(3,'shen').maxHp);
 eng.setDevConfig({level:30});assert.equal(e.bot.devGear.gear.doranHelmet,true);assert.equal(e.maxHp,computeChampionStats(30,'shen').maxHp+100);
}));
test('bot hits use actual omnivamp and skill bonus, including shield-absorbed damage',()=>withEngine((eng,s)=>{
 const e=spawn(eng,s,'yasuo');e.hp=e.maxHp-500;
 s.player.invulnTimer=0;s.yone.shield=80;
 const before=e.hp;const dealt=damageDevBotPlayer(s,e,200,'skill',e.name,'normal','physical',false);
 assert.ok(dealt!==null);assert.ok(e.hp>before);
 const yone=spawn(eng,s,'yone');s.player.invulnTimer=0;s.yone.shield=0;s.player.hp=s.player.maxHp;
 const skill=damageDevBotPlayer(s,yone,200,'skill',yone.name,'normal','physical',false);
 s.player.invulnTimer=0;s.yone.shield=0;s.player.hp=s.player.maxHp;
 const basic=damageDevBotPlayer(s,yone,200,'basic',yone.name,'normal','physical',false);
 assert.ok(skill!>basic!);
}));
test('Shen receives Doran shield and helmet resistance; hits accumulate and decay; boots grant CC reduction',()=>withEngine((eng,s)=>{
 const e=spawn(eng,s,'shen');assert.equal(botGearDefense(e,s.time),13);assert.equal(botCrowdControlScale(e),.775);
 e.hp=e.maxHp*.5;s.time=5;
 const hit=()=>damageEnemy(s,e,100,false,false,'test','skill','true',undefined,false,{allowRandomCrit:false,hitAudio:false});
 assert.equal(hit(),80);assert.equal(botGearDefense(e,s.time),13.5);
 s.time+=.5;hit();assert.equal(botGearDefense(e,s.time),14);s.time+=8;assert.equal(botGearDefense(e,s.time),13);
 const irelia=spawn(eng,s,'irelia');assert.equal(botJumpSpeedScale(irelia),1);
 irelia.bot.devGear.gear.bootsImmortal=false;irelia.bot.devGear.gear.bootsSilver=true;assert.ok(Math.abs(botJumpSpeedScale(irelia)**2-1.08)<1e-8);
}));
test('Karma ring restores after five seconds and MP potion ticks six times; cooldown item only reduces skill timer',()=>withEngine((eng,s)=>{
 const e=spawn(eng,s,'karma');e.resource.current=0;s.player.invulnTimer=0;
 damageDevBotPlayer(s,e,100,'skill',e.name,'normal','magic',false);assert.equal(e.bot.devGear.ringRemaining,5);
 tickBotManaGear(e,4.99,false);assert.equal(e.resource.current,0);
 tickBotManaGear(e,.01,false);assert.equal(e.resource.current,3);
 assert.equal(tickBotManaGear(e,.01,true).used,true);assert.equal(e.bot.devGear.mpPotions,98);
 const max=e.resource.max;for(let i=0;i<6;i++)tickBotManaGear(e,1,false);
 assert.ok(Math.abs(e.resource.current-(3+max*.1))<1e-6);
 e.bot.cooldowns.q=10;e.bot.cooldowns.basic=10;s.dev.panelOpen=true;
 updateChampionBot(s,e,e.bot,100/105,true);assert.equal(e.bot.cooldowns.q,9);assert.equal(e.bot.cooldowns.basic,10-100/105);assert.equal(botSkillCooldownScale(e),100/105);
}));
test('Dev player cap rejects buying over 99, can replenish after using one; campaign unaffected',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('karma');const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_arelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});s.enemies=[];
 assert.equal(s.save.hpPotions,99);assert.equal(s.save.manaPotions,99);
 assert.equal(eng.buyPotion('hp').ok,false);assert.equal(eng.buyPotion('mp').ok,false);
 s.save.hpPotions=98;s.save.manaPotions=98;assert.equal(eng.buyPotion('hp').ok,true);assert.equal(eng.buyPotion('mp').ok,true);
 assert.equal(s.save.hpPotions,99);assert.equal(s.save.manaPotions,99);
}));
test('Dev bot equipment and potion counters render in enemy HUD; inventory pagination follows grid',()=>withEngine((eng,s)=>{
 spawn(eng,s,'karma');const hud=buildHudSnapshot(s);
 const html=renderToStaticMarkup(createElement(GameHud,{hud} as any));assert.match(html,/data-dev-bot-gear/);assert.match(html,/Giày Khai Sáng/);
 const inventory=renderToStaticMarkup(createElement(GameModals,{hud,gameState:'PLAYING',activeModal:'PLAYER_STATS'} as any));
 assert.ok(inventory.indexOf('data-bag-grid')<inventory.indexOf('data-bag-page'));assert.match(inventory,/justify-items-center/);assert.match(inventory,/data-bag-grid="true"[^>]*class="grid w-full grid-cols-8 gap-1[^"]*"/);assert.equal([...inventory.matchAll(/data-bag-slot="/g)].length,64);
}));

test('HUD layout puts effects on left, gear on right in rows of at most three',()=>withEngine((eng,s)=>{
 const e=spawn(eng,s,'karma');s.save.ioniaGear={doran:true,scythe:true,bootsGlutton:true};
 const hud=buildHudSnapshot(s);
 hud.activeBoss!.devGear=['doranBlade','doranRing','doran','scythe','darkSeal','bootsGlutton'];
 hud.activeBoss!.hpPotionRegenTimer=4;hud.activeBoss!.hpPotionRegenMaxDuration=6;hud.activeBoss!.mpPotionRegen=3;
 hud.scytheProcGold=3;hud.scytheProcRemaining=1;
 const html=renderToStaticMarkup(createElement(GameHud,{hud} as any));
 for(const side of ['player','enemy']) {
   const row=html.indexOf('data-status-layout="'+side+'"');
   const effects=html.indexOf('data-status-effects="'+side+'"',row);
   const gear=html.indexOf('data-status-items="'+side+'"',effects);
   assert.ok(row>=0&&effects>row&&gear>effects);
   assert.match(html.slice(gear,gear+220),/grid-cols-3/);
 }
 const pg=html.indexOf('data-status-items="player"');
 assert.ok(html.indexOf('data-scythe-status=""')>pg,'proc stays on equipped icon');
 assert.match(html,/Bình máu Poro của địch/);assert.match(html,/Hồi MP trong 6 giây/);
 assert.doesNotMatch(html,/alt="HP"[^>]*>99|alt="MP"[^>]*>99/);
}));

test('Dev bot presets apply immediately and persist across level changes, resets and switches',()=>withEngine((eng,s)=>{
 const e=spawn(eng,s,'shen');assert.equal(s.dev.botGearPreset,'medium');assert.equal(equippedGearCount(e.bot.devGear.gear),3);
 eng.setDevConfig({botGearPreset:'none'});assert.deepEqual(e.bot.devGear.gear,{});assert.equal(e.bot.hpPotions,0);assert.equal(e.maxHp,computeChampionStats(s.save.level,'shen').maxHp);
 eng.setDevConfig({botGearPreset:'high'});assert.equal(e.bot.devGear.gear.knightsVow,true);assert.equal(equippedGearCount(e.bot.devGear.gear),IONIA_EQUIPMENT_CAPACITY);assert.equal(e.bot.hpPotions,99);
 eng.setDevConfig({level:3});assert.deepEqual(e.bot.devGear.gear,{doran:true,boots:true});
 eng.setDevConfig({level:30});assert.equal(e.bot.devGear.gear.knightsVow,true);
 eng.resetDevPlayerState();assert.equal(e.bot.devGear.gear.knightsVow,true);
 const karma=spawn(eng,s,'karma');assert.equal(gearCount(karma.bot.devGear.gear,'demonBook'),0);assert.equal(karma.bot.devGear.gear.mejai,true);assert.equal(karma.bot.devGear.gear.nashorsTooth,true);
 const hud=buildHudSnapshot(s);assert.equal(hud.devBotGearPreset,'high');assert.equal(hud.activeBoss?.devGear?.filter(x=>x==='demonBook').length,0);assert.ok(hud.activeBoss?.devGear?.includes('nashorsTooth'));
 eng.setDevConfig({botGearPreset:'none'});assert.equal(karma.bot.devGear.mpPotions,0);assert.equal(karma.bot.hpPotions,0);assert.equal(equippedGearCount(karma.bot.devGear.gear),0);
 eng.resetDevPlayerState();assert.equal(karma.bot.hpPotions,0);assert.equal(karma.bot.devGear.mpPotions,0);
 eng.setDevConfig({botGearPreset:'medium'});assert.equal(equippedGearCount(karma.bot.devGear.gear),3);
 for(const champion of ['yasuo','yone','zed','shen','karma','irelia'] as const)for(const level of [1,3,10,15,20,30]){
   const high=createDevBotGear(champion,level,'high').gear,ids=equippedGearIds(high);
   assert.ok(ids.length<=IONIA_EQUIPMENT_CAPACITY);assert.ok(ids.every(id=>level>=IONIA_GEAR[id].minLevel));
   assert.ok(ids.filter(id=>IONIA_GEAR[id].slot==='boots').length<=1);
   assert.ok(ids.filter(id=>IONIA_GEAR[id].slot==='starter').length<=1);
   assert.ok(ids.filter(id=>IONIA_GEAR[id].slot==='advanced').length<=1);
   if(level>=20)assert.equal(ids.length,IONIA_EQUIPMENT_CAPACITY);
 }
}));
test('Dev panel renders three gear choices but no manual knock-up R button',()=>withEngine((eng,s)=>{
 spawn(eng,s,'shen');const hud=buildHudSnapshot(s),noop=()=>{};
 const html=renderToStaticMarkup(createElement(DevPanel,{hud,onSelectUnit:noop,onStartBossScenario:()=>false,onLeaveBossScenario:noop,onSpawnUnit:noop,onSpawnPracticeLine:noop,onClearUnits:noop,onTriggerAttack:noop,onSelectAnimation:noop,onUpdateConfig:noop,onResetPlayer:noop,onClearLogs:noop,onPanelVisibilityChange:noop,onExitDevMode:noop}));
 for(const id of ['none','medium','high'])assert.ok(html.includes('data-dev-gear-preset="'+id+'"'));
 assert.doesNotMatch(html,/Hất tung (Test R)/);
}));

test('Dev opponent groups are compact, each supplied avatar resolves to an existing asset',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('shen');const hud=buildHudSnapshot(s),noop=()=>{};
 const html=renderToStaticMarkup(createElement(DevPanel,{hud,onSelectUnit:noop,onStartBossScenario:()=>false,onLeaveBossScenario:noop,onSpawnUnit:noop,onSpawnPracticeLine:noop,onClearUnits:noop,onTriggerAttack:noop,onSelectAnimation:noop,onUpdateConfig:noop,onResetPlayer:noop,onClearLogs:noop,onPanelVisibilityChange:noop,onExitDevMode:noop}));
 assert.doesNotMatch(html,/Thử kỹ năng|Test Chiêu Q|Thử Q<|Thử W</);
 for(const category of ['champion','boss','monster','dummy'])assert.ok(html.includes('data-dev-opponent-group="'+category+'"'));
 for(const kind of ENEMY_UNIT_ORDER){assert.ok(existsSync('public'+devEnemyAvatar(kind).src));assert.equal(html.split('data-dev-opponent="'+kind+'"').length,2);}
}));

test('Dev starts with every item in the bag unequipped and reset refills only missing stock',()=>withEngine((eng,s)=>{
 assert.equal(equippedGearCount(s.save.ioniaGear),0);
 for(const id of IONIA_GEAR_IDS){assert.equal(gearCount(s.save.ioniaGearStored,id),id==='eclipse'?0:isStackableGear(id)?6:1);assert.equal(gearCount(s.save.ioniaGear,id),0);}
 s.enemies=[];s.dev.enemyAiActive=false;
 assert.equal(eng.actOnBag('eclipse','equip').ok,false);assert.equal(eng.actOnBag('longSword','equip').ok,true);
 s.save.ioniaGearStored.longSword=0;s.save.ioniaGearStored.mejai=false;
 eng.resetDevPlayerState();assert.equal(equippedGearCount(s.save.ioniaGear),1);assert.notEqual(s.save.ioniaGear.eclipse,true);assert.notEqual(s.save.ioniaGearStored.eclipse,true);
 assert.equal(ownedGearCount(s.save,'longSword'),6);assert.equal(s.save.ioniaGearStored.mejai,true);
 eng.startNewGame();assert.equal(ownedGearCount(s.save,'eclipse'),0);assert.equal(ownedGearCount(s.save,'longSword'),0);
}));

test('Irelia Dev medium and high favor Immortal Boots, preserving one footwear slot',()=>{
 for(const preset of ['medium','high'] as const){
  const gear=createDevBotGear('irelia',30,preset).gear;
  assert.equal(gear.bootsImmortal,true);assert.equal(gear.bootsSilver??false,false);
 }
});


test('Inactive Eclipse is absent from Dev high gear and portrait HUD',()=>withEngine((eng,s)=>{
 eng.setDevConfig({level:30,botGearPreset:'high'});spawn(eng,s,'irelia');
 const hud=buildHudSnapshot(s);assert.ok(!hud.activeBoss!.devGear!.includes('eclipse'));
 const html=renderToStaticMarkup(createElement(GameHud,{hud} as any));assert.doesNotMatch(html,/data-equipped-status-item="eclipse"|data-boot-buff="eclipse"/);
 const css=readFileSync('src/index.css','utf8');
 assert.doesNotMatch(css,/\[data-dev-bot-gear\][^{}]*\{[^{}]*width: 18px/);
 assert.match(css,/\[data-status-layout\] \{ --hud-status-size: 1\.5rem; \}/);
 assert.match(css,/\[data-status-effects\] > \*, \[data-status-items\] > \*,[\s\S]*?width: var\(--hud-status-size\);[\s\S]*?height: var\(--hud-status-size\);/);
}));

test('Opponent inspection is read-only and shows actual equipment including hidden stat items, both HUD cards filter pure stats',()=>withEngine((eng,s)=>{
 const e=spawn(eng,s,'karma');e.atk=177;e.magicPower=230;e.bot.cooldowns.q=2.5;e.bot.devGear.gear={pickaxe:1,oldBook:1,nashorsTooth:true,bootsAgility:true,scythe:true};
 s.save.ioniaGear={pickaxe:1,oldBook:1,nashorsTooth:true,bootsAgility:true,scythe:true};
 const hud=buildHudSnapshot(s),target=hud.activeBoss!;
 assert.equal(target.inspection?.stats.find(x=>x.label==='Công kích')?.value,177);
 assert.equal(target.inspection?.stats.find(x=>x.label==='Sức mạnh phép thuật')?.value,230);
 assert.equal(target.inspection?.skills.find(x=>x.key==='Q')?.remaining,2.5);
 assert.equal(target.devGear?.length,5);
 const html=renderToStaticMarkup(createElement(GameHud,{hud} as any));assert.equal([...html.matchAll(/data-opponent-avatar=/g)].length,2);
 for(const item of ['pickaxe','oldBook','bootsAgility'])assert.doesNotMatch(html,new RegExp('data-equipped-status-item="'+item+'"'));
 for(const item of ['nashorsTooth','scythe'])assert.match(html,new RegExp('data-equipped-status-item="'+item+'"'));
 const modal=renderToStaticMarkup(createElement(GameModals,{hud,gameState:'PLAYING',activeModal:'OPPONENT_STATS'} as any));
 assert.match(modal,/data-opponent-inspection/);assert.match(modal,/177/);assert.match(modal,/230/);
 for(const item of ['pickaxe','oldBook','bootsAgility','nashorsTooth','scythe'])assert.match(modal,new RegExp('data-opponent-gear="'+item+'"'));
 assert.doesNotMatch(modal,/data-bag-slot|data-shop-item/);
 s.enemies=[];assert.equal(buildHudSnapshot(s).activeBoss,null);
 const empty=renderToStaticMarkup(createElement(GameModals,{hud:{...hud,activeBoss:null},gameState:'PLAYING',activeModal:'OPPONENT_STATS'} as any));assert.match(empty,/Mục tiêu không còn/);
}));
test('Darius and Galio inspection uses actual boss kit, current cooldown and existing avatar',()=>withEngine((eng,s)=>{
 eng.selectDevUnit('boss_darius');let hud=buildHudSnapshot(s);const e=s.enemies.find((e:any)=>e.kind==='boss_darius');assert.ok(e);e.darius.cooldowns.r=6;
 hud=buildHudSnapshot(s);assert.equal(hud.activeBoss?.inspection?.skills.find(x=>x.key==='R')?.remaining,6);
 assert.ok(hud.activeBoss?.inspection?.skills.some(x=>x.name==='Xuất Huyết'));assert.ok(existsSync('public'+hud.activeBoss?.inspection?.portrait.src));
 eng.selectDevUnit('boss_demacia_galio');hud=buildHudSnapshot(s);assert.equal(hud.activeBoss?.inspection?.skills.length,1);assert.match(hud.activeBoss?.inspection?.skills[0].detail??'',/3 đạn phép/);
}));
test('Vow debt belongs to the item grid only while pending, including after unequipping',()=>withEngine((eng,s)=>{
 const e=spawn(eng,s,'karma');e.bot.devGear.gear={knightsVow:true};s.save.ioniaGear={knightsVow:true};
 const render=()=>renderToStaticMarkup(createElement(GameHud,{hud:buildHudSnapshot(s)} as any));
 assert.doesNotMatch(render(),/data-vow-debt-status|data-equipped-status-item="knightsVow"/);
 assert.deepEqual(statusEffectGearIds(['knightsVow'],30),['knightsVow']);
 assert.deepEqual(statusEffectGearIds([],30),['knightsVow']);
 assert.deepEqual(statusEffectGearIds(['knightsVow'],0),[]);
 s.player.vowDebt=[{amount:30,nextIn:1,ticks:3,source:{name:'Karma'}}];
 e.vowDebt=[{amount:45,nextIn:1,ticks:3,source:{name:'Yasuo'}}];
 const check=(html:string)=>{
   for(const side of ['player','enemy']){
     const rows=html.split('data-status-layout="'+side+'"').slice(1);
     assert.equal(rows.length,side==='player'?1:2);
     for(const row of rows){
       const items=row.indexOf('data-status-items="'+side+'"');
       const effects=row.indexOf('data-status-effects="'+side+'"');
       const vow=row.indexOf('data-vow-debt-status');
       assert.ok(effects>=0&&items>effects&&vow>items,'Vow should be in gear grid after effects');
       assert.match(row.slice(items,vow+100),/grid-cols-1/);
       assert.doesNotMatch(row.slice(effects,items),/data-vow-debt-status/);
     }
   }
   assert.equal([...html.matchAll(/data-vow-debt-status/g)].length,3);
   assert.match(html,/Còn 30 sát thương/);assert.match(html,/Còn 45 sát thương/);
 };
 check(render());
 s.save.ioniaGear={};e.bot.devGear.gear={};
 check(render());
 s.player.vowDebt=[];e.vowDebt=[];
 assert.doesNotMatch(render(),/data-vow-debt-status/);
}));

test('Thornmail hides its lower bramble status for player and bot without deleting either item',()=>withEngine((eng,s)=>{
 const e=spawn(eng,s,'shen');s.save.ioniaGear={brambleVest:true,thornmail:true};e.bot.devGear.gear={brambleVest:true,thornmail:true};
 const hud=buildHudSnapshot(s);
 assert.equal(equippedGearIds(hud.ioniaGear).filter(id=>id==='thornmail'||id==='brambleVest').length,2);
 assert.equal(hud.activeBoss!.devGear!.filter(id=>id==='thornmail'||id==='brambleVest').length,2);
 assert.deepEqual(statusEffectGearIds(['brambleVest']),['brambleVest']);
 assert.deepEqual(statusEffectGearIds(['brambleVest','thornmail','bamisCinder','sunfireAegis']),['thornmail','sunfireAegis']);
 const html=renderToStaticMarkup(createElement(GameHud,{hud} as any));
 assert.doesNotMatch(html,/data-equipped-status-item="brambleVest"/);assert.match(html,/data-equipped-status-item="thornmail"/);
 const panel=renderToStaticMarkup(createElement(GameModals,{hud,gameState:'PLAYING',activeModal:'OPPONENT_STATS'} as any));
 assert.match(panel,/data-opponent-gear="brambleVest"/);assert.match(panel,/data-opponent-gear="thornmail"/);
}));


test('level-30 High gear uses distinct role-specific new items and never a starter, farming item or inactive Eclipse',()=>{
 const expected={
  yasuo:['infinityEdge','shieldbow','krakenSlayer','ruinedKing','statikkShiv','deathDance','bootsImmortal'],
  yone:['infinityEdge','shieldbow','bloodthirster','krakenSlayer','witsEnd','deathDance','bootsGlutton'],
  zed:['collector','serpentsFang','eclipseReworked','shojin','mercurial','blackCleaver','bootsGlutton'],
  xinzhao:['ruinedKing','blackCleaver','shojin','sterak','deathDance','witsEnd','bootsImmortal'],
  zaahen:['eclipseReworked','shojin','sterak','deathDance','blackCleaver','bloodthirster','bootsImmortal'],
  yunara:['statikkShiv','infinityEdge','shieldbow','bloodthirster','krakenSlayer','guinsoo','bootsImmortal'],
  irelia:['ruinedKing','guinsoo','witsEnd','deathDance','sterak','statikkShiv','bootsImmortal'],
  karma:['mejai','nashorsTooth','statikkShiv','guinsoo','witsEnd','jaksho','bootsInsight'],
  shen:['jaksho','thornmail','sunfireAegis','unendingDespair','knightsVow','sterak','bootsAgility'],
 } as const;
 for(const champion of Object.keys(expected) as (keyof typeof expected)[]){
  const current=equippedGearIds(createDevBotGear(champion,30,'high').gear);
  assert.deepEqual([...current].sort(),[...expected[champion]].sort(),champion);
  assert.equal(current.length,IONIA_EQUIPMENT_CAPACITY);assert.ok(!current.includes('scythe')&&!current.includes('eclipse'));assert.ok(current.filter(id=>IONIA_GEAR[id].slot==='shieldbow').length<=1);
  for(const level of [20,30]){const full=equippedGearIds(createDevBotGear(champion,level,'high').gear).filter(id=>IONIA_GEAR[id].slot!=='boots');assert.equal(full.length,QUICK_ITEM_CAPACITY);assert.ok(full.every(id=>IONIA_GEAR[id].minLevel===20&&IONIA_GEAR[id].cost>=4000));}
 }
});


test('Grievous Wounds HUD displays the actual strongest source icon for player and target',()=>withEngine((eng,s)=>{
 const e=spawn(eng,s,'shen');s.dev.enemyAiActive=false;s.dev.godMode=false;s.time=10;
 s.save.ioniaGear={brambleVest:true};e.bot.devGear.gear={brambleVest:true,thornmail:true};e.bot.shield=0;s.player.invulnTimer=0;
 damageDevBotPlayer(s,e,50,'skill','test','normal','magic');
 s.player.invulnTimer=0;damageEnemy(s,e,50,false,false,'test','basic','physical',undefined,false,{allowRandomCrit:false});
 let hud=buildHudSnapshot(s);
 assert.equal(hud.grievousSource,'thornmail');assert.equal(hud.activeBoss?.grievousSource,'brambleVest');
 assert.equal(hud.grievousRemaining,3);assert.equal(hud.activeBoss?.grievousRemaining,3);
 const html=renderToStaticMarkup(createElement(GameHud,{hud} as any));
 assert.match(html,/aria-label="Vết Thương Sâu[^"]*Nguồn: Giáp Gai\.[^"]*"[^>]*>.*?<img src="\/assets\/items\/thornmail.png"/);
 assert.match(html,/aria-label="Vết Thương Sâu[^"]*Nguồn: Áo Choàng Gai\.[^"]*"[^>]*>.*?<img src="\/assets\/items\/bramble-vest.png"/);
 // Changing equipment does not relabel an effect already inflicted.
 s.save.ioniaGear={thornmail:true};e.bot.devGear.gear={};hud=buildHudSnapshot(s);
 assert.equal(hud.grievousSource,'thornmail');assert.equal(hud.activeBoss?.grievousSource,'brambleVest');
 s.time=13.1;hud=buildHudSnapshot(s);
 assert.equal(hud.grievousRemaining,0);assert.equal(hud.grievousSource,undefined);assert.equal(hud.activeBoss?.grievousSource,undefined);
 assert.doesNotMatch(renderToStaticMarkup(createElement(GameHud,{hud} as any)),/aria-label="Vết Thương Sâu/);
}));

test('Grievous Wounds strongest active source survives weaker refresh and expires independently',()=>{
 const target:{grievousUntil?:number;grievousThornmailUntil?:number}={};
 applyGrievousWounds({brambleVest:true},target,10,true);assert.equal(grievousSource(target,10),'brambleVest');
 applyGrievousWounds({thornmail:true,brambleVest:true},target,11,true);assert.equal(grievousSource(target,11),'thornmail');
 applyGrievousWounds({brambleVest:true},target,12,true);assert.equal(grievousSource(target,12),'thornmail');assert.equal(grievousRemaining(target,12),3);
 assert.equal(grievousSource(target,14),'brambleVest');assert.equal(grievousRemaining(target,14),1);
 assert.equal(grievousSource(target,15),undefined);assert.equal(grievousRemaining(target,15),0);
 applyGrievousWounds({brambleVest:true},target,16,false);assert.equal(grievousSource(target,16),'brambleVest');
});
