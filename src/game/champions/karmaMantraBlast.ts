import {isSkillHittable} from '../systems/meleeTargeting';
import {mercurialImmune} from '../systems/mercurialState';
import { bridgeAllyHit } from '../systems/bridgeAllyCombat';
import { damageEnemy, damagePlayer, spawnBurst } from '../systems/combat';
import { safeSkillDestination,limitSkillTravelX } from '../systems/skillTerrain';
import { botCrowdControlScale } from '../systems/devBotGear';
import { crowdControlScale } from '../systems/bootEffects';
import { isBasicTargetable } from '../systems/meleeTargeting';
import { isYonePlayerUntargetable } from '../yone';
import type { GameEngineContext } from '../systems/context';
import { handleEnemyDeath } from '../systems/quests';

export const KARMA_BLAST_DELAY = 0.75;
export const KARMA_BLAST_POWER = 0.8;
export const KARMA_R_RADIUS=150;
export const KARMA_R_WARNING_SECONDS=.65;
export const KARMA_R_AP_RATIO=.30;
export const KARMA_R_BASE_DAMAGE=50;
export const KARMA_R_STUN_SECONDS=.40;
export const KARMA_R_COOLDOWN=15;
export const KARMA_R_TARGET_RANGE=520;

export interface KarmaBlast {
  x: number;
  y: number;
  radius: number;
  damage: number;
  remaining: number;
  kind?: 'r';
  hostile?: boolean;
  owner?:import('../types').EnemyEntity;
  bridgeAlly?: 'karma';
}

export function queueKarmaBlast(ctx: GameEngineContext, blast: Omit<KarmaBlast, 'remaining'>) {
  (ctx.karmaBlasts ??= []).push({ ...blast, remaining: blast.kind==='r'?KARMA_R_WARNING_SECONDS:KARMA_BLAST_DELAY });
}

export function queueKarmaR(ctx:GameEngineContext,target:{x:number;y:number;w:number;h:number},ap:number,owner?:import('../types').EnemyEntity,bridgeAlly?:'karma'){
  queueKarmaBlast(ctx,{kind:'r',x:target.x+target.w/2,y:target.y+target.h/2,radius:KARMA_R_RADIUS,damage:KARMA_R_BASE_DAMAGE+ap*KARMA_R_AP_RATIO,hostile:!!owner,owner,bridgeAlly});
}
function within(blast:KarmaBlast,body:{x:number;y:number;w:number;h:number}):boolean{
  const x=Math.max(body.x,Math.min(blast.x,body.x+body.w)),y=Math.max(body.y,Math.min(blast.y,body.y+body.h));
  return Math.hypot(x-blast.x,y-blast.y)<=blast.radius;
}
function resolveKarmaR(ctx:GameEngineContext,blast:KarmaBlast){
  spawnBurst(ctx,blast.x,blast.y,'#6ee7b7',30,240);
  if(blast.bridgeAlly){const boss=ctx.bridgeAssist?.enemy;if(boss&&!boss.dead&&within(blast,boss))bridgeAllyHit(ctx,'karma',blast.damage,'magic','R Linh Trận');return;}
  if(blast.hostile){
    const p=ctx.player;
    if(p.hp<=0||!within(blast,p)||isYonePlayerUntargetable(ctx.getChampion(),ctx.yone.action))return;
    const hit=damagePlayer(ctx,blast.damage,'skill','Bot Karma · R Linh Trận','normal','magic',false,false,undefined,false,blast.owner);
    if(hit===null||p.hp<=0||mercurialImmune(p,ctx.time)||ctx.getChampion()==='yone'&&(ctx.yone.action?.kind==='r'||ctx.yone.action?.kind==='eBack'))return;
    const x=limitSkillTravelX(ctx,p,blast.x-p.w/2);
    Object.assign(p,safeSkillDestination(ctx,p,x,p.onGround?p.y:blast.y-p.h/2,p.onGround));
    p.vx=0;p.dashingTimer=0;ctx.jumpBufferTimer=0;
    ctx.duelStunTimer=Math.max(ctx.duelStunTimer??0,KARMA_R_STUN_SECONDS*crowdControlScale(ctx.save.ioniaGear,ctx.player,ctx.time));
    return;
  }
  for(const enemy of ctx.enemies){
    if(!isSkillHittable(ctx,enemy)||!within(blast,enemy))continue;
    if(enemy.bot?.champion==='zed'&&(enemy.bot.zed?.invulnerableUntil??0)>ctx.time)continue;
    damageEnemy(ctx,enemy,blast.damage,false,false,'R Linh Trận','skill','magic',dead=>handleEnemyDeath(ctx,dead),false,{allowRandomCrit:false});
    if(enemy.dead||mercurialImmune(enemy,ctx.time)||enemy.isBoss&&!enemy.bot||enemy.bridgeSkirmish||enemy.suspendedTimer>0)continue;
    const x=limitSkillTravelX(ctx,enemy,blast.x-enemy.w/2,12,false);
    Object.assign(enemy,safeSkillDestination(ctx,enemy,x,enemy.onGround?enemy.y:blast.y-enemy.h/2,enemy.onGround,false));
    const duration=KARMA_R_STUN_SECONDS*botCrowdControlScale(enemy,ctx.time);
    if(duration>=(enemy.stunTimer??0))enemy.stunMaxDuration=duration;
    enemy.stunTimer=Math.max(enemy.stunTimer??0,duration);
    enemy.vx=0;if(enemy.aiState==='windup'){enemy.aiState='patrol';enemy.aiTimer=0;}
  }
}

