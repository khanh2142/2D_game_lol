import type {SlashArcEffect} from '../types';
import {getCachedImage} from '../systems/imageCache';
import {XIN_W_TIMING} from './xinzhaoTiming';

export const XIN_W_SPEAR = {src:'/assets/xinzhao/wSpear.webp',frames:8,cols:4,w:288,h:96,tipX:277,axisY:48} as const;
const SCALE=98/240;
export const XIN_W_SPEAR_START=53;
export const XIN_W_SPEAR_LIFE=XIN_W_TIMING.flight;
/** VFX only: emitted at W's committed thrust, never participates in collision or damage. */
export function createXinWSpear(body:{x:number;y:number;w:number;h:number;facing:1|-1},range:number):SlashArcEffect{
 return {x:body.x+body.w/2+body.facing*XIN_W_SPEAR_START,y:body.y+body.h-44.4,
  facing:body.facing,angle:0,radius:Math.max(0,range-XIN_W_SPEAR_START),
  life:XIN_W_SPEAR_LIFE,maxLife:XIN_W_SPEAR_LIFE,color:'#7dd3fc',kind:'xin_w_spear'};
}
export function sampleXinWSpear(arc:SlashArcEffect){
 const progress=Math.max(0,Math.min(1,1-arc.life/arc.maxLife));
 return {frame:Math.min(7,Math.floor(progress*8)),x:arc.x+arc.facing*arc.radius*progress,y:arc.y};
}
/** Compact airborne crescent, not a ribbon that stretches back to the caster.
 * Its centre travels on the exact W path, fractionally behind the blue tip. */
export function sampleXinWGoldCut(arc:SlashArcEffect){
 const progress=Math.max(0,Math.min(1,1-arc.life/arc.maxLife));
 const distance=arc.radius*progress;
 const lag=Math.min(19,distance*.2);
 const bloom=.65+.35*Math.min(1,progress/.16);
 return {
  x:arc.x+arc.facing*(distance-lag),y:arc.y,
  lag,width:54*bloom,height:38*bloom,
  alpha:Math.min(1,Math.max(0,(1-progress)/.23))
 };
}
function drawXinWGoldCut(ctx:CanvasRenderingContext2D,arc:SlashArcEffect){
 const {lag,width:w,height:h,alpha}=sampleXinWGoldCut(arc);
 if(alpha<=0)return;
 // A single curved wind blade flying behind the tip, with two tapering
 // points and a bright cutting edge; fixed length even at maximum range.
 ctx.save();ctx.translate(-lag,0);ctx.globalAlpha*=alpha;
 const gradient=ctx.createLinearGradient(-w,-h*.4,0,h*.3);
 gradient.addColorStop(0,'rgba(180,100,9,.10)');
 gradient.addColorStop(.39,'rgba(232,145,23,.75)');
 gradient.addColorStop(.78,'rgba(255,207,68,.96)');
 gradient.addColorStop(1,'rgba(255,249,202,1)');
 ctx.fillStyle=gradient;ctx.shadowColor='#ffb938';ctx.shadowBlur=5;
 ctx.beginPath();
 ctx.moveTo(-w,-h*.58);
 ctx.bezierCurveTo(-w*.22,-h*.63,0,-h*.27,0,0);
 ctx.bezierCurveTo(-w*.08,h*.31,-w*.52,h*.59,-w*.92,h*.55);
 ctx.bezierCurveTo(-w*.51,h*.32,-w*.29,h*.12,-w*.24,0);
 ctx.bezierCurveTo(-w*.29,-h*.18,-w*.57,-h*.39,-w,-h*.58);
 ctx.closePath();ctx.fill();
 ctx.shadowBlur=0;ctx.strokeStyle='#fff1ba';ctx.lineWidth=1.25;
 ctx.beginPath();ctx.moveTo(-w*.78,-h*.55);
 ctx.bezierCurveTo(-w*.17,-h*.53,-w*.01,-h*.22,0,0);
 ctx.bezierCurveTo(-w*.08,h*.31,-w*.52,h*.55,-w*.79,h*.55);
 ctx.stroke();ctx.restore();
}
export function drawXinWSpear(ctx:CanvasRenderingContext2D,arc:SlashArcEffect){
 const im=getCachedImage(XIN_W_SPEAR.src);
 const p=sampleXinWSpear(arc),a=XIN_W_SPEAR;
 ctx.save();ctx.translate(p.x,p.y);ctx.scale(arc.facing,1);
 drawXinWGoldCut(ctx,arc);
 if(im?.complete&&im.naturalWidth)ctx.drawImage(im,(p.frame%a.cols)*a.w,Math.floor(p.frame/a.cols)*a.h,a.w,a.h,-a.tipX*SCALE,-a.axisY*SCALE,a.w*SCALE,a.h*SCALE);
 ctx.restore();
}
