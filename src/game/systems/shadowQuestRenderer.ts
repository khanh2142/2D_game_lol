import {SHADOW_ALTAR,SHADOW_EXIT,SHADOW_GATE,SHADOW_REGION,shadowCluesForRegion,shadowGateVisible,type ShadowEncounter} from './shadowQuest';
import type {PlayerSaveData,RegionId} from '../types';
import {drawIonianModel} from './ioniaAlliesRenderer';
type ShadowSave=Pick<PlayerSaveData,'shadowClues'|'shadowQuestGuided'|'shadowQuestCompleted'>;
function sigil(ctx:CanvasRenderingContext2D,x:number,y:number,time:number,color:string){
 ctx.save();ctx.translate(x,y-24);ctx.rotate(time*.8);ctx.shadowColor=color;ctx.shadowBlur=12;
 ctx.fillStyle='#334155';ctx.strokeStyle=color;ctx.lineWidth=1.5;
 for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(4,-6);ctx.lineTo(16,-10);ctx.lineTo(9,2);ctx.lineTo(3,5);ctx.closePath();ctx.fill();ctx.stroke();}
 ctx.beginPath();ctx.arc(0,0,3,0,Math.PI*2);ctx.fillStyle='#f8fafc';ctx.fill();ctx.restore();
}
function portal(ctx:CanvasRenderingContext2D,x:number,y:number,label:string,time:number){
 ctx.save();ctx.translate(x,y);ctx.shadowColor='#c026d3';ctx.shadowBlur=16;
 ctx.strokeStyle='#c084fc';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,-43,27+Math.sin(time*2)*3,43,0,0,Math.PI*2);ctx.stroke();
 ctx.shadowBlur=0;ctx.fillStyle='rgba(35,10,50,.65)';ctx.fill();
 ctx.fillStyle='#edd5ff';ctx.textAlign='center';ctx.font='bold 12px sans-serif';ctx.fillText(label,0,-96);ctx.restore();
}
export function drawShadowQuestWorld(ctx:CanvasRenderingContext2D,region:RegionId,save:ShadowSave,time:number,scene?:ShadowEncounter){
 for(const c of shadowCluesForRegion(save,region))sigil(ctx,c.x,c.y,time,'#fb7185');
 if(region==='noxus_bastion'&&shadowGateVisible(save))portal(ctx,SHADOW_GATE.x,SHADOW_GATE.y,'Lối kín Hội Bóng Tối',time);
 if(region===SHADOW_REGION&&!scene){
  portal(ctx,SHADOW_EXIT.x,SHADOW_EXIT.y,'Lối ra Noxus',time);
  if(!save.shadowQuestCompleted)sigil(ctx,SHADOW_ALTAR.x,SHADOW_ALTAR.y,time,'#f87171');
 }
}
export function drawShadowRescue(ctx:CanvasRenderingContext2D,scene:ShadowEncounter,p:{x:number;y:number;w:number;h:number},time:number){
 if(scene.phase==='fight')return;
 const x=p.x+p.w/2,y=p.y+p.h*.5,foot=p.y+p.h;
 ctx.save();
 if(scene.phase==='channel'){
  ctx.strokeStyle='rgba(165,180,252,.85)';ctx.lineWidth=3;ctx.shadowColor='#818cf8';ctx.shadowBlur=15;
  ctx.beginPath();ctx.ellipse(x,y,36,49,0,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,scene.elapsed/3));ctx.stroke();
  ctx.fillStyle='rgba(129,140,248,.15)';ctx.beginPath();ctx.ellipse(x,y,36,49,0,0,Math.PI*2);ctx.fill();
  ctx.shadowBlur=0;ctx.fillStyle='#dbeafe';ctx.textAlign='center';ctx.font='bold 12px sans-serif';ctx.fillText('SHEN · NHẤT THỐNG',x,p.y-24);
  ctx.fillText(`${Math.max(0,3-scene.elapsed).toFixed(1)}s`,x,p.y-10);
 }else{
  const facing=scene.enemy.x>p.x?1:-1;
  drawIonianModel(ctx,'shen',x+facing*70,foot,90,facing,true,0,false,time,{kind:'idle'});
  if(scene.phase==='escape'){
   const ex=scene.enemy.x+scene.enemy.w/2,ey=scene.enemy.y+scene.enemy.h/2;
   ctx.globalAlpha=Math.max(0,1-scene.elapsed/.8);
   for(let i=0;i<7;i++){ctx.fillStyle=i%2?'#111827':'#7f1d1d';ctx.beginPath();ctx.ellipse(ex+(i-3)*8,ey+Math.sin(i)*22,12+scene.elapsed*28,24,Math.sin(i),0,Math.PI*2);ctx.fill();}
  }
 }
 ctx.restore();
}
