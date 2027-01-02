import type {GameEngineContext} from '../systems/context';
import type {CombatSkill,EnemyEntity,Projectile} from '../types';
import type {ChampionBotState} from '../championBot';
import {createInitialAllyChampionState,type AllyChampionState} from './ionianChampionState';
import {computeChampionStats,getChampionCritChance,spawnBurst,spawnFloatingText} from '../systems/combat';
import {canSpendResource,championSkillCost,spendResource,playerSkillResourceCost} from '../systems/combatResource';
import {getChampionBasicAttackTime,getChampionQCooldown,REGIONS} from '../worldData';
import {selectRangedBasicTarget,RANGED_BASIC_TURN_RATE} from '../systems/rangedBasicTarget';
import {isBasicTargetable} from '../systems/meleeTargeting';
import {guinsooAttackSpeed} from '../systems/guinsoo';
import {limitSkillTravelX} from '../systems/skillTerrain';
import {botMoveSpeed} from '../systems/devBotGear';
import {getWalkableSpanAt,canStepInDirection} from '../systems/terrainAwareness';
import {soundFX} from '../audio';
import {yunaraBasicMagic,yunaraWRaw} from './newChampionDamage';
import {newYunaraWOrb,YUNARA_W_ORB} from './yunaraWOrb';
import {newYunaraW2,YUNARA_W2} from './yunaraW2';
import {YUNARA_MAX_STACKS,YUNARA_ATTACK_DURATION} from './yunaraVisual';
export {YUNARA_MAX_STACKS};
export const YUNARA_Q_DURATION=4,YUNARA_R_DURATION=15,YUNARA_RANGE=420;
const YUNARA_COOLDOWNS={W:8,E:7,R:35} as const;
function beginQ(v:AllyChampionState){v.yunaraStacks=0;v.yunaraQRemaining=YUNARA_Q_DURATION;}
function beginR(v:AllyChampionState){v.yunaraRRemaining=YUNARA_R_DURATION;v.yunaraQRemaining=0;v.yunaraStacks=0;}
const active=(v:AllyChampionState)=>(v.yunaraQRemaining??0)>0||(v.yunaraRRemaining??0)>0;
const transcendent=(v:AllyChampionState)=>(v.yunaraRRemaining??0)>0;
type Body={x:number;y:number;w:number;h:number;facing:1|-1};
const center=(b:Body)=>({x:b.x+b.w/2,y:b.y+b.h*.48});
const pose=(v:AllyChampionState,kind:AllyChampionState['actionKind'],duration=.28)=>{v.actionKind=kind;v.actionTimer=v.actionDuration=duration;};
export function yunaraBasicResolved(v:AllyChampionState){if(!active(v))v.yunaraStacks=Math.min(YUNARA_MAX_STACKS,(v.yunaraStacks??0)+1);}
function basicProjectile(body:Body,target:Body,v:AllyChampionState,damage:number,ap:number,crit:boolean,owner?:EnemyEntity):Projectile {
 const o=center(body);o.x+=body.facing*20;o.y-=body.h*.07;const t=center(target),angle=Math.atan2(t.y-o.y,t.x-o.x),empowered=active(v);
 return {x:o.x,y:o.y,vx:Math.cos(angle)*720,vy:Math.sin(angle)*720,homing:{target:owner?{kind:'player'}:{kind:'enemy',uid:(target as EnemyEntity).uid},turnRate:RANGED_BASIC_TURN_RATE},lockedTargetOnly:!owner,radius:9,damage,color:'#dac4ff',glowColor:'#b16eff',style:'orb',fromPlayer:!owner,owner,life:.85,isSkill:false,damageKind:'physical',sourceName:empowered?'Đánh thường Yunara (Cường hóa)':'Đánh thường Yunara',yunaraLaunchDelay:v.actionDuration/3,yunaraBasic:{critical:crit,magic:yunaraBasicMagic(damage,ap,crit,empowered),empowered},hitIds:new Set()};
}
function wProjectile(body:Body,target:Body|undefined,v:AllyChampionState,ad:number,ap:number,owner?:EnemyEntity):Projectile{
 const o=center(body),superMode=transcendent(v),angle=!superMode&&target?Math.atan2(center(target).y-o.y,center(target).x-o.x):body.facing===1?0:Math.PI;
 const speed=superMode?YUNARA_W2.speed:YUNARA_W_ORB.speed;
 return {x:o.x,y:o.y,vx:superMode?body.facing*speed:Math.cos(angle)*speed,vy:superMode?0:Math.sin(angle)*speed,radius:superMode?YUNARA_W2.radius:16,damage:yunaraWRaw(ad,ap,superMode),color:superMode?'#f3ceff':'#c084fc',glowColor:'#a855f7',style:'orb',fromPlayer:!owner,owner,life:superMode?YUNARA_W2.range/speed:4,isSkill:true,damageKind:'magic',sourceName:superMode?'W Hồ Quang Hủy Diệt':'W Niệm Châu Phán Quyết',piercing:superMode,yunaraSlow:superMode?.5:.35,hitIds:new Set(),...(superMode?{yunaraW2:newYunaraW2(o.x,o.y)}:{yunaraWOrb:newYunaraWOrb()})};
}
function expire(v:AllyChampionState,dt:number,reduce:()=>void){
 const was=transcendent(v);v.yunaraQRemaining=Math.max(0,(v.yunaraQRemaining??0)-dt);v.yunaraRRemaining=Math.max(0,(v.yunaraRRemaining??0)-dt);
 if(was&&!transcendent(v))reduce();
}
export function tickYunara(ctx:GameEngineContext,dt:number){expire(ctx.allyChampion,dt,()=>{ctx.player.cdW*=.2;ctx.player.cdE*=.2;ctx.hudVitalDirty=true;});}
export function fireYunaraBasic(ctx:GameEngineContext){
 const p=ctx.player,v=ctx.allyChampion;if(p.hp<=0||p.basicAttackCooldown>0||p.dashingTimer>0)return;
 const target=selectRangedBasicTarget('yunara',p,ctx.enemies.filter(e=>isBasicTargetable(ctx,e)),ctx.rangedBasicTargetUid,YUNARA_RANGE,true);if(!target)return;
 const stats=computeChampionStats(ctx.save.level,'yunara',ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks);
 p.facing=center(target).x<center(p).x?-1:1;p.basicAttackCooldown=getChampionBasicAttackTime('yunara',ctx.save.level,active(v)?1.45:1,ctx.save.ioniaGear,guinsooAttackSpeed(ctx.save.ioniaGear,ctx.guinsoo,ctx.time));pose(v,'basic',Math.min(YUNARA_ATTACK_DURATION,p.basicAttackCooldown));p.attackAnimTimer=v.actionTimer;p.attackAnimKind='basic';
 ctx.projectiles.push(basicProjectile(p,target,v,stats.attack,stats.magicPower,Math.random()<getChampionCritChance(ctx.save.level,ctx.save.ioniaGear)));
}
export function castYunaraSkill(ctx:GameEngineContext,skill:CombatSkill){
 const p=ctx.player,v=ctx.allyChampion,s=transcendent(v),dev=ctx.dev.isDevMode&&ctx.dev.noCooldown;
 const cd=skill==='Q'?'cdQ':skill==='W'?'cdW':skill==='E'?'cdE':'cdR';
 if(p.hp<=0||p[cd]>0||p.dashingTimer>0||(skill==='Q'&&(s||(v.yunaraQRemaining??0)>0||(!dev&&(v.yunaraStacks??0)<YUNARA_MAX_STACKS)))||(skill==='R'&&s))return;
 const cost=playerSkillResourceCost(ctx,s&&skill!=='R'?0:championSkillCost('yunara',skill));if(!canSpendResource(p.resource,cost)){spawnFloatingText(ctx,center(p).x,p.y-15,'THIẾU MANA','#7dd3fc',.65);return;}
 spendResource(p.resource,cost);p[cd]=dev?0:skill==='Q'?getChampionQCooldown('yunara',ctx.save.level):YUNARA_COOLDOWNS[skill];
 const o=center(p);const stats=computeChampionStats(ctx.save.level,'yunara',ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks);
 if(skill==='Q'){beginQ(v);pose(v,'q');spawnBurst(ctx,o.x,o.y,'#c084fc',12,120);}
 if(skill==='W'){const target=s?undefined:selectRangedBasicTarget('yunara',p,ctx.enemies.filter(e=>isBasicTargetable(ctx,e)),ctx.rangedBasicTargetUid,YUNARA_W_ORB.range,true);if(target)p.facing=center(target).x<o.x?-1:1;ctx.projectiles.push(wProjectile(p,target,v,stats.attack,stats.magicPower));pose(v,'w',.4);}
 if(skill==='E'){pose(v,'e');v.yunaraEVisualFacing=p.facing;v.yunaraE2Visual=s;if(s){const end=limitSkillTravelX(ctx,p,p.x+150*p.facing);p.dashingTimer=.18;p.dashVx=(end-p.x)/.18;p.vx=p.dashVx;}else v.moveBoostTimer=2;}
 if(skill==='R'){beginR(v);p.cdW*=.2;p.cdE*=.2;pose(v,'r',.5);spawnBurst(ctx,o.x,o.y,'#f0abfc',24,180);}
 soundFX.playIonianCue('yunara',s&&skill==='W'?'yunaraW2':s&&skill==='E'?'yunaraE2':skill.toLowerCase() as 'q'|'w'|'e'|'r',()=>skill==='E'?soundFX.playDash():skill==='R'?soundFX.playLevelUp():soundFX.playWindWall());ctx.emitHud();
}
export function updateYunaraBot(ctx:GameEngineContext,e:EnemyEntity,b:ChampionBotState,dt:number):boolean{
 const brain=b.ionian??={visual:createInitialAllyChampionState(),marked:0,tether:0},v=brain.visual,p=ctx.player,cd=b.cooldowns;
 expire(v,dt,()=>{cd.w*=.2;cd.e*=.2;});v.actionTimer=Math.max(0,v.actionTimer-dt);v.hurtAnimTimer=Math.max(0,v.hurtAnimTimer-dt);v.moveBoostTimer=Math.max(0,v.moveBoostTimer-dt);
 if(e.dead||p.hp<=0||e.airborneTimer>0||e.suspendedTimer>0||e.stunnedUntilLanding||(e.stunTimer??0)>0||ctx.dev.panelOpen){e.vx=0;return false;}
 const a=center(e),t=center(p),dx=t.x-a.x,d=Math.hypot(dx,t.y-a.y),f:1|-1=dx>=0?1:-1; e.facing=f;
 const policy=brain.policy??{approach:350,retreat:210,think:.09},r=REGIONS[ctx.save.currentRegion],span=e.onGround?getWalkableSpanAt(r,a.x,e.y+e.h,e.w):null,taunted=(e.shenTauntedUntil??0)>ctx.time;
 const step:1|-1=d>policy.approach?f:d<policy.retreat&&!taunted?(f===1?-1:1):f;
 e.vx=span&&(d>policy.approach||d<policy.retreat&&!taunted)&&canStepInDirection(r,a.x,e.y+e.h,e.w,step,6)?step*botMoveSpeed(e)*(v.moveBoostTimer>0?1.28:1):0;
 if(b.thinkDelay>0||v.actionTimer>0)return false;b.thinkDelay=policy.think;
 const superMode=transcendent(v),cost=(k:CombatSkill)=>superMode&&k!=='R'?0:championSkillCost('yunara',k);
 const pay=(k:CombatSkill)=>spendResource(e.resource,cost(k));
 if(!taunted&&cd.r<=0&&!superMode&&d<530&&pay('R')){beginR(v);cd.r=YUNARA_COOLDOWNS.R;cd.w*=.2;cd.e*=.2;pose(v,'r');soundFX.playIonianCue('yunara','r',()=>soundFX.playLevelUp(),'bot');return false;}
 if(!taunted&&!active(v)&&(v.yunaraStacks??0)>=YUNARA_MAX_STACKS&&cd.q<=0&&pay('Q')){beginQ(v);cd.q=getChampionQCooldown('yunara',b.level);pose(v,'q');soundFX.playIonianCue('yunara','q',()=>soundFX.playWindWall(),'bot');return false;}
 const ap=e.magicPower??computeChampionStats(b.level,'yunara').magicPower,ad=e.atk;
 if(!taunted&&cd.w<=0&&d<(superMode?YUNARA_W2.range:YUNARA_W_ORB.range)&&pay('W')){ctx.projectiles.push(wProjectile(e,p,v,ad,ap,e));cd.w=YUNARA_COOLDOWNS.W;pose(v,'w');soundFX.playIonianCue('yunara',superMode?'yunaraW2':'w',()=>soundFX.playWindWall(),'bot');return false;}
 if(!taunted&&cd.e<=0&&d<180&&pay('E')){cd.e=YUNARA_COOLDOWNS.E;pose(v,'e');v.yunaraEVisualFacing=e.facing;v.yunaraE2Visual=superMode;if(superMode){const dir=f===1?-1:1;v.yunaraEVisualFacing=dir;if(span){const dest=Math.max(span.minCenter-e.w/2,Math.min(span.maxCenter-e.w/2,e.x+dir*150));e.x=limitSkillTravelX(ctx,e,dest);}}else v.moveBoostTimer=2;soundFX.playIonianCue('yunara',superMode?'yunaraE2':'e',()=>soundFX.playDash(),'bot');return false;}
 if(cd.basic<=0&&d<=YUNARA_RANGE){cd.basic=getChampionBasicAttackTime('yunara',b.level,active(v)?1.45:1,b.devGear?.gear,guinsooAttackSpeed(b.devGear?.gear,b.devGear?.guinsoo,ctx.time));pose(v,'basic',Math.min(YUNARA_ATTACK_DURATION,cd.basic));ctx.projectiles.push(basicProjectile(e,p,v,ad,ap,Math.random()<getChampionCritChance(b.level,b.devGear?.gear),e));}
 return false;
}
