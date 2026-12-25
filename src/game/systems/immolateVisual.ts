import {IMMOLATE_RADIUS,type ImmolateState} from './immolate';
// Soft projected ground ring, warmer and brighter for the upgraded item.
export function drawImmolateAura(ctx:CanvasRenderingContext2D,body:{x:number;y:number;w:number;h:number;hp:number;immolate?:ImmolateState},time:number){
 if(body.hp<=0||!body.immolate||body.immolate.remaining<=0)return;
 const sun=body.immolate.item==='sunfireAegis',x=body.x+body.w/2,y=body.y+body.h-3;
 const radius=IMMOLATE_RADIUS,opacity=Math.min(1,body.immolate.remaining*2);
 ctx.save();ctx.translate(x,y);ctx.scale(1,.27);ctx.globalAlpha*=opacity;
 const glow=ctx.createRadialGradient(0,0,0,0,0,radius);
 glow.addColorStop(0,'rgba(251,146,60,0)');glow.addColorStop(.75,sun?'rgba(250,204,21,.08)':'rgba(249,115,22,.06)');glow.addColorStop(.94,sun?'rgba(251,191,36,.2)':'rgba(249,115,22,.14)');glow.addColorStop(1,'rgba(249,115,22,0)');
 ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();
 ctx.lineWidth=2;ctx.strokeStyle=sun?'rgba(251,191,36,.55)':'rgba(249,115,22,.45)';ctx.beginPath();ctx.arc(0,0,radius-3,0,Math.PI*2);ctx.stroke();
 ctx.lineWidth=3;ctx.strokeStyle=sun?'rgba(253,230,138,.7)':'rgba(253,186,116,.65)';
 for(let i=0;i<8;i++){const a=time*.85+i*Math.PI/4;ctx.beginPath();ctx.arc(0,0,radius-8-Math.sin(time*5+i)*4,a,a+.09);ctx.stroke();}
 ctx.restore();
}
