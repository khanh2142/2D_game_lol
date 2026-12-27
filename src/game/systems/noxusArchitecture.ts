import type {RegionDef} from '../types';
import {getCachedImage} from './imageCache';

/** Reusable facade modules. Every visible roof/bridge is anchored to a real
 * authored platform, and the stone support layers remain render-only. */
export const NOXUS_ARCHITECTURE_ATLAS='/assets/terrain/painted/noxus-architecture.webp';
const cells={
 balcony:[4,4,504,245],
 palace:[516,4,504,247],
 bridge:[4,292,504,129],
 buttress:[516,292,504,180],
} as const;
type Module=keyof typeof cells;
function draw(ctx:CanvasRenderingContext2D,img:HTMLImageElement,kind:Module,x:number,y:number,w:number,h:number){
 const [sx,sy,sw,sh]=cells[kind];
 ctx.drawImage(img,sx,sy,sw,sh,x,y,w,h);
}
function visible(x:number,w:number,cameraX:number,viewW:number){return x+w>=cameraX-24&&x<=cameraX+viewW+24;}

/** Each one-way walkway has a matching open arch/door-backed support from
 * underside of the collision deck down to the actual courtyard floor. */
export function drawNoxusPlatformSupports(ctx:CanvasRenderingContext2D,region:RegionDef,cameraX:number,viewW:number):void{
 if(region.id!=='noxus_bastion')return;
 const img=getCachedImage(NOXUS_ARCHITECTURE_ATLAS);if(!img)return;
 for(const p of region.platforms){
  if(!p.oneWay||!visible(p.x,p.w,cameraX,viewW))continue;
  const floor=region.platforms.find(f=>!f.oneWay&&p.x+p.w/2>=f.x&&p.x+p.w/2<f.x+f.w);
  if(!floor||floor.y<=p.y)continue;
  const kind:Module=p.style==='bridge'?'bridge':p.x===1130||p.x===2820?'palace':'balcony';
  ctx.save();ctx.globalAlpha=.86;
  draw(ctx,img,kind,p.x,p.y+1,p.w,floor.y-p.y+2);ctx.restore();
 }
}

/** Front faces below the support line are architectural masonry rather than
 * floating plain rectangles; never paint across the deck or above the actor. */
export function drawNoxusFoundationFacades(ctx:CanvasRenderingContext2D,region:RegionDef,cameraX:number,viewW:number):void{
 if(region.id!=='noxus_bastion')return;
 const img=getCachedImage(NOXUS_ARCHITECTURE_ATLAS);if(!img)return;
 for(const p of region.platforms){
  if(p.oneWay||!visible(p.x,p.w,cameraX,viewW))continue;
  const count=Math.ceil(p.w/450),w=p.w/count;
  const kind:Module=p.y<=550?'palace':p.y>=700?'bridge':'buttress';
  const h=Math.min(p.h-30,w*cells[kind][3]/cells[kind][2]);
  if(h<=0)continue;
  ctx.save();ctx.globalAlpha=.80;
  for(let i=0;i<count;i++){
   const x=p.x+i*w;
   if(visible(x,w,cameraX,viewW))draw(ctx,img,kind,x,p.y+26,w,h);
  }
  ctx.restore();
 }
}
