import test from 'node:test';
import assert from 'node:assert/strict';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS,REGION_ORDER} from '../src/game/worldData';
import {SHADOW_CLUES,SHADOW_GATE,SHADOW_ALTAR,SHADOW_EXIT,SHADOW_REGION,SHADOW_QUEST_ID,shadowQuestDialogue,shadowGateVisible,sanitizeShadowQuest,cleanShadowClues} from '../src/game/systems/shadowQuest';
import {tryInteract,getNearbyInteraction,travelToRegion} from '../src/game/systems/quests';
import {damagePlayer,damageEnemy} from '../src/game/systems/combat';
import {getQuestAcceptedIds,getQuestCompletionOrder} from '../src/game/systems/questJournal';
import {createInitialSave} from '../src/game/save';

function withGame(fn:(engine:any,s:any)=>void){
 const w=globalThis.window,img=globalThis.Image,muted=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:960,innerHeight:720,addEventListener:noop,removeEventListener:noop},Image:class{}});
 soundFX.setMuted(true);
 const engine:any=new YasuoGameEngine({clientWidth:960,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try {engine.startNewGame();const s=engine.state; Object.assign(s.save,{level:12,questIndex:6,borderSkirmishCleared:true,firstPotionGranted:true,unlockedRegions:[...REGION_ORDER.slice(0,8)]});s.recalcPlayerStats(true);fn(engine,s);}
 finally {engine.destroy();soundFX.setMuted(muted);Object.assign(globalThis,{window:w,Image:img});}
}
function stand(s:any,x:number,y:number){Object.assign(s.player,{x:x-s.player.w/2,y:y-s.player.h,onGround:true,vx:0,vy:0});}
function visit(engine:any,s:any,region:any,x:number,y:number){engine.loadRegion(region);stand(s,x,y);}
test('shadow clues have unique ids, reachable authored footing; no realm marker in main route',()=>{
 assert.equal(SHADOW_CLUES.length,10);assert.equal(new Set(SHADOW_CLUES.map(c=>c.id)).size,10);
 for(const c of SHADOW_CLUES)assert.ok(REGIONS[c.region].platforms.some(p=>c.y===p.y&&c.x>=p.x+25&&c.x<=p.x+p.w-25),c.id);
 assert.ok(!(REGION_ORDER as readonly string[]).includes(SHADOW_REGION));assert.equal(REGIONS[SHADOW_REGION].spawns.length,0);
 assert.ok(REGIONS[SHADOW_REGION].platforms.some(p=>!p.oneWay&&p.x===0&&p.w===REGIONS[SHADOW_REGION].width));
});
test('clues survive backtracking, require two Shen acknowledgments, open separate arena; low HP rescue survives and returns',()=>withGame((engine,s)=>{
 let shen=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_shen')!;
 assert.equal(shadowQuestDialogue(s.save,'merchant_shen'),undefined);assert.ok(!getQuestAcceptedIds(s.save).includes(SHADOW_QUEST_ID));
 visit(engine,s,SHADOW_CLUES[0].region,SHADOW_CLUES[0].x,SHADOW_CLUES[0].y);
 assert.match(getNearbyInteraction(s).prompt!,/phi tiêu/);tryInteract(s);tryInteract(s);assert.equal(s.save.shadowClues.length,1);
 assert.ok(!getQuestAcceptedIds(s.save).includes(SHADOW_QUEST_ID));
 visit(engine,s,'ionia_village',shen.x,shen.y);tryInteract(s);assert.ok(getQuestAcceptedIds(s.save).includes(SHADOW_QUEST_ID));
 for(const c of SHADOW_CLUES.slice(1)){visit(engine,s,c.region,c.x,c.y);tryInteract(s);}
 assert.equal(s.save.shadowClues.length,10);assert.ok(!shadowGateVisible(s.save));
 visit(engine,s,'noxus_bastion',SHADOW_GATE.x,SHADOW_GATE.y);assert.ok(!getNearbyInteraction(s).prompt?.includes('Phế Tích'));assert.ok(!travelToRegion(s,SHADOW_REGION));
 visit(engine,s,'ionia_village',shen.x,shen.y);tryInteract(s);assert.ok(shadowGateVisible(s.save));
 visit(engine,s,'noxus_bastion',SHADOW_GATE.x,SHADOW_GATE.y);tryInteract(s);
 assert.equal(s.save.currentRegion,SHADOW_REGION);assert.equal(s.enemies.length,0);assert.ok(!s.save.unlockedRegions.includes(SHADOW_REGION));
 stand(s,SHADOW_EXIT.x,SHADOW_EXIT.y);tryInteract(s);assert.equal(s.save.currentRegion,'noxus_bastion');
 stand(s,SHADOW_GATE.x,SHADOW_GATE.y);tryInteract(s);stand(s,SHADOW_ALTAR.x,SHADOW_ALTAR.y);
 const gold=s.save.gold,exp=s.save.exp,questIndex=s.save.questIndex;tryInteract(s);const e=s.shadowEncounter.enemy;
 assert.equal(e.bot.champion,'zed');assert.ok(e.level>s.save.level);assert.ok(e.atk>=260);assert.ok(!travelToRegion(s,'ionia_village'));
 // Real AI must throw attacks, not a static cutscene.
 for(let i=0;i<120&&s.shadowEncounter?.phase==='fight';i++)engine.update(1/60);
 assert.ok(e.bot.zed||s.shadowEncounter.phase!=='fight');
 if(s.shadowEncounter.phase==='fight'){s.player.invulnTimer=0;damagePlayer(s,s.player.maxHp*100,'skill','Zed','execute','true',false,true);}
 assert.equal(s.shadowEncounter.phase,'channel');assert.ok(s.player.hp>0&&s.player.hp<=s.player.maxHp*.15+1);
 for(let i=0;i<600&&s.shadowEncounter;i++)engine.update(1/60);
 assert.ok(s.save.shadowQuestCompleted);assert.equal(s.save.currentRegion,'noxus_bastion');assert.equal(s.save.gold,gold);assert.equal(s.save.exp,exp);assert.equal(s.save.questIndex,questIndex);assert.equal(s.gameState,'PLAYING');assert.ok(getQuestCompletionOrder(s.save).includes(SHADOW_QUEST_ID));assert.ok(!shadowGateVisible(s.save));
}));
test('saved clue ids sanitize; reload inside optional arena returns to Noxus and does not complete quest; dev cannot collect',()=>withGame((engine,s)=>{
 const base=createInitialSave();base.currentRegion=SHADOW_REGION;base.shadowClues=['bad',SHADOW_CLUES[0].id,SHADOW_CLUES[0].id];base.shadowQuestAccepted=true;base.shadowQuestGuided=true;base.shadowQuestCompleted=true;
 sanitizeShadowQuest(base);assert.deepEqual(base.shadowClues,[SHADOW_CLUES[0].id]);assert.equal(base.currentRegion,'noxus_bastion');assert.equal(base.shadowQuestGuided,false);assert.equal(base.shadowQuestCompleted,false);
 assert.deepEqual(cleanShadowClues(['bad',...SHADOW_CLUES.map(c=>c.id)]).length,10);
 engine.startDevMode();const c=SHADOW_CLUES[0];visit(engine,s,c.region,c.x,c.y);tryInteract(s);assert.ok(!s.save.shadowClues?.length);
}));
