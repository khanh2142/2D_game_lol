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
/** Gold cut is part of the same moving arc. The leading edge never overtakes
 * the blue spear, and the ribbon grows only as it travels away from the tip. */
export function sampleXinWGoldTrail(arc:SlashArcEffect){
 const progress=Math.max(0,Math.min(1,1-arc.life/arc.maxLife));
 const distance=arc.radius*progress;
 return {
  length:Math.min(132,10+distance),
  lag:Math.min(17,distance*.25),
  width:7+9*Math.sin(progress*Math.PI),
  alpha:Math.min(1,Math.max(0,(1-progress)/.25))
 };
}
function drawXinWGoldTrail(ctx:CanvasRenderingContext2D,arc:SlashArcEffect){
 const {length,lag,width,alpha}=sampleXinWGoldTrail(arc);
 if(alpha<=0)return;
 // Curved, pointed gold edge behind the blue projectile; stronger below the
 // blue centreline so it remains visible without covering the source sprite.
 const gradient=ctx.createLinearGradient(-length,0,-lag,0);
 gradient.addColorStop(0,'rgba(180,104,9,0)');
 gradient.addColorStop(.30,'rgba(235,142,17,.62)');
 gradient.addColorStop(.66,'rgba(255,200,57,.93)');
 gradient.addColorStop(1,'rgba(255,249,194,.99)');
 ctx.save();ctx.globalAlpha*=alpha;
 ctx.shadowColor='#f2ad32';ctx.shadowBlur=4;
 ctx.fillStyle=gradient;ctx.beginPath();
 ctx.moveTo(-lag,0);
 ctx.bezierCurveTo(-lag-length*.14,width*.78,-length*.64,width*.84,-length,-width*.12);
 ctx.bezierCurveTo(-length*.58,width*.36,-lag-length*.20,width*.17,-lag,0);
 ctx.closePath();ctx.fill();
 ctx.shadowBlur=0;ctx.strokeStyle='#ffe4a0';ctx.lineWidth=1.2;
 ctx.beginPath();ctx.moveTo(-length*.75,width*.38);
 ctx.quadraticCurveTo(-length*.36,width*.78,-lag,0);ctx.stroke();ctx.restore();
}
export function drawXinWSpear(ctx:CanvasRenderingContext2D,arc:SlashArcEffect){
 const im=getCachedImage(XIN_W_SPEAR.src);
 const p=sampleXinWSpear(arc),a=XIN_W_SPEAR;
 ctx.save();ctx.translate(p.x,p.y);ctx.scale(arc.facing,1);
 drawXinWGoldTrail(ctx,arc);
 if(im?.complete&&im.naturalWidth)ctx.drawImage(im,(p.frame%a.cols)*a.w,Math.floor(p.frame/a.cols)*a.h,a.w,a.h,-a.tipX*SCALE,-a.axisY*SCALE,a.w*SCALE,a.h*SCALE);
 ctx.restore();
}
