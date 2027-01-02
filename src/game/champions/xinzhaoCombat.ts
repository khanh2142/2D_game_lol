import {isSkillHittable} from '../systems/meleeTargeting';
import {mercurialImmune,mercurialUntargetable} from '../systems/mercurialState';
import type {GameEngineContext} from '../systems/context';
import type {CombatSkill,EnemyEntity} from '../types';
import type {ChampionBotState} from '../championBot';
import type {AllyChampionState} from './ionianChampionState';
import {createInitialAllyChampionState} from './ionianChampionState';
import {computeChampionStats,knockupEnemy,knockupDuelPlayer,spawnFloatingText,spawnBurst} from '../systems/combat';
import {dealChampionHit} from '../systems/championHit';
import {canSpendResource,championSkillCost,spendResource,playerSkillResourceCost} from '../systems/combatResource';
import {aimMeleeBasicAttack,isBasicTargetable,isMeleeBasicInRange} from '../systems/meleeTargeting';
import {selectRangedBasicTarget} from '../systems/rangedBasicTarget';
import {getChampionBasicAttackTime,getChampionQCooldown,REGIONS} from '../worldData';
import {guinsooAttackSpeed} from '../systems/guinsoo';
import {healingScale} from '../systems/grievousWounds';
import {applyHextechSlow} from '../systems/hextechItemRules';
import {crowdControlScale} from '../systems/bootEffects';
import {planXinEDash,advanceXinEDash,XIN_E_RANGE,XIN_E_MARKED_RANGE,type XinEDashPath} from './xinzhaoDash';
import {beginRadialKnockback} from '../systems/knockbackMotion';
import {canStepInDirection,getWalkableSpanAt} from '../systems/terrainAwareness';
import {botMoveSpeed} from '../systems/devBotGear';
import {soundFX} from '../audio';
import type {IonianAudioCue,IonianImpactCue} from '../ionianGameAudio';
import {XIN_W_TIMING,XIN_W_RANGE,XIN_R_RADIUS,XIN_E_TIMING} from './xinzhaoTiming';
export {XIN_W_RANGE,XIN_R_RADIUS} from './xinzhaoTiming';

