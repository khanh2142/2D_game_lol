import {getCachedImage} from './imageCache';

/** User's silver-blue six-frame sheet; key out the white matte and retain the
 * transparent centre. No tornado/tint overlay, independent from Q3. */
export const YASUO_FLOW_SHIELD_SRC='/assets/effects/yasuo-flow-shield.webp';
export const YASUO_FLOW_SHIELD_CELL=256;
type Phase={lastAt:number;shield:number;remaining:number;startAt:number;breakAt?:number};
type Scene={region:string;time:number;actors:Map<string,Phase>};
const scenes=new WeakMap<CanvasRenderingContext2D,Scene>();
export function sampleYasuoFlowShield(ctx:CanvasRenderingContext2D,key:string,region:string,shield:number,remaining:number,time:number){
 let scene=scenes.get(ctx);
 if(!scene||scene.region!==region||time<scene.time){
  scene={region,time,actors:new Map()};scenes.set(ctx,scene);
 }
 scene.time=time;
 let p=scene.actors.get(key);
 if(p&&time-p.lastAt>.25)p=undefined;
 if(!p)p={lastAt:time,shield:0,remaining:0,startAt:time-(shield>0&&remaining<=0?.2:0)};
 if(scene.actors.size>20)for(const [k,v] of scene.actors)if(time-v.lastAt>1)scene.actors.delete(k);
 // A newly prepared shield or the first incoming hit restarts its formation.
 if(shield>0){
  if(p.shield<=0&&p.lastAt!==time)p.startAt=time;
  else if(p.shield>0&&p.remaining<=0&&remaining>0)p.startAt=time;
  p.breakAt=undefined;
 }else if(p.shield>0){
  p.breakAt=time;
 }
 p.lastAt=time;p.shield=shield;p.remaining=remaining;scene.actors.set(key,p);
 if(shield>0){
  const age=time-p.startAt;
  if(age<.07)return {frame:0,alpha:.88};
  if(age<.14)return {frame:1,alpha:.95};
  // Two complete barrier frames hold for the full real shield duration.
  return {frame:2+Math.floor(Math.max(0,age-.14)*4)%2,alpha:remaining>0?1:.78+.045*Math.sin(time*4)};
 }
 if(p.breakAt!==undefined){
  const age=time-p.breakAt;
  if(age<.09)return {frame:4,alpha:.95};
  if(age<.18)return {frame:5,alpha:.9*(1-(age-.09)/.09)};
  p.breakAt=undefined;
 }
 return null;
}
export function drawYasuoFlowShield(ctx:CanvasRenderingContext2D,body:{x:number;y:number;w:number;h:number},shield:number,remaining:number,time:number,key:string,region:string){
 const sample=sampleYasuoFlowShield(ctx,key,region,shield,remaining,time);
 if(!sample)return;
 const img=typeof Image==='undefined'?null:getCachedImage(YASUO_FLOW_SHIELD_SRC);
 const x=body.x+body.w/2,y=body.y+body.h*.42;
 ctx.save();ctx.globalAlpha*=sample.alpha;
 if(img){
  const size=Math.max(body.h*1.84,body.w*2.55),cell=YASUO_FLOW_SHIELD_CELL;
  ctx.drawImage(img,(sample.frame%3)*cell,Math.floor(sample.frame/3)*cell,cell,cell,x-size/2,y-size/2,size,size);
 }else if(shield>0){
  // Readable fallback during asset loading, never mistaken for Q3.
  ctx.strokeStyle='rgba(189,224,255,.62)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y,body.w*.85,body.h*.64,0,0,Math.PI*2);ctx.stroke();
 }
 ctx.restore();
}
