import {getCachedImage} from './imageCache';

export const KENNEN_SPRITE_SRC='/assets/npc/kennen-chibi.webp';
const HEIGHT=72;

/** Shared approved painted chibi sprite; anchored at the feet for NPC and racer. */
export function drawKennenModel(ctx:CanvasRenderingContext2D,x:number,foot:number,facing:1|-1,time:number,moving=false){
 const img=typeof Image==='undefined'?null:getCachedImage(KENNEN_SPRITE_SRC);
 if(!img)return;
 const width=HEIGHT*img.naturalWidth/img.naturalHeight;
 const stride=moving?Math.sin(time*18):0;
 const bob=moving?Math.abs(stride)*2:0;
 const breath=moving?1+stride*.025:1+Math.sin(time*3)*.012;
 ctx.save();
 ctx.translate(x,foot);
 ctx.scale(facing,1);
 // A provisional pose animation while the same approved sprite is used for racing.
 if(moving){ctx.translate(0,-bob);ctx.rotate(.065+stride*.035);}
 ctx.scale(1,breath);
 ctx.drawImage(img,-width/2,-HEIGHT,width,HEIGHT);
 ctx.restore();
}