export function updateKarmaBlasts(ctx: GameEngineContext, dt: number) {
  const blasts = ctx.karmaBlasts;
  if (!blasts?.length) return;
  for (let i = blasts.length - 1; i >= 0; i--) {
    const blast = blasts[i];
    blast.remaining -= dt;
    if (blast.remaining > 1e-9) continue;
    blasts.splice(i, 1);
    if(blast.kind==='r'){resolveKarmaR(ctx,blast);continue;}
    const { x, y, radius, damage } = blast;
    spawnBurst(ctx, x, y, '#bef264', 30, 260);
    if(blast.bridgeAlly){const boss=ctx.bridgeAssist?.enemy;if(boss&&!boss.dead){const nx=Math.max(boss.x,Math.min(x,boss.x+boss.w)),ny=Math.max(boss.y,Math.min(y,boss.y+boss.h));if(Math.hypot(nx-x,ny-y)<=radius)bridgeAllyHit(ctx,'karma',damage,'magic','Q CƯỜNG HÓA NỔ');}continue;}
    if (blast.hostile) {
      const p = ctx.player;
      const nx = Math.max(p.x, Math.min(x, p.x + p.w));
      const ny = Math.max(p.y, Math.min(y, p.y + p.h));
      if (Math.hypot(nx - x, ny - y) <= radius) {
        damagePlayer(ctx, damage, 'skill', 'Bot Karma · Q cường hóa · Nổ lần hai', 'normal', 'magic', false, false,
          { champion: 'karma', impact: 'mantraQHit' },false,blast.owner);
      }
      continue;
    }
    for (const enemy of ctx.enemies) {
      if (enemy.dead || (enemy.bridgeSkirmish && !ctx.bridgeAssist?.opened)) continue;
      const nx = Math.max(enemy.x, Math.min(x, enemy.x + enemy.w));
      const ny = Math.max(enemy.y, Math.min(y, enemy.y + enemy.h));
      if (Math.hypot(nx - x, ny - y) <= radius) {
        damageEnemy(ctx, enemy, damage, false, true, 'Q Nội Hỏa (Mantra) · Nổ lần hai',
          'skill', 'magic', dead => handleEnemyDeath(ctx, dead), false, { allowRandomCrit: false });
      }
    }
  }
}

export function drawKarmaBlast(ctx: CanvasRenderingContext2D, blast: KarmaBlast) {
  const progress = Math.max(0, Math.min(1, 1 - blast.remaining / (blast.kind==='r'?KARMA_R_WARNING_SECONDS:KARMA_BLAST_DELAY)));
  ctx.save();
  ctx.beginPath();
  ctx.arc(blast.x, blast.y, blast.radius, 0, Math.PI * 2);
  ctx.fillStyle = blast.kind==='r'?`rgba(16,185,129,${.12+.18*progress})`:`rgba(132, 204, 22, ${0.09 + 0.12 * progress})`;
  ctx.fill();
  ctx.strokeStyle = blast.kind==='r'?'#2dd4bf':'#86efac';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(blast.x, blast.y, blast.radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
  ctx.strokeStyle = '#d9f99d';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}
