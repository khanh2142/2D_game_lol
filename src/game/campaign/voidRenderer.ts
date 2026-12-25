import type {RegionId} from '../types';
import {VOID_RUPTURES,voidRupturePhase} from './voidRegion';

export function drawVoidMechanics(ctx:CanvasRenderingContext2D,region:RegionId,time:number){
 if(region!=='void_abyss')return;
 for(const r of VOID_RUPTURES){
  const phase=voidRupturePhase(time,r.phase);
  const warning=phase>=2.4&&phase<3.8,active=phase>=3.8&&phase<4.4;
  ctx.save();ctx.translate(r.x,r.y);
  ctx.strokeStyle='#6f54ad';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(-r.w/2,1);ctx.lineTo(-r.w*.21,-7);ctx.lineTo(-r.w*.08,2);ctx.lineTo(r.w*.15,-10);ctx.lineTo(r.w/2,1);ctx.stroke();
  if(warning||active){
   const glow=ctx.createLinearGradient(0,-r.height,0,0);
   glow.addColorStop(0,'rgba(189,144,251,0)');glow.addColorStop(1,active?'rgba(220,159,255,.7)':'rgba(199,151,255,.24)');
   ctx.fillStyle=glow;ctx.fillRect(-r.w/2,-r.height,r.w,r.height);
   ctx.strokeStyle=active?'#f9cdff':'#e9aeff';ctx.lineWidth=active?6:2;
   ctx.beginPath();ctx.ellipse(0,-3,r.w/2,12,0,0,Math.PI*2);ctx.stroke();
   if(active)for(let i=0;i<5;i++){
    ctx.beginPath();ctx.moveTo(-r.w*.38+i*r.w*.19,0);ctx.lineTo(-r.w*.31+i*r.w*.14,-r.height*.52);ctx.lineTo(-r.w*.22+i*r.w*.12,-r.height);ctx.stroke();
   }
  }
  ctx.restore();
 }
}
