/** Ionia finale encounter: scripted loss, cinematic, then its independent
 * Campaign completion. Never reuse the opening bridge reward or completion. */
import type {GameEngineContext} from './context';
import type {AtakhanAction,DamageKind,EnemyEntity,NpcId,NpcDef,RegionDef} from '../types';
import {spawnEnemyFromTemplate} from './enemies';
import {addShake,computeChampionStats,resetPlayerCombatState,spawnBurst,spawnDamageText,spawnFloatingText} from './combat';
import {beginAtakhanAttack,cancelAtakhanAttack} from './atakhanCombat';
import {REGIONS,getChampionBasicAttackTime,getChampionQCooldown} from '../worldData';
import {YUNARA_Q_DURATION,YUNARA_R_DURATION,YUNARA_RANGE} from '../champions/yunaraCombat';
import {YUNARA_MAX_STACKS} from '../champions/yunaraVisual';
import {XIN_R_DURATION,XIN_Q_DURATION,XIN_E_SPEED_DURATION,XIN_E_RANGE,XIN_E_MARKED_RANGE,XIN_BASIC_REACH} from '../champions/xinzhaoCombat';
import {XIN_W_TIMING,XIN_W_RANGE,XIN_R_RADIUS,XIN_E_TIMING,xinEDashProgress} from '../champions/xinzhaoTiming';
import {atakhanRendDefense,type AtakhanRend} from './atakhanRend';
import {applyHextechSlow} from './hextechItemRules';
import {CHAMPION_RESOURCE,newCombatResource,canSpendResource,championSkillCost,spendResource,updateResource,type CombatResource} from './combatResource';
import {soundFX} from '../audio';
import {DEV_FINAL_ATAKHAN_SCENARIO} from './devBossScenarios';
import {FINAL_ZAAHEN_CINEMATIC} from './finalAtakhanCinematicTiming';
import {advanceFinalZaahenCinematic,prepareFinalZaahenStaging} from './finalAtakhanCinematic';

