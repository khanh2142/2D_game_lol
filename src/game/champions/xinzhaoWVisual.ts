import {XIN_W_TIMING} from './xinzhaoTiming';

/** Two thrust cells, measured after the front hand. Split the original atlas
 * at the wooden shaft; move its tip and ribbon, never scale the character. */
const THRUST_CELLS={
 10:{cut:303,ribbon:286,tip:386},
 11:{cut:330,ribbon:316,tip:406},
} as const;
type Cell=keyof typeof THRUST_CELLS;
const isThrustCell=(i:number):i is Cell=>i===10||i===11;
export const XIN_W_MODEL_SCALE=98/240;

/** Full extension on the committed damage frame, short hold, smooth retract. */
export function sampleXinWExtension(frame:number,elapsed:number,range:number,scale=XIN_W_MODEL_SCALE){
 if(!isThrustCell(frame)||elapsed<XIN_W_TIMING.thrust-1e-7)return 0;
 const originalTip=(THRUST_CELLS[frame].tip-256)*scale;
 const retractStart=XIN_W_TIMING.thrust+.055;
 const progress=Math.max(0,Math.min(1,(elapsed-retractStart)/(XIN_W_TIMING.action-retractStart)));
 const strength=.5+.5*Math.cos(progress*Math.PI);
 return Math.max(0,range-originalTip)*strength;
}

/** Pixel slices keep the body and grip fixed. The only stretched texture is
 * a three-pixel piece of the existing shaft; the blade remains its real size. */
export function drawXinWExtendedFrame(ctx:CanvasRenderingContext2D,im:CanvasImageSource,sx:number,sy:number,
 frame:number,scale:number,dx:number,dy:number,extra:number):boolean{
 if(!isThrustCell(frame)||extra<=.001)return false;
 const {cut,ribbon}=THRUST_CELLS[frame];
 const slice=(x:number,y:number,w:number,h:number,offset=0)=>ctx.drawImage(im,sx+x,sy+y,w,h,dx+x*scale+offset,dy+y*scale,w*scale,h*scale);
 slice(0,0,512,150);
 slice(0,214,512,74);
 slice(0,150,cut,36);
 slice(0,186,ribbon,28);
 // Extend the wood from the actual shaft immediately in front of the hand.
 ctx.drawImage(im,sx+cut-1,sy+150,3,36,dx+(cut-1)*scale,dy+150*scale,extra+scale,36*scale);
 slice(cut,150,512-cut,36,extra);
 slice(ribbon,186,512-ribbon,28,extra);
 return true;
}
