/** Reduce the mobile backing-buffer workload while preserving CSS/world coordinates. */
export const isMobileRenderViewport=(viewportWidth:number,coarsePointer:boolean)=>coarsePointer||viewportWidth<=850;
export function getRenderPixelRatio(nativeDpr:number,viewportWidth:number,coarsePointer:boolean):number{
 const dpr=Number.isFinite(nativeDpr)&&nativeDpr>0?nativeDpr:1;
 return Math.min(dpr,isMobileRenderViewport(viewportWidth,coarsePointer)?1.5:2);
}
const FRAME_MS=1000/60;
/** Target 60 visual FPS on high-refresh mobile screens, without throttling simulation. */
export class MobileFrameGate{
 private next=0;
 reset(){this.next=0;}
 ready(now:number):boolean{
  // Tolerance avoids dropping 60Hz frames due to small rAF timestamp jitter.
  if(now+1<this.next)return false;
  this.next=this.next===0||now>=this.next+FRAME_MS?now+FRAME_MS:this.next+FRAME_MS;
  return true;
 }
}
