import assert from 'node:assert/strict';
import {test} from 'node:test';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS,REGION_ORDER} from '../src/game/worldData';
import {tryInteract,travelToRegion} from '../src/game/systems/quests';
import { RACE_REGION,RACE_GATE,RACE_START,RACE_FINISH,RACE_GROUND,raceEligible,raceGateVisible,stepRaceBody,createRace,sanitizeKennenRace,RACE_QUEST, FIRST_FINISH_GOLD,FIRST_WIN_GOLD,FIRST_FINISH_EXP } from '../src/game/systems/kennenRace';
import {getQuestAcceptedIds,getQuestCompletionOrder} from '../src/game/systems/questJournal';
import {createInitialSave} from '../src/game/save';
function withGame(fn:(e:any,s:any)=>void){
 const w=globalThis.window,img=globalThis.Image,muted=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:960,innerHeight:720,addEventListener:noop,removeEventListener:noop},Image:class{}});
 soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:960,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{e.startNewGame();const s=e.state;Object.assign(s.save,{level:10,expToNext:10000,ioniaGear:{bootsSilver:true},questIndex:6,borderSkirmishCleared:true,firstPotionGranted:true});s.recalcPlayerStats(true);fn(e,s);}
 finally{e.destroy();soundFX.setMuted(muted);Object.assign(globalThis,{window:w,Image:img});}
}
function stand(s:any,x:number,y:number){Object.assign(s.player,{x:x-s.player.w/2,y:y-s.player.h,vx:0,vy:0,onGround:true,jumpsLeft:2});}
function enter(e:any,s:any){
 e.loadRegion('ionia_village');
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_hayun')!;
 stand(s,npc.x,npc.y);tryInteract(s);
 assert.ok(s.save.kennenRaceAccepted);assert.ok(getQuestAcceptedIds(s.save).includes(RACE_QUEST));
 stand(s,RACE_GATE.x,RACE_GATE.y);tryInteract(s);assert.equal(s.save.currentRegion,RACE_REGION);assert.equal(s.enemies.length,0);
 tryInteract(s);for(let n=0;n<185;n++)e.update(1/60);
 assert.equal(s.kennenRace.phase,'racing');
}
test('race only opens with level 10 and upgraded boot ownership; hidden from main pins',()=> {
 const s=createInitialSave();s.level=9;s.ioniaGear={bootsSilver:true};assert.equal(raceEligible(s),false);
 s.level=10;s.ioniaGear={boots:true};assert.equal(raceEligible(s),false);
 s.ioniaGearStored={bootsAgility:true};assert.equal(raceEligible(s),true);assert.equal(raceGateVisible(s),false);
 assert.ok(!(REGION_ORDER as readonly string[]).includes(RACE_REGION));
});
test('actual lower route playable, losing first run still completes quest/reward; retry cannot repeat reward, exit preserves campaign',()=>withGame((e,s)=>{
 enter(e,s);const gold=s.save.gold,exp=s.save.exp,q=s.save.questIndex;
 const mp=s.player.resource?.current,cd=s.player.cdE;
 e.triggerSkillFromUi('E');assert.equal(s.player.cdE,cd);assert.equal(s.player.resource?.current,mp);
 assert.ok(!travelToRegion(s,'ionia_village'));e.setTouchKey('ArrowRight',true);
 for(let i=0;i<1800&&s.kennenRace.phase==='racing';i++)e.update(1/60);
 e.setTouchKey('ArrowRight',false);
 assert.equal(s.kennenRace.phase,'finished');assert.equal(s.kennenRace.result,'loss');
 assert.ok(s.kennenRace.playerTime<20);assert.equal(s.save.gold,gold+FIRST_FINISH_GOLD);assert.equal(s.save.exp,exp+FIRST_FINISH_EXP);
 assert.ok(s.save.kennenRaceCompleted);assert.ok(getQuestCompletionOrder(s.save).includes(RACE_QUEST));
 const awardGold=s.save.gold;tryInteract(s);for(let i=0;i<185;i++)e.update(1/60);
 e.setTouchKey('ArrowRight',true);for(let i=0;i<1800&&s.kennenRace.phase==='racing';i++)e.update(1/60);
 assert.equal(s.save.gold,awardGold);assert.ok(s.save.kennenRaceBestMs);
 e.exitKennenRace();assert.equal(s.save.currentRegion,'ionia_village');assert.equal(s.save.questIndex,q);assert.ok(!s.kennenRace);
}));
test('roof platforms and two gaps traversable by real movement physics; missed jump falls safely',()=>{
 const b={x:RACE_START-19,y:RACE_GROUND-68,w:38,h:68,onGround:true,vx:0,vy:0,jumpsLeft:2,facing:1 as const};
 const dt=1/60;let maxRise=0;const jumps=[330,595,790,1290,2010];let jumpIndex=0;
 for(let i=0;i<1200&&b.x+b.w/2<RACE_FINISH;i++){
   const x=b.x+b.w/2;const jump=jumpIndex<jumps.length&&x>=jumps[jumpIndex]&&b.onGround;
   if(jump)jumpIndex++;
   stepRaceBody(b,dt,335,1,jump,false,true,1.04);
   maxRise=Math.max(maxRise,RACE_GROUND-(b.y+b.h));
 }
 assert.ok(b.x+b.w/2>=RACE_FINISH);assert.ok(maxRise>=210);
 Object.assign(b,{x:1320,y:535-b.h,vy:0,onGround:true,jumpsLeft:2});
 for(let i=0;i<120;i++)stepRaceBody(b,dt,335,1,false,false);
 assert.ok(b.y+b.h<=RACE_GROUND&&Number.isFinite(b.y));
});
test('save reload in race returns to village without claiming results; Dev never enters',()=>withGame((e,s)=>{
 const save=createInitialSave();save.currentRegion=RACE_REGION;save.kennenRaceAccepted=true;sanitizeKennenRace(save);
 assert.equal(save.currentRegion,'ionia_village');assert.equal(save.kennenRaceCompleted,false);
 e.startDevMode();e.loadRegion('ionia_village');stand(s,RACE_GATE.x,RACE_GATE.y);tryInteract(s);assert.notEqual(s.save.currentRegion,RACE_REGION);
}));

test('actual upper shortcut beats Kennen; achievement bonus awarded once',()=>withGame((e,s)=>{
 enter(e,s);let gold=s.save.gold;let jumps=[330,595,790,1290,2010],idx=0;
 function run(){
  idx=0;e.setTouchKey('ArrowRight',true);
  for(let i=0;i<1500&&s.kennenRace.phase==='racing';i++){
   const p=s.player,x=p.x+p.w/2;
   if(idx<jumps.length&&x>=jumps[idx]&&p.onGround){e.setTouchKey('Space',true);idx++;e.update(1/60);e.setTouchKey('Space',false);}
   else e.update(1/60);
  }
  e.setTouchKey('ArrowRight',false);
 }
 run();assert.equal(s.kennenRace.result,'win');assert.ok(s.kennenRace.playerTime<10);assert.equal(s.save.gold,gold+FIRST_FINISH_GOLD+FIRST_WIN_GOLD);assert.equal(s.save.kennenRaceWon,true);
 gold=s.save.gold;tryInteract(s);for(let i=0;i<185;i++)e.update(1/60);run();assert.equal(s.kennenRace.result,'win');assert.equal(s.save.gold,gold);
}));
