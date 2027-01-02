import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {YasuoGameEngine} from '../src/game/engine';
import {NpcDialogue} from '../src/components/NpcDialogue';
import {soundFX} from '../src/game/audio';
import {REGIONS} from '../src/game/worldData';
import {IONIA_GEAR} from '../src/game/systems/ioniaGear';
import {DORAN_STARTER_ITEMS,DORAN_STARTER_QUEST_ID, STARTER_QUEST_GOLD, STARTER_QUEST_EXP} from '../src/game/systems/starterQuests';
import {buildQuestJournal} from '../src/game/systems/questJournal';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
import {createInitialSave,loadSaveData,writeSaveData} from '../src/game/save';

function withEngine(run:(engine:YasuoGameEngine,s:any)=>void){
 const before={window:globalThis.window,Image:globalThis.Image};const muted=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop},Image:class{}});
 soundFX.setMuted(true);
 const engine=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,
   {onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try {engine.startNewGame(); engine.loadRegion('ionia_village');run(engine,(engine as any).state);}
 finally {engine.destroy();soundFX.setMuted(muted);Object.assign(globalThis,before);}
}
function near(s:any,id:string){const npc=REGIONS.ionia_village.npcs.find(n=>n.id===id)!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});}
const entries=(s:any)=>buildQuestJournal(buildHudSnapshot(s));

