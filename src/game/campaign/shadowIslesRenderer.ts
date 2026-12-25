import type {RegionId} from '../types';
import {ISLES_MIST_ZONES,ISLES_RIFTS,islesMistPhase} from './shadowIsles';
export function drawShadowIslesMechanics(ctx:CanvasRenderingContext2D,region:RegionId,time:number){
 if(region==='isles_forest')for(const z of ISLES_MIST_ZONES){
  const phase=islesMistPhase(time,z.phase),strength=phase>=2?.38:.10;
  ctx.save();
  const grad=ctx.createLinearGradient(0,z.y-112,0,z.y);grad.addColorStop(0,'rgba(83,201,172,0)');grad.addColorStop(1,'rgba(46,126,111,'+strength+')');
  ctx.fillStyle=grad;ctx.fillRect(z.left,z.y-112,z.right-z.left,112);
  for(let i=0;i<9;i++){const x=z.left+((time*20+i*45)%(z.right-z.left));const alpha=phase>=2?.13:.06;ctx.fillStyle='rgba(133,239,208,'+alpha+')';ctx.beginPath();ctx.ellipse(x,z.y-14-i%3*16,35,8,0,0,Math.PI*2);ctx.fill();}
  ctx.restore();
 }
 if(region==='isles_helia')for(const r of ISLES_RIFTS){
  const phase=islesMistPhase(time,r.phase),active=phase>=3.6,warning=phase>=2.5;
  ctx.save();ctx.translate(r.x,r.y);
  ctx.strokeStyle=warning?'#9df2d9':'#38695b';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(-r.w/2,0);ctx.lineTo(-r.w*.28,-10);ctx.lineTo(-12,-3);ctx.lineTo(8,-13);ctx.lineTo(r.w*.27,-3);ctx.lineTo(r.w/2,0);ctx.stroke();
  if(warning){const g=ctx.createLinearGradient(0,-148,0,0);g.addColorStop(0,'rgba(117,239,208,0)');g.addColorStop(1,active?'rgba(127,246,205,.48)':'rgba(139,222,191,.17)');ctx.fillStyle=g;ctx.fillRect(-r.w/2,-148,r.w,148);}
  if(active){ctx.strokeStyle='rgba(175,255,221,.76)';ctx.lineWidth=2;for(let i=0;i<5;i++){const x=(i-2)*r.w/6;ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x-10,-45,x+18,-90,x+Math.sin(time*4+i)*15,-145);ctx.stroke();}}
  ctx.restore();
 }
}
