import type {RegionId} from '../types';
import {BILGEWATER_SURGES,bilgewaterSurgePhase} from './bilgewater';
export function drawBilgewaterMechanics(ctx:CanvasRenderingContext2D,region:RegionId,time:number){
 for(const s of BILGEWATER_SURGES.filter(s=>s.region===region)){
  const phase=bilgewaterSurgePhase(time,s.phase), active=phase>=3.5, warning=phase>=2.4;
  ctx.save();
  const y=s.y;
  ctx.fillStyle='#335963';ctx.fillRect(s.left,y-7,s.right-s.left,9);
  if(warning){
   const height=active?112:22;
   const g=ctx.createLinearGradient(0,y-height,0,y);
   g.addColorStop(0,active?'rgba(136,231,229,.57)':'rgba(245,210,150,.25)');g.addColorStop(1,'rgba(38,111,134,.69)');
   ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(s.left,y);ctx.lineTo(s.left,y-height);
   for(let x=s.left;x<=s.right;x+=10)ctx.lineTo(x,y-height+Math.sin((x-s.left)*.05-time*7)*6);
   ctx.lineTo(s.right,y);ctx.closePath();ctx.fill();
   ctx.strokeStyle=active?'#b5f3ef':'#e9c783';ctx.lineWidth=2.5;ctx.beginPath();
   for(let x=s.left;x<=s.right;x+=10){const yy=y-height+Math.sin((x-s.left)*.05-time*7)*6;if(x===s.left)ctx.moveTo(x,yy);else ctx.lineTo(x,yy);}ctx.stroke();
   if(!active){ctx.fillStyle='#f7dfb0';ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.fillText('SÓNG DỮ SẮP ĐẾN',(s.left+s.right)/2,y-38);}
  }
  ctx.restore();
 }
}
