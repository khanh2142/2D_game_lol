import type {EnemyEntity,PlayerSaveData} from '../types';
import type {GameEngineContext,PlayerCombatState} from './context';
import {isIoniaGearEquipped} from './ioniaGear';
import {MERCURIAL_COOLDOWN,MERCURIAL_IMMUNITY,MERCURIAL_UNTARGETABLE,mercurialCooldown,mercurialImmune} from './mercurialState';
import {shadowSceneLocked} from './shadowQuest';
import {bridgeCinematicLocked} from './bridgeBossPhases';
import {isFinalAtakhanScene} from './finalAtakhan';
import {inRace} from './kennenRace';
import {spawnFloatingText} from './combat';
type Body=PlayerCombatState|EnemyEntity;
type Gear=PlayerSaveData['ioniaGear'];
const usable=(ctx:GameEngineContext)=>ctx.gameState==='PLAYING'&&ctx.player.hp>0&&!ctx.dev.panelOpen&&!ctx.dev.practiceEnding&&!ctx.fallsClimb&&!inRace(ctx)&&!shadowSceneLocked(ctx)&&!bridgeCinematicLocked(ctx.bridgeAssist)&&!isFinalAtakhanScene(ctx);
function hasCommon(body:Body,now:number){
 return !!(body.knockbackMotion||(body.grievousUntil??0)>now||(body.hextechSlow?.end??0)>now||(body.ruinedKingSlowUntil??0)>now||(body.shieldReaver?.expiresAt??0)>now||(body.cleaverShred?.expiresAt??0)>now||('atakhanRend' in body&&(body.atakhanRend?.expiresAt??0)>now));
}
function clearCommon(body:Body){
 if(body.knockbackMotion){body.vx=0;body.knockbackMotion=undefined;}
 body.grievousUntil=body.grievousThornmailUntil=undefined;body.hextechSlow=undefined;body.ruinedKingSlowUntil=undefined;
 body.shieldReaver=undefined;body.cleaverShred=undefined;if('atakhanRend' in body)body.atakhanRend=undefined;
}
function playerControlled(ctx:GameEngineContext){
 return ctx.duelKnockup>0||ctx.duelStunnedUntilLanding||(ctx.duelRoot??0)>0||(ctx.duelStunTimer??0)>0||(ctx.shenTaunt?.until??0)>ctx.time||!!ctx.player.knockbackMotion||ctx.enemies.some(e=>!!e.darius?.action?.pull);
}
function clearPlayer(ctx:GameEngineContext){
 const p=ctx.player;if(playerControlled(ctx)){p.vx=0;p.vy=0;p.dropThroughTimer=0;}
 clearCommon(p);
 ctx.duelKnockup=ctx.duelRoot=ctx.duelStunTimer=0;ctx.duelStunnedUntilLanding=false;ctx.shenTaunt=undefined;
 ctx.shenQSlowUntil=ctx.dariusSlowUntil=ctx.slingshotSlowUntil=undefined;
 for(const e of ctx.enemies){
  const b=e.bot,brain=b?.ionian;
  if(b?.zed)b.zed.mark=undefined;
  if(b?.spirit)b.spirit.damage=0;
  if(brain){brain.marked=0;brain.tether=0;brain.wTimeline=undefined;if(b?.champion==='karma')brain.visual.beamEffect=null;
   if(brain.visual.xin?.challengeUid===-1){brain.visual.xin.challengeUid=undefined;brain.visual.xin.challengeRemaining=0;}}
  if(e.darius){e.darius.bleedStacks=e.darius.bleedRemaining=0;e.darius.bleedTickRemaining=1;if(e.darius.action?.pull)e.darius.action=undefined;}
 }
}
function enemyControlled(e:EnemyEntity,now:number){return e.airborneTimer>0||e.suspendedTimer>0||e.stunnedUntilLanding||(e.stunTimer??0)>0||(e.shenTauntedUntil??0)>now||!!e.knockbackMotion;}
function clearEnemy(ctx:GameEngineContext,e:EnemyEntity){
 if(enemyControlled(e,ctx.time)){e.vx=0;e.vy=0;}
 clearCommon(e);
 e.airborneTimer=e.suspendedTimer=e.stunTimer=0;e.stunnedUntilLanding=false;e.suspendedMaxDuration=e.stunMaxDuration=undefined;
 e.shenTauntedUntil=e.shenTauntMaxDuration=e.shenQSlowUntil=e.slingshotSlowUntil=undefined;
 e.ireliaMarkTimer=e.markedByETimer=0;e.zedMark=undefined;
 const xin=ctx.allyChampion.xin;if(xin?.challengeUid===e.uid){xin.challengeUid=undefined;xin.challengeRemaining=0;}
 // Yone's spirit tracks echo damage per enemy, not a global player buff.
 ctx.yone.spirit?.damage.delete(e);
 const v=ctx.allyChampion;if(v.karmaWTether?.uid===e.uid){v.karmaWTether=null;v.beamEffect=null;}
 if(v.karmaMantraTether?.uids.includes(e.uid)){v.karmaMantraTether.uids=v.karmaMantraTether.uids.filter(uid=>uid!==e.uid);if(!v.karmaMantraTether.uids.length)v.karmaMantraTether=null;}
}
function arm(body:Body,gear:Gear,now:number,noCooldown:boolean){
 if(!isIoniaGearEquipped(gear,'mercurial')||mercurialCooldown(body,now)>0||mercurialImmune(body,now))return false;
 body.mercurial={readyAt:now+(noCooldown?0:MERCURIAL_COOLDOWN),immuneUntil:now+MERCURIAL_IMMUNITY,untargetableUntil:now+MERCURIAL_UNTARGETABLE};
 return true;
}
export function activatePlayerMercurial(ctx:GameEngineContext){
 if(!usable(ctx)||!arm(ctx.player,ctx.save.ioniaGear,ctx.time,ctx.dev.isDevMode&&!ctx.dev.practice&&ctx.dev.noCooldown))return false;
 clearPlayer(ctx);ctx.hudVitalDirty=true;
 spawnFloatingText(ctx,ctx.player.x+ctx.player.w/2,ctx.player.y-28,'GIẢI THUẬT','#86efac',.85,false,'status');ctx.emitHud();return true;
}
export function tryBotMercurial(ctx:GameEngineContext,e:EnemyEntity){
 const gear=e.bot?.devGear?.gear;
 if(!ctx.dev.enemyAiActive||!usable(ctx)||e.dead||e.hp<=0||!isIoniaGearEquipped(gear,'mercurial'))return false;
 const xin=ctx.allyChampion.xin;
 const debuffed=enemyControlled(e,ctx.time)||hasCommon(e,ctx.time)||(e.shenQSlowUntil??0)>ctx.time||(e.slingshotSlowUntil??0)>ctx.time||(e.ireliaMarkTimer??0)>0||!!e.zedMark||(ctx.yone.spirit?.damage.get(e)??0)>0||ctx.allyChampion.karmaWTether?.uid===e.uid||ctx.allyChampion.karmaMantraTether?.uids.includes(e.uid)||xin?.challengeUid===e.uid;
 if(!debuffed||!arm(e,gear,ctx.time,false))return false;
 clearEnemy(ctx,e);ctx.hudVitalDirty=true;spawnFloatingText(ctx,e.x+e.w/2,e.y-28,'GIẢI THUẬT','#86efac',.85,false,'status');return true;
}
/** Drop newly applied negative statuses during immunity; no resource reset, no HP restoration. */
export function maintainMercurial(ctx:GameEngineContext){
 if(mercurialImmune(ctx.player,ctx.time))clearPlayer(ctx);
 for(const e of ctx.enemies)if(mercurialImmune(e,ctx.time))clearEnemy(ctx,e);
}
