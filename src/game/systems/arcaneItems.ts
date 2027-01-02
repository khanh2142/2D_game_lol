import {isSkillHittable} from './meleeTargeting';
import {mercurialImmune,mercurialUntargetable} from './mercurialState';
import type {GameEngineContext,PlayerCombatState} from './context';
import type {EnemyEntity} from '../types';
import {handEquipped,oriEquipped,oriCharged,oriState,oriRemaining,oriOrbitPose,clearOriTransient,handRemaining,ORI_RANGE,ORI_RADIUS,ORI_CD,ORI_FLIGHT,ORI_STUN,HAND_THRESHOLD,HAND_RANGE,HAND_CD,HAND_FLIGHT} from './arcaneItemRules';
import {damageEnemy,damagePlayer,computeChampionStats,spawnBurst,spawnFloatingText} from './combat';
import {handleEnemyDeath,pickUpBagDrop} from './quests';
import {isBasicTargetable} from './meleeTargeting';
import {limitSkillTravelX} from './skillTerrain';
import {crowdControlScale} from './bootEffects';
import {isChampionTarget} from './targetKind';
import {isPermanentCampaignEnemy} from './campaignDefeats';
import {bridgeCinematicLocked} from './bridgeBossPhases';
import {shadowSceneLocked} from './shadowQuest';
import {inRace} from './kennenRace';
import {getEnemyOffense} from './encounterBalance';
type Body=PlayerCombatState|EnemyEntity;
const center=(b:Body)=>({x:b.x+b.w/2,y:b.y+b.h/2});
const distance=(a:Body,b:Body)=>Math.hypot(center(a).x-center(b).x,center(a).y-center(b).y);
const live=(ctx:GameEngineContext,e:EnemyEntity)=>!e.dead&&e.hp>0&&isBasicTargetable(ctx,e)&&((e.bot?.zed?.invulnerableUntil??0)<=ctx.time);
const handTarget=(ctx:GameEngineContext,e:EnemyEntity)=>live(ctx,e)&&!e.isBoss&&!isChampionTarget(e)&&!isPermanentCampaignEnemy(ctx.save.currentRegion,e.spawnIndex,e.kind)&&Number.isFinite(e.maxHp)&&e.maxHp>0&&e.hp/e.maxHp<HAND_THRESHOLD;
const nearest=(ctx:GameEngineContext,body:Body,range:number,filter:(e:EnemyEntity)=>boolean)=>ctx.enemies.filter(e=>filter(e)&&distance(body,e)<=range).sort((a,b)=>distance(body,a)-distance(body,b))[0];
function oriTick(ctx:GameEngineContext,body:Body,owner?:EnemyEntity){
 const gear=owner?owner.bot?.devGear?.gear:ctx.save.ioniaGear;
 if(!oriEquipped(gear)||body.hp<=0){clearOriTransient(body);return;}
 const s=oriState(body);
 if(s.flight){
  const flight=s.flight;
  if(!flight.resolved&&ctx.time-flight.start>=ORI_FLIGHT){
   flight.resolved=true;
   const target=owner?ctx.player:ctx.enemies.find(e=>e.uid===flight.targetUid&&live(ctx,e));
   if(target){const c=center(target);flight.toX=c.x;flight.toY=c.y;}
   const ap=owner?getEnemyOffense(owner,'magic'):computeChampionStats(ctx.save.level,ctx.getChampion(),gear,ctx.save.darkSealStacks,ctx.save.mejaiStacks).magicPower;
   const raw=150+.4*ap;
   spawnBurst(ctx,flight.toX,flight.toY,'#fbbf24',18,190);
   if(owner){if(Math.hypot(center(ctx.player).x-flight.toX,center(ctx.player).y-flight.toY)<=ORI_RADIUS){const dealt=damagePlayer(ctx,raw,'skill',owner.name+' · Bùng Nổ Ori','normal','magic',false,false,undefined,false,owner,undefined,false,false,undefined,true);if(dealt!==null&&ctx.player.hp>0&&!mercurialImmune(ctx.player,ctx.time))ctx.duelStunTimer=Math.max(ctx.duelStunTimer??0,ORI_STUN*crowdControlScale(ctx.save.ioniaGear,ctx.player,ctx.time));}}
   else for(const e of ctx.enemies){const c=center(e);if(isSkillHittable(ctx,e)&&Math.hypot(c.x-flight.toX,c.y-flight.toY)<=ORI_RADIUS){damageEnemy(ctx,e,raw,false,true,'Bùng Nổ Ori','skill','magic',dead=>handleEnemyDeath(ctx,dead),false,{allowRandomCrit:false,applyArmorPenBonus:false,itemActive:true});if(!e.dead&&!mercurialImmune(e,ctx.time))e.stunTimer=Math.max(e.stunTimer??0,ORI_STUN*crowdControlScale(e.bot?.devGear?.gear,e,ctx.time));}}
   ctx.hudVitalDirty=true;
  }
  if(ctx.time-flight.start>ORI_FLIGHT+.45)s.flight=undefined;
 }
 if(!oriCharged(body,gear,ctx.time,body.maxHp))return;
 const target=owner?(!mercurialUntargetable(ctx.player,ctx.time)&&distance(owner,ctx.player)<=ORI_RANGE?ctx.player:undefined):nearest(ctx,body,ORI_RANGE,e=>live(ctx,e));
 if(!target)return;
 const c=oriOrbitPose(body,ctx.time),t=center(target);s.flight={start:ctx.time,fromX:c.x,fromY:c.y,toX:t.x,toY:t.y,targetUid:owner?-1:(target as EnemyEntity).uid};
 s.shield=0;s.shieldUntil=0;s.hits=[];s.readyAt=ctx.time+(!owner&&ctx.dev.isDevMode&&!ctx.dev.practice&&ctx.dev.noCooldown?0:ORI_CD);ctx.hudVitalDirty=true;
}
export function tickArcaneItems(ctx:GameEngineContext,dt:number){
 const p=ctx.player;
 if(p.hp<=0||ctx.gameState!=='PLAYING'||ctx.dev.practiceEnding||ctx.dev.panelOpen||inRace(ctx)||shadowSceneLocked(ctx)||bridgeCinematicLocked(ctx.bridgeAssist))return;
 oriTick(ctx,p);
 for(const e of ctx.enemies)if(e.bot?.devGear?.gear&&oriEquipped(e.bot.devGear.gear))oriTick(ctx,e,e);
 if(!handEquipped(ctx.save.ioniaGear)){p.arcaneHandFlight=undefined;return;}
 // The hand never executes champions, bosses, practice dummies or one-time story encounters.
 const f=p.arcaneHandFlight;
 if(f){
  const e=ctx.enemies.find(e=>e.uid===f.targetUid&&handTarget(ctx,e));
  if(e&&!f.resolved){
   const c=center(p),ec=center(e);
   const step=Math.min(1,dt/Math.max(.03,HAND_FLIGHT-(ctx.time-f.start)));
   const dest=e.x+(c.x+Math.sign(ec.x-c.x)*15-e.w/2-e.x)*step;
   e.x=limitSkillTravelX(ctx,e,dest);e.vx=0;e.stunTimer=Math.max(e.stunTimer??0,.12);
   f.toX=center(e).x;f.toY=center(e).y;
   if(ctx.time-f.start>=HAND_FLIGHT){
    f.resolved=true;
    if(distance(p,e)<=80){
     damageEnemy(ctx,e,e.hp,false,true,'Bàn Tay Hỏa Tiễn','skill','true',dead=>handleEnemyDeath(ctx,dead),true,{allowRandomCrit:false,applyArmorPenBonus:false,itemActive:true});
     spawnFloatingText(ctx,c.x,c.y-25,'KẾT LIỄU','#fbbf24',.8);
    }
   }
  }
  if(ctx.time-f.start>HAND_FLIGHT+.15)p.arcaneHandFlight=undefined;
 }
 if(!p.arcaneHandFlight&&handRemaining(p,ctx.time)<=0){
  const e=nearest(ctx,p,HAND_RANGE,e=>handTarget(ctx,e)&&Math.abs(center(e).y-center(p).y)<=70);
  if(e){const a=center(p),b=center(e);p.arcaneHandReadyAt=ctx.time+(ctx.dev.isDevMode&&!ctx.dev.practice&&ctx.dev.noCooldown?0:HAND_CD);p.arcaneHandFlight={start:ctx.time,fromX:a.x,fromY:a.y,toX:b.x,toY:b.y,targetUid:e.uid};ctx.hudVitalDirty=true;}
 }
 // Map-wide loot magnet includes eligible dropped inventory, with a short grace
 // period for intentional dropping. Unique/invalid inventory items stay put.
 if(!ctx.dev.isDevMode&&!ctx.dev.practice&&(p.arcaneBagPauseUntil??0)<=ctx.time&&ctx.save.bagDrops?.length){
  for(let i=ctx.save.bagDrops.length-1;i>=0;i--){if(ctx.save.bagDrops[i].regionId===ctx.save.currentRegion)pickUpBagDrop(ctx,i);}
 }
}
