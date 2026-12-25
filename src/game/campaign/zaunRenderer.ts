import type {RegionId} from '../types';
import {ZAUN_VENTS,ZAUN_BELTS,ZAUN_VALVES,zaunVentPhase,cleanZaunValves} from './zaun';
export function drawZaunMechanics(ctx:CanvasRenderingContext2D,region:RegionId,time:number,progress?:string[]){
 if(region==='zaun_sump')for(const v of ZAUN_VENTS){
  const phase=zaunVentPhase(time,v.phase),active=phase>=2.5,warning=phase>=1.5;
  ctx.save();ctx.translate(v.x,v.y);
  ctx.fillStyle='#283b32';ctx.fillRect(-v.w/2,-7,v.w,12);
  ctx.strokeStyle=warning?'#e6e87e':'#6e8878';ctx.lineWidth=2;
  for(let x=-v.w/2+5;x<v.w/2;x+=12){ctx.beginPath();ctx.moveTo(x,-5);ctx.lineTo(x+5,3);ctx.stroke();}
  if(warning){
   const g=ctx.createLinearGradient(0,-155,0,0);g.addColorStop(0,'rgba(133,245,79,0)');g.addColorStop(1,active?'rgba(155,241,62,.58)':'rgba(221,225,84,.20)');
   ctx.fillStyle=g;ctx.fillRect(-v.w/2,-155,v.w,155);
   if(active)for(let i=0;i<9;i++){const t=(time*.7+i*.15)%1;ctx.fillStyle='rgba(167,239,83,'+(.25*(1-t))+')';ctx.beginPath();ctx.arc(Math.sin(i*2+time)*v.w*.38,-10-t*140,9+20*t,0,Math.PI*2);ctx.fill();}
  }
  ctx.restore();
 }
 if(region==='zaun_industrial')for(const b of ZAUN_BELTS){
  ctx.save();ctx.beginPath();ctx.rect(b.left,b.y-9,b.right-b.left,13);ctx.clip();ctx.fillStyle='#36433e';ctx.fillRect(b.left,b.y-9,b.right-b.left,13);
  const offset=((b.speed*time)%24+24)%24;ctx.strokeStyle='#a9c89c';ctx.lineWidth=2;
  for(let x=b.left-24+offset;x<b.right+24;x+=24){ctx.beginPath();ctx.moveTo(x,b.y-9);ctx.lineTo(x+Math.sign(b.speed)*8,b.y-3);ctx.lineTo(x,b.y+3);ctx.stroke();}
  ctx.restore();
 }
 if(region==='zaun_market')for(const n of ZAUN_VALVES){
  const on=cleanZaunValves(progress).includes(n.id);
  ctx.save();ctx.translate(n.x,n.y);ctx.fillStyle='#364b47';ctx.fillRect(-18,-63,36,63);ctx.strokeStyle='#708f80';ctx.lineWidth=6;ctx.strokeRect(-18,-38,36,34);
  ctx.strokeStyle=on?'#a5ec7a':'#e2a352';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,-45,23,0,Math.PI*2);ctx.moveTo(-22,-45);ctx.lineTo(22,-45);ctx.moveTo(0,-67);ctx.lineTo(0,-23);ctx.stroke();
  ctx.fillStyle=on?'#c3f89c':'#f6c47c';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText(n.label,0,-75);ctx.restore();
 }
}
