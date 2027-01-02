import {sterakBonusAttack} from '../systems/shieldbow';
import {mercurialImmune,mercurialUntargetable} from '../systems/mercurialState';
import {soundFX} from '../audio';
import {spawnJumpDust} from '../systems/jumpDust';
import {guinsooAttackSpeed} from '../systems/guinsoo';
import {getChampionCounterProfile,observeCounterThreat} from '../systems/championCounterProfiles';
import { BOT_MOVES, HARD_DEV_ZED_BOT_POLICY, type ChampionBotState } from '../championBot';
import { CRITICAL_DAMAGE_MULTIPLIER, damageDevBotPlayer, getChampionCritChance, spawnBurst, spawnFloatingText } from '../systems/combat';
import type { GameEngineContext } from '../systems/context';
import { botMoveSpeed } from '../systems/devBotGear';
import { canStepInDirection, getWalkableSpanAt } from '../systems/terrainAwareness';
import { limitSkillTravelX, safeSkillDestination } from '../systems/skillTerrain';
import { REGIONS, getChampionBasicAttackTime } from '../worldData';
import type { EnemyEntity } from '../types';
import { createZedState, ZED_BASIC_AD_RATIO, type ZedState, type ZedShadow } from './zedCombat';
import { isYonePlayerUntargetable } from '../yone';

type Point = {x:number;y:number};
export type ZedBotState = ZedState & {
  mark?: {remaining:number;recordedDamage:number};
  invulnerableUntil:number;
  passiveUntil:number;
  pendingQ?: {remaining:number;aim:Point};
  animation?: {move:'basic'|'q1'|'w'|'e'|'r';remaining:number};
  wReturned:boolean;
  rReturned:boolean;
};
export const createZedBotState=():ZedBotState=>({...createZedState(),invulnerableUntil:0,passiveUntil:0,wReturned:false,rReturned:false});
const center=(b:{x:number;y:number;w:number;h:number}):Point=>({x:b.x+b.w/2,y:b.y+b.h/2});
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
const activeW=(z:ZedBotState)=>z.shadows.find(s=>s.kind==='w'&&s.life>0);
const attackBase=(bot:ChampionBotState)=>bot.level*3+60+sterakBonusAttack(bot.devGear?.gear,60+Math.max(0,bot.level-1)*3);
const crit=()=>CRITICAL_DAMAGE_MULTIPLIER;
export const DEV_ZED_Q_WINDUP=.20;
export const DEV_ZED_R_IMMUNITY=.40;
function zedQInterrupted(ctx:GameEngineContext,e:EnemyEntity):boolean{
 return e.dead||e.hp<=0||ctx.player.hp<=0||e.airborneTimer>0||e.suspendedTimer>0||e.stunnedUntilLanding||(e.stunTimer??0)>0||(e.shenTauntedUntil??0)>ctx.time||ctx.dev.panelOpen||!ctx.dev.enemyAiActive;
}
function animate(ctx:GameEngineContext,e:EnemyEntity,z:ZedBotState,move:NonNullable<ZedBotState['animation']>['move'],label:string){
 if(ctx.dev.isDevMode&&!label.includes('↩'))soundFX.playZedVoice(move==='q1'?'q':move,'bot');
 z.animation={move,remaining:move==='basic'?.26:.24};
 if(move!=='basic')spawnFloatingText(ctx,e.x+e.w/2,e.y-21,label,'#991b1b',.7);
 e.botEngaged=true;
}
function relocate(ctx:GameEngineContext,e:EnemyEntity,point:Point,grounded=false):void{
 Object.assign(e,safeSkillDestination(ctx,e,point.x-e.w/2,point.y-e.h/2,grounded,false));
 e.vx=e.vy=0;e.onGround=false;
}
function swap(ctx:GameEngineContext,e:EnemyEntity,shadow:ZedShadow){
 const old=center(e);relocate(ctx,e,shadow);shadow.x=old.x;shadow.y=old.y;
}
/** Tick shadows and the marked target independently of movement/CC. Mark damage comes
 * from resolved HP damage in damagePlayer, potentially including shadow projectiles. */
