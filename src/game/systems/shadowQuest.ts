import type { EnemyEntity, PlayerSaveData, RegionId, NpcId } from '../types';
import type { GameEngineContext } from './context';
import { REGIONS } from '../worldData';
import { spawnEnemyFromTemplate } from './enemies';
import { createChampionBot } from '../championBot';
import { shenRShield } from '../champions/shenKit';
import { soundFX } from '../audio';
import { recordQuestCompletion } from './questJournal';

export const SHADOW_QUEST_ID='q_shen_shadow_clues';
export const SHADOW_REGION='shadow_order_ruins' as const;
export const SHADOW_GATE={x:315,y:700};
export const SHADOW_EXIT={x:120,y:700};
export const SHADOW_ALTAR={x:620,y:700};
type Clue={id:string;region:RegionId;x:number;y:number};
// Coordinates use final authored maps (including their route expansions).
export const SHADOW_CLUES:readonly Clue[]=[
 {id:'village_rooftop',region:'ionia_village',x:365,y:560},
 {id:'forest_path',region:'ionia_forest',x:305,y:700},
 {id:'forest_canopy',region:'ionia_forest',x:825,y:430},
 {id:'forest_east',region:'ionia_forest',x:2840,y:700},
 {id:'temple_west',region:'ionia_wind_temple',x:430,y:700},
 {id:'temple_east',region:'ionia_wind_temple',x:1880,y:750},
 {id:'falls_summit',region:'ionia_spirit_falls',x:1090,y:465},
 {id:'falls_grotto',region:'ionia_spirit_falls',x:1580,y:765},
 {id:'border_lookout',region:'ionia_border_gate',x:2050,y:573},
 {id:'noxus_outskirts',region:'noxus_bastion',x:485,y:560},
];
const known=new Set(SHADOW_CLUES.map(c=>c.id));
export function cleanShadowClues(value:unknown):string[]{
 return Array.isArray(value)?[...new Set(value.filter(v=>typeof v==='string'&&known.has(v)))]:[];
}
export function sanitizeShadowQuest(s:PlayerSaveData):void{
 s.shadowClues=cleanShadowClues(s.shadowClues);
 s.shadowQuestAccepted=s.shadowQuestAccepted===true&&s.shadowClues.length>0;
 s.shadowQuestGuided=s.shadowQuestGuided===true&&s.shadowQuestAccepted&&s.shadowClues.length===10;
 s.shadowQuestCompleted=s.shadowQuestCompleted===true&&s.shadowQuestGuided;
 // Mid-fight transient state is never serialized; resume from Noxus safely.
 if(s.currentRegion===SHADOW_REGION)s.currentRegion='noxus_bastion';
 s.unlockedRegions=s.unlockedRegions.filter(r=>r!==SHADOW_REGION);
}
export function shadowQuestDialogue(save:PlayerSaveData,npc:NpcId):string|undefined{
 if(npc!=='merchant_shen'&&npc!=='temple_shen')return;
 const n=cleanShadowClues(save.shadowClues).length;
 if(!n)return;
 if(save.shadowQuestCompleted)return 'Hắn đã quay về bóng tối. Đừng để hận thù dẫn lối, Yasuo.';
 if(n<10)return `Phi tiêu của Hội Bóng Tối… Zed từng là người huynh đệ của ta. Tìm đủ mười dấu vết dọc đường Ionia tới Noxus. Ngươi đã có ${n}/10.`;
 return 'Mười dấu vết chỉ về Phế Tích Hội Bóng Tối. Lối kín bên đầu Pháo Đài Noxus đã lộ ra. Hãy cẩn trọng: Zed không phải đối thủ dễ dàng.';
}
export function acknowledgeShadowQuest(ctx:GameEngineContext,npc:NpcId):void{
 if(ctx.dev.isDevMode||!shadowQuestDialogue(ctx.save,npc)||ctx.save.shadowQuestCompleted)return;
 ctx.save.shadowQuestAccepted=true;
 if(cleanShadowClues(ctx.save.shadowClues).length===10)ctx.save.shadowQuestGuided=true;
 ctx.persistSave();ctx.emitHud();
}
const near=(ctx:GameEngineContext,point:{x:number;y:number},r=72)=>Math.hypot(ctx.player.x+ctx.player.w/2-point.x,ctx.player.y+ctx.player.h-point.y)<=r;
export function shadowCluesForRegion(save:Pick<PlayerSaveData,'shadowClues'>,region:RegionId):Clue[]{
 const collected=new Set(cleanShadowClues(save.shadowClues));
 return SHADOW_CLUES.filter(c=>c.region===region&&!collected.has(c.id));
}
export function shadowGateVisible(save:Pick<PlayerSaveData,'shadowQuestGuided'|'shadowQuestCompleted'>):boolean{
 return save.shadowQuestGuided===true&&!save.shadowQuestCompleted;
}
export type ShadowEncounter={enemy:EnemyEntity;phase:'fight'|'channel'|'dialogue'|'escape';elapsed:number;duration:number};
export function shadowSceneLocked(ctx:GameEngineContext):boolean{
 return !!ctx.shadowEncounter&&ctx.shadowEncounter.phase!=='fight';
}
export function shadowEncounterActive(ctx:GameEngineContext):boolean{
 return !ctx.dev.isDevMode&&ctx.save.currentRegion===SHADOW_REGION&&!!ctx.shadowEncounter;
}
export function shadowPrompt(ctx:GameEngineContext):string|undefined{
 if(ctx.dev.isDevMode||ctx.dev.practice||ctx.player.hp<=0||ctx.shadowEncounter)return;
 const r=ctx.save.currentRegion;
 if(shadowCluesForRegion(ctx.save,r).some(c=>near(ctx,c)))return '[F] Nhặt phi tiêu lạ';
 if(r==='noxus_bastion'&&shadowGateVisible(ctx.save)&&near(ctx,SHADOW_GATE))return '[F] Vào Phế Tích Hội Bóng Tối';
 if(r===SHADOW_REGION){
  if(near(ctx,SHADOW_EXIT,95))return '[F] Rời phế tích';
  if(!ctx.save.shadowQuestCompleted&&near(ctx,SHADOW_ALTAR,95))return '[F] Điều tra dấu bóng tối';
 }
}
export function startShadowEncounter(ctx:GameEngineContext):void{
 if(ctx.dev.isDevMode||ctx.save.currentRegion!==SHADOW_REGION||!shadowGateVisible(ctx.save)||ctx.shadowEncounter)return;
 spawnEnemyFromTemplate(ctx,-1,'zed_bot',900,700,80,1420);
 const e=ctx.enemies.at(-1)!;
 const level=Math.max(25,ctx.save.level+15);
 e.name='Zed · Chúa Tể Bóng Tối';e.level=level;e.bot=createChampionBot('zed',level);e.botEngaged=true;
 e.atk=Math.max(260,ctx.player.maxHp*.32);e.magicPower=e.atk;e.maxHp=Math.max(5000,ctx.player.maxHp*9);e.hp=e.maxHp;
 e.expReward=e.goldReward=0;
 ctx.shadowEncounter={enemy:e,phase:'fight',elapsed:0,duration:0};
 ctx.showBanner('Zed: Kẻ nào dám bước vào lãnh địa của ta?');ctx.emitHud();
}
export function tryShadowInteract(ctx:GameEngineContext):boolean{
 if(!shadowPrompt(ctx))return false;
 const r=ctx.save.currentRegion;
 const clue=shadowCluesForRegion(ctx.save,r).find(c=>near(ctx,c));
 if(clue){
  ctx.save.shadowClues=[...cleanShadowClues(ctx.save.shadowClues),clue.id];
  const n=ctx.save.shadowClues.length;
  soundFX.playCoin();ctx.showBanner(n===10?'Đủ 10 phi tiêu · Hãy trở lại gặp Shen.':`Phi tiêu lạ · ${n}/10 · Hỏi Shen về dấu vết.`);
  ctx.persistSave();ctx.emitHud();return true;
 }
 if(r==='noxus_bastion'&&shadowGateVisible(ctx.save)){
  if(ctx.yone.spirit)return true;
  ctx.loadRegion(SHADOW_REGION,{x:195,y:700});ctx.showBanner('Phế Tích Hội Bóng Tối');return true;
 }
 if(r===SHADOW_REGION&&near(ctx,SHADOW_EXIT,95)){
  if(ctx.yone.spirit)return true;
  ctx.loadRegion('noxus_bastion',{x:SHADOW_GATE.x-45,y:700});return true;
 }
 startShadowEncounter(ctx);return true;
}
export function beginShadowRescue(ctx:GameEngineContext):void{
 const scene=ctx.shadowEncounter;if(!scene||scene.phase!=='fight')return;
 const p=ctx.player;p.hp=Math.max(1,Math.round(Math.min(p.hp,p.maxHp*.15)));p.vx=p.vy=p.dashingTimer=p.ultTimer=0;
 p.invulnTimer=10;ctx.duelRoot=ctx.duelKnockup=ctx.duelStunTimer=0;ctx.duelStunnedUntilLanding=false;
 scene.enemy.bot!.action=null;scene.enemy.vx=scene.enemy.vy=0;
 if(scene.enemy.bot!.zed){scene.enemy.bot!.zed.animation={move:'r',remaining:3};scene.enemy.bot!.zed.mark=undefined;}
 ctx.projectiles=[];ctx.karmaBlasts=[];ctx.tornadoes=[];ctx.windWalls=[];ctx.slashArcs=[];
 ctx.yone.action=null;ctx.yone.spirit=null;ctx.allyChampion.actionTimer=0;ctx.allyChampion.ireliaWHold=undefined;
 ctx.yone.shield=Math.max(ctx.yone.shield,shenRShield(p,60));ctx.yone.shieldTimer=5;
 scene.phase='channel';scene.elapsed=0;scene.duration=3;
 soundFX.playIonianCue('shen','r',()=>soundFX.playLevelUp());
 ctx.showBanner('Shen: Dừng lại! Ta đang tới.');ctx.emitHud();
}
/** Return true while the cinematic owns this frame. */
export function tickShadowEncounter(ctx:GameEngineContext,dt:number):boolean{
 if(!shadowEncounterActive(ctx))return false;
 const scene=ctx.shadowEncounter!,p=ctx.player;scene.elapsed+=dt;
 if(scene.phase==='fight'){
  // Story-only 25% faster cooldown clock (normal bot AI still executes the skills).
  for(const key of ['q','w','e','r'] as const)scene.enemy.bot!.cooldowns[key]=Math.max(0,scene.enemy.bot!.cooldowns[key]-dt/3);
  // Fail-safe for outlier builds: Zed's scripted overwhelming duel never kills player or blocks progress forever.
  if(p.hp<=p.maxHp*.15||scene.elapsed>=40||scene.enemy.hp<=scene.enemy.maxHp*.12)beginShadowRescue(ctx);
  return scene.phase!=='fight';
 }
 p.vx=p.vy=0;p.invulnTimer=5;
 if(scene.phase==='channel'&&scene.elapsed>=3){
  scene.phase='dialogue';scene.elapsed=0;scene.duration=5;
  ctx.showBanner('Shen: Zed. Chuyện giữa chúng ta không liên quan đến người này.');ctx.emitHud();
 }else if(scene.phase==='dialogue'){
  if(scene.elapsed>=2.5&&scene.elapsed-dt<2.5)ctx.showBanner('Zed: Lần này ta tha cho hắn. Đừng xen vào nữa, Shen.');
  if(scene.elapsed>=5){scene.phase='escape';scene.elapsed=0;scene.duration=.8;
   if(scene.enemy.bot?.zed){
    const e=scene.enemy;const x=Math.max(95,Math.min(1400,e.x+e.facing*180));
    e.bot!.zed!.shadows.push({x:x+e.w/2,y:e.y+e.h/2,life:.8,maxLife:.8,kind:'w'});
    e.bot!.zed!.animation={move:'w',remaining:.8};e.x=x;
   }
   soundFX.playDash();ctx.showBanner('Zed biến mất vào bóng tối…');}
 }else if(scene.phase==='escape'&&scene.elapsed>=.8){
  // Completion once only, no death/reward path or main quest changes.
  recordQuestCompletion(ctx.save,SHADOW_QUEST_ID);ctx.save.shadowQuestCompleted=true;
  ctx.shadowEncounter=undefined;ctx.save.shadowQuestAccepted=true;
  ctx.player.hp=Math.max(ctx.player.hp,Math.round(ctx.player.maxHp*.40));
  ctx.loadRegion('noxus_bastion',{x:SHADOW_GATE.x-45,y:700});
  ctx.player.invulnTimer=2;
  ctx.showBanner('Hoàn thành · Dấu Vết Hội Bóng Tối');ctx.persistSave();ctx.emitHud();
 }
 return true;
}
