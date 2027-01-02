import {getCachedImage} from './imageCache';
/** Shared 8-frame resurrection art; independent of champion, item or story. */
export const REVIVE_VFX_SRC='/assets/effects/revive.webp';
export const REVIVE_VFX_SECONDS=2.4;
const anchors=[[160,271.03],[160.36,271.03],[160.36,271.03],[160,271.03],[160,272.35],[160.36,272.35],[160.36,272.35],[160,272.35]] as const;
export function reviveVfxFrame(elapsed:number):number|undefined {
 if(elapsed<0||elapsed>=REVIVE_VFX_SECONDS)return undefined;
 return Math.min(7,Math.floor(elapsed/REVIVE_VFX_SECONDS*8));
}
export function drawReviveVfx(ctx:CanvasRenderingContext2D,x:number,footY:number,elapsed:number,scale=.58){
 const frame=reviveVfxFrame(elapsed),image=getCachedImage(REVIVE_VFX_SRC);
 if(frame===undefined||!image)return;
 const [ax,ay]=anchors[frame];
 ctx.save();ctx.translate(x,footY);
 ctx.drawImage(image,frame%4*320,Math.floor(frame/4)*320,320,320,-ax*scale,-ay*scale,320*scale,320*scale);
 ctx.restore();
}
