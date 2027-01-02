import {drawBeastAtakhanRend} from './atakhanBeastVisual';
import {FINAL_ATAKHAN_BOUNDS,FINAL_ATAKHAN_START_X,FINAL_ALLY_IDS,type FinalAtakhanEncounter,type FinalAlly} from './finalAtakhan';
import {XIN_SPRITES,drawXinModel} from '../champions/xinzhaoVisual';
import {YUNARA_SPRITES,selectYunaraPose,yunaraOrbGlowMode,drawYunaraBody,drawYunaraOrbGlow,drawYunaraRunTrail} from '../champions/yunaraVisual';
import {drawYunaraCastVfx,prewarmYunaraVfx} from './yunaraVfx';
import {getCachedImage} from './imageCache';
const names={yunara:'Yunara',xinzhao:'Xin Zhao'};
// Shared NPC model heights keep the staging and combat art proportions identical.
export const IONIA_RALLY_MODEL_HEIGHT={yunara:94,xinzhao:104} as const;
const frame=(value:number,count:number)=>Math.min(count-1,Math.max(0,Math.floor(value*count)));
const sprite=(ctx:CanvasRenderingContext2D,def:{src:string;w:number;h:number;frames:number;cols?:number},index:number,x:number,y:number,h:number,facing:1|-1)=>{
 const img=getCachedImage(def.src);if(!img)return;
 const cols=def.cols??def.frames,w=h*def.w/def.h;
 ctx.save();ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(img,index%cols*def.w,Math.floor(index/cols)*def.h,def.w,def.h,-w/2,-h+3,w,h);ctx.restore();
};
const plate=(ctx:CanvasRenderingContext2D,label:string,x:number,y:number,hp?:number,max?:number)=>{
 ctx.save();ctx.textAlign='center';ctx.font='bold 12px "Beaufort for LoL",Georgia,serif';
 const w=Math.max(64,ctx.measureText(label).width+12);
 ctx.fillStyle='rgba(7,11,20,.84)';ctx.fillRect(x-w/2,y,w,18);
 ctx.fillStyle='#bae6fd';ctx.fillText(label,x,y+13);
 if(hp!==undefined&&max){ctx.fillStyle='#0f172a';ctx.fillRect(x-w/2,y+19,w,5);ctx.fillStyle='#22c55e';ctx.fillRect(x-w/2+1,y+20,(w-2)*Math.max(0,hp/max),3);}
 ctx.restore();
};
export function drawFinalAtakhanRally(ctx:CanvasRenderingContext2D,f:FinalAtakhanEncounter|undefined,floor:number,time:number){
 if(f?.phase==='aftermath')return;
 ctx.save();
 if(!f){
  const x=FINAL_ATAKHAN_START_X;
  ctx.strokeStyle='#d5be8b';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,floor-2,48,9,0,0,Math.PI*2);ctx.stroke();
  ctx.globalAlpha=.65+.2*Math.sin(time*3);ctx.fillStyle='#fef3c7';
  ctx.font='bold 13px "Beaufort for LoL", Georgia';ctx.textAlign='center';ctx.fillText('BÃI TẬP KẾT · [F]',x,floor-20);
 }else for(const x of [FINAL_ATAKHAN_BOUNDS.left,FINAL_ATAKHAN_BOUNDS.right]){
   const g=ctx.createLinearGradient(x-12,0,x+12,0);g.addColorStop(0,'rgba(244,63,94,0)');g.addColorStop(.5,'rgba(244,63,94,.65)');g.addColorStop(1,'rgba(244,63,94,0)');
   ctx.fillStyle=g;ctx.fillRect(x-12,floor-130,24,132);
 }
 ctx.restore();
}
function drawAlly(ctx:CanvasRenderingContext2D,a:FinalAlly,time:number){
 const x=a.x+a.w/2,y=a.y+a.h;
 if(a.hp<=0){
   const def=(a.id==='yunara'?YUNARA_SPRITES:XIN_SPRITES).defeat;
   sprite(ctx,def,frame(a.defeatAge/.72,def.frames),x,y,IONIA_RALLY_MODEL_HEIGHT[a.id],a.facing);
 }else if(a.id==='xinzhao'){
   // Reuse champion renderer: all Q strike rows, W extended spear, E dash
   // and R boundary/icon effects; visual scale matches staging NPC.
   ctx.save();ctx.translate(x,y);ctx.scale(IONIA_RALLY_MODEL_HEIGHT.xinzhao/98,IONIA_RALLY_MODEL_HEIGHT.xinzhao/98);ctx.translate(-x,-y);
   drawXinModel(ctx,{...a,defeatTimer:0,hitFlashTimer:a.hitTimer,onGround:true,facing:a.attackTimer>0?a.actionFacing:a.facing},
    {actionKind:a.action??'none',actionTimer:a.attackTimer,actionDuration:a.actionDuration,hurtAnimTimer:a.hitTimer,
      xin:{passive:a.passive,qStacks:a.qStacks,qRemaining:a.qRemaining,qVisualStrike:a.qVisualStrike,eSpeedRemaining:a.eRemaining,rRemaining:a.rRemaining,challengeRemaining:a.challengeRemaining}},time);
   ctx.restore();
 }else{
   prewarmYunaraVfx(time);
   const b={...a,onGround:true,defeatTimer:0,hitFlashTimer:a.hitTimer};
   const v={actionKind:a.action??'none',actionTimer:a.attackTimer,actionDuration:a.actionDuration,hurtAnimTimer:a.hitTimer,
     yunaraQRemaining:a.qRemaining,yunaraRRemaining:a.rRemaining,yunaraE2Visual:a.action==='e'&&a.rRemaining>0,yunaraEVisualFacing:a.actionFacing};
   const choice=selectYunaraPose(b,v,time),def=YUNARA_SPRITES[choice.pose],img=getCachedImage(def.src);
   const mode=yunaraOrbGlowMode(0,v);
   ctx.save();ctx.translate(x,y);ctx.scale(a.attackTimer>0?a.actionFacing:a.facing,1);
   drawYunaraCastVfx(ctx,v,0,a.facing);
   if(img){drawYunaraRunTrail(ctx,img,choice.pose,choice.frame,IONIA_RALLY_MODEL_HEIGHT.yunara,b,a.eRemaining);
    drawYunaraBody(ctx,img,choice.pose,choice.frame,IONIA_RALLY_MODEL_HEIGHT.yunara,mode,time);
    if(mode)drawYunaraOrbGlow(ctx,choice.pose,choice.frame,IONIA_RALLY_MODEL_HEIGHT.yunara,mode,time);
   }
   ctx.restore();
 }
 plate(ctx,names[a.id],x,y-(a.hp<=0?45:130),a.hp,a.maxHp);
}
export function drawFinalAtakhanAllies(ctx:CanvasRenderingContext2D,f:FinalAtakhanEncounter,time:number,cameraX:number,vw:number){
 for(const id of FINAL_ALLY_IDS){
  const a=f.allies[id];
  if(a.x<cameraX-130||a.x>cameraX+vw+130)continue;
  if(id==='xinzhao'&&(f.phase==='reveal'||f.phase==='aftermath'))continue;
  drawAlly(ctx,a,time);
  drawBeastAtakhanRend(ctx,a,time);
 }
}
