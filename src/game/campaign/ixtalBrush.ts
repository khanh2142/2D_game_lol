import type {RegionId} from '../types';
import type {GameEngineContext} from '../systems/context';
import {getCachedImage} from '../systems/imageCache';
export const IXTAL_BRUSH_IMAGE='/assets/terrain/painted/ixtal-brush.webp';
type Body={x:number;y:number;w:number;h:number};
export const IXTAL_BRUSHES=[
 {id:'mist_a',region:'ixtal_mistwood',left:80,right:270,y:700},
 {id:'mist_b',region:'ixtal_mistwood',left:920,right:1030,y:780},
 {id:'mist_c',region:'ixtal_mistwood',left:2080,right:2260,y:720},
 {id:'valley_a',region:'ixtal_elemental_valley',left:120,right:280,y:730},
 {id:'valley_b',region:'ixtal_elemental_valley',left:1690,right:1840,y:685},
 {id:'ruins_a',region:'ixtal_axiom_ruins',left:140,right:315,y:720},
] as const;
export const IXTAL_BRUSH_REVEAL_SECONDS=1.5;
export function ixtalBrushAt(region:RegionId,b:Body){
 const x=b.x+b.w/2,y=b.y+b.h;
 return IXTAL_BRUSHES.find(v=>v.region===region&&x>=v.left&&x<=v.right&&Math.abs(y-v.y)<32);
}
export function revealIxtalBrush(ctx:GameEngineContext){
 if(ctx.save.currentRegion.startsWith('ixtal_'))ctx.brushRevealUntil=ctx.time+IXTAL_BRUSH_REVEAL_SECONDS;
}
export function ixtalBrushHidden(ctx:GameEngineContext):boolean{
 return !ctx.dev.isDevMode&&ctx.player.hp>0&&!!ixtalBrushAt(ctx.save.currentRegion,ctx.player)&&(ctx.brushRevealUntil??0)<=ctx.time;
}
export function ixtalBrushHidesFrom(ctx:GameEngineContext,e:Body&{isBoss?:boolean}):boolean{
 if(e.isBoss||!ixtalBrushHidden(ctx))return false;
 return ixtalBrushAt(ctx.save.currentRegion,e)?.id!==ixtalBrushAt(ctx.save.currentRegion,ctx.player)?.id;
}
export function drawIxtalBrushes(ctx:CanvasRenderingContext2D,region:RegionId,time:number,front:boolean){
 const sprite=typeof Image!=='undefined'?getCachedImage(IXTAL_BRUSH_IMAGE):null;
 for(const b of IXTAL_BRUSHES.filter(x=>x.region===region)){
  ctx.save();
  if(sprite){
   // Back foliage reaches the existing concealment height; the lower front
   // layer masks legs, without moving or changing the actual brush bounds.
   const h=front?45:85;const w=b.right-b.left+28;
   ctx.globalAlpha=front?.9:.85;
   ctx.drawImage(sprite,b.left-14,b.y-h,w,h);
   ctx.restore();continue;
  }
  for(let i=0;i<Math.ceil((b.right-b.left)/15);i++){
   const x=b.left+i*15,y=b.y-(front?1:6),h=(front?37:75)+Math.sin(i*2.7)*15;
   ctx.fillStyle=front?(i%2?'#315632':'#426b36'):(i%2?'#426d3b':'#547d43');ctx.globalAlpha=front?.9:.8;
   ctx.beginPath();ctx.moveTo(x-16,y);ctx.quadraticCurveTo(x-17,y-h*.55,x+Math.sin(time*1.4+i)*4,y-h);
   ctx.quadraticCurveTo(x+21,y-h*.55,x+17,y);ctx.closePath();ctx.fill();
   ctx.strokeStyle='#8eaa63';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y-5);ctx.lineTo(x,y-h*.74);ctx.stroke();
  }ctx.restore();
 }
}
