import {getCachedImage} from '../systems/imageCache';
import {XIN_W_TIMING} from './xinzhaoTiming';

/** B: use the original supplied wind-spear sprite, not a vector arrow.
 * The real weapon remains unmodified; only this attached VFX reaches out. */
export const XIN_W_SPIRIT_ATLAS={src:'/assets/xinzhao/wSpirit.webp',w:288,h:96,cols:4,frames:8,tip:277,split:200,tailStart:38} as const;
const CELLS={10:{tip:386,y:172},11:{tip:406,y:166}} as const;
type Cell=keyof typeof CELLS;
const isThrustCell=(i:number):i is Cell=>i===10||i===11;
export const XIN_W_MODEL_SCALE=98/240;
export function sampleXinWSpirit(frame:number,elapsed:number,range:number,scale=XIN_W_MODEL_SCALE){
 if(!isThrustCell(frame)||elapsed<XIN_W_TIMING.thrust-1e-7)return undefined;
 const anchor=CELLS[frame];
 const start=(anchor.tip-256)*scale-6;
 const age=Math.max(0,elapsed-XIN_W_TIMING.thrust);
 const fade=Math.max(0,Math.min(1,1-(age-.055)/.165));
 // Reach maximum at the hit frame; the effect dissipates in place, never retracts.
 return {start,tip:range,y:-288*scale+3+anchor.y*scale,alpha:fade*.85,
  frame:age<.075?5:age<.15?6:7};
}
export function drawXinWSpirit(ctx:CanvasRenderingContext2D,spirit:NonNullable<ReturnType<typeof sampleXinWSpirit>>,
 image:CanvasImageSource|null=getCachedImage(XIN_W_SPIRIT_ATLAS.src)){
 const {start,tip,y,alpha,frame}=spirit;
 if(!image||alpha<=0||tip<=start)return;
 const a=XIN_W_SPIRIT_ATLAS,s=XIN_W_MODEL_SCALE,sx=(frame%a.cols)*a.w,sy=Math.floor(frame/a.cols)*a.h;
 const headX=tip-(a.tip-a.split)*s;
 ctx.save();ctx.globalAlpha*=alpha;
 // Stretch only the blue wind texture between the physical spear tip and
 // the energy head; retain the detailed head at its original sprite scale.
 ctx.drawImage(image,sx+a.tailStart,sy,a.split-a.tailStart,a.h,start,y-a.h*s/2,Math.max(1,headX-start),a.h*s);
 ctx.drawImage(image,sx+a.split,sy,a.w-a.split,a.h,headX,y-a.h*s/2,(a.w-a.split)*s,a.h*s);
 ctx.restore();
}