export const FINAL_ATAKHAN_REGION='ionia_atakhan_camp';
export const FINAL_ATAKHAN_START_X=1360;
export const FINAL_ATAKHAN_BOUNDS={left:1200,right:2180};
export const FINAL_ATAKHAN_LIMIT_SECONDS=60;
export const FINAL_ATAKHAN_REVEAL_SECONDS=FINAL_ZAAHEN_CINEMATIC.end;
export const FINAL_ATAKHAN_DEV_REVEAL_SECONDS=FINAL_ZAAHEN_CINEMATIC.end;
export const FINAL_ALLY_IDS=['yunara','xinzhao'] as const;
export type FinalAllyId=typeof FINAL_ALLY_IDS[number];
export type FinalAllyAction='basic'|'q'|'w'|'e'|'r';
export type FinalAlly={
 id:FinalAllyId;x:number;y:number;w:number;h:number;hp:number;maxHp:number;facing:1|-1;
 vx:number;attackTimer:number;attackCooldown:number;impactPending:boolean;hitTimer:number;defeatAge:number;
 action?:FinalAllyAction;actionDuration:number;actionFacing:1|-1;firstImpactPending:boolean;dashFrom?:number;dashTo?:number;
 ad:number;ap:number;level:number;cd:Record<'q'|'w'|'e'|'r',number>;casts:Record<FinalAllyAction,number>;
 qStacks:number;qRemaining:number;rRemaining:number;eRemaining:number;passive:number;challengeRemaining:number;qVisualStrike?:number;
 fleeUntil:number;fleeTo?:number;resource?:CombatResource;observedAttack?:AtakhanAction;observedPulse?:number;reactAt:number;atakhanRend?:AtakhanRend;
};
export type FinalAtakhanEncounter={
 enemy:EnemyEntity;allies:Record<FinalAllyId,FinalAlly>;
 phase:'fight'|'fall'|'reveal'|'aftermath';elapsed:number;sceneAge:number;nextFallAt:number;
 /** The still-standing allies only; no defeated actor is resurrected. */
 remainingFalls:FinalAllyId[];fallOrder:FinalAllyId[];revealCount:number;focusX?:number;
 devRestore?:{godMode:boolean;enemyAiActive:boolean};
 cinematicStage?:{bossFromX:number;bossToX:number;yunaraX:number;playerX?:number};
 revivedPlayer?:boolean;
};
const names:Record<FinalAllyId,string>={yunara:'Yunara',xinzhao:'Xin Zhao'};
export const isFinalAtakhanActive=(ctx:GameEngineContext)=>!!ctx.finalAtakhan&&ctx.finalAtakhan.phase!=='aftermath';
export const isFinalAtakhanScene=(ctx:GameEngineContext)=>!!ctx.finalAtakhan&&(ctx.finalAtakhan.phase==='fall'||ctx.finalAtakhan.phase==='reveal');
export const isFinalAtakhanBoss=(ctx:GameEngineContext,e:EnemyEntity)=>ctx.finalAtakhan?.enemy===e;
export const finalAtakhanHpFloor=(e:EnemyEntity)=>Math.max(101,Math.ceil(e.maxHp*.35));
const campEligible=(ctx:GameEngineContext)=>ctx.save.currentRegion===FINAL_ATAKHAN_REGION&&!ctx.save.finalAtakhanCleared&&!ctx.dev.practice&&(ctx.dev.isDevMode||ctx.save.borderSkirmishCleared);
/** The authored camp has two story phases, sharing render and interaction data. */
export function finalAtakhanNpcs(ctx:GameEngineContext,region:RegionDef):NpcDef[]{
 if(region.id!==FINAL_ATAKHAN_REGION)return region.npcs;
 if(isFinalAtakhanActive(ctx))return [];
 if(!ctx.save.finalAtakhanCleared)return region.npcs;
 return [
  {...region.npcs[0],dialog:'Xin Zhao đã hy sinh để cứu chúng ta. Ta vẫn còn sống… và sẽ nhớ mãi lời hứa của anh ấy.'},
  {id:'atakhan_zaahen',name:'Zaahen',title:'Darkin',x:region.npcs[1].x,y:region.groundY,
   dialog:ctx.save.darkinQuestStarted?'Atakhan chỉ là khởi đầu. Hãy chuẩn bị cho hành trình tìm hiểu các Darkin.':'Atakhan đã ngã xuống, nhưng những Darkin khác vẫn còn ngoài kia. Hãy cùng ta tìm hiểu dấu vết của chúng.'}
 ];
}
export function beginDarkinQuest(ctx:GameEngineContext,npcId:NpcId){
 if(npcId!=='atakhan_zaahen'||!ctx.save.finalAtakhanCleared||ctx.save.darkinQuestStarted||ctx.save.currentRegion!==FINAL_ATAKHAN_REGION)return;
 ctx.save.darkinQuestStarted=true;ctx.persistSave();ctx.showBanner('Đã mở chuỗi nhiệm vụ: Darkin');ctx.emitHud();
}
export function recordFinalBriefing(ctx:GameEngineContext,npcId:NpcId){
 if(!campEligible(ctx)||ctx.finalAtakhan)return;
 const id=npcId==='atakhan_yunara'?'yunara':npcId==='atakhan_xinzhao'?'xinzhao':undefined;if(!id)return;
 const talks=ctx.finalAtakhanBriefings??=[];
 if(!talks.includes(id))talks.push(id);
}
export function finalAtakhanHint(ctx:GameEngineContext){
 const f=ctx.finalAtakhan;
 if(f?.phase==='fight')return 'Atakhan · Cùng Yunara và Xin Zhao cầm cự!';
 if(f?.phase==='fall')return 'Atakhan đã áp đảo đội hình…';
 if(f?.phase==='reveal')return f.sceneAge>=FINAL_ZAAHEN_CINEMATIC.reviveStart?'Hồi sinh và gặp lại đồng đội…':f.sceneAge<FINAL_ZAAHEN_CINEMATIC.farewellEnd?'Lời từ biệt của Xin Zhao…':f.sceneAge<FINAL_ZAAHEN_CINEMATIC.dissolve?'Xin Zhao đang tan biến…':f.sceneAge<FINAL_ZAAHEN_CINEMATIC.appear?'Triệu hồi Zaahen…':'Zaahen đã xuất hiện…';
 if(ctx.save.finalAtakhanCleared)return ctx.save.darkinQuestStarted?'Darkin · Chuỗi nhiệm vụ đã mở.':'Atakhan đã bị tiêu diệt · Gặp Yunara và Zaahen tại trại.';
 return (ctx.finalAtakhanBriefings?.length??0)===2
  ? 'Đã tập hợp đồng đội · Đi sang phải đến bãi tập kết, nhấn F để đối đầu Atakhan.'
  : 'Trại Linh Sơn · Nói chuyện với Yunara và Xin Zhao ('+(ctx.finalAtakhanBriefings?.length??0)+'/2).';
}
export function nearFinalAtakhanStart(ctx:GameEngineContext){
 return campEligible(ctx)&&!ctx.finalAtakhan&&Math.abs(ctx.player.x+ctx.player.w/2-FINAL_ATAKHAN_START_X)<100&&Math.abs(ctx.player.y+ctx.player.h-REGIONS[FINAL_ATAKHAN_REGION].groundY)<95;
}
export function finalAtakhanStartPrompt(ctx:GameEngineContext){
 if(!nearFinalAtakhanStart(ctx))return undefined;
 return (ctx.finalAtakhanBriefings?.length??0)===2?'[F] Cùng đồng đội đối đầu Atakhan':'Hãy gặp Yunara và Xin Zhao trước';
}
export function tryFinalAtakhanStart(ctx:GameEngineContext):boolean{
 if(!nearFinalAtakhanStart(ctx))return false;
 if(ctx.finalAtakhanBriefings?.length!==2){ctx.showBanner('Hãy nói chuyện với cả Yunara và Xin Zhao trước.');return true;}
 const p=ctx.player, floor=REGIONS[FINAL_ATAKHAN_REGION].groundY;
 // Dev rehearsal runs with live AI and real incoming damage, isolated from Campaign.
 const devRestore=ctx.dev.isDevMode?{godMode:ctx.dev.godMode,enemyAiActive:ctx.dev.enemyAiActive}:undefined;
 if(devRestore){ctx.dev.godMode=false;ctx.dev.enemyAiActive=true;ctx.dev.panelOpen=false;ctx.dev.animationOverride='auto';
  ctx.enemies=[];ctx.respawnTimers=[];ctx.projectiles=[];ctx.karmaBlasts=[];ctx.tornadoes=[];ctx.windWalls=[];ctx.slashArcs=[];
 }
 // Negative spawn index is not an authored permanent boss and ignores old bridge defeat flags.
 spawnEnemyFromTemplate(ctx,-2,'boss_azakana',1900,floor,FINAL_ATAKHAN_BOUNDS.left,FINAL_ATAKHAN_BOUNDS.right);
 const e=ctx.enemies.at(-1)!;
 e.name='Atakhan · Đối đầu cuối Ionia';e.maxHp=Math.max(14000,Math.ceil(p.maxHp*12));e.hp=e.maxHp;
 const offense=Math.max(115,Math.ceil(p.maxHp*.16));
 e.atk=offense;e.magicPower=offense;e.armor=180;e.magicResist=180;e.attackCooldown=.6;e.moveSpeed=188;e.bossEngaged=true;e.expReward=0;e.goldReward=0;
 const ally=(id:FinalAllyId,x:number):FinalAlly=>{
   const maxHp=Math.round(Math.max(1000,p.maxHp*(id==='xinzhao'?1.25:.85))),stats=computeChampionStats(ctx.save.level,id);
   return {id,x,y:floor-72,w:44,h:72,hp:maxHp,maxHp,facing:1,vx:0,attackTimer:0,attackCooldown:0,impactPending:false,hitTimer:0,defeatAge:0,
    actionDuration:0,actionFacing:1,firstImpactPending:false,ad:stats.attack,ap:stats.magicPower,level:ctx.save.level,
    cd:{q:0,w:0,e:0,r:0},casts:{basic:0,q:0,w:0,e:0,r:0},qStacks:0,qRemaining:0,rRemaining:0,eRemaining:0,passive:0,challengeRemaining:0,
    fleeUntil:0,reactAt:0,resource:newCombatResource(CHAMPION_RESOURCE[id],ctx.save.level)};

 };
 ctx.finalAtakhan={enemy:e,allies:{yunara:ally('yunara',p.x-55),xinzhao:ally('xinzhao',p.x+100)},phase:'fight',elapsed:0,sceneAge:0,nextFallAt:0,remainingFalls:[],fallOrder:[],revealCount:0,devRestore};
 p.vx=0;p.vy=0;p.facing=1;
 ctx.showBanner('Yunara và Xin Zhao: Cùng nhau cầm cự trước Atakhan!');
 ctx.emitHud();return true;
}
export function finalAtakhanTargets(ctx:GameEngineContext){
 const f=ctx.finalAtakhan;return f?.phase==='fight'?FINAL_ALLY_IDS.map(id=>f.allies[id]).filter(a=>a.hp>0):[];
}
// Shared raw cap before armor/shields: ordinary finale hits have counterplay,
// even with low-health builds. Volley caps each bolt separately. Gradual late
// pressure is bounded; actual lethal script still occurs by 60 seconds.
export function capFinalAtakhanRaw(ctx:GameEngineContext,boss:EnemyEntity,raw:number,maxHp:number,volley=false,ring=false):number{
 if(!isFinalAtakhanBoss(ctx,boss))return raw;
 const ramp=1+Math.min(.35,Math.max(0,(ctx.finalAtakhan!.elapsed-20)/35*.35));
 return Math.min(raw*ramp,Math.max(1,maxHp*(volley?.07:ring?.12:.24)));
}
export function damageFinalAtakhanAlly(ctx:GameEngineContext,id:FinalAllyId,raw:number,kind:DamageKind,source?:EnemyEntity,volley=false,ring=false){
 const f=ctx.finalAtakhan;if(!f||f.phase!=='fight')return 0;
 const a=f.allies[id];if(!a||a.hp<=0||!Number.isFinite(raw)||raw<=0)return 0;
 if(source&&isFinalAtakhanBoss(ctx,source)){
  if(id==='xinzhao'&&a.rRemaining>0&&Math.hypot(a.x+a.w/2-source.x-source.w/2,a.y+a.h/2-source.y-source.h/2)>XIN_R_RADIUS){
   spawnFloatingText(ctx,a.x+a.w/2,a.y-24,'BÁN NGUYỆT · CHẶN','#fde68a',.65);return 0;
  }
  raw=capFinalAtakhanRaw(ctx,source,raw,a.maxHp,volley,ring);
 }
 const defense=atakhanRendDefense(id==='xinzhao'?70:45,a,ctx.time);
 const amount=Math.min(a.hp,Math.max(1,Math.round(raw*(kind==='true'?1:130/(130+defense)))));
 a.hp-=amount;a.hitTimer=.32;
 spawnDamageText(ctx,a.x+a.w/2,a.y-10,amount,kind,false);
 if(a.hp<=0){a.vx=0;a.attackTimer=0;a.attackCooldown=0;a.impactPending=false;a.firstImpactPending=false;a.action=undefined;f.fallOrder.push(id);soundFX.playIonianCue(id,'death',undefined,'bot');soundFX.playAtakhanVoice('kill');}
 ctx.hudVitalDirty=true;return amount;
}
export function clampFinalAtakhan(ctx:GameEngineContext,body:{x:number;w:number;vx:number}){
 if(!isFinalAtakhanActive(ctx))return;
 const x=Math.max(FINAL_ATAKHAN_BOUNDS.left,Math.min(FINAL_ATAKHAN_BOUNDS.right-body.w,body.x));
 if(body.x!==x){body.x=x;body.vx=0;}
}
export function finalAtakhanAllyHit(ctx:GameEngineContext,id:FinalAllyId,raw:number,label='Đánh thường',kind:DamageKind='physical'){
 const f=ctx.finalAtakhan;if(!f||f.phase!=='fight'||!Number.isFinite(raw))return 0;
 const boss=f.enemy,defense=kind==='magic'?boss.magicResist??0:boss.armor??0;
 const amount=Math.min(Math.max(0,boss.hp-finalAtakhanHpFloor(boss)),Math.max(0,Math.round(raw*(kind==='true'?1:Math.max(.25,130/(130+defense))))));
 if(amount>0){boss.hp-=amount;boss.hitFlashTimer=.12;
  spawnDamageText(ctx,boss.x+boss.w/2,boss.y-16,amount,kind,false);
  spawnBurst(ctx,boss.x+boss.w/2,boss.y+boss.h*.5,id==='yunara'?'#c4b5fd':'#93c5fd',8,130);
  spawnFloatingText(ctx,boss.x+boss.w/2,boss.y-38,names[id]+' · '+label,'#a5f3fc',.6);ctx.hudVitalDirty=true;
  const ally=f.allies[id];
  if(id==='yunara'&&label==='Đánh thường'&&ally.qRemaining<=0&&ally.rRemaining<=0)ally.qStacks=Math.min(YUNARA_MAX_STACKS,ally.qStacks+1);
  if(id==='yunara'&&label.startsWith('W'))applyHextechSlow(boss,ctx.time,ally.rRemaining>0?.5:.35,1.5,false);
 }
 return amount;
}
const center=(a:{x:number;w:number})=>a.x+a.w/2;
const gap=(a:FinalAlly,b:EnemyEntity)=>Math.abs(center(a)-center(b));
const inRange=(a:FinalAlly,b:EnemyEntity,d:number)=>gap(a,b)<=d&&Math.abs(a.y+a.h-b.y-b.h)<100;
const zoneHits=(a:FinalAlly,z:{x:number;y:number;w:number;h:number},x=a.x)=>x+a.w>z.x&&x<z.x+z.w&&a.y+a.h>z.y&&a.y<z.y+z.h;
const clampX=(a:FinalAlly,x:number)=>Math.max(FINAL_ATAKHAN_BOUNDS.left,Math.min(FINAL_ATAKHAN_BOUNDS.right-a.w,x));
const move=(a:FinalAlly,x:number,speed:number,dt:number)=>{
 const dx=clampX(a,x)-a.x;
 a.vx=Math.abs(dx)>1?Math.sign(dx)*speed:0;
 a.x=clampX(a,a.x+Math.sign(dx)*Math.min(Math.abs(dx),speed*dt));
};
function cancelAllyCast(a:FinalAlly){
 a.attackTimer=0;a.impactPending=false;a.firstImpactPending=false;a.action=undefined;a.dashFrom=a.dashTo=undefined;
}
const allyCost=(a:FinalAlly,k:'q'|'w'|'e'|'r')=>a.id==='yunara'&&a.rRemaining>0&&k!=='r'?0:championSkillCost(a.id,k.toUpperCase() as 'Q'|'W'|'E'|'R');
function startAllyCast(ctx:GameEngineContext,a:FinalAlly,action:FinalAllyAction,duration:number){
 a.action=action;a.actionDuration=a.attackTimer=duration;a.actionFacing=a.facing;a.impactPending=true;a.firstImpactPending=false;a.vx=0;a.casts[action]++;
 if(action==='basic'){
  const multiplier=a.id==='yunara'?(a.qRemaining>0||a.rRemaining>0?1.45:1):(a.eRemaining>0?1.4:1);
  a.attackCooldown=getChampionBasicAttackTime(a.id,a.level,multiplier);
  if(a.id==='xinzhao')a.qVisualStrike=a.qStacks>0?4-a.qStacks:undefined;
 }else {spendResource(a.resource,allyCost(a,action));a.cd[action]={q:getChampionQCooldown(a.id,a.level),w:a.id==='yunara'?8:7,e:a.id==='yunara'?7:9,r:a.id==='yunara'?35:24}[action];}
 soundFX.playIonianCue(a.id,action,undefined,'bot');
}
function fireYunaraShot(ctx:GameEngineContext,a:FinalAlly,b:EnemyEntity,skill:boolean){
 const empowered=a.qRemaining>0||a.rRemaining>0;
 const superMode=skill&&a.rRemaining>0;
 const x=center(a)+a.facing*15,y=a.y+a.h*.35,angle=Math.atan2(b.y+b.h*.5-y,center(b)-x);
 const speed=skill?superMode?1600:690:720;
 const raw=skill?(superMode?65:35)+(superMode?.85:.55)*a.ad+.35*a.ap:a.ad+8+.08*a.ap+(empowered?18+.12*a.ap:0);
 ctx.projectiles.push({finalAtakhanAlly:'yunara',x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,radius:skill?16:9,damage:raw,
  damageKind:skill?'magic':'physical',sourceName:skill?(superMode?'W Hồ Quang Hủy Diệt':'W Niệm Châu Phán Quyết'):'Đánh thường',
  color:'#dac4ff',glowColor:'#b16eff',fromPlayer:true,life:skill?1.1:.85,style:'orb',isSkill:skill,
  homing:{target:{kind:'enemy',uid:b.uid},turnRate:skill?2:4},lockedTargetOnly:true,
  ...(skill?{yunaraSlow:superMode?.5:.35,piercing:superMode}:{yunaraBasic:{critical:false,magic:0,empowered}})});
}
function resolveAllyCast(ctx:GameEngineContext,a:FinalAlly,b:EnemyEntity){
 const action=a.action;if(!action)return;
 if(a.id==='yunara'){
  if(action==='basic'&&inRange(a,b,YUNARA_RANGE))fireYunaraShot(ctx,a,b,false);
  if(action==='q'){a.qStacks=0;a.qRemaining=YUNARA_Q_DURATION;spawnBurst(ctx,center(a),a.y+a.h/2,'#c084fc',12,120);}
  if(action==='w'&&inRange(a,b,a.rRemaining>0?570:460))fireYunaraShot(ctx,a,b,true);
  if(action==='e'){a.eRemaining=2;if(a.rRemaining>0)a.x=clampX(a,a.x-a.actionFacing*150);}
  if(action==='r'){a.rRemaining=YUNARA_R_DURATION;a.qRemaining=0;a.qStacks=0;a.cd.w*=.2;a.cd.e*=.2;spawnBurst(ctx,center(a),a.y+a.h/2,'#f0abfc',24,180);}
  return;
 }
 const hit=(raw:number,label:string,d:number,kind:DamageKind='physical')=>inRange(a,b,d)?finalAtakhanAllyHit(ctx,a.id,raw,label,kind):0;
 if(action==='q'){a.qStacks=3;a.qRemaining=XIN_Q_DURATION;a.attackCooldown=0;}
 if(action==='basic'){
  const third=a.passive===2,emp=a.qStacks>0;
  if(hit(a.ad*.95+(third?20+.15*a.ad:0)+(emp?25+.25*a.ad:0),emp?'Q Liên Hoàn Tam Kích':'Đánh thường',XIN_BASIC_REACH+35)>0){
   a.passive=third?0:a.passive+1;
   if(third){const heal=Math.min(a.maxHp-a.hp,Math.round(12+.02*a.maxHp+.08*a.ad));a.hp+=heal;if(heal>0)spawnFloatingText(ctx,center(a),a.y-20,'+'+heal+' HP','#4ade80',.7);}
   if(emp){a.qStacks--;a.cd.w=Math.max(0,a.cd.w-1);a.cd.e=Math.max(0,a.cd.e-1);a.cd.r=Math.max(0,a.cd.r-1);}
  }
 }
 if(action==='w'&&hit(40+.8*a.ad,'W Phong Lôi Thương · Đâm',XIN_W_RANGE)>0){a.challengeRemaining=3;applyHextechSlow(b,ctx.time,.5,1,false);}
 if(action==='e'){a.eRemaining=XIN_E_SPEED_DURATION;hit(40+.4*a.ap,'E Can Trường',115,'magic');}
 if(action==='r'){a.rRemaining=XIN_R_DURATION;hit(90+.65*a.ad+Math.min(180,b.hp*.1),'R Bán Nguyệt Thương',XIN_R_RADIUS);}
}
function advanceAllyCast(ctx:GameEngineContext,a:FinalAlly,b:EnemyEntity,dt:number){
 if(a.attackTimer<=0)return;
 const before=a.actionDuration-a.attackTimer;
 a.attackTimer=Math.max(0,a.attackTimer-dt);
 const elapsed=a.actionDuration-a.attackTimer;
 if(a.action==='e'&&a.id==='xinzhao'&&a.dashFrom!==undefined&&a.dashTo!==undefined){
   a.x=clampX(a,a.dashFrom+(a.dashTo-a.dashFrom)*xinEDashProgress(Math.min(1,elapsed/XIN_E_TIMING.travel)));
 }
 if(a.firstImpactPending&&a.action==='w'&&elapsed>=.08){
   a.firstImpactPending=false;
   if(inRange(a,b,130))finalAtakhanAllyHit(ctx,a.id,25+.45*a.ad,'W Phong Lôi Thương · Quét');
 }
 const impact=a.action==='w'&&a.id==='xinzhao'?XIN_W_TIMING.thrust:a.action==='e'&&a.id==='xinzhao'?XIN_E_TIMING.impact:a.actionDuration*.58;
 if(a.impactPending&&before<=impact&&elapsed>=impact){a.impactPending=false;resolveAllyCast(ctx,a,b);}
 if(a.attackTimer<=0){a.action=undefined;a.dashFrom=a.dashTo=undefined;}
}
function dodgeTarget(ctx:GameEngineContext,a:FinalAlly,f:FinalAtakhanEncounter):number|undefined{
 const attack=f.enemy.atakhanAction;
 if(attack!==a.observedAttack||attack?.pulseIndex!==a.observedPulse){a.observedAttack=attack;a.observedPulse=attack?.pulseIndex;a.reactAt=ctx.time+(a.id==='yunara'?.20:.26);}
 if(ctx.time<a.reactAt||!attack||attack.resolved||!attack.zones.some(z=>zoneHits(a,z)))return undefined;
 const left=(attack.nextPulseAt??attack.windup)-attack.elapsed;
 const speed=a.id==='yunara'?300:265;
 const candidates=attack.zones.flatMap(z=>[z.x-a.w-15,z.x+z.w+15]).map(x=>clampX(a,x))
  .filter(x=>!attack.zones.some(z=>zoneHits(a,z,x))&&Math.abs(x-a.x)<=speed*(left-.035));
 const crowd=(x:number)=>Math.max(0,90-Math.abs(x+a.w/2-center(ctx.player)))+
  Object.values(f.allies).filter(q=>q!==a&&q.hp>0).reduce((n,q)=>n+Math.max(0,75-Math.abs(x+a.w/2-center(q))),0);
 candidates.sort((x,y)=>Math.abs(x-a.x)+crowd(x)*.8-Math.abs(y-a.x)-crowd(y)*.8);
 return candidates[0];
}
export function updateFinalAtakhanAllies(ctx:GameEngineContext,dt:number){
 const f=ctx.finalAtakhan;if(!f||f.phase!=='fight')return;
 f.elapsed+=dt;
 const b=f.enemy;
 for(const a of Object.values(f.allies)){
  if(a.hp<=0){a.defeatAge=Math.min(1,a.defeatAge+dt);continue;}
  a.hitTimer=Math.max(0,a.hitTimer-dt);a.attackCooldown=Math.max(0,a.attackCooldown-dt);
  for(const k of ['q','w','e','r'] as const)a.cd[k]=Math.max(0,a.cd[k]-dt);updateResource(a.resource,dt);
  a.qRemaining=Math.max(0,a.qRemaining-dt);a.eRemaining=Math.max(0,a.eRemaining-dt);
  const oldR=a.rRemaining;a.rRemaining=Math.max(0,a.rRemaining-dt);
  if(a.id==='yunara'&&oldR>0&&!a.rRemaining){a.cd.w*=.2;a.cd.e*=.2;}
  if(a.id==='xinzhao'&&!a.qRemaining)a.qStacks=0;
  a.challengeRemaining=Math.max(0,a.challengeRemaining-dt);
  const evade=dodgeTarget(ctx,a,f);
  if(evade!==undefined){
   // Deliberately commit to a safe point until the telegraph resolves; don't
   // instantly walk back into the warning after stepping outside it.
   a.fleeUntil=ctx.time+Math.max(.08,((b.atakhanAction!.nextPulseAt??b.atakhanAction!.windup)-b.atakhanAction!.elapsed)+.12);a.fleeTo=evade;
   // Yunara E is a real mobility skill, use it when a telegraphed band
   // threatens instead of waiting for an unlikely point-blank attack.
   if(a.id==='yunara'&&a.cd.e<=0&&canSpendResource(a.resource,allyCost(a,'e'))){
    cancelAllyCast(a);startAllyCast(ctx,a,'e',.18);a.eRemaining=2;a.impactPending=false;
    if(a.rRemaining>0)a.x=clampX(a,a.x+Math.sign(evade-a.x)*Math.min(150,Math.abs(evade-a.x)));
   }else if(a.action!=='e')cancelAllyCast(a);
  }
  if(a.fleeUntil>ctx.time&&a.fleeTo!==undefined){
   move(a,a.fleeTo,a.id==='yunara'?(a.eRemaining>0?360:300):265,dt);
   if(a.action==='e'&&a.id==='yunara'&&a.attackTimer>0)advanceAllyCast(ctx,a,b,dt);
   continue;
  }
  a.fleeTo=undefined;
  if(a.attackTimer>0){a.vx=0;advanceAllyCast(ctx,a,b,dt);continue;}
  const dx=center(b)-center(a),d=Math.abs(dx);
  a.facing=dx>=0?1:-1;
  if(a.hitTimer>0){a.vx=0;continue;}
  const ready=(k:'q'|'w'|'e'|'r')=>a.cd[k]<=0&&canSpendResource(a.resource,allyCost(a,k));
  const cast=(k:FinalAllyAction,time:number)=>startAllyCast(ctx,a,k,time);
  if(a.id==='yunara'){
   const active=a.qRemaining>0||a.rRemaining>0;
   if(ready('r')&&f.elapsed>10&&!active&&d<500){cast('r',.5);continue;}
   if(ready('q')&&!active&&a.qStacks>=YUNARA_MAX_STACKS){cast('q',.28);continue;}
   // Kite rather than firing point blank. E boosts speed; ascended E dashes away.
   if(d<190&&ready('e')){cast('e',.18);continue;}
   if(ready('w')&&inRange(a,b,a.rRemaining>0?570:460)){cast('w',.4);continue;}
   if(d>=195&&d<=YUNARA_RANGE&&a.attackCooldown<=0&&inRange(a,b,YUNARA_RANGE)){cast('basic',.30);continue;}
   const desired=center(b)-a.facing*305-a.w/2;
   move(a,desired,a.eRemaining>0?285:220,dt);
  }else{
   if(ready('r')&&a.rRemaining<=0&&((f.elapsed>4&&d<=XIN_R_RADIUS)||(a.hp<a.maxHp*.45&&d<400)||(b.atakhanAction?.kind==='volley'&&d>XIN_R_RADIUS))){cast('r',.4);continue;}
   if(ready('w')&&inRange(a,b,XIN_W_RANGE)){cast('w',XIN_W_TIMING.action);a.firstImpactPending=true;continue;}
   if(ready('e')&&d>115&&d<=(a.challengeRemaining>0?XIN_E_MARKED_RANGE:XIN_E_RANGE)){
    cast('e',XIN_E_TIMING.action);a.dashFrom=a.x;a.dashTo=clampX(a,center(b)-a.facing*72-a.w/2);continue;
   }
   if(ready('q')&&a.qStacks===0&&inRange(a,b,110)){cast('q',.2);continue;}
   // Flank if the player is already occupying the melee slot; otherwise keep
   // pressure at spear reach rather than following the player's every step.
   if(Math.abs(center(a)-center(ctx.player))<72&&d<155){
    const opposite=clampX(a,center(b)+a.facing*94-a.w/2);
    if(Math.abs(opposite+a.w/2-center(ctx.player))>100){move(a,opposite,230,dt);continue;}
   }
   if(d<135&&a.attackCooldown<=0&&inRange(a,b,135)){cast('basic',.32);continue;}
   move(a,center(b)-a.facing*85-a.w/2,225,dt);
  }
 }
 // The finale cannot be won by extreme gear, revive/passive or indefinite
 // stalling. Existing Atakhan skills handle normal combat; a capped scripted
 // overwhelm only resolves a party that survives the entire rehearsal.
 if(f.elapsed>=FINAL_ATAKHAN_LIMIT_SECONDS){ctx.player.hp=0;ctx.showBanner('Atakhan áp đảo toàn đội.');}
}
export function beginFinalAtakhanDefeat(ctx:GameEngineContext){
 const f=ctx.finalAtakhan;if(!f||f.phase!=='fight')return;
 void soundFX.prepareFinalZaahenAudio();
 void soundFX.prepareAtakhanDefeatAudio();
 f.phase='fall';f.sceneAge=0;f.nextFallAt=.7;
 f.remainingFalls=FINAL_ALLY_IDS.filter(id=>f.allies[id].hp>0);
 f.nextFallAt=f.remainingFalls.length?.7:.45;
 ctx.player.hp=0;
 resetPlayerCombatState(ctx,{keepDefeatTimer:true});ctx.player.vx=0;ctx.player.vy=0;ctx.player.defeatTimer=Math.max(.01,ctx.player.defeatTimer);
 ctx.player.y=REGIONS[FINAL_ATAKHAN_REGION].groundY-ctx.player.h;
 ctx.projectiles=[];ctx.karmaBlasts=[];ctx.tornadoes=[];ctx.windWalls=[];ctx.slashArcs=[];
 cancelAtakhanAttack(f.enemy);f.enemy.vx=f.enemy.vy=0;f.enemy.y=REGIONS[FINAL_ATAKHAN_REGION].groundY-f.enemy.h;
 for(const a of Object.values(f.allies)){a.vx=0;cancelAllyCast(a);a.qStacks=a.qRemaining=a.rRemaining=a.eRemaining=0;a.atakhanRend=undefined;}
 ctx.showBanner('Atakhan đã đánh gục người chơi…');ctx.emitHud();
}
export function skipFinalAtakhanReveal(ctx:GameEngineContext):boolean{
 if(ctx.finalAtakhan?.phase!=='reveal')return false;
 ctx.hitstopTimer=0;
 return tickFinalAtakhanScene(ctx,Math.max(0,FINAL_ZAAHEN_CINEMATIC.end-ctx.finalAtakhan.sceneAge),true);
}
export function tickFinalAtakhanScene(ctx:GameEngineContext,dt:number,skip=false):boolean{
 const f=ctx.finalAtakhan;if(!f)return false;
 if(f.phase==='fight'&&ctx.player.hp<=0)beginFinalAtakhanDefeat(ctx);
 if(f.phase==='aftermath'||f.phase==='fight')return false;
 if(!f.revivedPlayer)ctx.player.defeatTimer=Math.min(.82,ctx.player.defeatTimer+dt);
 const previousAge=f.sceneAge;f.sceneAge+=dt;
 if(f.enemy.atakhanAction){f.enemy.atakhanAction.elapsed+=dt;if(f.enemy.atakhanAction.elapsed>=f.enemy.atakhanAction.windup+.65)cancelAtakhanAttack(f.enemy);}
 for(const a of Object.values(f.allies))if(a.hp<=0)a.defeatAge=Math.min(1,a.defeatAge+dt);
 if(f.phase==='fall'){
   // Only those still alive when the player fell are staged here; downed
   // allies keep HP=0 and their current defeated animation.
   while(f.remainingFalls.length&&f.sceneAge>=f.nextFallAt){
     const id=f.remainingFalls.shift()!,a=f.allies[id];f.nextFallAt+=.7;
     if(a.hp<=0)continue;
     a.hp=0;a.defeatAge=0;f.fallOrder.push(id);
     f.enemy.x=Math.max(FINAL_ATAKHAN_BOUNDS.left,Math.min(FINAL_ATAKHAN_BOUNDS.right-f.enemy.w,a.x-100));
     f.focusX=a.x+a.w/2;
     beginAtakhanAttack(ctx,f.enemy,'cleave',{kind:'ally',allyId:id,x:a.x+a.w/2,y:a.y+a.h/2,bottomY:a.y+a.h,dist:80});
     if(f.enemy.atakhanAction){const attack=f.enemy.atakhanAction;attack.resolved=true;attack.elapsed=attack.windup;}
     addShake(ctx,9,.2);spawnBurst(ctx,a.x+a.w/2,a.y+22,'#fb7185',14,160);
     soundFX.playIonianCue(id,'death',undefined,'bot');ctx.showBanner(names[id]+' đã gục ngã.');
   }
   if(!f.remainingFalls.length&&f.sceneAge>=Math.max(.45,f.nextFallAt)){
    f.phase='reveal';f.sceneAge=0;f.revealCount++;
    const a=f.allies.xinzhao;f.focusX=a.x+a.w/2;cancelAtakhanAttack(f.enemy);
    f.enemy.aiState='patrol';f.enemy.aiTimer=0;f.enemy.hitFlashTimer=0;f.enemy.onGround=true;f.enemy.atakhanFlightPose=undefined;
    prepareFinalZaahenStaging(f,ctx.player.x+ctx.player.w/2,FINAL_ATAKHAN_BOUNDS);
    // Keep both allies down. Zaahen is a separate visual presence at Xin
    // Zhao's fall location, not a resurrected or controllable NPC.
    ctx.bannerMessage=null;ctx.bannerTimer=0;ctx.emitHud();
   }
 } else {
   const shot=advanceFinalZaahenCinematic(f,ctx.time,previousAge);
   const c=FINAL_ZAAHEN_CINEMATIC;
   if(!skip){
    if(previousAge<c.farewellEnd&&f.sceneAge>=c.farewellEnd)soundFX.playCinematicPetals();
    // Frequent low monster growls keep the waiting boss alive; the larger roar
    // takes the summon beat instead of stacking with a growl. No cue after R.
    if(f.sceneAge<c.cast){
     if(previousAge<c.bossRoar&&f.sceneAge>=c.bossRoar)soundFX.playAtakhanSfx('roar');
     else if(c.bossGrowls.some(at=>previousAge<at&&f.sceneAge>=at))soundFX.playAtakhanSfx('growl');
    }
    if(previousAge<c.dissolve+.35&&f.sceneAge>=c.dissolve+.35)soundFX.playFinalZaahenCue('zaahenRevive');
    if(previousAge<c.appear&&f.sceneAge>=c.appear){addShake(ctx,6,.2);ctx.emitHud();}
    if(shot.cast)soundFX.playFinalZaahenCue('r',()=>soundFX.playSlash());
    if(shot.impact){soundFX.playAtakhanDefeat();soundFX.playAtakhanVoice('death');ctx.hitstopTimer=Math.max(ctx.hitstopTimer,.07);addShake(ctx,15,.4);spawnBurst(ctx,shot.sample.bossX,shot.sample.bossFootY-12,'#fcd34d',32,260);ctx.emitHud();}
   }
   if(shot.sample.stage==='postTalk'&&(shot.sample.speaker==='yunara'||shot.sample.speaker==='zaahen')){
    const speakerX=shot.sample.speaker==='yunara'?shot.sample.postYunaraX!:shot.sample.x;
    ctx.player.facing=speakerX>=ctx.player.x+ctx.player.w/2?1:-1;
   }
   if(previousAge<c.reviveStart&&f.sceneAge>=c.reviveStart){
    f.allies.yunara.hp=f.allies.yunara.maxHp;f.allies.yunara.defeatAge=0;
    if(!skip)soundFX.playCinematicRevive();ctx.emitHud();
   }
   if(!f.revivedPlayer&&f.sceneAge>=c.revivePeak){
    f.revivedPlayer=true;resetPlayerCombatState(ctx);ctx.recalcPlayerStats(true);
    const p=ctx.player;p.defeatTimer=0;p.vx=p.vy=0;p.onGround=true;p.jumpsLeft=2;
    ctx.emitHud();
   }else if(!f.revivedPlayer&&f.sceneAge>=c.reviveStart+.6){
    ctx.player.defeatTimer=Math.max(.01,.82*(c.revivePeak-f.sceneAge)/.6);
   }
   if(!shot.complete)return true;

   f.phase='aftermath';ctx.save.finalAtakhanCleared=true;
   // Yunara was incapacitated, not killed. The camp NPCs now replace combat actors.
   f.allies.yunara.hp=f.allies.yunara.maxHp;f.allies.yunara.defeatAge=0;
   ctx.enemies=ctx.enemies.filter(e=>e!==f.enemy);ctx.projectiles=[];
   if(f.devRestore&&ctx.dev.isDevMode)Object.assign(ctx.dev,f.devRestore);
   const p=ctx.player,r=REGIONS[FINAL_ATAKHAN_REGION];
   resetPlayerCombatState(ctx);ctx.recalcPlayerStats(true);
   p.x=r.spawnX;p.y=r.spawnY-p.h;p.vx=p.vy=0;p.onGround=true;p.jumpsLeft=2;p.defeatTimer=0;
   for(const point of p.scarfPoints){point.x=p.x+p.w/2;point.y=p.y+18;}
   if(ctx.dev.isDevMode&&ctx.dev.bossScenarioId===DEV_FINAL_ATAKHAN_SCENARIO){
    ctx.dev.bossScenarioCompleted=true;
    ctx.showBanner('Kịch bản Dev · Zaahen đã kết liễu Atakhan. Mở bảng Dev để xem lại.');
   }else ctx.showBanner('Atakhan đã bị tiêu diệt · Gặp Yunara và Zaahen tại trại.');
   ctx.persistSave();ctx.emitHud();
 }
 return true;
}
