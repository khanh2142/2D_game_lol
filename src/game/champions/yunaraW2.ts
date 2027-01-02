/** W2 locks its line on cast; only the travelling needle deals damage. */
export const YUNARA_W2={range:570,speed:1700,windup:.16,radius:18} as const;
export interface YunaraW2State {originX:number;originY:number;windupLeft:number}
export function newYunaraW2(x:number,y:number):YunaraW2State{
 return {originX:x,originY:y,windupLeft:YUNARA_W2.windup};
}
export function advanceYunaraW2Windup(state:YunaraW2State,dt:number):number{
 const elapsed=Math.min(state.windupLeft,dt);
 state.windupLeft=Math.max(0,state.windupLeft-elapsed);
 return Math.max(0,dt-elapsed);
}
/** Sweep the needle through an expanded body to catch fast and diagonal shots. */
export function yunaraW2Touches(ax:number,ay:number,bx:number,by:number,radius:number,body:{x:number;y:number;w:number;h:number}):boolean{
 let near=0,far=1;
 for(const [start,delta,min,max] of [[ax,bx-ax,body.x-radius,body.x+body.w+radius],[ay,by-ay,body.y-radius,body.y+body.h+radius]]){
  if(Math.abs(delta)<1e-9){if(start<min||start>max)return false;continue;}
  const a=(min-start)/delta,b=(max-start)/delta;
  near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b));
  if(near>far)return false;
 }
 return true;
}
