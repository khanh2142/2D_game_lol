import {DARIUS} from './dariusKit';
import type {EnemyEntity} from '../types';
const TAU=Math.PI*2;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
/** The sweep is depth-sorted in two passes. Only the visited arc is drawn,
 * not a static circle glued to the sprite. Gameplay uses separate hit geometry. */
export function sampleDariusSweep(elapsed:number){
 const impact=DARIUS.q.windup;
 return clamp((elapsed-(impact-.24))/.40)*TAU;
}
export function drawDariusBehind(ctx:CanvasRenderingContext2D,e:EnemyEntity){
 const a=e.darius?.action;if(!a)return;
 const x=e.x+e.w/2,y=e.y+e.h*.73;
 ctx.save();
 if(a.move==='q'){
  const warn=clamp(a.elapsed/DARIUS.q.windup);
  if(!a.resolved){
   // Telegraph the actual center/radii used by dariusQZone. The narrower
   // 2.5D sweep below remains purely decorative.
   const hitY=e.y+e.h/2;
   for(const [rx,ry] of [[DARIUS.q.outerX,DARIUS.q.outerY],[DARIUS.q.innerX,DARIUS.q.innerY]]){
    ctx.beginPath();ctx.ellipse(x,hitY,rx,ry,0,0,TAU);ctx.strokeStyle='rgba(248,113,113,'+(.20+.48*warn)+')';ctx.lineWidth=rx===DARIUS.q.outerX?2:1;ctx.stroke();
   }
  }
  drawSweepHalf(ctx,x,y,a.elapsed,a.facing,true);
 }else if(a.move==='e'&&!a.resolved){
  const ox=a.origin.x,oy=a.origin.y,alpha=.14+.25*clamp(a.elapsed/DARIUS.e.windup);
  ctx.beginPath();ctx.moveTo(ox,oy);ctx.arc(ox,oy,DARIUS.e.range,a.angle-DARIUS.e.angle,a.angle+DARIUS.e.angle);ctx.closePath();
  ctx.fillStyle='rgba(220,38,38,'+alpha+')';ctx.fill();ctx.strokeStyle='#fca5a5';ctx.lineWidth=2;ctx.stroke();
 }else if(a.move==='r'&&!a.resolved){
  // Position is fixed when the warning appears, matching the locked jump.
  const impactX=a.leap?a.leap.to.x+e.w/2:a.origin.x;
  ctx.beginPath();ctx.ellipse(a.target.x,a.target.y+30,44,14,0,0,TAU);ctx.strokeStyle='#fb7185';ctx.lineWidth=2;ctx.stroke();
  ctx.beginPath();ctx.arc(impactX,a.origin.y,120,0,TAU);
  ctx.strokeStyle='rgba(248,113,113,.45)';ctx.lineWidth=1.5;ctx.stroke();
 }
 ctx.restore();
}
function drawSweepHalf(ctx:CanvasRenderingContext2D,x:number,y:number,elapsed:number,facing:1|-1,back:boolean){
 const swept=sampleDariusSweep(elapsed);
 if(swept<=0)return;
 const fade=elapsed>DARIUS.q.windup+.16?clamp(1-(elapsed-DARIUS.q.windup-.16)/.19):1;
 if(fade<=0)return;
 const parts=40;
 for(let i=0;i<parts;i++){
  const start=i*TAU/parts,end=Math.min(swept,(i+1)*TAU/parts);
  if(end<=start)continue;
  const theta=Math.PI+(start+end)/2;
  if((Math.sin(theta)<0)!==back)continue;
  const trail=clamp(1-(swept-end)/(TAU*.63));
  if(trail<=0)continue;
  const a=Math.PI+start,b=Math.PI+end;
  ctx.save();ctx.translate(x,y);ctx.scale(facing,1);
  ctx.beginPath();ctx.ellipse(0,0,151,48,0,a,b);
  ctx.lineWidth=12;ctx.strokeStyle='rgba(127,29,29,'+(.36*trail*fade)+')';ctx.stroke();
  ctx.beginPath();ctx.ellipse(0,0,157,50,0,a,b);ctx.lineWidth=5;ctx.strokeStyle='rgba(248,113,113,'+(.82*trail*fade)+')';ctx.stroke();
  ctx.beginPath();ctx.ellipse(0,0,162,52,0,a,b);ctx.lineWidth=1.5;ctx.strokeStyle='rgba(254,226,226,'+(trail*fade)+')';ctx.stroke();ctx.restore();
 }
}
export function drawDariusFront(ctx:CanvasRenderingContext2D,e:EnemyEntity){
 const a=e.darius?.action;if(!a)return;
 const x=e.x+e.w/2,y=e.y+e.h*.73;
 ctx.save();
 if(a.move==='q')drawSweepHalf(ctx,x,y,a.elapsed,a.facing,false);
 if(a.move==='w'||a.move==='r'){
  const spec=DARIUS[a.move],s=clamp((a.elapsed-(spec.windup-.15))/.30);
  if(s>0&&s<1){
   const r=a.move==='r'?112:82;
   ctx.translate(x,e.y+e.h*.42);ctx.scale(a.facing,1);
   ctx.beginPath();ctx.arc(0,0,r,-Math.PI*.85,-Math.PI*.85+s*Math.PI*1.1);ctx.strokeStyle='rgba(239,68,68,.75)';ctx.lineWidth=9;ctx.stroke();
   ctx.beginPath();ctx.arc(0,0,r+4,-Math.PI*.85,-Math.PI*.85+s*Math.PI*1.1);ctx.strokeStyle='#fecaca';ctx.lineWidth=2;ctx.stroke();
  }
 }
 if(a.move==='e'&&a.pull){ctx.beginPath();ctx.moveTo(a.origin.x,a.origin.y);const t=clamp(a.pull.elapsed/DARIUS.e.pull);ctx.lineTo(a.pull.from.x+(a.pull.to.x-a.pull.from.x)*t+20,a.pull.from.y+(a.pull.to.y-a.pull.from.y)*t+30);ctx.lineWidth=3;ctx.strokeStyle='#ef4444';ctx.stroke();}
 ctx.restore();
}
