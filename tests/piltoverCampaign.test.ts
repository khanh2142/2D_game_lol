import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {getPortalLockReason,handleEnemyDeath} from '../src/game/systems/quests';
import {PILTOVER_REGIONS,PILTOVER_NODES,PILTOVER_LIFT} from '../src/game/campaign/piltover';
import {IXTAL_VINES} from '../src/game/campaign/ixtalVines';
import {IXTAL_BRUSHES,ixtalBrushHidden,ixtalBrushHidesFrom} from '../src/game/campaign/ixtalBrush';
import {REGIONS,QUESTS,REGION_MIN_LEVEL,ENEMY_TEMPLATES} from '../src/game/worldData';
import {createInitialSave,loadSaveData,writeSaveData} from '../src/game/save';
import {getExpToNext} from '../src/game/systems/experienceCurve';
import {CAMPAIGN_LEVELS,getCampaignBossSpawnStats} from '../src/game/systems/encounterBalance';
import {getCampaignTerrainMaterial} from '../src/game/systems/campaignTerrainDepth';
import {CAMPAIGN_SCENES} from '../src/game/systems/campaignScenery';
import {monsterModelSrc} from '../src/game/systems/monsterModels';
import {damageEnemy} from '../src/game/systems/combat';
import {executeEnemyAttack,updateEnemies} from '../src/game/systems/enemies';
function withGame(fn:(engine:any,s:any)=>void){
 const w=globalThis.window,img=globalThis.Image,mute=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:390,innerHeight:844,addEventListener:noop,removeEventListener:noop},Image:class{}});
 soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:390,clientHeight:844,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{e.startNewGame();fn(e,e.state);}finally{e.destroy();soundFX.setMuted(mute);Object.assign(globalThis,{window:w,Image:img});}
}
const position=(s:any,x:number,y:number)=>Object.assign(s.player,{x:x-s.player.w/2,y:y-s.player.h,vx:0,vy:0,onGround:true});
test('Piltover opens after Darius, four missions, node circuit, Rồng Công Nghệ and Zaun unlock',()=>withGame((e,s)=>{
 s.save.level=61;s.save.expToNext=getExpToNext(61);s.save.questIndex=7;s.save.questKills=0;
 s.save.bossesDefeated=['boss_azir','boss_targon_guardian'];s.save.borderSkirmishCleared=true;
 e.loadRegion('noxus_bastion');
 const enter=(region:string)=>{const portal=REGIONS[s.save.currentRegion as keyof typeof REGIONS].portals.find(p=>p.targetRegion===region)!;position(s,portal.x,portal.y);e.triggerSkillFromUi('INTERACT');};
 enter('rest_piltover');assert.equal(s.save.currentRegion,'noxus_bastion');
 const q=s.enemies.find((u:any)=>u.kind==='boss_darius');handleEnemyDeath(s,q);assert.equal(s.save.questIndex,8);assert.equal(s.gameState,'PLAYING');
 enter('rest_piltover');assert.equal(s.save.currentRegion,'rest_piltover');const guide=REGIONS.rest_piltover.npcs.find(n=>n.id==='rest_guide')!;position(s,guide.x,guide.y);e.triggerSkillFromUi('INTERACT');enter('piltover_harbor');assert.equal(s.save.currentRegion,'piltover_harbor');
 for(const [region,next,kind] of [['piltover_harbor','piltover_academy','piltover_patrol_warden'],['piltover_academy','piltover_hextech','piltover_assembly_bot']] as const){
   assert.ok(getPortalLockReason(s,REGIONS[region].portals.find(p=>p.targetRegion===next)!));assert.equal(e.travelToRegion(next),false);
   for(const unit of s.enemies.filter((u:any)=>!u.dead&&u.kind===kind))handleEnemyDeath(s,unit);
   enter(next);assert.equal(s.save.currentRegion,next);
 }
 const activate=(i:number)=>{const n=PILTOVER_NODES[i];position(s,n.x,n.y);e.triggerSkillFromUi('INTERACT');};
 activate(2);activate(2);assert.equal(s.save.questKills,1);
 e.loadRegion('piltover_academy');e.loadRegion('piltover_hextech');activate(0);assert.equal(s.save.questKills,2);
 activate(1);assert.equal(s.save.questIndex,11);
 enter('piltover_council');assert.equal(s.save.currentRegion,'piltover_council');
 const boss=s.enemies.find((u:any)=>u.kind==='boss_hextech_drake');assert.equal(boss.name,'Rồng Công Nghệ');assert.ok(boss.maxHp>=s.player.maxHp*4);
 s.projectiles=[];executeEnemyAttack(s,boss);assert.equal(s.projectiles.length,1);assert.equal(s.projectiles[0].homing,undefined);
 boss.hp=boss.maxHp*.49;s.projectiles=[];executeEnemyAttack(s,boss);assert.equal(s.projectiles.length,5);assert.ok(s.projectiles.every((p:any)=>p.isSkill&&!p.homing));
 handleEnemyDeath(s,boss);assert.equal(s.save.questIndex,12);assert.equal(s.gameState,'PLAYING');assert.ok(s.save.unlockedRegions.includes('rest_zaun'));const gold=s.save.gold;handleEnemyDeath(s,boss);assert.equal(s.save.gold,gold);
 e.loadRegion('piltover_council');assert.ok(!s.enemies.some((u:any)=>u.kind==='boss_hextech_drake'));
}));
test('Piltover terrain, fixed progression and canon boss assets are present',()=>{
 assert.deepEqual(PILTOVER_REGIONS.map(r=>REGION_MIN_LEVEL[r]),[31,35,39,43]);let level=29;
 for(const [i,id] of PILTOVER_REGIONS.entries()){
  const r=REGIONS[id],support=(x:number,y:number)=>r.platforms.some(p=>x>=p.x&&x<=p.x+p.w&&p.y===y);
  assert.ok(support(r.spawnX,r.spawnY)&&CAMPAIGN_SCENES[id]&&getCampaignTerrainMaterial(id));assert.equal(readFileSync('public'+r.bgImage).subarray(8,12).toString(),'WEBP');
  for(const p of r.portals)assert.ok(support(p.x,p.y),p.id);
  for(const sp of r.spawns){assert.ok(support(sp.x,sp.y),sp.kind);assert.match(readFileSync('public'+monsterModelSrc(sp.kind),'utf8'),/^<svg/);}
  const next=CAMPAIGN_LEVELS[id][0];assert.equal(next-level,i===0?12:4);level=next;
 }
 assert.equal(ENEMY_TEMPLATES.boss_targon_guardian.name,'Aurelion Sol');
 assert.match(ENEMY_TEMPLATES.boss_ixtal_axiarch.name,/Qiyana/);
 assert.ok(getCampaignBossSpawnStats('piltover_council','boss_hextech_drake',150,6000).hp>=24000);
});
test('academy elevator and every Ixtal vine move both ways without combat dash',()=>withGame((e,s)=>{
 e.loadRegion('piltover_academy');s.enemies=[];
 const step=()=>{for(let i=0;i<130;i++)e.update(1/60);assert.equal(s.fallsClimb,undefined);};
 position(s,PILTOVER_LIFT.x,PILTOVER_LIFT.lowY);e.triggerSkillFromUi('INTERACT');assert.ok(s.fallsClimb);step();assert.ok(Math.abs(s.player.y+s.player.h-PILTOVER_LIFT.topY)<1);
 e.triggerSkillFromUi('INTERACT');step();assert.ok(Math.abs(s.player.y+s.player.h-PILTOVER_LIFT.lowY)<1);
 for(const vine of IXTAL_VINES){
  e.loadRegion(vine.region);s.enemies=[];
  position(s,vine.a.x,vine.a.y);e.triggerSkillFromUi('INTERACT');assert.ok(s.fallsClimb?.swing);step();
  assert.ok(Math.abs(s.player.x+s.player.w/2-vine.b.x)<1&&Math.abs(s.player.y+s.player.h-vine.b.y)<1,vine.id);
  e.triggerSkillFromUi('INTERACT');step();assert.ok(Math.abs(s.player.x+s.player.w/2-vine.a.x)<1,vine.id);
 }
}));
test('Ixtal brush hides from outside monsters, not shared brush, and reveals on attack',()=>withGame((e,s)=>{
 const b=IXTAL_BRUSHES[0];e.loadRegion(b.region);position(s,(b.left+b.right)/2,b.y);
 const enemy=s.enemies.find((u:any)=>u.kind==='ixtal_mist_stalker');
 Object.assign(enemy,{x:b.right+70,y:b.y-enemy.h,onGround:true,aiState:'windup',aiTimer:.001,aggroAlert:true});
 assert.ok(ixtalBrushHidden(s)&&ixtalBrushHidesFrom(s,enemy));updateEnemies(s,1/60);assert.equal(enemy.aggroAlert,false);assert.notEqual(enemy.aiState,'windup');
 Object.assign(enemy,{x:b.left+20,y:b.y-enemy.h});assert.equal(ixtalBrushHidesFrom(s,enemy),false);
 damageEnemy(s,enemy,1,false,false,'Test', 'basic');assert.equal(ixtalBrushHidden(s),false);s.time+=1.6;assert.ok(ixtalBrushHidden(s));
 position(s,b.right+30,b.y);assert.equal(ixtalBrushHidden(s),false);
}));
test('legacy completed Ixtal unlocks by level without replaying old boss and preserves gold',()=>{
 const old=globalThis.localStorage,data=new Map<string,string>();
 Object.assign(globalThis,{localStorage:{getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v),removeItem:(k:string)=>data.delete(k)}});
 try{
  const save=createInitialSave();delete save.worldRouteVersion;Object.assign(save,{level:100,expToNext:getExpToNext(100),questIndex:17,bossesDefeated:[],unlockedRegions:['ixtal_ixaocan'],currentRegion:'ixtal_ixaocan',gold:913,expCurveVersion:2});
  writeSaveData(save);const current=loadSaveData()!;assert.ok(current.bossesDefeated.includes('boss_ixtal_axiarch'));assert.ok(current.unlockedRegions.includes('piltover_harbor'));assert.ok(current.unlockedRegions.includes('piltover_academy'));assert.equal(current.gold,913);assert.equal(current.level,100);assert.equal(current.questIndex,8);
  Object.assign(current,{questIndex:10,questKills:99,piltoverPowerNodes:['coil','coil','bogus']});writeSaveData(current);const again=loadSaveData()!;assert.deepEqual(again.piltoverPowerNodes,['coil']);assert.equal(again.questKills,1);
 } finally {Object.assign(globalThis,{localStorage:old});}
});
test('all four Piltover routes have a normal walking/jumping path',()=>withGame((e,s)=>{
 for(const id of PILTOVER_REGIONS){
  e.loadRegion(id);s.enemies=[];const p=s.player,r=REGIONS[id],dt=1/120;
  const floor=r.platforms.filter(f=>!f.oneWay).sort((a,b)=>a.x-b.x);
  const walk=(x:number)=>{e.setTouchKey('ArrowRight',true);for(let i=0;i<1600&&p.x+p.w/2<x;i++)e.update(dt);e.setTouchKey('ArrowRight',false);assert.ok(p.x+p.w/2>=x,id+' walk '+x);};
  for(let i=1;i<floor.length;i++){const a=floor[i-1],b=floor[i];if(b.y<a.y){walk(b.x-95);e.setTouchKey('ArrowRight',true);e.setTouchKey('Space',true);e.update(dt);e.setTouchKey('Space',false);for(let j=0;j<180&&!(p.onGround&&Math.abs(p.y+p.h-b.y)<2&&p.x+p.w/2>b.x);j++)e.update(dt);e.setTouchKey('ArrowRight',false);assert.ok(p.x+p.w/2>b.x,id+' ascend');}else walk(b.x+95);}
  walk(r.width-110);assert.equal(s.gameState,'PLAYING');
 }
}));