export function tickZedBot(ctx:GameEngineContext,e:EnemyEntity,bot:ChampionBotState,dt:number):void{
 const z=bot.zed??(bot.zed=createZedBotState()),p=ctx.player;
 if(e.dead||e.hp<=0||p.hp<=0){z.mark=undefined;z.pendingQ=undefined;return;}
 const history=z.targetHistory.get(0)??[];
 history.push({time:ctx.time,...center(p)});z.targetHistory.set(0,history.filter(s=>s.time>=ctx.time-1.25));
 if(z.animation){z.animation.remaining-=dt;if(z.animation.remaining<=0)z.animation=undefined;}
 z.shadows=z.shadows.filter(shadow=>{shadow.life-=dt;return shadow.life>0;});
 if(z.rShadow&&z.rShadow.life<=0)z.rShadow=null;
 if(z.pendingQ){
  if(!ctx.dev.isDevMode||zedQInterrupted(ctx,e)){z.pendingQ=undefined;}
  else {z.pendingQ.remaining-=dt;if(z.pendingQ.remaining<=1e-8){const aim=z.pendingQ.aim;z.pendingQ=undefined;launchQ(ctx,e,bot,z,aim);}}
 }
 if(z.mark){
  z.mark.remaining-=dt;
  if(z.mark.remaining<=0){
   const damage=z.mark.recordedDamage*.35+bot.level*3+45;
   z.mark=undefined; // Clear before detonation, so R cannot add to itself.
   damageDevBotPlayer(ctx,e,damage*crit(),'skill',e.name+' (Dấu Ấn Tử Thần)','normal','crit',true,true);
   spawnBurst(ctx,p.x+p.w/2,p.y+p.h/2,'#fb7185',18,230);
  }
 }
}
function historicalAim(ctx:GameEngineContext,z:ZedBotState):Point{
 const t=ctx.time-.5,history=z.targetHistory.get(0)??[];
 return history.reduce<(typeof history)[number]|undefined>((a,b)=>!a||Math.abs(b.time-t)<Math.abs(a.time-t)?b:a,undefined)??center(ctx.player);
}
function launchQ(ctx:GameEngineContext,e:EnemyEntity,bot:ChampionBotState,z:ZedBotState,aim:Point){
 const hitIds=new Set<number>();
 // Preserve the old bot Q power (1.08 × bot AD) and crit chance, while using
 // Zed's actual projectile speed/lifetime and one projectile per active shadow.
 const critical=Math.random()<getChampionCritChance(bot.level,bot.devGear?.gear);
 const raw=e.atk*(BOT_MOVES.zed.q1?.power??1.08)*(critical?crit():1);
 for(const [i,origin] of [center(e),...z.shadows].entries()){
  const dx=aim.x-origin.x,dy=aim.y-(origin.y-8),len=Math.hypot(dx,dy)||1;
  ctx.projectiles.push({owner:e,x:origin.x,y:origin.y-8,vx:dx/len*760,vy:dy/len*760,radius:9,damage:raw,color:'#7f1d1d',glowColor:'#991b1b',fromPlayer:false,life:.95,style:'arrow',isSkill:true,sourceName:e.name+(i?' (Q Bóng)':' (Q Phi Tiêu)'),damageKind:'physical',preScaledCrit:critical,hitIds});
 }
}
function castQ(ctx:GameEngineContext,e:EnemyEntity,bot:ChampionBotState,z:ZedBotState){
 const aim=historicalAim(ctx,z);
 bot.cooldowns.q=4.2;animate(ctx,e,z,'q1','Q');
 if(ctx.dev.isDevMode)z.pendingQ={remaining:DEV_ZED_Q_WINDUP,aim};
 else launchQ(ctx,e,bot,z,aim);
}
function castW(ctx:GameEngineContext,e:EnemyEntity,bot:ChampionBotState,z:ZedBotState){
 const origin=center(e),x=limitSkillTravelX(ctx,e,e.x+e.facing*150,12,false)+e.w/2;
 z.shadows.push({x,y:origin.y,life:4.5,maxLife:4.5,kind:'w'});z.wReturned=false;bot.cooldowns.w=9;animate(ctx,e,z,'w','W');
}
function castE(ctx:GameEngineContext,e:EnemyEntity,bot:ChampionBotState,z:ZedBotState){
 const p=ctx.player,point=center(p),sources=[center(e),...z.shadows];
 if(sources.some(s=>gap(s,point)<=112)){
  const critical=!ctx.dev.isDevMode||Math.random()<getChampionCritChance(bot.level,bot.devGear?.gear);
  damageDevBotPlayer(ctx,e,attackBase(bot)*.95*(critical?crit():1),'skill',e.name+' (E Đường Kiếm Bóng Tối)','normal',critical?'crit':'physical',critical);
  if(sources.length>1&&!mercurialImmune(p,ctx.time))p.vx*=.45;
 }
 bot.cooldowns.e=5.5;animate(ctx,e,z,'e','E');spawnBurst(ctx,e.x+e.w/2,e.y+e.h/2,'#991b1b',14,170);
}
function castR(ctx:GameEngineContext,e:EnemyEntity,bot:ChampionBotState,z:ZedBotState){
 const p=ctx.player,origin=center(e),point=center(p),facing=point.x>=origin.x?1:-1;
 z.rShadow={...origin,life:3.75,maxLife:3.75,kind:'r'};z.shadows.push(z.rShadow);z.rReturned=false;
 relocate(ctx,e,{x:point.x-facing*(p.w/2+18),y:p.y+p.h-e.h/2},p.onGround);
 if(!mercurialImmune(p,ctx.time))z.mark={remaining:3,recordedDamage:0};z.invulnerableUntil=ctx.time+(ctx.dev.isDevMode?DEV_ZED_R_IMMUNITY:.65);bot.cooldowns.r=16;
 animate(ctx,e,z,'r','R · DẤU ẤN TỬ THẦN');
}
function castBasic(ctx:GameEngineContext,e:EnemyEntity,bot:ChampionBotState,z:ZedBotState){
 const p=ctx.player,point=center(p),origin=center(e);
 if(Math.abs(point.x-origin.x)>=100||Math.abs(point.y-origin.y)>=70)return false;
 const passive=p.hp<p.maxHp*.5&&ctx.time>=z.passiveUntil;
 const raw=e.atk*(ctx.dev.isDevMode?ZED_BASIC_AD_RATIO:(BOT_MOVES.zed.basic?.power??.78));
 const critical=Math.random()<getChampionCritChance(bot.level,bot.devGear?.gear);
 if(!ctx.dev.isDevMode){
  // The scripted story duel retains its original full-strike formula.
  const hit=damageDevBotPlayer(ctx,e,(raw+(passive?p.maxHp*.06:0))*(critical?crit():1),'basic',e.name+' (Đánh thường)','normal',passive?'magic':critical?'crit':'physical',critical);
  if(passive&&hit!==null&&hit>0)z.passiveUntil=ctx.time+10;
 }else{
  damageDevBotPlayer(ctx,e,raw*(critical?crit():1),'basic',e.name+' (Đánh thường)','normal',critical?'crit':'physical',critical,false,undefined,false,
   passive?{damage:p.maxHp*.06,onResolved:()=>{z.passiveUntil=ctx.time+10;}}:undefined);
 }
 bot.cooldowns.basic=getChampionBasicAttackTime('zed',bot.level,1,bot.devGear?.gear,guinsooAttackSpeed(bot.devGear?.gear,bot.devGear?.guinsoo,ctx.time));animate(ctx,e,z,'basic','A');return true;
}
/** Actual Dev Zed bot: observe current target and cooldowns, use real shadow
 * geometry, reposition once per shadow, and retreat only to a safer anchor. */
