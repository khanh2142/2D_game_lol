import {zaahenQ1Bonus,zaahenQ2Bonus,zaahenQHeal,zaahenWDamage,zaahenEDamage,zaahenRDamage} from './newChampionDamage';
import {stunEnemy} from './ionianPlayerActions';
import {crowdControlScale} from '../systems/bootEffects';
import {mercurialImmune} from '../systems/mercurialState';
import {isSkillHittable} from '../systems/meleeTargeting';
import {planZaahenRFlight,zaahenRTargetInReach,advanceZaahenRFlight,type ZaahenRFlight} from './zaahenRFlight';
import {ZAAHEN_SKILL_TIMING} from './zaahenTiming';
import type {GameEngineContext} from '../systems/context';
import type {CombatSkill,EnemyEntity} from '../types';
import type {ChampionBotState} from '../championBot';
import {createInitialAllyChampionState,type AllyChampionState} from './ionianChampionState';
import {computeChampionStats,knockupEnemy,knockupDuelPlayer,spawnFloatingText,spawnBurst} from '../systems/combat';
import {getChampionBasicAttackTime,getChampionQCooldown,REGIONS} from '../worldData';
import {canSpendResource,championSkillCost,playerSkillResourceCost,spendResource} from '../systems/combatResource';
import {aimMeleeBasicAttack,getLockedBasicTarget,isMeleeBasicInRange,isBasicTargetable} from '../systems/meleeTargeting';
import {dealChampionHit} from '../systems/championHit';
import {limitSkillTravelX} from '../systems/skillTerrain';
import {getWalkableSpanAt,canStepInDirection} from '../systems/terrainAwareness';
import {healingScale} from '../systems/grievousWounds';
import {isChampionTarget} from '../systems/targetKind';
import {botMoveSpeed} from '../systems/devBotGear';
import {guinsooAttackSpeed} from '../systems/guinsoo';
import {soundFX} from '../audio';
import type {IonianAudioCue,IonianImpactCue} from '../ionianGameAudio';
const zaahenSfx=(cue:IonianAudioCue,fallback:()=>void=()=>{})=>soundFX.playIonianSfx('zaahen',cue,fallback);
const zaahenCue=(cue:IonianAudioCue,owner:'player'|'bot'='player',fallback:()=>void=()=>{})=>soundFX.playIonianCue('zaahen',cue,fallback,owner);

