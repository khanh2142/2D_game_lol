/** Ionia finale encounter is a temporary rehearsal of the scripted loss.
 * It must never reuse the opening bridge reward/completion or write a final
 * story flag before the full cinematic is implemented. */
import type {GameEngineContext} from './context';
import type {DamageKind,EnemyEntity,NpcId} from '../types';
import {spawnEnemyFromTemplate} from './enemies';
import {addShake,resetPlayerCombatState,spawnBurst,spawnDamageText,spawnFloatingText} from './combat';
import {beginAtakhanAttack,cancelAtakhanAttack} from './atakhanCombat';
import {REGIONS} from '../worldData';
import {soundFX} from '../audio';
import {DEV_FINAL_ATAKHAN_SCENARIO} from './devBossScenarios';

export const FINAL_ATAKHAN_REGION='ionia_atakhan_camp';
export const FINAL_ATAKHAN_START_X=1360;
export const FINAL_ATAKHAN_BOUNDS={left:1200,right:2180};
export const FINAL_ATAKHAN_LIMIT_SECONDS=60;
export const FINAL_ATAKHAN_REVEAL_SECONDS=3;
export const FINAL_ATAKHAN_DEV_REVEAL_SECONDS=6;
export const FINAL_ALLY_IDS=['yunara','xinzhao'] as const;
export type FinalAllyId=typeof FINAL_ALLY_IDS[number];
export type FinalAlly={
 id:FinalAllyId;x:number;y:number;w:number;h:number;hp:number;maxHp:number;facing:1|-1;
 vx:number;attackTimer:number;attackCooldown:number;impactPending:boolean;hitTimer:number;defeatAge:number;
};
export type FinalAtakhanEncounter={
 enemy:EnemyEntity;allies:Record<FinalAllyId,FinalAlly>;
 phase:'fight'|'fall'|'reveal'|'aftermath';elapsed:number;sceneAge:number;nextFallAt:number;
 /** The still-standing allies only; no defeated actor is resurrected. */
 remainingFalls:FinalAllyId[];fallOrder:FinalAllyId[];revealCount:number;focusX?:number;
 devRestore?:{godMode:boolean;enemyAiActive:boolean};
};
const names:Record<FinalAllyId,string>={yunara:'Yunara',xinzhao:'Xin Zhao'};
export const isFinalAtakhanActive=(ctx:GameEngineContext)=>!!ctx.finalAtakhan&&ctx.finalAtakhan.phase!=='aftermath';
export const isFinalAtakhanScene=(ctx:GameEngineContext)=>!!ctx.finalAtakhan&&(ctx.finalAtakhan.phase==='fall'||ctx.finalAtakhan.phase==='reveal');
export const isFinalAtakhanBoss=(ctx:GameEngineContext,e:EnemyEntity)=>ctx.finalAtakhan?.enemy===e;
export const finalAtakhanHpFloor=(e:EnemyEntity)=>Math.max(101,Math.ceil(e.maxHp*.35));
const campEligible=(ctx:GameEngineContext)=>ctx.save.currentRegion===FINAL_ATAKHAN_REGION&&!ctx.dev.practice&&(ctx.dev.isDevMode||ctx.save.borderSkirmishCleared);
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
 if(f?.phase==='reveal')return 'Zaahen đã xuất hiện…';
 if(f?.phase==='aftermath')return ctx.dev.bossScenarioId===DEV_FINAL_ATAKHAN_SCENARIO?'Zaahen đã xuất hiện · Mở bảng Dev để xem lại hoặc trở về sân thử.':'Kịch bản tạm kết thúc · Quay về Cổng Biên để tiếp tục hoặc vào lại để thử lại.';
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
 const offense=Math.max(350,Math.ceil(p.maxHp*.42));
 e.atk=offense;e.magicPower=offense;e.armor=180;e.magicResist=180;e.attackCooldown=.6;e.moveSpeed=188;e.bossEngaged=true;e.expReward=0;e.goldReward=0;
 const ally=(id:FinalAllyId,x:number):FinalAlly=>{
   const maxHp=Math.round(Math.max(1000,p.maxHp*(id==='xinzhao'?1.25:.85)));
   return {id,x,y:floor-72,w:44,h:72,hp:maxHp,maxHp,facing:1,vx:0,attackTimer:0,attackCooldown:0,impactPending:false,hitTimer:0,defeatAge:0};
 };
 ctx.finalAtakhan={enemy:e,allies:{yunara:ally('yunara',p.x-55),xinzhao:ally('xinzhao',p.x+100)},phase:'fight',elapsed:0,sceneAge:0,nextFallAt:0,remainingFalls:[],fallOrder:[],revealCount:0,devRestore};
 p.vx=0;p.vy=0;p.facing=1;
 ctx.showBanner('Yunara và Xin Zhao: Cùng nhau cầm cự trước Atakhan!');
 ctx.emitHud();return true;
}
export function finalAtakhanTargets(ctx:GameEngineContext){
 const f=ctx.finalAtakhan;return f?.phase==='fight'?FINAL_ALLY_IDS.map(id=>f.allies[id]).filter(a=>a.hp>0):[];
}
export function damageFinalAtakhanAlly(ctx:GameEngineContext,id:FinalAllyId,raw:number,kind:DamageKind){
 const f=ctx.finalAtakhan;if(!f||f.phase!=='fight')return 0;
 const a=f.allies[id];if(!a||a.hp<=0||!Number.isFinite(raw)||raw<=0)return 0;
 const defense=id==='xinzhao'?70:45;
 const amount=Math.min(a.hp,Math.max(1,Math.round(raw*(kind==='true'?1:130/(130+defense)))));
 a.hp-=amount;a.hitTimer=.32;
 spawnDamageText(ctx,a.x+a.w/2,a.y-10,amount,kind,false);
 if(a.hp<=0){a.vx=0;a.attackTimer=0;a.attackCooldown=0;a.impactPending=false;f.fallOrder.push(id);soundFX.playIonianCue(id,'death',undefined,'bot');}
 ctx.hudVitalDirty=true;return amount;
}
export function clampFinalAtakhan(ctx:GameEngineContext,body:{x:number;w:number;vx:number}){
 if(!isFinalAtakhanActive(ctx))return;
 const x=Math.max(FINAL_ATAKHAN_BOUNDS.left,Math.min(FINAL_ATAKHAN_BOUNDS.right-body.w,body.x));
 if(body.x!==x){body.x=x;body.vx=0;}
}
export function finalAtakhanAllyHit(ctx:GameEngineContext,id:FinalAllyId,raw:number){
 const f=ctx.finalAtakhan;if(!f||f.phase!=='fight'||!Number.isFinite(raw))return 0;
 const boss=f.enemy,amount=Math.min(Math.max(0,boss.hp-finalAtakhanHpFloor(boss)),Math.max(0,Math.round(raw)));
 if(amount>0){boss.hp-=amount;boss.hitFlashTimer=.12;
  spawnDamageText(ctx,boss.x+boss.w/2,boss.y-16,amount,'physical',false);
  spawnBurst(ctx,boss.x+boss.w/2,boss.y+boss.h*.5,id==='yunara'?'#c4b5fd':'#93c5fd',8,130);
  spawnFloatingText(ctx,boss.x+boss.w/2,boss.y-38,names[id]+' · Đánh thường','#a5f3fc',.6);ctx.hudVitalDirty=true;
 }
 return amount;
}
const frames= (ctx:GameEngineContext,f:FinalAtakhanEncounter,dt:number)=>{
 for(const id of FINAL_ALLY_IDS){
  const a=f.allies[id];
  if(a.hp<=0){a.defeatAge=Math.min(1,a.defeatAge+dt);continue;}
  a.hitTimer=Math.max(0,a.hitTimer-dt);
  a.attackCooldown=Math.max(0,a.attackCooldown-dt);
  const before=a.attackTimer;a.attackTimer=Math.max(0,a.attackTimer-dt);
  if(a.impactPending&&before>.18&&a.attackTimer<=.18){
   a.impactPending=false;
   const boss=f.enemy;
   if(Math.abs(a.x+a.w/2-boss.x-boss.w/2)<(id==='yunara'?420:135)&&Math.abs((a.y+a.h)-(boss.y+boss.h))<100){
    const damage=Math.max(1,Math.round(a.maxHp*(id==='yunara'?.046:.06)));
    if(id==='yunara'){
      const x=a.x+a.w/2+a.facing*15,y=a.y+a.h*.35,angle=Math.atan2(boss.y+boss.h*.5-y,boss.x+boss.w/2-x);
      ctx.projectiles.push({finalAtakhanAlly:'yunara',x,y,vx:Math.cos(angle)*550,vy:Math.sin(angle)*550,radius:8,damage,damageKind:'physical',color:'#c4b5fd',glowColor:'#a78bfa',fromPlayer:true,life:1,style:'orb',homing:{target:{kind:'enemy',uid:boss.uid},turnRate:4},lockedTargetOnly:true});
    }else finalAtakhanAllyHit(ctx,id,damage);
   }
  }
 }
};
export function updateFinalAtakhanAllies(ctx:GameEngineContext,dt:number){
 const f=ctx.finalAtakhan;if(!f||f.phase!=='fight')return;
 f.elapsed+=dt;
 frames(ctx,f,dt);
 for(const a of finalAtakhanTargets(ctx)){
  const bx=f.enemy.x+f.enemy.w/2,dx=bx-a.x-a.w/2;
  const min=a.id==='yunara'?285:85;
  a.facing=dx>=0?1:-1;
  if(a.attackTimer>0||a.hitTimer>0){a.vx=0;continue;}
  if(Math.abs(dx)>min+22){a.vx=a.facing*210;a.x+=Math.sign(dx)*Math.min(210*dt,Math.abs(dx)-min);clampFinalAtakhan(ctx,a);}
  else {
   a.vx=0;
   if(a.attackCooldown<=0){a.attackTimer=.42;a.impactPending=true;a.attackCooldown=a.id==='yunara'?.78:1.05;soundFX.playIonianCue(a.id,'basic',undefined,'bot');}
  }
 }
 // The finale cannot be won by extreme gear, revive/passive or indefinite
 // stalling. Existing Atakhan skills handle normal combat; a capped scripted
 // overwhelm only resolves a party that survives the entire rehearsal.
 if(f.elapsed>=FINAL_ATAKHAN_LIMIT_SECONDS){ctx.player.hp=0;ctx.showBanner('Atakhan áp đảo toàn đội.');}
}
export function beginFinalAtakhanDefeat(ctx:GameEngineContext){
 const f=ctx.finalAtakhan;if(!f||f.phase!=='fight')return;
 f.phase='fall';f.sceneAge=0;f.nextFallAt=.7;
 f.remainingFalls=FINAL_ALLY_IDS.filter(id=>f.allies[id].hp>0);
 f.nextFallAt=f.remainingFalls.length?.7:.45;
 ctx.player.hp=0;
 resetPlayerCombatState(ctx,{keepDefeatTimer:true});ctx.player.vx=0;ctx.player.vy=0;ctx.player.defeatTimer=Math.max(.01,ctx.player.defeatTimer);
 ctx.player.y=REGIONS[FINAL_ATAKHAN_REGION].groundY-ctx.player.h;
 ctx.projectiles=[];ctx.karmaBlasts=[];ctx.tornadoes=[];ctx.windWalls=[];ctx.slashArcs=[];
 cancelAtakhanAttack(f.enemy);f.enemy.vx=f.enemy.vy=0;f.enemy.y=REGIONS[FINAL_ATAKHAN_REGION].groundY-f.enemy.h;
 for(const a of Object.values(f.allies)){a.vx=0;a.impactPending=false;a.attackTimer=0;}
 ctx.showBanner('Atakhan đã đánh gục người chơi…');ctx.emitHud();
}
export function tickFinalAtakhanScene(ctx:GameEngineContext,dt:number):boolean{
 const f=ctx.finalAtakhan;if(!f)return false;
 if(f.phase==='fight'&&ctx.player.hp<=0)beginFinalAtakhanDefeat(ctx);
 if(f.phase==='aftermath'||f.phase==='fight')return false;
 ctx.player.defeatTimer=Math.min(.82,ctx.player.defeatTimer+dt);
 f.sceneAge+=dt;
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
    // Keep both allies down. Zaahen is a separate visual presence at Xin
    // Zhao's fall location, not a resurrected or controllable NPC.
    spawnBurst(ctx,a.x+a.w/2,a.y+a.h/2,'#fcd34d',30,230);addShake(ctx,12,.32);
    ctx.showBanner('Zaahen xuất hiện…');ctx.emitHud();
   }
 } else if(f.sceneAge>=(ctx.dev.bossScenarioId===DEV_FINAL_ATAKHAN_SCENARIO?FINAL_ATAKHAN_DEV_REVEAL_SECONDS:FINAL_ATAKHAN_REVEAL_SECONDS)){
   f.phase='aftermath';ctx.enemies=ctx.enemies.filter(e=>e!==f.enemy);ctx.projectiles=[];
   if(f.devRestore&&ctx.dev.isDevMode)Object.assign(ctx.dev,f.devRestore);
   const p=ctx.player,r=REGIONS[FINAL_ATAKHAN_REGION];
   resetPlayerCombatState(ctx);ctx.recalcPlayerStats(true);
   p.x=r.spawnX;p.y=r.spawnY-p.h;p.vx=p.vy=0;p.onGround=true;p.jumpsLeft=2;p.defeatTimer=0;
   for(const point of p.scarfPoints){point.x=p.x+p.w/2;point.y=p.y+18;}
   if(ctx.dev.isDevMode&&ctx.dev.bossScenarioId===DEV_FINAL_ATAKHAN_SCENARIO){
    ctx.dev.bossScenarioCompleted=true;
    ctx.showBanner('Kịch bản Dev · Zaahen đã xuất hiện. Mở bảng Dev để xem lại.');
   }else ctx.showBanner('Kịch bản tạm kết thúc · Trở về Cổng Biên hoặc vào lại để thử lại.');
   ctx.emitHud();
 }
 return true;
}