test('one shared Doran objective: receive from any merchant and buy any one of three, only one reward',()=>{
 for(const [i,item] of DORAN_STARTER_ITEMS.entries())withEngine((engine,s)=>{
  s.save.level=3;s.save.gold=5000;s.save.exp=0;s.save.expToNext=10000;s.save.firstPotionGranted=true;
  assert.ok(!entries(s).pending.some(q=>q.id.startsWith('q_starter_')));
  // Accept from a DIFFERENT merchant, then buy selected item at its own shop.
  const other=DORAN_STARTER_ITEMS[(i+1)%3];
  near(s,IONIA_GEAR[other].merchant);engine.triggerSkillFromUi('INTERACT');
  assert.match(engine.getNpcDialogue(IONIA_GEAR[other].merchant)!.line,/mua 1 trong 3/);
  assert.deepEqual(entries(s).pending.filter(q=>q.id.startsWith('q_starter_')).map(q=>q.id),[DORAN_STARTER_QUEST_ID]);
  for(const id of DORAN_STARTER_ITEMS){near(s,IONIA_GEAR[id].merchant);engine.triggerSkillFromUi('INTERACT');}
  assert.deepEqual(entries(s).pending.filter(q=>q.id.startsWith('q_starter_')).map(q=>q.id),[DORAN_STARTER_QUEST_ID]);
  near(s,IONIA_GEAR[item].merchant);
  const gold=s.save.gold,exp=s.save.exp;
  assert.ok(engine.buyIoniaGear(item).ok);
  assert.equal(s.save.gold,gold-IONIA_GEAR[item].cost+STARTER_QUEST_GOLD);
  assert.equal(s.save.exp,exp+STARTER_QUEST_EXP);
  assert.equal(entries(s).completed[0].id,DORAN_STARTER_QUEST_ID);
  assert.equal(s.save.ioniaGear[item],true);
  assert.ok(DORAN_STARTER_ITEMS.filter(id=>id!==item).every(id=>!s.save.ioniaGear[id]&&!s.save.ioniaGearStored?.[id]));
  // Visiting and purchasing the other items remains optional with no repeat reward.
  for(const id of DORAN_STARTER_ITEMS.filter(id=>id!==item)){
   near(s,IONIA_GEAR[id].merchant);engine.triggerSkillFromUi('INTERACT');
   assert.ok(!entries(s).pending.some(q=>q.id===DORAN_STARTER_QUEST_ID));
   const before=s.save.gold;assert.ok(engine.buyIoniaGear(id).ok);assert.equal(s.save.gold,before-450);assert.equal(s.save.exp,exp+STARTER_QUEST_EXP);
  }
  near(s,IONIA_GEAR[item].merchant);const after=s.save.gold;
  assert.ok(engine.sellShopItem(item,1).ok);assert.ok(engine.buyIoniaGear(item).ok);assert.equal(s.save.gold,after-300);assert.equal(s.save.exp,exp+STARTER_QUEST_EXP);
  // Shoes are still awarded independently.
  near(s,'merchant_hayun');engine.triggerSkillFromUi('INTERACT');
  const bootsGold=s.save.gold;assert.ok(engine.buyIoniaGear('boots').ok);
  assert.equal(s.save.gold,bootsGold-400+STARTER_QUEST_GOLD);
  assert.equal(s.save.exp,exp+2*STARTER_QUEST_EXP);assert.equal(s.save.starterQuestCompletedIds.length,2);
 });
});
test('failed purchase and old ownership: reward only on accepted valid mission, Dev never earns it',()=>withEngine((engine,s)=>{
 s.save.level=2;s.save.gold=100;s.save.exp=0;s.save.expToNext=10000;
 near(s,'merchant_shen');engine.triggerSkillFromUi('INTERACT');
 assert.equal(engine.buyIoniaGear('doran').ok,false);
 assert.equal(s.save.gold,100);assert.equal(s.save.exp,0);
 s.save.level=3;assert.equal(engine.buyIoniaGear('doran').ok,false);
 near(s,'merchant_irelia');s.save.gold=500;
 assert.equal(engine.buyIoniaGear('doran').ok,false);
 assert.ok(engine.buyIoniaGear('doranBlade').ok,'accepted shared quest completes on different Doran purchase');
 assert.equal(s.save.gold,150);assert.equal(s.save.exp,100);
 engine.triggerSkillFromUi('INTERACT');
 assert.equal(s.save.gold,150);assert.equal(s.save.exp,100);
 engine.triggerSkillFromUi('INTERACT');assert.equal(s.save.gold,150);
 s.dev.isDevMode=true;s.save.gold=2000;near(s,'merchant_hayun');
 engine.triggerSkillFromUi('INTERACT');
 assert.ok(engine.buyIoniaGear('boots').ok);assert.equal(s.save.gold,1600);
 assert.ok(!entries(s).pending.some(q=>q.id==='q_starter_hayun'));
 assert.ok(!entries(s).completed.some(q=>q.id==='q_starter_hayun'));
}));
test('Karma retains the first-potion intro before ring purchase',()=>withEngine((engine,s)=>{
 s.save.level=3;s.save.gold=1000;s.save.exp=0;s.save.expToNext=10000;
 near(s,'merchant_arelia');engine.triggerSkillFromUi('INTERACT');
 assert.equal(engine.buyIoniaGear('doranRing').ok,false);
 assert.equal(engine.finishAreliaIntro(),true);assert.equal(s.save.hpPotions,2);
 assert.ok(engine.buyIoniaGear('doranRing').ok);
 assert.equal(s.save.gold,650);assert.equal(s.save.exp,100);
 assert.ok(entries(s).completed.some(q=>q.id===DORAN_STARTER_QUEST_ID));
}));
test('starter completion and pending acceptance survive save reload and reject bogus IDs',()=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');let raw:string|null=null;
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>raw,setItem:(_k:string,v:string)=>{raw=v}}});
 try{
   const save=createInitialSave();
   save.questAcceptedIds=['q_starter_shen','unknown','q_starter_irelia'];
   save.starterQuestCompletedIds=['q_starter_shen','unknown','q_starter_shen'];
   save.questCompletionOrder=['q_starter_shen'];save.gold=2142;save.exp=65;writeSaveData(save);
   const loaded=loadSaveData()!;
   assert.equal(loaded.gold,2142);assert.equal(loaded.exp,65);assert.deepEqual(loaded.questCompletionOrder,[DORAN_STARTER_QUEST_ID]);
   assert.deepEqual(loaded.starterQuestCompletedIds,[DORAN_STARTER_QUEST_ID]);
   assert.deepEqual(buildQuestJournal(loaded).completed.map(q=>q.id),[DORAN_STARTER_QUEST_ID]);
   assert.deepEqual(buildQuestJournal(loaded).pending.filter(q=>q.id.startsWith('q_starter_')).map(q=>q.id),[]);
 } finally {if(old)Object.defineProperty(globalThis,'localStorage',old);else delete (globalThis as any).localStorage;}
});
test('old pending only and preowned gear: one completion; legacy completed never rewards again',()=>withEngine((engine,s)=>{
 s.save.level=3;s.save.gold=2500;s.save.exp=0;s.save.expToNext=10000;s.save.firstPotionGranted=true;
 s.save.questAcceptedIds=['q_starter_karma','q_starter_shen'];s.save.ioniaGearStored={doranBlade:true};
 assert.deepEqual(entries(s).pending.filter(q=>q.id.startsWith('q_starter_')).map(q=>q.id),[DORAN_STARTER_QUEST_ID]);
 near(s,'merchant_shen');engine.triggerSkillFromUi('INTERACT');
 assert.equal(s.save.gold,2600);assert.equal(s.save.exp,100);
 s.save.starterQuestCompletedIds=['q_starter_karma','q_starter_shen'];s.save.questAcceptedIds=['q_starter_irelia'];
 near(s,'merchant_irelia');engine.triggerSkillFromUi('INTERACT');
 assert.equal(s.save.gold,2600);assert.equal(s.save.exp,100);
 assert.ok(!entries(s).pending.some(q=>q.id===DORAN_STARTER_QUEST_ID));
}));
test('merchant tutorial dialogue keeps guidance, but shops open only through their separate control',()=>{
 const html=renderToStaticMarkup(createElement(NpcDialogue,{anchor:{x:100,y:100},mode:'merchant',speaker:'Shen',line:'Mở cửa hàng và mua Khiên Doran',advanceRef:{current:null},onClaim:()=>true,onClose:()=>{}}));
 assert.match(html,/Mở cửa hàng và mua Khiên Doran/);assert.doesNotMatch(html,/<button[^>]*>Mở cửa hàng<\/button>/);assert.match(html,/>Xong/);
});
