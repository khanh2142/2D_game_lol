import {TARGON_SIGILS} from './targon';
/** Draw moon altars exactly on their gameplay support points; render-only. */
export function drawTargonSigils(ctx:CanvasRenderingContext2D,activated:readonly string[],time:number) {
 for(const [i,s] of TARGON_SIGILS.entries()){
  const on=activated.includes(s.id),pulse=.65+.2*Math.sin(time*2+i);
  ctx.save();ctx.translate(s.x,s.y);
  ctx.fillStyle='#283756';ctx.beginPath();ctx.ellipse(0,-2,30,10,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#52688b';ctx.fillRect(-18,-24,36,24);
  ctx.strokeStyle='#a6c8e8';ctx.lineWidth=1.4;ctx.strokeRect(-18,-24,36,24);
  ctx.globalAlpha=on?1:pulse;
  ctx.shadowBlur=on?24:8;ctx.shadowColor='#a9d0ff';ctx.strokeStyle=on?'#e3f8ff':'#83a9dc';ctx.lineWidth=3;
  ctx.beginPath();ctx.arc(0,-49,22,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,-68);ctx.lineTo(12,-49);ctx.lineTo(0,-30);ctx.lineTo(-12,-49);ctx.closePath();ctx.stroke();
  ctx.shadowBlur=0;ctx.globalAlpha=1;ctx.font='11px sans-serif';ctx.textAlign='center';ctx.fillStyle='#e2eeff';ctx.fillText(s.label,0,-79);
  if(on){ctx.fillStyle='#81e6d9';ctx.fillText('✓',0,-45);}
  ctx.restore();
 }
}
