import type {ImmolateState} from './immolate';
import {getCachedImage} from './imageCache';

/** The same six-frame transparent fire atlas is reused by both item tiers. */
export const IMMOLATE_FIRE_SRC='/assets/effects/immolate-fire.webp';
export const IMMOLATE_FIRE_CELL={width:212,height:116,centerY:83,ringWidth:180} as const;
export const IMMOLATE_VISUAL_RADIUS={bamisCinder:58,sunfireAegis:76} as const;
type Carrier={x:number;y:number;w:number;h:number;hp:number;immolate?:ImmolateState};
export function sampleImmolateAura(body:Carrier,time:number){
 if(body.hp<=0||!body.immolate||body.immolate.remaining<=0)return null;
 const sun=body.immolate.item==='sunfireAegis';
 const radius=IMMOLATE_VISUAL_RADIUS[body.immolate.item];
 const scale=radius*2/IMMOLATE_FIRE_CELL.ringWidth;
 // Decorative ring hugs the character's feet. The gameplay radius remains
 // IMMOLATE_RADIUS (160), independently of this deliberately smaller VFX.
 const scaleY=scale*(sun?1:.80);
 return {
  sun,radius,frame:Math.floor(Math.max(0,time-body.immolate.armedAt)*(sun?12:8)+1e-8)%6,
  x:body.x+body.w/2,y:body.y+body.h-3,
  w:IMMOLATE_FIRE_CELL.width*scale,h:IMMOLATE_FIRE_CELL.height*scaleY,
  anchorY:IMMOLATE_FIRE_CELL.centerY*scaleY,
  opacity:Math.min(1,body.immolate.remaining*3)*(sun?1:.72),
 };
}

// Ground-anchored aura, drawn behind the character without modifying hit range.
export function drawImmolateAura(ctx:CanvasRenderingContext2D,body:Carrier,time:number){
 const a=sampleImmolateAura(body,time);if(!a)return;
 const img=typeof Image==='undefined'?null:getCachedImage(IMMOLATE_FIRE_SRC);
 ctx.save();ctx.globalAlpha*=a.opacity;
 if(img){
  const {width,height}=IMMOLATE_FIRE_CELL;
  ctx.drawImage(img,(a.frame%3)*width,Math.floor(a.frame/3)*height,width,height,
    a.x-a.w/2,a.y-a.anchorY,a.w,a.h);
 }else{
  // Keep a readable range cue while the shared sprite is loading.
  ctx.strokeStyle=a.sun?'rgba(251,191,36,.68)':'rgba(249,115,22,.55)';
  ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(a.x,a.y,a.radius,a.radius*.27,0,0,Math.PI*2);ctx.stroke();
 }
 ctx.restore();
}
