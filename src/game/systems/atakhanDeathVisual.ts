import {getCachedImage} from './imageCache';
export const ATAKHAN_DISSOLVE_SRC='/assets/bosses/atakhan/dissolve.webp';
export const ATAKHAN_DISSOLVE_SECONDS=2.4;
export function atakhanDissolveFrame(age:number):number|undefined{
 if(!Number.isFinite(age)||age<0||age>=ATAKHAN_DISSOLVE_SECONDS)return undefined;
 return Math.min(7,Math.floor(age/ATAKHAN_DISSOLVE_SECONDS*8));
}
/** Local boss origin/foot. Source faces left, like the physical beast atlas. */
export function drawAtakhanDissolve(ctx:CanvasRenderingContext2D,height:number,age:number):boolean{
 const frame=atakhanDissolveFrame(age);
 if(frame===undefined)return true;
 const image=getCachedImage(ATAKHAN_DISSOLVE_SRC);if(!image)return false;
 const scale=height*1.37/202,cell=384;
 ctx.save();ctx.scale(-1,1);
 ctx.drawImage(image,frame%4*cell,Math.floor(frame/4)*cell,cell,cell,-180*scale,-278*scale,cell*scale,cell*scale);
 ctx.restore();return true;
}