export const XIN_R_DURATION=4,XIN_Q_DURATION=5,XIN_E_SPEED_DURATION=4;
export {XIN_E_RANGE,XIN_E_MARKED_RANGE} from './xinzhaoDash';
export const XIN_BASIC_REACH=100;
type Body={x:number;y:number;w:number;h:number;hp:number;maxHp:number;facing:1|-1;vx:number;onGround:boolean;grievousUntil?:number};
type Pending={kind:'w';remaining:number;facing:1|-1;firstHit?:boolean}|({kind:'e';remaining:number}&XinEDashPath);
export interface XinState {passive:number;qStacks:number;qRemaining:number;qVisualStrike?:number;eSpeedRemaining:number;rRemaining:number;challengeUid?:number;challengeRemaining:number;pending?:Pending}
export function xinState(v:AllyChampionState):XinState{return v.xin??={passive:0,qStacks:0,qRemaining:0,eSpeedRemaining:0,rRemaining:0,challengeRemaining:0};}
const cx=(b:Body)=>b.x+b.w/2,cy=(b:Body)=>b.y+b.h/2;
export const xinDistance=(a:Body,b:Body)=>Math.hypot(cx(a)-cx(b),cy(a)-cy(b));
export function xinRBlocks(holder:Body,source:Body,remaining:number|undefined):boolean{return (remaining??0)>0&&xinDistance(holder,source)>XIN_R_RADIUS;}
const pose=(v:AllyChampionState,kind:AllyChampionState['actionKind'],duration:number)=>{v.actionKind=kind;v.actionTimer=v.actionDuration=duration;};
const challenge=(s:XinState,uid:number)=>{s.challengeUid=uid;s.challengeRemaining=3;};
const marked=(s:XinState,uid:number)=>s.challengeRemaining>0&&s.challengeUid===uid;
const line=(a:Body,b:Body,f:1|-1,range:number,halfHeight:number)=>((cx(b)-cx(a))*f>=-14)&&((cx(b)-cx(a))*f-b.w/2<=range)&&Math.abs(cy(b)-cy(a))<=halfHeight+b.h*.18;
// These formulas are shared by the human and AI kit; no duplicated balance values.
const qBonus=(ad:number)=>25+.25*ad;
const pBonus=(ad:number)=>20+.15*ad;
const basicRaw=(ad:number,third:boolean,empowered:boolean)=>ad*.95+(third?pBonus(ad):0)+(empowered?qBonus(ad):0);
const passiveHeal=(ad:number,maxHp:number)=>12+.02*maxHp+.08*ad;
const wSweepRaw=(ad:number)=>25+.45*ad;
const wThrustRaw=(ad:number)=>40+.8*ad;
const eRaw=(ap:number)=>40+.4*ap;
const Q_ACTION_SECONDS=.2, W_ACTION_SECONDS=XIN_W_TIMING.action, W_THRUST_DELAY=XIN_W_TIMING.thrust;
const XIN_COOLDOWN={W:7,E:9,R:24} as const;
function activateQ(s:XinState){s.qStacks=3;s.qRemaining=XIN_Q_DURATION;}
function resolveBasicStacks(s:XinState,third:boolean){
  s.passive=third?0:s.passive+1;
}
function heal(ctx:GameEngineContext,a:Body,amount:number){if(a.hp<=0)return;const hp=Math.min(a.maxHp-a.hp,Math.round(amount*healingScale(a,ctx.time)));if(hp>0){a.hp+=hp;spawnFloatingText(ctx,cx(a),a.y-20,'+'+hp,'#4ade80',.7);ctx.hudVitalDirty=true;}}
function tick(s:XinState,dt:number){
 s.qRemaining=Math.max(0,s.qRemaining-dt);if(!s.qRemaining)s.qStacks=0;
 s.eSpeedRemaining=Math.max(0,s.eSpeedRemaining-dt);s.rRemaining=Math.max(0,s.rRemaining-dt);
 s.challengeRemaining=Math.max(0,s.challengeRemaining-dt);if(!s.challengeRemaining)s.challengeUid=undefined;
}
function visual(ctx:GameEngineContext,a:Body,radius:number,kind:'q_thrust'|'q_spin'|'e_dash'|'r_slash',life=.22){ctx.slashArcs.push({x:cx(a),y:cy(a),facing:a.facing,angle:0,radius,life,maxLife:life,color:'#fde68a',kind});}
const eligible=(ctx:GameEngineContext)=>ctx.enemies.filter(e=>isSkillHittable(ctx,e));
const damage=(ctx:GameEngineContext,e:EnemyEntity,raw:number,label:string,type:'basic'|'skill'='skill',kind:'physical'|'magic'='physical',landed?:()=>void,impact?:IonianImpactCue)=>dealChampionHit(ctx,{target:e,raw,label,type,kind,onLanded:landed,impact});
const xinSfx=(cue:IonianAudioCue,fallback:()=>void=()=>{})=>soundFX.playIonianSfx('xinzhao',cue,fallback);
const qSfx=(strike:number|undefined):IonianAudioCue=>strike===1?'xinQ1':strike===2?'xinQ2':strike===3?'xinQ3':'basic';
const qImpact=(strike:number|undefined):IonianImpactCue=>strike===1?'xinQ1Hit':strike===2?'xinQ2Hit':strike===3?'xinQ3Hit':'basicHit';
const skillCost=(skill:CombatSkill)=>championSkillCost('xinzhao',skill);
const stats=(ctx:GameEngineContext)=>computeChampionStats(ctx.save.level,'xinzhao',ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks);
const XIN_R_THROW_TIME=.32,XIN_R_AIRBORNE=.55,XIN_R_LIFT=430;
function throwEnemy(ctx:GameEngineContext,holder:Body,target:EnemyEntity){
 if(target.dead||target.isBoss||target.suspendedTimer>0||mercurialImmune(target,ctx.time))return;
 // Plan on the original footing before applying the lift; do not cross gaps or walls.
 beginRadialKnockback(ctx,holder,target,XIN_R_RADIUS,XIN_R_THROW_TIME);
 knockupEnemy(ctx,target,XIN_R_AIRBORNE);
 if(target.onGround){target.knockbackMotion=undefined;return;}
 target.vy=-XIN_R_LIFT;
}
function throwPlayer(ctx:GameEngineContext,holder:Body){
 const p=ctx.player;
 if(p.hp<=0||p.ultTimer>0||mercurialImmune(p,ctx.time)||(ctx.getChampion()==='yone'&&(ctx.yone.action?.kind==='r'||ctx.yone.action?.kind==='eBack')))return;
 beginRadialKnockback(ctx,holder,p,XIN_R_RADIUS,XIN_R_THROW_TIME);
 knockupDuelPlayer(ctx,XIN_R_AIRBORNE);
 p.vy=-XIN_R_LIFT;
}
export function fireXinBasic(ctx:GameEngineContext,directional=false){
 const p=ctx.player,v=ctx.allyChampion,s=xinState(v);if(p.hp<=0||p.basicAttackCooldown>0||p.dashingTimer>0||s.pending)return;
 const only=aimMeleeBasicAttack(ctx,directional);
 const candidates=eligible(ctx).filter(e=>isBasicTargetable(ctx,e)&&(only===undefined||e.uid===only)&&isMeleeBasicInRange('xinzhao',p,e)&&line(p,e,p.facing,XIN_BASIC_REACH,48));
 const e=candidates.sort((a,b)=>xinDistance(p,a)-xinDistance(p,b))[0];
 const ad=stats(ctx).attack,emp=s.qStacks>0,third=s.passive===2;
 p.basicAttackCooldown=getChampionBasicAttackTime('xinzhao',ctx.save.level,s.eSpeedRemaining>0?1.4:1,ctx.save.ioniaGear,guinsooAttackSpeed(ctx.save.ioniaGear,ctx.guinsoo,ctx.time));
 s.qVisualStrike=emp?4-s.qStacks:undefined;pose(v,'basic',Math.min(.32,p.basicAttackCooldown));p.attackAnimTimer=v.actionTimer;p.attackAnimKind='basic';xinSfx(qSfx(s.qVisualStrike),()=>soundFX.playSlash());
 if(!e)return;
 let hit=false;
 damage(ctx,e,basicRaw(ad,third,emp),emp?'Q Liên Hoàn Tam Kích':'Đánh thường Xin Zhao','basic','physical',()=>{hit=true;},qImpact(s.qVisualStrike));
 if(!hit||p.hp<=0)return;
 if(emp&&s.qStacks===1)soundFX.playXinVoice('q');else if(!emp)soundFX.playXinVoice('basic');
 resolveBasicStacks(s,third);
 if(third)heal(ctx,p,passiveHeal(ad,p.maxHp));
 if(emp){s.qStacks--;p.cdW=Math.max(0,p.cdW-1);p.cdE=Math.max(0,p.cdE-1);p.cdR=Math.max(0,p.cdR-1);if(!s.qStacks&&!e.dead)knockupEnemy(ctx,e,.75);}
 ctx.hudVitalDirty=true;visual(ctx,p,70,'q_thrust');
}
function playerWThrust(ctx:GameEngineContext,face:1|-1){
 const p=ctx.player,s=xinState(ctx.allyChampion),ad=stats(ctx).attack;p.facing=face;
 let last:EnemyEntity|undefined;let landed=false;
 xinSfx('xinWThrust',()=>soundFX.playSlash());
 for(const e of eligible(ctx))if(line(p,e,face,XIN_W_RANGE,31)){
  let hit=false;damage(ctx,e,wThrustRaw(ad),'W Phong Lôi Thương · Đâm','skill','physical',()=>{hit=true;},'xinWThrustHit');
  if(hit)landed=true;
  if(hit&&!e.dead){applyHextechSlow(e,ctx.time,.5,1*crowdControlScale(e.bot?.devGear?.gear,e,ctx.time),false);if(!mercurialImmune(e,ctx.time)&&(!last||(cx(e)-cx(last))*face>0))last=e;}
 }
 if(landed)soundFX.playXinVoice('w');
 if(last)challenge(s,last.uid);
}
function playerEHit(ctx:GameEngineContext,pending:Extract<Pending,{kind:'e'}>){
 const p=ctx.player,s=xinState(ctx.allyChampion),target=eligible(ctx).find(e=>e.uid===pending.targetUid);
 if(!target||xinDistance(p,target)>115)return;const {magicPower}=stats(ctx);
 s.eSpeedRemaining=XIN_E_SPEED_DURATION;
 for(const e of eligible(ctx))if(xinDistance(p,e)<=100){
  let hit=false;damage(ctx,e,eRaw(magicPower),'E Can Trường','skill','magic',()=>{hit=true;},'eHit');
  if(hit&&!e.dead)applyHextechSlow(e,ctx.time,.3,.6*crowdControlScale(e.bot?.devGear?.gear,e,ctx.time),false);
 }
 spawnBurst(ctx,cx(p),cy(p),'#fcd34d',12,120);
}
function rRaw(ad:number,hp:number,monster:boolean){return 90+.65*ad+(monster?Math.min(180,hp*.1):hp*.1);}
export function castXinSkill(ctx:GameEngineContext,skill:CombatSkill){
 const p=ctx.player,v=ctx.allyChampion,s=xinState(v);
 const cd=skill==='Q'?'cdQ':skill==='W'?'cdW':skill==='E'?'cdE':'cdR';
 if(p.hp<=0||p[cd]>0||s.pending||p.dashingTimer>0||(skill==='Q'&&s.qStacks>0)||(skill==='R'&&s.rRemaining>0))return;
 const targets=eligible(ctx);let target:EnemyEntity|undefined;let dash:XinEDashPath|undefined;
 if(skill==='E'){
  const valid=targets.filter(e=>isBasicTargetable(ctx,e)&&xinDistance(p,e)<=(marked(s,e.uid)?XIN_E_MARKED_RANGE:XIN_E_RANGE));
  target=selectRangedBasicTarget('xinzhao',p,valid,ctx.rangedBasicTargetUid,XIN_E_MARKED_RANGE,true);
  dash=planXinEDash(ctx,p,target);
  if(!dash)return;
 }
 const cost=playerSkillResourceCost(ctx,skillCost(skill));
 if(!canSpendResource(p.resource,cost)){spawnFloatingText(ctx,cx(p),p.y-18,'THIẾU MANA','#7dd3fc',.7);return;}
 spendResource(p.resource,cost);
 p[cd]=ctx.dev.isDevMode&&ctx.dev.noCooldown?0:skill==='Q'?getChampionQCooldown('xinzhao',ctx.save.level):XIN_COOLDOWN[skill];
 const ad=stats(ctx).attack;
 if(skill==='Q'){activateQ(s);p.basicAttackCooldown=0;pose(v,'q',Q_ACTION_SECONDS);xinSfx('q',()=>soundFX.playSlash());}
 if(skill==='W'){
  const t=selectRangedBasicTarget('xinzhao',p,targets,ctx.rangedBasicTargetUid,XIN_W_RANGE,true);
  if(t)p.facing=cx(t)>=cx(p)?1:-1;
  pose(v,'w',W_ACTION_SECONDS);xinSfx('w',()=>soundFX.playSlash());
  for(const e of targets)if(line(p,e,p.facing,130,48))damage(ctx,e,wSweepRaw(ad),'W Phong Lôi Thương · Quét');
  s.pending={kind:'w',remaining:W_THRUST_DELAY,facing:p.facing};
 }
 if(skill==='E'&&dash){
  p.facing=dash.facing;p.dashingTimer=XIN_E_TIMING.travel;p.dashVx=(dash.dest-p.x)/XIN_E_TIMING.travel;p.vx=p.dashVx;pose(v,'e',XIN_E_TIMING.action);
  s.pending={kind:'e',remaining:XIN_E_TIMING.impact,...dash,targetUid:target?.uid};xinSfx('e',()=>soundFX.playDash());soundFX.playXinVoice('e');
 }
 if(skill==='R'){
  s.rRemaining=XIN_R_DURATION;pose(v,'r',.4);xinSfx('r',()=>soundFX.playSlash());soundFX.playXinVoice('r');visual(ctx,p,XIN_R_RADIUS,'r_slash',.32);
  for(const e of targets)if(xinDistance(p,e)<=XIN_R_RADIUS){
   let hit=false;damage(ctx,e,rRaw(ad,e.isDummy?(e.dummyHealth?.hp??0):e.hp,!e.bot&&!e.isDummy),'R Bán Nguyệt Thương','skill','physical',()=>{hit=true;},marked(s,e.uid)?'rHit':'xinRKnockbackHit');
   if(hit&&!marked(s,e.uid))throwEnemy(ctx,p,e);
  }
 }
 ctx.emitHud();
}
export function tickXinPlayer(ctx:GameEngineContext,dt:number){
 const s=xinState(ctx.allyChampion),p=ctx.player;tick(s,dt);
 if(!s.pending)return;
 if(p.hp<=0||ctx.duelKnockup>0||ctx.duelStunnedUntilLanding||(ctx.duelStunTimer??0)>0){if(s.pending.kind==='e')p.dashingTimer=0;s.pending=undefined;return;}
 const pending=s.pending;
 pending.remaining-=dt;if(pending.remaining>1e-8)return;
 if(pending.kind==='e'&&p.dashingTimer>0)return;
 s.pending=undefined;if(pending.kind==='w')playerWThrust(ctx,pending.facing);else playerEHit(ctx,pending);
 ctx.hudVitalDirty=true;
}
// The bot executes the same formulas and timers; only movement/target choice differ.
export function updateXinBot(ctx:GameEngineContext,e:EnemyEntity,b:ChampionBotState,dt:number):boolean{
 const brain=b.ionian??={visual:createInitialAllyChampionState(),marked:0,tether:0},v=brain.visual,s=xinState(v),p=ctx.player,cd=b.cooldowns;
 tick(s,dt);v.actionTimer=Math.max(0,v.actionTimer-dt);v.hurtAnimTimer=Math.max(0,v.hurtAnimTimer-dt);
 const taunted=(e.shenTauntedUntil??0)>ctx.time;
 if(taunted&&s.pending){s.pending=undefined;v.actionTimer=0;}
 const disabled=e.dead||p.hp<=0||e.airborneTimer>0||e.suspendedTimer>0||e.stunnedUntilLanding||(e.stunTimer??0)>0||ctx.dev.panelOpen;
 if(disabled){e.vx=0;s.pending=undefined;return false;}
 const f:1|-1=cx(p)>=cx(e)?1:-1,d=xinDistance(e,p),ad=e.atk,ap=e.magicPower??computeChampionStats(b.level,'xinzhao').magicPower;
 const doHit=(raw:number,label:string,type:'basic'|'skill'='skill',kind:'physical'|'magic'='physical',sameStrike=false,impact?:IonianImpactCue)=>
  dealChampionHit(ctx,{source:e,attacker:b,raw,label,type,kind,sameStrike,impact});
 const slow=(strength:number,duration:number)=>applyHextechSlow(p,ctx.time,strength,duration*crowdControlScale(ctx.save.ioniaGear,ctx.player,ctx.time),false);
 const pay=(k:CombatSkill)=>spendResource(e.resource,skillCost(k));
 if(s.pending){
  const task=s.pending;e.vx=0;e.facing=task.facing;
  if(task.kind==='e'){
   advanceXinEDash(ctx,e,task,task.remaining,dt);
  }
  task.remaining-=dt;if(task.remaining>1e-8)return task.kind==='e';
  s.pending=undefined;
  if(task.kind==='w'){
   xinSfx('xinWThrust',()=>soundFX.playSlash());
   if(line(e,p,task.facing,XIN_W_RANGE,31)&&doHit(wThrustRaw(ad),'W Phong Lôi Thương · Đâm','skill','physical',task.firstHit,'xinWThrustHit')){soundFX.playXinVoice('w','bot');slow(.5,1);if(p.hp>0)challenge(s,-1);}
  }else if(xinDistance(e,p)<=115){
   s.eSpeedRemaining=XIN_E_SPEED_DURATION;
   if(doHit(eRaw(ap),'E Can Trường','skill','magic',false,'eHit'))slow(.3,.6);
  }
  return task.kind==='e';
 }
 e.facing=f;const policy=brain.policy??{approach:82,retreat:0,think:.09};
 const span=e.onGround?getWalkableSpanAt(REGIONS[ctx.save.currentRegion],cx(e),e.y+e.h,e.w):null;
 e.vx=span&&d>policy.approach&&canStepInDirection(REGIONS[ctx.save.currentRegion],cx(e),e.y+e.h,e.w,f,6)?f*botMoveSpeed(e):0;
 if(v.actionTimer>0||b.thinkDelay>0)return false;b.thinkDelay=policy.think;
 if(!taunted&&cd.r<=0&&!s.rRemaining&&(d<=XIN_R_RADIUS||e.hp<e.maxHp*.35&&d<400)&&pay('R')){
  const challenged=marked(s,-1);xinSfx('r',()=>soundFX.playSlash());soundFX.playXinVoice('r','bot');cd.r=XIN_COOLDOWN.R;s.rRemaining=XIN_R_DURATION;pose(v,'r',.4);visual(ctx,e,XIN_R_RADIUS,'r_slash',.32);
  if(d<=XIN_R_RADIUS&&doHit(rRaw(ad,p.hp,false),'R Bán Nguyệt Thương','skill','physical',false,challenged?'rHit':'xinRKnockbackHit')&&!challenged&&p.hp>0)throwPlayer(ctx,e);return false;
 }
 if(!taunted&&cd.w<=0&&d<XIN_W_RANGE&&Math.abs(cy(p)-cy(e))<62&&pay('W')){
  xinSfx('w',()=>soundFX.playSlash());cd.w=XIN_COOLDOWN.W;pose(v,'w',W_ACTION_SECONDS);const firstHit=line(e,p,f,130,48)&&doHit(wSweepRaw(ad),'W Phong Lôi Thương · Quét','skill','physical',false,'wHit');
  s.pending={kind:'w',remaining:W_THRUST_DELAY,facing:f,firstHit};return false;
 }
 if(!taunted&&!mercurialUntargetable(p,ctx.time)&&cd.e<=0&&d>100&&d<=(marked(s,-1)?XIN_E_MARKED_RANGE:XIN_E_RANGE)&&span){
  const dash=planXinEDash(ctx,e,p);
  if(dash&&pay('E')){xinSfx('e',()=>soundFX.playDash());soundFX.playXinVoice('e','bot');cd.e=XIN_COOLDOWN.E;pose(v,'e',XIN_E_TIMING.action);s.pending={kind:'e',remaining:XIN_E_TIMING.travel,...dash,targetUid:-1};e.vx=0;return false;}
 }
 if(!taunted&&cd.q<=0&&!s.qStacks&&isMeleeBasicInRange('xinzhao',e,p)&&pay('Q')){cd.q=getChampionQCooldown('xinzhao',b.level);cd.basic=0;activateQ(s);pose(v,'q',Q_ACTION_SECONDS);xinSfx('q',()=>soundFX.playSlash());return false;}
 if(cd.basic<=0&&isMeleeBasicInRange('xinzhao',e,p)){
  const third=s.passive===2,emp=s.qStacks>0;cd.basic=getChampionBasicAttackTime('xinzhao',b.level,s.eSpeedRemaining>0?1.4:1,b.devGear?.gear,guinsooAttackSpeed(b.devGear?.gear,b.devGear?.guinsoo,ctx.time));
  s.qVisualStrike=emp?4-s.qStacks:undefined;pose(v,'basic',Math.min(.32,cd.basic));visual(ctx,e,70,'q_thrust');xinSfx(qSfx(s.qVisualStrike),()=>soundFX.playSlash());
  if(doHit(basicRaw(ad,third,emp),emp?'Q Liên Hoàn Tam Kích':'Đánh thường Xin Zhao','basic','physical',false,qImpact(s.qVisualStrike))&&!e.dead){
   if(emp&&s.qStacks===1)soundFX.playXinVoice('q','bot');else if(!emp)soundFX.playXinVoice('basic','bot');
   resolveBasicStacks(s,third);if(third)heal(ctx,e,passiveHeal(ad,e.maxHp));
   if(emp){s.qStacks--;cd.w=Math.max(0,cd.w-1);cd.e=Math.max(0,cd.e-1);cd.r=Math.max(0,cd.r-1);if(!s.qStacks&&p.hp>0)knockupDuelPlayer(ctx,.75);}ctx.hudVitalDirty=true;
  }
 }
 return false;
}
