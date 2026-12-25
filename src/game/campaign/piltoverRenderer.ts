import {PILTOVER_LIFT,PILTOVER_NODES,cleanPiltoverNodes} from './piltover';
export function drawPiltoverLift(ctx:CanvasRenderingContext2D,footY:number|undefined,time:number){
 const {x,topY,lowY}=PILTOVER_LIFT,y=footY??lowY;
 ctx.save();
 ctx.strokeStyle='#536979';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x-45,topY-80);ctx.lineTo(x-45,lowY);ctx.moveTo(x+45,topY-80);ctx.lineTo(x+45,lowY);ctx.stroke();
 ctx.fillStyle='#6e624e';ctx.fillRect(x-55,topY-86,110,15);
 ctx.strokeStyle='#9ee5ee';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,topY-70);ctx.lineTo(x,y);ctx.stroke();
 ctx.fillStyle='#655746';ctx.fillRect(x-48,y-7,96,17);ctx.fillStyle='#cfad64';ctx.fillRect(x-48,y-7,96,5);
 ctx.fillStyle='#91f3fa';ctx.shadowColor='#83f2ff';ctx.shadowBlur=10+3*Math.sin(time*3);ctx.fillRect(x-36,y-4,12,4);ctx.fillRect(x+24,y-4,12,4);
 ctx.shadowBlur=0;ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillStyle='#e6f8ff';ctx.fillText('THANG NÂNG',x,topY-100);
 ctx.restore();
}
export function drawPiltoverPower(ctx:CanvasRenderingContext2D,progress:string[]|undefined,time:number){
 const activated=cleanPiltoverNodes(progress);
 for(const [i,n] of PILTOVER_NODES.entries()){
  const on=activated.includes(n.id),c=on?'#85f7ff':'#9a7751';
  ctx.save();ctx.translate(n.x,n.y);ctx.fillStyle='#332f2d';ctx.fillRect(-24,-55,48,55);ctx.fillStyle='#9c8057';ctx.fillRect(-29,-60,58,14);
  ctx.strokeStyle='#d4b780';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-18,-8);ctx.lineTo(-18,-47);ctx.lineTo(18,-47);ctx.lineTo(18,-8);ctx.stroke();
  ctx.fillStyle=c;ctx.shadowColor=c;ctx.shadowBlur=on?15+Math.sin(time*3+i)*5:0;ctx.beginPath();ctx.arc(0,-34,13,0,Math.PI*2);ctx.fill();
  ctx.shadowBlur=0;ctx.fillStyle='#e8dfbf';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText(n.label,0,-76);ctx.restore();
 }
}
