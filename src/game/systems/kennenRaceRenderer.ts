import {RACE_GATE,RACE_START,RACE_FINISH,RACE_GROUND,RACE_REGION,type KennenRace} from './kennenRace';
function flag(ctx:CanvasRenderingContext2D,x:number,y:number,label:string,color:string){
 ctx.save();ctx.fillStyle='#403a32';ctx.fillRect(x-3,y-110,6,110);
 ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y-108);ctx.lineTo(x+72,y-95);ctx.lineTo(x,y-80);ctx.closePath();ctx.fill();
 ctx.fillStyle='#fff6db';ctx.textAlign='center';ctx.font='bold 13px sans-serif';ctx.fillText(label,x,y-122);
 ctx.restore();
}
export function drawRaceGate(ctx:CanvasRenderingContext2D,time:number){
 ctx.save();const x=RACE_GATE.x,y=RACE_GATE.y;
 ctx.strokeStyle='#c4b5fd';ctx.shadowColor='#a78bfa';ctx.shadowBlur=16;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y-43,26+Math.sin(time*2)*2,43,0,0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;
 ctx.fillStyle='rgba(75,45,115,.62)';ctx.fill();ctx.textAlign='center';ctx.font='bold 12px sans-serif';ctx.fillStyle='#e9d5ff';ctx.fillText('Đường Đua Lôi Ảnh',x,y-97);ctx.restore();
}
export function drawRaceTrack(ctx:CanvasRenderingContext2D){
 flag(ctx,RACE_START-50,RACE_GROUND,'XUẤT PHÁT','#22c55e');
 flag(ctx,RACE_FINISH,RACE_GROUND,'ĐÍCH','#a78bfa');
 flag(ctx,RACE_FINISH,705,'ĐÍCH','#a78bfa');
 ctx.save();ctx.fillStyle='rgba(250,204,21,.42)';ctx.fillRect(RACE_FINISH-2,460,4,330);
 ctx.restore();
 const signs=[{x:320,y:790,label:'↓ Đường dưới an toàn'},{x:700,y:620,label:'↑ Mái đền nhanh hơn'},{x:1290,y:535,label:'NHẢY →'},{x:2010,y:555,label:'NHẢY →'}];
 for(const sign of signs){ctx.fillStyle='#392e20';ctx.fillRect(sign.x-3,sign.y-46,6,46);ctx.fillStyle='#654b31';ctx.fillRect(sign.x-67,sign.y-61,134,24);ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.fillStyle='#fef3c7';ctx.fillText(sign.label,sign.x,sign.y-45);}
}
export function drawKennenRacer(ctx:CanvasRenderingContext2D,race:KennenRace,time:number){
 const k=race.opponent;const cx=k.x+k.w/2,foot=k.y+k.h;
 const isBoost=race.phase==='racing'&&race.opponentTime===undefined&&race.elapsed%3.2<.65;
 const moving=race.phase==='racing'&&race.opponentTime===undefined;
 ctx.save();ctx.translate(cx,foot);if(isBoost){ctx.strokeStyle='#fde047';ctx.shadowColor='#facc15';ctx.shadowBlur=8;ctx.lineWidth=2;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(-15-i*5,-32+i*4);ctx.lineTo(-28-i*8,-26+i*4);ctx.lineTo(-16-i*9,-20+i*4);ctx.stroke();}ctx.shadowBlur=0;}
 {
  // Hand-authored vector fallback, clearly distinct purple masked ninja with alternating run pose.
  const stride=moving?Math.sin(time*15)*9:0;
  ctx.lineJoin='round';ctx.strokeStyle='#1c1034';ctx.lineWidth=2.3;
  ctx.fillStyle='#38245e';ctx.beginPath();ctx.ellipse(0,-19,13,18,.12,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='#70469b';ctx.beginPath();ctx.moveTo(-8,-24);ctx.lineTo(-23,-9+stride);ctx.lineTo(-30,-13+stride);ctx.lineTo(-15,-35);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#36204e';for(const n of [-1,1]){ctx.beginPath();ctx.ellipse(n*8+n*stride,-4,8,4,.18*n,0,Math.PI*2);ctx.fill();ctx.stroke();}
  ctx.fillStyle='#8d65cb';ctx.beginPath();ctx.moveTo(-17,-33);ctx.quadraticCurveTo(-26,-49,-15,-61);ctx.lineTo(-24,-67);ctx.lineTo(-7,-64);ctx.quadraticCurveTo(8,-72,19,-54);ctx.quadraticCurveTo(29,-38,13,-29);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#221730';ctx.beginPath();ctx.ellipse(7,-48,13,7,.05,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#fef08a';ctx.fillRect(6,-51,3,6);ctx.fillRect(15,-51,3,6);
  ctx.fillStyle='#b592e4';ctx.beginPath();ctx.moveTo(-16,-36);ctx.lineTo(20,-36);ctx.lineTo(14,-28);ctx.lineTo(-16,-30);ctx.lineTo(-35,-23+stride/2);ctx.lineTo(-31,-33);ctx.closePath();ctx.fill();ctx.stroke();
 }
 ctx.fillStyle='#e9d5ff';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText('Kennen',0,-76);
 ctx.restore();
}
