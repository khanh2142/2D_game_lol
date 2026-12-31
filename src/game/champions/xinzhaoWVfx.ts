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
export function drawXinWSpear(ctx:CanvasRenderingContext2D,arc:SlashArcEffect){
 const im=getCachedImage(XIN_W_SPEAR.src);
 const p=sampleXinWSpear(arc),a=XIN_W_SPEAR;
 ctx.save();ctx.translate(p.x,p.y);ctx.scale(arc.facing,1);
 // The sheet ends with a solid spear: fade before the cosmetic arc expires.
 ctx.globalAlpha*=Math.min(1,Math.max(0,arc.life/(arc.maxLife*.18)));
 if(im?.complete&&im.naturalWidth)ctx.drawImage(im,(p.frame%a.cols)*a.w,Math.floor(p.frame/a.cols)*a.h,a.w,a.h,-a.tipX*SCALE,-a.axisY*SCALE,a.w*SCALE,a.h*SCALE);
 ctx.restore();
}
