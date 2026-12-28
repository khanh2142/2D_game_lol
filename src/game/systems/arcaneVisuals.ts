import {oriRemaining,oriShieldRemaining,oriOrbitPose,ORI_FLIGHT,ORI_RADIUS,HAND_FLIGHT,type ArcaneCarrier} from './arcaneItemRules';
type VisualBody=ArcaneCarrier&{x:number;y:number;w:number;h:number;hp?:number};
function orb(ctx:CanvasRenderingContext2D,x:number,y:number,r:number){
 ctx.save();ctx.translate(x,y);
 const sphere=ctx.createRadialGradient(-r*.34,-r*.4,r*.05,0,0,r);sphere.addColorStop(0,'#93f8ff');sphere.addColorStop(.35,'#187cc9');sphere.addColorStop(.8,'#123867');sphere.addColorStop(1,'#071729');
 ctx.shadowColor='#3de8ff';ctx.shadowBlur=6;ctx.fillStyle=sphere;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
 ctx.strokeStyle='#cc9846';ctx.lineWidth=1.9;ctx.stroke();
 ctx.strokeStyle='#e5b66b';ctx.lineWidth=2.3;ctx.beginPath();ctx.ellipse(0,0,r*.96,r*.31,0,Math.PI,Math.PI*2);ctx.stroke();
 ctx.strokeStyle='#805125';ctx.beginPath();ctx.ellipse(0,0,r*.96,r*.31,0,0,Math.PI);ctx.stroke();
 ctx.strokeStyle='#68dbf9';ctx.lineWidth=1.25;ctx.beginPath();ctx.moveTo(-r*.14,-r);ctx.lineTo(-r*.23,-r*.36);ctx.moveTo(r*.14,r);ctx.lineTo(r*.23,r*.36);ctx.stroke();
 ctx.fillStyle='#d5fcff';ctx.shadowColor='#43d9ff';ctx.shadowBlur=5;ctx.beginPath();ctx.arc(0,0,r*.24,0,Math.PI*2);ctx.fill();ctx.restore();
}
export function drawArcaneOri(ctx:CanvasRenderingContext2D,body:VisualBody,equipped:boolean,time:number,layer:'back'|'front'|'all'='all'){
 if(!equipped||(body.hp??1)<=0)return;
 const f=body.arcaneOri?.flight;
 if(f){
  if(layer==='back')return;
  const elapsed=time-f.start;
  if(elapsed<ORI_FLIGHT){const t=Math.max(0,Math.min(1,elapsed/ORI_FLIGHT));const x=f.fromX+(f.toX-f.fromX)*t,y=f.fromY+(f.toY-f.fromY)*t;
   ctx.save();ctx.strokeStyle='rgba(98,223,255,.55)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-(f.toX-f.fromX)*.15,y-(f.toY-f.fromY)*.15);ctx.lineTo(x,y);ctx.stroke();ctx.restore();orb(ctx,x,y,10);
  }else if(elapsed<ORI_FLIGHT+.45){
   const t=(elapsed-ORI_FLIGHT)/.45;ctx.save();ctx.translate(f.toX,f.toY);ctx.globalAlpha=1-t;ctx.rotate(t*4);
   for(let i=0;i<3;i++){ctx.beginPath();ctx.strokeStyle=i===1?'#44dbff':'#eac550';ctx.lineWidth=3-i*.5;ctx.arc(0,0,Math.max(12,ORI_RADIUS*(.3+.7*t))-i*12,i*2.1,i*2.1+Math.PI*1.12);ctx.stroke();}
   ctx.restore();if(t<.6)orb(ctx,f.toX,f.toY,9*(1-t*.5));
  }
  return;
 }
 if(oriRemaining(body,time)>0)return;
 const pose=oriOrbitPose(body,time),x=body.x+body.w/2;
 if(layer==='back'){if(!pose.front)orb(ctx,pose.x,pose.y,Math.max(10,Math.min(14,body.w*.23))*pose.scale);return;}
 const shield=oriShieldRemaining(body,time),flash=Math.max(0,Math.min(1,((body.arcaneOri?.shieldFlashUntil??0)-time)/.38));
 if(shield>0||flash>0){
  const cx=x,cy=body.y+body.h*.48,rx=body.w*.8+4,ry=body.h*.59+3;
  ctx.save();ctx.globalAlpha=shield>0?1:Math.max(.05,flash);
  const aura=ctx.createRadialGradient(cx,cy,rx*.4,cx,cy,Math.max(rx,ry));
  aura.addColorStop(0,'rgba(52,211,255,0)');aura.addColorStop(.7,'rgba(38,187,255,.07)');aura.addColorStop(1,'rgba(68,221,255,.23)');
  ctx.fillStyle=aura;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#40ccf8';ctx.lineWidth=4;ctx.stroke();
  ctx.strokeStyle='#e6fbff';ctx.lineWidth=1.5;ctx.stroke();
  ctx.strokeStyle='#edc66e';ctx.lineWidth=2.5;
  for(let i=0;i<4;i++){const a=time*1.6+i*Math.PI/2;ctx.beginPath();ctx.ellipse(cx,cy,rx+2,ry+2,0,a,a+.45);ctx.stroke();}
  if(flash>0){ctx.globalAlpha=flash*.8;ctx.strokeStyle='#b7f7ff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(cx,cy,rx+8*(1-flash),ry+8*(1-flash),0,0,Math.PI*2);ctx.stroke();}
  ctx.restore();
 }
 if(layer==='all'||pose.front)orb(ctx,pose.x,pose.y,Math.max(10,Math.min(14,body.w*.23))*pose.scale);
}
export function drawArcaneHand(ctx:CanvasRenderingContext2D,body:VisualBody,time:number){
 const f=body.arcaneHandFlight;if(!f)return;
 const elapsed=time-f.start,a=Math.max(0,1-Math.max(0,elapsed-HAND_FLIGHT)/.15);
 const x=body.x+body.w/2,y=body.y+body.h*.5;
 ctx.save();ctx.globalAlpha=a;ctx.strokeStyle='#b9c8c9';ctx.lineWidth=3;ctx.setLineDash([6,3]);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(f.toX,f.toY);ctx.stroke();ctx.setLineDash([]);
 ctx.translate(f.toX,f.toY);ctx.rotate(Math.atan2(f.toY-y,f.toX-x));
 ctx.shadowColor='#2ce6f5';ctx.shadowBlur=5;ctx.fillStyle='#d5a330';ctx.strokeStyle='#624922';ctx.lineWidth=1.2;
 ctx.beginPath();ctx.roundRect(-8,-6,15,12,3);ctx.fill();ctx.stroke();
 for(let i=0;i<3;i++){ctx.beginPath();ctx.roundRect(3,-8+i*6,7,4,1.5);ctx.fill();ctx.stroke();}
 ctx.restore();
}