export const ZAAHEN_MAX_STACKS=8;
export const ZAAHEN_STACK_WINDOW=5;
export const ZAAHEN_REVIVE_CD=60;
export const ZAAHEN_REVIVE_DURATION=1.25;
export const ZAAHEN_Q_WINDOW=4;
export const ZAAHEN_W_STUN_SECONDS=.25;
const CDs={Q:6,W:9,E:8,R:30} as const;
type Body={x:number;y:number;w:number;h:number;facing:1|-1;vx:number;vy:number;onGround:boolean;hp:number;maxHp:number;grievousUntil?:number;knockbackMotion?:{toX:number;remaining:number}};
type Task={kind:'w'|'e'|'r';remaining:number;duration:number;facing:1|-1;toX?:number;fromX?:number;flight?:ZaahenRFlight};
export interface ZaahenState {stacks:number;stackTime:number;reviveCd:number;reviving:number;qPhase:0|1|2|3;qRemaining:number;pending?:Task;basicVariant?:0|1;qVisualStrike?:1|2}
export function zaahenState(v:AllyChampionState):ZaahenState{return v.zaahen??={stacks:0,stackTime:0,reviveCd:0,reviving:0,qPhase:0,qRemaining:0};}
export function zaahenBonusAD(s:ZaahenState|undefined){return (s?.stacks??0)*2*((s?.stacks??0)>=ZAAHEN_MAX_STACKS?2:1);}
export function recordZaahenHit(s:ZaahenState,champion:boolean){if(champion){s.stacks=Math.min(ZAAHEN_MAX_STACKS,s.stacks+1);s.stackTime=ZAAHEN_STACK_WINDOW;}}
export function tryZaahenRevive(ctx:GameEngineContext,v:AllyChampionState,body:Body):boolean{
 const s=zaahenState(v);if(body.hp>0||s.stacks<ZAAHEN_MAX_STACKS||s.reviveCd>0)return false;
 s.stacks=0;s.stackTime=0;s.reviveCd=ZAAHEN_REVIVE_CD;s.reviving=ZAAHEN_REVIVE_DURATION;s.pending=undefined;s.qPhase=0;s.qRemaining=0;
 if('defeatTimer' in body)Object.assign(body,{defeatTimer:0});
 body.hp=Math.max(1,Math.round(body.maxHp*.35));body.vx=0;body.knockbackMotion=undefined;
 v.actionTimer=0;v.actionKind='none';
 zaahenSfx('zaahenRevive',()=>soundFX.playLevelUp());
 spawnFloatingText(ctx,body.x+body.w/2,body.y-20,'HỒI SINH','#fbbf24',1.2);
 spawnBurst(ctx,body.x+body.w/2,body.y+body.h/2,'#f6d365',24,140);ctx.hudVitalDirty=true;
 return true;
}
export function advanceZaahenDetermination(s:ZaahenState|undefined,dt:number){
 if(!s)return;s.stackTime=Math.max(0,s.stackTime-dt);if(s.stackTime<=1e-8){s.stackTime=0;s.stacks=0;}
}
function tick(s:ZaahenState,dt:number){
 s.reviveCd=Math.max(0,s.reviveCd-dt);s.reviving=Math.max(0,s.reviving-dt);
 advanceZaahenDetermination(s,dt);
 s.qRemaining=Math.max(0,s.qRemaining-dt);if(s.qRemaining<=0)s.qPhase=0;
}
const cx=(a:Body)=>a.x+a.w/2,cy=(a:Body)=>a.y+a.h/2;
const distance=(a:Body,b:Body)=>Math.hypot(cx(a)-cx(b),cy(a)-cy(b));
const line=(a:Body,b:Body,f:1|-1,range:number)=>((cx(b)-cx(a))*f>=-15)&&((cx(b)-cx(a))*f-b.w/2<=range)&&Math.abs(cy(b)-cy(a))<=48+b.h*.18;
const pose=(v:AllyChampionState,kind:AllyChampionState['actionKind'],duration:number)=>{v.actionKind=kind;v.actionTimer=v.actionDuration=duration;};
function heal(ctx:GameEngineContext,a:Body,raw:number){if(a.hp<=0)return;const amount=Math.max(0,Math.min(a.maxHp-a.hp,Math.round(raw*healingScale(a,ctx.time))));if(amount){a.hp+=amount;spawnFloatingText(ctx,cx(a),a.y-15,'+'+Math.round(amount),'#4ade80',.7);ctx.hudVitalDirty=true;}}
function pull(ctx:GameEngineContext,a:Body,b:Body){if(mercurialImmune(b,ctx.time))return;const direction=Math.sign(cx(b)-cx(a))||a.facing;let goal=limitSkillTravelX(ctx,b,cx(a)+direction*58-b.w/2);
 const span=b.onGround?getWalkableSpanAt(REGIONS[ctx.save.currentRegion],cx(b),b.y+b.h,b.w):null;
 if(span)goal=Math.max(span.minCenter-b.w/2,Math.min(span.maxCenter-b.w/2,goal));
 if((goal-b.x)*direction>=0)return;b.vx=0;b.knockbackMotion={toX:goal,remaining:.24};
}
function task(ctx:GameEngineContext,a:Body,v:AllyChampionState,kind:'w'|'e'|'r',owner:'player'|'bot'='player',flight?:ZaahenRFlight){
 if(flight&&Math.abs(flight.apexX-a.x)>1e-8)a.facing=flight.apexX>a.x?1:-1;
 const duration=flight?.duration??ZAAHEN_SKILL_TIMING[kind].impact;
 const range=kind==='e'?180:kind==='r'?110:0;
 const toX=flight?.apexX??(range?limitSkillTravelX(ctx,a,a.x+a.facing*range):undefined);
 zaahenState(v).pending={kind,remaining:duration,duration,facing:a.facing,fromX:a.x,toX,flight};
 pose(v,kind,duration+ZAAHEN_SKILL_TIMING[kind].recovery);a.vx=0;zaahenCue(kind,owner,()=>soundFX.playSlash());
}
function advanceTask(ctx:GameEngineContext,a:Body,s:ZaahenState,dt:number){
 const t=s.pending;if(!t)return undefined;
 a.facing=t.facing;a.vx=0;t.remaining=Math.max(0,t.remaining-dt);
 if(t.flight){
  if(!advanceZaahenRFlight(a,t.flight,t.duration-t.remaining))return undefined;
  s.pending=undefined;return t.kind;
 }
 if(t.toX!==undefined&&t.fromX!==undefined){
  const progress=1-t.remaining/t.duration;
  a.x=limitSkillTravelX(ctx,a,t.fromX+(t.toX-t.fromX)*(1-(1-progress)**2));
 }
 if(t.remaining>1e-8)return undefined;
 s.pending=undefined;return t.kind;
}
const currentAd=(ctx:GameEngineContext)=>computeChampionStats(ctx.save.level,'zaahen',ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks).attack+zaahenBonusAD(ctx.allyChampion.zaahen);
function playerHit(ctx:GameEngineContext,e:EnemyEntity,raw:number,label:string,type:'basic'|'skill'='skill',impact?:IonianImpactCue){
 return dealChampionHit(ctx,{target:e,raw,label,type,kind:'physical',impact,onLanded:()=>recordZaahenHit(zaahenState(ctx.allyChampion),isChampionTarget(e)||e.isBoss||e.isDummy)});
}
export function fireZaahenBasic(ctx:GameEngineContext,directional=false){
 const p=ctx.player,v=ctx.allyChampion,s=zaahenState(v);if(p.hp<=0||p.basicAttackCooldown>0||p.dashingTimer>0||s.pending||s.reviving>0)return;
 const chosen=aimMeleeBasicAttack(ctx,directional);
 const e=ctx.enemies.filter(e=>isBasicTargetable(ctx,e)&&(chosen===undefined||chosen===e.uid)&&isMeleeBasicInRange('zaahen',p,e)&&line(p,e,p.facing,100)).sort((a,b)=>distance(p,a)-distance(p,b))[0];
 const ad=currentAd(ctx),q=s.qPhase;s.qVisualStrike=q===1?1:q===3?2:undefined;s.basicVariant=s.basicVariant===0?1:0;
 p.basicAttackCooldown=getChampionBasicAttackTime('zaahen',ctx.save.level,1,ctx.save.ioniaGear,guinsooAttackSpeed(ctx.save.ioniaGear,ctx.guinsoo,ctx.time));pose(v,'basic',.32);p.attackAnimKind='basic';p.attackAnimTimer=.32;if(q===1||q===3)zaahenSfx(q===1?'zaahenQStrike':'zaahenQ2Strike',()=>soundFX.playSlash());else zaahenCue('basic','player',()=>soundFX.playSlash());
 if(!e)return;
 if(!playerHit(ctx,e,ad*.95+(q===3?zaahenQ2Bonus(ad):0),q===3?'Q2 Đại Đao Darkin':'Đánh thường Zaahen','basic',q===3?'zaahenQ2Hit':'basicHit'))return;
 if(q===1){s.qPhase=2;s.qRemaining=ZAAHEN_Q_WINDOW;
  if(!e.dead&&e.hp>0)playerHit(ctx,e,zaahenQ1Bonus(ad),'Q1 Đại Đao Darkin','skill','zaahenQStrikeHit');heal(ctx,p,zaahenQHeal(ad,p.maxHp));
 }else if(q===3){s.qPhase=0;s.qRemaining=0;if(!e.dead&&!e.isBoss)knockupEnemy(ctx,e,.75);}
}
export function castZaahenSkill(ctx:GameEngineContext,skill:CombatSkill){
 const p=ctx.player,v=ctx.allyChampion,s=zaahenState(v),cd=skill==='Q'?'cdQ':skill==='W'?'cdW':skill==='E'?'cdE':'cdR';
 const recast=skill==='Q'&&s.qPhase===2;
 if(p.hp<=0||s.pending||s.reviving>0||p.dashingTimer>0||(!recast&&p[cd]>0)||skill==='Q'&&s.qPhase!==0&&!recast)return;
 const locked=skill==='R'?getLockedBasicTarget(ctx):undefined;
 const rTarget=skill==='R'?(locked&&zaahenRTargetInReach(p,locked)?locked:ctx.enemies.filter(e=>e.hp>0&&isBasicTargetable(ctx,e)&&zaahenRTargetInReach(p,e)).sort((a,b)=>distance(p,a)-distance(p,b))[0]):undefined;
 const flight=skill==='R'?planZaahenRFlight(ctx,p,rTarget):undefined;if(skill==='R'&&!flight){spawnFloatingText(ctx,cx(p),p.y-15,'KHÔNG CÓ ĐIỂM ĐÁP','#fbbf24',.65);return;}
 const cost=playerSkillResourceCost(ctx,recast?0:championSkillCost('zaahen',skill));if(!canSpendResource(p.resource,cost)){spawnFloatingText(ctx,cx(p),p.y-15,'THIẾU MANA','#7dd3fc',.65);return;}
 spendResource(p.resource,cost);
 if(!recast)p[cd]=ctx.dev.isDevMode&&ctx.dev.noCooldown?0:skill==='Q'?getChampionQCooldown('zaahen',ctx.save.level):CDs[skill];
 if(skill==='Q'){s.qPhase=recast?3:1;s.qRemaining=ZAAHEN_Q_WINDOW;p.basicAttackCooldown=0;pose(v,'q',.18);zaahenCue(recast?'zaahenQ2':'q','player',()=>soundFX.playSlash());}else task(ctx,p,v,skill.toLowerCase() as 'w'|'e'|'r','player',flight);
 ctx.emitHud();
}
export function tickZaahenPlayer(ctx:GameEngineContext,dt:number){
 const p=ctx.player,v=ctx.allyChampion,s=zaahenState(v);tick(s,dt);if(s.reviving>0){p.invulnTimer=Math.max(p.invulnTimer,s.reviving);p.vx=0;return;}
 if(s.pending?.flight&&(p.knockbackMotion||ctx.duelKnockup>0||ctx.duelStunnedUntilLanding||(ctx.duelStunTimer??0)>0)){s.pending=undefined;v.actionTimer=0;v.actionKind='none';return;}
 const kind=advanceTask(ctx,p,s,dt);if(!kind)return;const ad=currentAd(ctx);
 if(kind==='w'){for(const e of ctx.enemies.filter(e=>isSkillHittable(ctx,e)&&line(p,e,p.facing,240)))if(playerHit(ctx,e,zaahenWDamage(ad),'W Kinh Hoàng Tái Khởi','skill','wHit')&&!e.isBoss&&!e.dead){pull(ctx,p,e);if(!mercurialImmune(e,ctx.time)){stunEnemy(e,ZAAHEN_W_STUN_SECONDS,ctx.time);ctx.hudVitalDirty=true;}zaahenSfx('zaahenWPull');}}
 else{zaahenSfx(kind==='e'?'zaahenESweep':'zaahenRSlam',()=>soundFX.playSlash());const radius=kind==='e'?110:155;
  let dealt=0;for(const e of ctx.enemies.filter(e=>isSkillHittable(ctx,e)&&distance(p,e)<=radius)){const old=e.hp;playerHit(ctx,e,kind==='e'?zaahenEDamage(ad):zaahenRDamage(ad),'Zaahen '+kind.toUpperCase(),'skill',kind==='e'?'eHit':'rHit');dealt+=Math.max(0,old-Math.max(e.hp,0));}
  if(kind==='r'){p.jumpsLeft=2;heal(ctx,p,dealt*.3);}
 }
}
export function updateZaahenBot(ctx:GameEngineContext,e:EnemyEntity,b:ChampionBotState,dt:number):boolean{
 const brain=b.ionian??={visual:createInitialAllyChampionState(),marked:0,tether:0},v=brain.visual,s=zaahenState(v),p=ctx.player,cd=b.cooldowns;
 tick(s,dt);if(s.pending?.flight&&ctx.dev.panelOpen)return true;v.actionTimer=Math.max(0,v.actionTimer-dt);v.hurtAnimTimer=Math.max(0,v.hurtAnimTimer-dt);
 if(e.dead||p.hp<=0||s.reviving>0||e.airborneTimer>0||e.suspendedTimer>0||e.stunnedUntilLanding||(e.stunTimer??0)>0||ctx.dev.panelOpen||(s.pending?.flight&&e.knockbackMotion)){if(s.pending?.flight){s.pending=undefined;v.actionTimer=0;v.actionKind='none';}e.vx=0;return false;}
 const ad=e.atk+zaahenBonusAD(s),hit=(raw:number,label:string,type:'basic'|'skill'='skill',sameStrike=false,impact?:IonianImpactCue)=>dealChampionHit(ctx,{source:e,attacker:b,raw,label,type,kind:'physical',sameStrike,impact,onLanded:()=>recordZaahenHit(s,true)});
 const hadPending=!!s.pending,kind=advanceTask(ctx,e,s,dt);
 if(hadPending){
  if(kind==='w'&&line(e,p,e.facing,240)&&hit(zaahenWDamage(ad),'W Kinh Hoàng Tái Khởi','skill',false,'wHit')){pull(ctx,e,p);if(!mercurialImmune(p,ctx.time)&&p.hp>0){ctx.duelStunTimer=Math.max(ctx.duelStunTimer??0,ZAAHEN_W_STUN_SECONDS*crowdControlScale(ctx.save.ioniaGear,p,ctx.time));p.vx=0;p.dashingTimer=0;ctx.jumpBufferTimer=0;ctx.hudVitalDirty=true;}zaahenSfx('zaahenWPull');}
  if((kind==='e'||kind==='r')){zaahenSfx(kind==='e'?'zaahenESweep':'zaahenRSlam',()=>soundFX.playSlash());const radius=kind==='e'?110:155;if(distance(e,p)<=radius){const old=p.hp;hit(kind==='e'?zaahenEDamage(ad):zaahenRDamage(ad),'Zaahen '+kind.toUpperCase(),'skill',false,kind==='e'?'eHit':'rHit');if(kind==='r')heal(ctx,e,Math.max(0,old-p.hp)*.3);}}
  return true;
 }
 const f:1|-1=cx(p)>=cx(e)?1:-1,d=distance(e,p);e.facing=f;
 const region=REGIONS[ctx.save.currentRegion],span=e.onGround?getWalkableSpanAt(region,cx(e),e.y+e.h,e.w):null;
 const policy=brain.policy??{approach:82,think:.1};
 e.vx=span&&d>policy.approach&&canStepInDirection(region,cx(e),e.y+e.h,e.w,f,6)?f*botMoveSpeed(e):0;
 if(v.actionTimer>0||b.thinkDelay>0)return false;b.thinkDelay=policy.think;
 const taunted=(e.shenTauntedUntil??0)>ctx.time,pay=(k:CombatSkill)=>spendResource(e.resource,championSkillCost('zaahen',k));
 if(!taunted&&cd.r<=0&&d<180){const flight=planZaahenRFlight(ctx,e,p);if(flight&&pay('R')){cd.r=CDs.R;task(ctx,e,v,'r','bot',flight);return true;}}
 if(!taunted&&cd.w<=0&&d<240&&Math.abs(cy(e)-cy(p))<60&&pay('W')){cd.w=CDs.W;task(ctx,e,v,'w','bot');return false;}
 if(!taunted&&cd.e<=0&&d>100&&d<240&&span&&pay('E')){cd.e=CDs.E;task(ctx,e,v,'e','bot');return false;}
 if(!taunted&&isMeleeBasicInRange('zaahen',e,p)&&(s.qPhase===2||s.qPhase===0&&cd.q<=0&&pay('Q'))){if(s.qPhase===0)cd.q=CDs.Q;s.qPhase=s.qPhase===2?3:1;s.qRemaining=ZAAHEN_Q_WINDOW;cd.basic=0;pose(v,'q',.12);zaahenCue(s.qPhase===3?'zaahenQ2':'q','bot',()=>soundFX.playSlash());return false;}
 if(cd.basic<=0&&isMeleeBasicInRange('zaahen',e,p)){cd.basic=getChampionBasicAttackTime('zaahen',b.level,1,b.devGear?.gear,guinsooAttackSpeed(b.devGear?.gear,b.devGear?.guinsoo,ctx.time));pose(v,'basic',.32);s.basicVariant=s.basicVariant===0?1:0;const q=s.qPhase;s.qVisualStrike=q===1?1:q===3?2:undefined;
  if(q===1||q===3)zaahenSfx(q===1?'zaahenQStrike':'zaahenQ2Strike',()=>soundFX.playSlash());else zaahenCue('basic','bot',()=>soundFX.playSlash());if(hit(ad*.95+(q===3?35+.5*ad:0),q===3?'Q2 Đại Đao Darkin':'Đánh thường Zaahen','basic',false,q===3?'zaahenQ2Hit':'basicHit')){
   if(q===1){s.qPhase=2;s.qRemaining=ZAAHEN_Q_WINDOW;hit(25+.55*ad,'Q1 Đại Đao Darkin','skill',true,'zaahenQStrikeHit');heal(ctx,e,zaahenQHeal(ad,e.maxHp));}
   if(q===3){s.qPhase=0;s.qRemaining=0;knockupDuelPlayer(ctx,.75);}
  }
 }
 return false;
}
