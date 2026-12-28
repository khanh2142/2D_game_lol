import {oriRemaining,oriShieldRemaining,ORI_FLIGHT,ORI_RADIUS,HAND_FLIGHT,type ArcaneCarrier} from './arcaneItemRules';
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
export function drawArcaneOri(ctx:CanvasRenderingContext2D,body:VisualBody,equipped:boolean,time:number){
 if(!equipped||(body.hp??1)<=0)return;
 const f=body.arcaneOri?.flight;
 if(f){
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
 const x=body.x+body.w/2,y=body.y+body.h*.45,phase=time*2.2;
 if(oriShieldRemaining(body,time)>0){ctx.save();ctx.strokeStyle='rgba(112,224,255,.65)';ctx.lineWidth=1.5;ctx.shadowColor='#4fdfff';ctx.shadowBlur=7;ctx.beginPath();ctx.ellipse(x,y+body.h*.05,body.w*.67,body.h*.54,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
 orb(ctx,x+Math.cos(phase)*(body.w*.65+9),y+Math.sin(phase)*body.h*.16,Math.max(7,Math.min(11,body.w*.18)));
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
