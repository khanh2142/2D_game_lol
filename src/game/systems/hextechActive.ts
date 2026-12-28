import {limitSkillTravelX} from './skillTerrain';
import {getWalkableSpanAt,clampLeftXToSpan} from './terrainAwareness';
import {REGIONS} from '../worldData';
import type {GameEngineContext,PlayerCombatState} from './context';
import type {EnemyEntity} from '../types';
import {activeHextech,armHextech,hextechRemaining,levelDamage,applyHextechSlow,HEXTECH_GUNBLADE_RANGE,HEXTECH_GLP_RANGE,HEXTECH_GUNBLADE_CD,HEXTECH_SHARED_CD,HEXTECH_GLP_DELAY,HEXTECH_GLP_INTERVAL} from './hextechItemRules';
import {computeChampionStats,damageEnemy,damagePlayer,spawnBurst} from './combat';
import {handleEnemyDeath} from './quests';
import {ioniaGearBonus} from './ioniaGear';
import {crowdControlScale} from './bootEffects';
import {getLockedBasicTarget,isBasicTargetable} from './meleeTargeting';
import {bridgeCinematicLocked} from './bridgeBossPhases';
import {shadowSceneLocked} from './shadowQuest';
import {inRace} from './kennenRace';
type Body=EnemyEntity|PlayerCombatState;
const center=(b:Body)=>({x:b.x+b.w/2,y:b.y+b.h/2});
const dist=(a:Body,b:Body)=>Math.hypot(center(a).x-center(b).x,center(a).y-center(b).y);
const usable=(ctx:GameEngineContext)=>ctx.gameState==='PLAYING'&&ctx.player.hp>0&&!ctx.dev.panelOpen&&!ctx.dev.practiceEnding&&!ctx.fallsClimb&&!inRace(ctx)&&!shadowSceneLocked(ctx)&&!bridgeCinematicLocked(ctx.bridgeAssist);
function targetable(ctx:GameEngineContext,e:EnemyEntity){return e.hp>0&&isBasicTargetable(ctx,e)&&!((e.bot?.zed?.invulnerableUntil??0)>ctx.time);}
function fire(ctx:GameEngineContext,body:Body,target:Body|undefined,owner?:EnemyEntity):boolean{
 const gear=owner?.bot?.devGear?.gear??ctx.save.ioniaGear,id=activeHextech(gear);
 if(!id||(id==='hextechRevolver'||id==='hextechAlternator')||hextechRemaining(body,ctx.time)>0||body.hextechVolley||!usable(ctx)||body.hp<=0)return false;
 const noCd=!owner&&ctx.dev.isDevMode&&!ctx.dev.practice&&ctx.dev.noCooldown;
 const level=owner?.bot?.level??ctx.save.level,stats=computeChampionStats(level,owner?.bot?.champion??ctx.getChampion(),gear,owner?0:ctx.save.darkSealStacks,owner?0:ctx.save.mejaiStacks);
 const ap=owner?.magicPower??stats.magicPower;
 if(id==='hextechGunblade'){
  if(!target||dist(body,target)>HEXTECH_GUNBLADE_RANGE)return false;
  armHextech(body,ctx.time,noCd?0:HEXTECH_GUNBLADE_CD);
  const raw=levelDamage(level,175,253)+.3*ioniaGearBonus(gear).attack+.3*ap;
  if(owner){const dealt=damagePlayer(ctx,raw,'skill',owner.name+' · Kiếm Súng Hextech','normal','magic',false,false,undefined,false,owner,undefined,false,false,undefined,true);
   if(dealt!==null)applyHextechSlow(ctx.player,ctx.time,.40,2*crowdControlScale(ctx.save.ioniaGear),false);
  }else{const e=target as EnemyEntity;
   damageEnemy(ctx,e,raw,false,true,'Kiếm Súng Hextech','skill','magic',dead=>handleEnemyDeath(ctx,dead),false,{allowRandomCrit:false,applyArmorPenBonus:false,itemActive:true});
   if(!e.dead)applyHextechSlow(e,ctx.time,.40,2*crowdControlScale(e.bot?.devGear?.gear),false);
  }
  const c=center(target),origin=center(body);ctx.slashArcs.push({x:origin.x,y:origin.y,facing:body.facing,angle:0,radius:1,life:.18,maxLife:.18,color:'#67e8f9',kind:'hextech_shock',hextechEnd:c});spawnBurst(ctx,c.x,c.y,'#67e8f9',12,175);
 }else if(id==='hextechProtobelt'){
  armHextech(body,ctx.time,noCd?0:HEXTECH_SHARED_CD);
  const start=body.x,dir=target&&center(target).x!==center(body).x?Math.sign(center(target).x-center(body).x):body.facing;
  const region=REGIONS[ctx.save.currentRegion];
  let dest=limitSkillTravelX(ctx,body,body.x+dir*140);
  const span=body.onGround?getWalkableSpanAt(region,body.x+body.w/2,body.y+body.h,body.w):undefined;
  if(span)dest=clampLeftXToSpan(dest,body.w,span);
  const raw=levelDamage(level,75,150)+.25*ap;
  const hitIds=new Set<number>();
  const swept=(e:Body)=>e.x+e.w>=Math.min(start,dest)-24&&e.x<=Math.max(start,dest)+body.w+24&&e.y+e.h>=body.y&&e.y<=body.y+body.h;
  spawnBurst(ctx,body.x+body.w/2,body.y+body.h*.7,'#fbbf24',10,160);body.x=dest;body.facing=dir===1?1:-1;
  if(owner){
   owner.bot!.cooldowns.basic=0;
   if(swept(ctx.player)){const hit=damagePlayer(ctx,raw,'skill',owner.name+' · Hỏa Tiễn Hextech','normal','magic',false,false,undefined,false,owner,undefined,false,false,undefined,true);if(hit!==null)hitIds.add(-1);}
  }else{
   ctx.player.basicAttackCooldown=0;
   for(const e of ctx.enemies)if(targetable(ctx,e)&&swept(e)){hitIds.add(e.uid);damageEnemy(ctx,e,raw,false,true,'Hỏa Tiễn Hextech','skill','magic',dead=>handleEnemyDeath(ctx,dead),false,{allowRandomCrit:false,applyArmorPenBonus:false,itemActive:true});}
  }
  body.hextechVolley={kind:'rocket',started:ctx.time,fired:0,angle:dir===1?0:Math.PI,damage:raw,hitIds};
 }else{
  armHextech(body,ctx.time,noCd?0:HEXTECH_SHARED_CD);
  const c=center(body),t=target?center(target):{x:c.x+body.facing*100,y:c.y};
  body.hextechVolley={kind:'frost',started:ctx.time,fired:0,angle:Math.atan2(t.y-c.y,t.x-c.x),damage:levelDamage(level,100,200)+.2*ap,hitIds:new Set()};
 }
 ctx.emitHud();return true;
}
export function activatePlayerHextech(ctx:GameEngineContext){
 if(!usable(ctx)||ctx.duelKnockup>0||ctx.duelStunnedUntilLanding||(ctx.duelStunTimer??0)>0||(ctx.shenTaunt?.until??0)>ctx.time||ctx.allyChampion.shenR||ctx.allyChampion.ireliaWHold!==undefined)return false;
 const p=ctx.player,locked=getLockedBasicTarget(ctx);
 const target=locked?(targetable(ctx,locked)?locked:undefined):ctx.enemies.filter(e=>targetable(ctx,e)&&dist(p,e)<=HEXTECH_GLP_RANGE).sort((a,b)=>dist(p,a)-dist(p,b))[0];
 return fire(ctx,p,target);
}
export function tryBotHextech(ctx:GameEngineContext,e:EnemyEntity){
 if(!ctx.dev.enemyAiActive||!e.bot?.devGear||e.dead||e.stunnedUntilLanding||e.airborneTimer>0||e.suspendedTimer>0||(e.stunTimer??0)>0||(e.shenTauntedUntil??0)>ctx.time||ctx.player.invulnTimer>0||dist(e,ctx.player)>HEXTECH_GUNBLADE_RANGE)return;
 fire(ctx,e,ctx.player,e);
}
function tickVolley(ctx:GameEngineContext,body:Body,owner?:EnemyEntity){
 const v=body.hextechVolley;if(!v)return;
 if(body.hp<=0||owner?.dead||!usable(ctx)){body.hextechVolley=undefined;return;}
 const rocket=v.kind==='rocket',count=rocket?7:5,c=center(body),speed=750;
 while(v.fired<count&&ctx.time+1e-8>=v.started+(rocket?0:HEXTECH_GLP_DELAY+HEXTECH_GLP_INTERVAL*v.fired)){
  const angle=v.angle+(v.fired-(count-1)/2)*(rocket?.11:.16);v.fired++;
  const label=rocket?'Hỏa Tiễn Hextech':'Đạn Băng Hextech';
  ctx.projectiles.push({x:c.x+Math.cos(angle)*16,y:c.y+Math.sin(angle)*16,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,radius:8,damage:v.damage,damageKind:'magic',color:rocket?'#ffb95b':'#d0f9ff',glowColor:rocket?'#f97316':'#3bbcf7',fromPlayer:!owner,owner,life:(rocket?350:HEXTECH_GLP_RANGE)/speed,style:'arrow',isSkill:true,sourceName:owner?owner.name+' · '+label:label,...(rocket?{hextechRocketHits:v.hitIds}:{hextechFrost:true,hitIds:v.hitIds})});
 }
 if(v.fired===count)body.hextechVolley=undefined;
}
export function tickHextechVolleys(ctx:GameEngineContext){tickVolley(ctx,ctx.player);for(const e of ctx.enemies)if(e.hextechVolley)tickVolley(ctx,e,e);}
