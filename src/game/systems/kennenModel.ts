/** Shared chibi Kennen body for the Ionia shop NPC and race opponent. */
export function drawKennenModel(ctx:CanvasRenderingContext2D,x:number,foot:number,facing:1|-1,time:number,moving=false){
 ctx.save();ctx.translate(x,foot);ctx.scale(facing,1);
 if(!moving){const breath=1+Math.sin(time*3)*.018;ctx.scale(1,breath);}
  const stride=moving?Math.sin(time*15)*9:0;
  ctx.lineJoin='round';ctx.strokeStyle='#1c1034';ctx.lineWidth=2.3;
  ctx.fillStyle='#38245e';ctx.beginPath();ctx.ellipse(0,-19,13,18,.12,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='#70469b';ctx.beginPath();ctx.moveTo(-8,-24);ctx.lineTo(-23,-9+stride);ctx.lineTo(-30,-13+stride);ctx.lineTo(-15,-35);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#36204e';for(const n of [-1,1]){ctx.beginPath();ctx.ellipse(n*8+n*stride,-4,8,4,.18*n,0,Math.PI*2);ctx.fill();ctx.stroke();}
  ctx.fillStyle='#8d65cb';ctx.beginPath();ctx.moveTo(-17,-33);ctx.quadraticCurveTo(-26,-49,-15,-61);ctx.lineTo(-24,-67);ctx.lineTo(-7,-64);ctx.quadraticCurveTo(8,-72,19,-54);ctx.quadraticCurveTo(29,-38,13,-29);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#221730';ctx.beginPath();ctx.ellipse(7,-48,13,7,.05,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#fef08a';ctx.fillRect(6,-51,3,6);ctx.fillRect(15,-51,3,6);
  ctx.fillStyle='#b592e4';ctx.beginPath();ctx.moveTo(-16,-36);ctx.lineTo(20,-36);ctx.lineTo(14,-28);ctx.lineTo(-16,-30);ctx.lineTo(-35,-23+stride/2);ctx.lineTo(-31,-33);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.restore();
}
