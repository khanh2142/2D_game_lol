import type {RegionId} from '../types';
import {FRELJORD_GUSTS,FRELJORD_FISSURES,freljordWeatherPhase} from './freljord';
export function drawFreljordMechanics(ctx:CanvasRenderingContext2D,region:RegionId,time:number){
 if(region==='freljord_pass')for(const g of FRELJORD_GUSTS){
  const phase=freljordWeatherPhase(time,g.phase),strength=phase>=3?.62:phase>=2?.2:.035;
  ctx.save();ctx.translate(g.left,g.y);
  const w=g.right-g.left,overlay=ctx.createLinearGradient(0,-150,0,0);
  overlay.addColorStop(0,'rgba(187,238,255,0)');overlay.addColorStop(1,'rgba(194,243,255,'+strength*.25+')');
  ctx.fillStyle=overlay;ctx.fillRect(0,-145,w,145);
  ctx.beginPath();ctx.rect(0,-145,w,145);ctx.clip();
  ctx.strokeStyle='rgba(227,247,255,'+strength+')';ctx.lineCap='round';ctx.lineWidth=1.8;
  for(let i=0;i<14;i++){
   const x=((i*71+g.direction*time*(phase>=3?330:90))%w+w)%w;
   const y=-18-(i*37)%120;
   ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+g.direction*25,y-5,x+g.direction*(51+(i%3)*13),y-12);ctx.stroke();
  }
  ctx.restore();
 }
 if(region==='freljord_ice')for(const f of FRELJORD_FISSURES){
  const phase=freljordWeatherPhase(time,f.phase),warn=phase>=2.35,active=phase>=3.35&&phase<4.15;
  ctx.save();ctx.translate(f.x,f.y);
  ctx.strokeStyle=warn?'#aaf0ff':'#597caa';ctx.lineWidth=warn?3:1.8;
  ctx.shadowColor='#6bdbff';ctx.shadowBlur=warn?8:0;
  ctx.beginPath();ctx.moveTo(-f.w/2,0);ctx.lineTo(-f.w*.3,-3);ctx.lineTo(-f.w*.21,1);ctx.lineTo(0,-4);ctx.lineTo(f.w*.23,1);ctx.lineTo(f.w*.32,-2);ctx.lineTo(f.w/2,0);ctx.stroke();
  ctx.shadowBlur=0;
  if(active){
   const h=(phase-3.35)<.14?Math.min(1,(phase-3.35)/.14):Math.min(1,(4.15-phase)/.18);
   ctx.fillStyle='rgba(71,161,215,.70)';ctx.strokeStyle='rgba(209,248,255,.9)';ctx.lineWidth=1.4;
   for(let i=0;i<6;i++){const x=-f.w*.42+i*f.w*.17,height=(70+(i*31)%55)*h;ctx.beginPath();ctx.moveTo(x-13,1);ctx.lineTo(x-4,-height*.74);ctx.lineTo(x+9,-height);ctx.lineTo(x+14,0);ctx.closePath();ctx.fill();ctx.stroke();}
  }
  ctx.restore();
 }
}
