import {IXTAL_AXIOMS,normalizeIxtalAxiomStep} from './ixtal';

export function drawIxtalAxioms(ctx:CanvasRenderingContext2D,step:number,time:number){
 for(const [index,axiom] of IXTAL_AXIOMS.entries()){
  const active=index<normalizeIxtalAxiomStep(step),bob=Math.sin(time*2+index)*4;
  ctx.save();ctx.translate(axiom.x,axiom.y);
  ctx.fillStyle='#1d302b';ctx.beginPath();ctx.ellipse(0,-2,35,8,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#4d695b';ctx.fillRect(-19,-50,38,43);
  ctx.fillStyle='#94a685';ctx.beginPath();ctx.moveTo(-26,-50);ctx.lineTo(0,-66);ctx.lineTo(26,-50);ctx.lineTo(0,-36);ctx.closePath();ctx.fill();
  ctx.fillStyle=active?axiom.color:'#677f73';ctx.strokeStyle=axiom.color;ctx.lineWidth=2;
  ctx.shadowColor=axiom.color;ctx.shadowBlur=active?22:4;
  ctx.beginPath();ctx.moveTo(0,-112+bob);ctx.lineTo(19,-85+bob);ctx.lineTo(0,-58+bob);ctx.lineTo(-19,-85+bob);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.shadowBlur=0;ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillStyle=active?'#faffdb':'#ecf2d5';ctx.fillText(axiom.label,0,-128);ctx.restore();
 }
}
