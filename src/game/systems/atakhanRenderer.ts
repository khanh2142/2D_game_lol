import type { EnemyEntity } from '../types';
import { ATAKHAN_SPEECH_SEC, ATAKHAN_LIFT_SEC, ATAKHAN_OUTRO_SEC } from './atakhanStory';
import { getCachedImage } from './imageCache';
import { ATAKHAN_SKILLS } from './atakhanCombat';
import {ATAKHAN_DISSOLVE_SECONDS,drawAtakhanDissolve} from './atakhanDeathVisual';
import {drawBeastAtakhanCast,drawBeastAtakhanAttack} from './atakhanBeastVisual';

/** World-space telegraphs use the same locked rectangles as damage checks. */
export function drawAtakhanAttack(ctx: CanvasRenderingContext2D, e: EnemyEntity): void {
  const a = e.atakhanAction;
  if (e.dead || !a) return;
  if(drawBeastAtakhanAttack(ctx,e))return;
  const progress = Math.min(1, a.elapsed / a.windup);
  const fade = a.resolved ? Math.max(0, 1 - (a.elapsed - a.windup) / .65) : 1;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.strokeStyle = a.enraged ? '#fb7185' : '#fda4af';
  ctx.fillStyle = a.enraged ? 'rgba(190,18,60,.3)' : 'rgba(244,63,94,.18)';
  ctx.lineWidth = 2;
  if (a.kind === 'volley') {
    const y = a.originY - e.h / 2;
    const count = a.enraged ? 5 : 3;
    ctx.setLineDash([5, 6]);
    for (let i = 0; i < count; i++) {
      const angle = a.angle + (i - (count - 1) / 2) * .25;
      ctx.beginPath();
      ctx.moveTo(a.originX, y);
      ctx.lineTo(a.originX + Math.cos(angle) * 180, y + Math.sin(angle) * 180);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(a.originX, y, 8 + 15 * progress, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  for (const z of a.zones) {
    ctx.fillRect(z.x, z.y, z.w, z.h);
    ctx.strokeRect(z.x, z.y, z.w, z.h);
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(z.x, z.y + z.h - 3, z.w * progress, 3);
    if (a.kind === 'dive') {
      const cx=z.x+z.w/2, floor=z.y+z.h;
      ctx.beginPath();ctx.ellipse(cx,floor, z.w*.5,10+4*progress,0,0,Math.PI*2);ctx.stroke();
      if (a.resolved) {
        const age=Math.min(1,(a.elapsed-a.windup)/.45);
        ctx.beginPath();ctx.ellipse(cx,floor,42+112*age,8+26*age,0,0,Math.PI*2);ctx.stroke();
      }
    }
    if (a.resolved && a.kind === 'rupture') {
      for (let i = 0; i < 5; i++) {
        const x = z.x + z.w * (i + .5) / 5;
        ctx.beginPath();
        ctx.moveTo(x - 8, z.y + z.h);
        ctx.lineTo(x + 4, z.y + (i % 2) * 18);
        ctx.lineTo(x + 9, z.y + z.h);
        ctx.closePath();
        ctx.fill();
      }
    } else if (a.resolved && a.kind === 'cleave') {
      ctx.strokeStyle = '#ffe4e6';
      ctx.lineWidth = 4;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(a.originX + a.facing * 15, z.y + 10 + i * 15);
        ctx.quadraticCurveTo(a.originX + a.facing * 150, z.y + 15 + i * 14,
          a.originX + a.facing * 160, z.y + 70 + i * 10);
        ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(190,18,60,.22)';
  }
  ctx.textAlign = 'center';
  ctx.font = '700 11px "Beaufort for LoL", Georgia, serif';
  const label = (a.enraged ? 'CUỒNG NỘ · ' : '') + ATAKHAN_SKILLS[a.kind].name;
  const w = ctx.measureText(label).width + 14;
  ctx.fillStyle = 'rgba(7,11,20,.85)';
  ctx.fillRect(a.originX - w / 2, a.originY - e.h - 59, w, 18);
  ctx.fillStyle = '#fecdd3';
  ctx.fillText(label, a.originX, a.originY - e.h - 46);
  ctx.restore();
}

const STRIPS = '/assets/bosses/atakhan';
const CELL_W = 384;
const CELL_H = 288;
const ORIGIN_X = 180;
const ATAKHAN_LAST_WORDS = 'Khrâ… vesh’na… thûm.';
export const ATAKHAN_PORTRAIT = `${STRIPS}/portrait.webp`;
export const ATAKHAN_SPRITES = ['idle','move','claw','pounce','hurt','death'] as const;
type PoseName = typeof ATAKHAN_SPRITES[number];
export const ATAKHAN_SPRITE_URLS = ATAKHAN_SPRITES.map(name => `${STRIPS}/${name}.webp`);

// Measured foot anchors for the provided six-frame sheets; preserve their
// original art scale and crouch/extension rather than resizing each pose.
const BASELINES: Record<PoseName, readonly number[]> = {
  idle: [242,243,241,242,244,244],
  move: [250,251,247,244,249,250],
  claw: [257,254,254,254,255,257],
  pounce: [264,260,260,260,259,258],
  hurt: [267,261,261,265,263,267],
  death: [277,277,276,248,249,249],
};
const frameAt = (progress: number) => Math.min(5, Math.max(0, Math.floor(progress * 6)));
const hurtPlayback = new WeakMap<EnemyEntity, { last: number; start: number }>();
const deathPlayback = new WeakMap<EnemyEntity, number>();
function defeatAge(e: EnemyEntity,time:number):number {
  if(e.retreatTime!==undefined)return Math.max(0,time-e.retreatTime);
  if(!deathPlayback.has(e))deathPlayback.set(e,time);
  return Math.max(0,time-deathPlayback.get(e)!);
}

export function atakhanDrawingFrame(e: EnemyEntity, time: number): { name: PoseName; frame: number } {
  if (e.dead) return { name:'death', frame:frameAt(defeatAge(e,time)/.72) };
  deathPlayback.delete(e);
  if (e.atakhanAction) {
    const a=e.atakhanAction;
    const impactFrame = a.kind==='dive' ? 4/6 : .6;
    const progress = a.resolved ? impactFrame+(1-impactFrame)*Math.max(0,a.elapsed-a.windup)/.65 : impactFrame*a.elapsed/a.windup;
    return { name:a.kind==='dive'?'pounce':'claw', frame:frameAt(progress) };
  }
  // Intro flight also uses the new quadruped leap, not the retired winged model.
  if (e.atakhanFlightPose) return {name:'pounce',frame:e.atakhanFlightPose==='lift'?1:e.atakhanFlightPose==='glide'?3:4};
  if (e.aiState === 'windup') return {name:'claw', frame:0};
  if (e.aiState === 'recover' && e.aiTimer > .14) return {name:'claw',frame:frameAt(.6+.4*(1-e.aiTimer/.65))};
  if (e.hitFlashTimer > 0) {
    const previous=hurtPlayback.get(e);
    if (!previous || e.hitFlashTimer > previous.last+.001) hurtPlayback.set(e,{last:e.hitFlashTimer,start:time});
    else previous.last=e.hitFlashTimer;
  } else {
    const previous=hurtPlayback.get(e);
    if(previous) previous.last=0;
  }
  const hurt=hurtPlayback.get(e);
  if(hurt && time-hurt.start<.38) return {name:'hurt',frame:frameAt((time-hurt.start)/.38)};
  if (!e.onGround) return {name:'pounce',frame:e.vy< -50?2:e.vy>50?4:3};
  if (Math.abs(e.vx)>10) return {name:'move',frame:Math.floor(time*9)%6};
  return {name:'idle',frame:Math.floor(time*5)%6};
}

/** Boss-local coordinates: enemy renderer already flips by e.facing. */
export function drawAtakhanSprite(ctx: CanvasRenderingContext2D, e: EnemyEntity, time: number, override?:{name:PoseName;frame:number}): boolean {
  if(!override&&drawBeastAtakhanCast(ctx,e))return true;
  const pose=override??atakhanDrawingFrame(e,time);
  const chosen=getCachedImage(`${STRIPS}/${pose.name}.webp`);
  const sheet=chosen??getCachedImage(`${STRIPS}/idle.webp`);
  if (!sheet) return false;
  const frame=chosen?pose.frame:0;
  const name=chosen?pose.name:'idle';
  const scale=e.h*1.37/202;
  ctx.save();
  if (e.bridgeSkirmish && e.onGround && !e.dead) {
    const heat=ctx.createRadialGradient(0,0,2,0,0,33);
    heat.addColorStop(0,'rgba(233,105,43,.45)');
    heat.addColorStop(.55,'rgba(131,49,37,.31)');
    heat.addColorStop(1,'rgba(59,24,33,0)');
    ctx.save();ctx.scale(1,.21);ctx.fillStyle=heat;ctx.fillRect(-33,-33,66,66);ctx.restore();
  }
  // Source art faces left; local positive x always points toward the target.
  ctx.scale(-1,1);
  ctx.drawImage(sheet,(frame%3)*CELL_W,Math.floor(frame/3)*CELL_H,CELL_W,CELL_H,
    -ORIGIN_X*scale,-BASELINES[name][frame]*scale,CELL_W*scale,CELL_H*scale);
  ctx.restore();
  return true;
}

/** Shared actual kill visual. The story retreat is deliberately separate. */
export function drawAtakhanDefeat(ctx:CanvasRenderingContext2D,e:EnemyEntity,time:number,age=defeatAge(e,time)){
 if(age<0||age>=ATAKHAN_DISSOLVE_SECONDS)return;
 ctx.save();ctx.translate(e.x+e.w/2,e.y+e.h);ctx.scale(e.facing,1);
 const fade=Math.max(0,1-age/.24);
 // The first frames blend the physical collapse into the torn smoke silhouette.
 if(fade>0){ctx.save();ctx.globalAlpha*=fade;drawAtakhanSprite(ctx,e,time);ctx.restore();}
 if(!drawAtakhanDissolve(ctx,e.h,age)&&fade===0){
  // If the new atlas is unavailable, keep and fade the original body smoothly.
  ctx.save();ctx.globalAlpha*=Math.max(0,1-age/ATAKHAN_DISSOLVE_SECONDS);drawAtakhanSprite(ctx,e,time);ctx.restore();
 }
 ctx.restore();
}

export function drawAtakhanRetreat(
  ctx: CanvasRenderingContext2D, e: EnemyEntity, time: number, regionWidth: number, cameraX: number, viewWidth: number, scriptedEscape = e.bridgeSkirmish === true,
) {
  if(e.kind!=='boss_azakana'||!e.dead)return;
  const elapsed=defeatAge(e,time);
  // A Dev kill is an actual defeat; a scripted escape uses the new living
  // crouch/flight frames and preserves the existing dialogue and timing.
  if(!scriptedEscape) {
    drawAtakhanDefeat(ctx,e,time,elapsed);
    return;
  }
  if (elapsed >= ATAKHAN_OUTRO_SEC) return;
  const x = e.x + e.w / 2;
  const floor = e.y + e.h;
  const lift = Math.max(0, Math.min(1, (elapsed - ATAKHAN_SPEECH_SEC) / ATAKHAN_LIFT_SEC));

  if (lift < 1) {
    ctx.save();
    ctx.globalAlpha *= 1 - lift;
    ctx.translate(x + 13 * lift, floor - 57 * lift);
    ctx.scale(e.facing * (1 - lift * .5), 1 - lift * .55);
    drawAtakhanSprite(ctx,e,time,{name:"pounce",frame:lift>0?Math.min(3,1+Math.floor(lift*3)):0});
    ctx.restore();
  }

  if (elapsed < ATAKHAN_SPEECH_SEC) {
    const w = Math.min(179, Math.max(120, viewWidth - 22));
    const bubbleX = Math.max(cameraX + w / 2 + 8, Math.min(cameraX + viewWidth - w / 2 - 8, x));
    const bubbleY = e.y - 20;
    ctx.save();
    ctx.globalAlpha = Math.min(1, elapsed * 15, (ATAKHAN_SPEECH_SEC - elapsed) * 12);
    ctx.fillStyle = '#211626';
    ctx.strokeStyle = '#c187a9';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bubbleX - w / 2, bubbleY - 28, w, 29, 10);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bubbleX - 8, bubbleY);
    ctx.lineTo(bubbleX, bubbleY + 8);
    ctx.lineTo(bubbleX + 7, bubbleY);
    ctx.fill();
    ctx.fillStyle = '#ffe6f1';
    ctx.font = 'italic 600 13px "Beaufort for LoL", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ATAKHAN_LAST_WORDS, bubbleX, bubbleY - 13, w - 14);
    ctx.restore();
    return;
  }

  const fly = Math.max(0, Math.min(1, (elapsed - ATAKHAN_SPEECH_SEC - ATAKHAN_LIFT_SEC * .62)
    / (ATAKHAN_OUTRO_SEC - ATAKHAN_SPEECH_SEC - ATAKHAN_LIFT_SEC * .62)));
  if (lift <= .12) return;
  const endX = Math.max(regionWidth + 84, x + 350);
  const pos = (t: number) => ({
    x: x + 13 + (endX - x) * t ** 1.55,
    y: floor - 101 - 155 * t - 32 * Math.sin(Math.PI * t),
  });
  ctx.save();
  for (let i = 9; i >= 0; i--) {
    const t = Math.max(0, fly - i * .025);
    const p = pos(t);
    const r = 7 + i * 1.8;
    ctx.globalAlpha = Math.min(1, (lift - .1) * 2.8) * (1 - i / 11) * (1 - fly * .48);
    const haze = ctx.createRadialGradient(p.x, p.y, .8, p.x, p.y, r);
    haze.addColorStop(0, i === 0 ? '#ffe2e4' : '#a22f57');
    haze.addColorStop(.30, i === 0 ? '#e75c82' : '#652047');
    haze.addColorStop(1, 'rgba(60, 20, 52, 0)');
    ctx.fillStyle = haze;
    ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
  }
  ctx.restore();
}

export function drawAtakhanTrace(ctx: CanvasRenderingContext2D, at: { x: number; y: number }, time: number) {
  const y = at.y - 18 + Math.sin(time * 3.2) * 2.8;
  ctx.save();
  ctx.translate(at.x, y);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 32);
  glow.addColorStop(0, 'rgba(213,77,134,.55)');
  glow.addColorStop(1, 'rgba(213,77,134,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-32, -32, 64, 64);
  ctx.fillStyle = '#321b31';
  ctx.strokeStyle = '#e7afcb';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(9, -1);
  ctx.lineTo(0, 10);
  ctx.lineTo(-9, -1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