export function updateZedBot(ctx:GameEngineContext,e:EnemyEntity,bot:ChampionBotState,dt:number):boolean{
 const z=bot.zed??(bot.zed=createZedBotState()),p=ctx.player,policy=bot.zedPolicy??HARD_DEV_ZED_BOT_POLICY;
 const taunted=(e.shenTauntedUntil??0)>ctx.time;
 if(e.dead||p.hp<=0||e.airborneTimer>0||e.suspendedTimer>0||e.stunnedUntilLanding||(e.stunTimer??0)>0||
    (ctx.dev.isDevMode&&ctx.dev.panelOpen)){z.pendingQ=undefined;z.animation=undefined;e.vx=0;return false;}
 const origin=center(e),point=center(p),dx=point.x-origin.x,dy=point.y-origin.y,distance=Math.abs(dx),d=gap(origin,point);
 const facing:1|-1=dx>=0?1:-1; e.facing=facing;
 if((ctx.dev.isDevMode&&!ctx.dev.enemyAiActive&&!taunted)||(!ctx.dev.isDevMode&&distance>540)||isYonePlayerUntargetable(ctx.getChampion(),ctx.yone.action)){e.vx=0;return false;}
 if(z.animation||z.pendingQ){e.vx=0;return false;}
 const region=REGIONS[ctx.save.currentRegion],span=e.onGround?getWalkableSpanAt(region,origin.x,e.y+e.h,e.w):null;
 const canHit=p.invulnTimer<=.15;
 if(bot.thinkDelay<=0){
  bot.thinkDelay=policy.thinkPeriod;
  const w=activeW(z),r=z.rShadow;
  const health=e.hp/e.maxHp;
  if(taunted){if(bot.cooldowns.basic<=0&&castBasic(ctx,e,bot,z)){e.vx=0;return false;}}
  else {
   const counter=getChampionCounterProfile(ctx.getChampion());
   const opening=p.attackAnimTimer>0||p.dashingTimer>0;
   const threatened=opening||observeCounterThreat(ctx,counter);
   // Escape an incoming trade after the mark's combo, not in the first tick.
   if(policy.defensiveReturn&&r&&!z.rReturned&&r.life>0&&gap(r,point)>d+80&&
      (health<policy.retreatBefore||z.mark?.remaining!==undefined&&z.mark.remaining<.45&&threatened)){
    z.rReturned=true;swap(ctx,e,r);animate(ctx,e,z,'r','R ↩');return false;
   }
   if(policy.defensiveReturn&&w&&!z.wReturned&&gap(w,origin)<=460&&gap(w,point)>d+90&&health<policy.retreatBefore&&threatened){
    z.wReturned=true;swap(ctx,e,w);animate(ctx,e,z,'w','W ↩');return false;
   }
   // W placed before R/Q creates more launch angles without attacking through terrain.
   if(policy.combo&&!w&&bot.cooldowns.w<=0&&d>65&&d<320&&(bot.cooldowns.q<.5||bot.cooldowns.r<.5)){castW(ctx,e,bot,z);return false;}
   if(!mercurialUntargetable(p,ctx.time)&&bot.cooldowns.r<=0&&!r&&d<460&&Math.abs(dy)<125&&canHit&&
      (bot.cooldowns.q<.6||bot.cooldowns.e<.6||p.hp<p.maxHp*.45)){castR(ctx,e,bot,z);return false;}
   const sources=[origin,...z.shadows];
   if(bot.cooldowns.e<=0&&canHit&&sources.some(s=>gap(s,point)<=112)){castE(ctx,e,bot,z);return false;}
   // Q targets the same 0.5s-old sample as player Zed. Wait for a plausible
   // shot; don't aim at an unseen future position or grant homing.
   if(bot.cooldowns.q<=0&&canHit&&d<620&&
      sources.some(s=>gap(s,historicalAim(ctx,z))<700)&&
      (gap(historicalAim(ctx,z),point)<150||opening||d<112)){castQ(ctx,e,bot,z);return false;}
   if(!mercurialUntargetable(p,ctx.time)&&bot.cooldowns.basic<=0&&canHit&&castBasic(ctx,e,bot,z))return false;
   if(w&&!z.wReturned&&gap(w,origin)<=460&&gap(w,point)<d-70&&distance>135&&health>.34){z.wReturned=true;swap(ctx,e,w);animate(ctx,e,z,'w','W ↩');return false;}
  }
  if(bot.jumpCooldown<=0&&e.onGround&&dy<-72&&distance<310){
   bot.jumpCooldown=.30;bot.jumpCount=1;e.vy=-760;spawnJumpDust(ctx,e.x+e.w/2,e.y+e.h,e.w);e.vx=facing*botMoveSpeed(e);return false;
  }
 }
 const desired=taunted?72:policy.pursuitSpacing;
 const dir:1|-1=(!taunted&&e.hp/e.maxHp<policy.retreatBefore&&p.attackAnimTimer>0&&distance<125)?(facing===1?-1:1):facing;
 const shouldMove=dir!==facing||distance>desired;
 e.vx=shouldMove&&(!span||canStepInDirection(region,origin.x,e.y+e.h,e.w,dir,4))?dir*botMoveSpeed(e):0;
 return false;
}
