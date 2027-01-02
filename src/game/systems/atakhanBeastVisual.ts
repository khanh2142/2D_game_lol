import type { AtakhanAction, EnemyEntity, Projectile } from '../types';
import { getCachedImage } from './imageCache';
import { atakhanRingRadius, atakhanEnergyOrigin, ATAKHAN_ENERGY, ATAKHAN_RINGS, ATAKHAN_SKILLS } from './atakhanCombat';
import { atakhanRendStacks, ATAKHAN_REND_MAX, type AtakhanRendCarrier } from './atakhanRend';

const ROOT='/assets/bosses/atakhan/beast';
type Anchor=readonly [number,number];
type Atlas={src:string;w:number;h:number;cols:number;frames:number;anchors:readonly Anchor[]};
const repeated=(count:number,x:number,y:number)=>Array.from({length:count},()=>[x,y] as const);
const atlas=(file:string,w:number,h:number,cols:number,frames:number,anchors:readonly Anchor[]):Atlas=>({src:`${ROOT}/${file}.webp`,w,h,cols,frames,anchors});
/** Pixel coordinates measured from the supplied, alpha-preserving optimized sheets. */
export const ATAKHAN_BEAST_ATLASES={
  claw:atlas('claw-anim',384,288,3,6,[[180.1,250.38],[180.1,245.19],[180.1,245.84],[180.1,247.04],[180.1,245.09],[180.1,250.94]]),
  energy:atlas('energy-cast',330,330,3,6,[[154.69,288.11],[154.69,288.11],[154.69,287.46],[154.69,282.95],[154.69,281.66],[154.69,281.66]]),
  ring:atlas('ring-cast',384,288,3,6,[[180.1,261.41],[180.1,260.76],[180.1,261.41],[180.1,261.35],[180.1,261.35],[180.1,260.05]]),
  slash:atlas('claw-vfx',320,320,3,6,repeated(6,160,160)),
  shots:atlas('energy-projectiles',288,288,4,8,[[173,144.5],[16,145.5],[173,145],[12,146],[173,146],[8,146],[169,147],[4,146.5]]),
  rings:atlas('rings',320,320,4,8,[[160,169.37],[160,169.37],[160,169.37],[160,169.37],[160,169.75],[160,169.75],[160,169.75],[160,169.75]]),
  passive:atlas('passive-stacks',256,256,3,6,repeated(6,128,128)),
} as const;
export const ATAKHAN_BEAST_SPRITE_URLS=Object.values(ATAKHAN_BEAST_ATLASES).map(a=>a.src);
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
type BeastPose='claw'|'energy'|'ring';
export function beastAtakhanCastFrame(a:AtakhanAction):{pose:BeastPose;frame:number}|undefined{
  if(!a.beast||!['cleave','energy','rings'].includes(a.kind))return;
  const pose=a.kind==='cleave'?'claw':a.kind==='energy'?'energy':'ring';
  if(a.elapsed<a.windup)return {pose,frame:clamp(Math.floor(a.elapsed/Math.max(.001,a.windup)*3),0,2)};
  if(a.kind==='cleave')return {pose,frame:clamp(3+Math.floor((a.elapsed-a.windup)/.65*3),3,5)};
  const spec=a.kind==='energy'?ATAKHAN_ENERGY:ATAKHAN_RINGS;
  const count=spec.count;
  const duration=a.channelDuration??spec.channelDuration;
  const interval=duration/count;
  const latest=a.windup+clamp((a.pulseIndex??0)-1,0,count-1)*interval;
  const since=Math.max(0,a.elapsed-latest);
  if(a.resolved)return {pose,frame:since<.13?3:since<.30?4:5};
  // Every genuine emission/pulse cues the charged pose; return to the
  // anticipation frame between hits instead of restarting the full cast.
  return {pose,frame:since<Math.min(.12,interval*.35)?3:since<interval*.7?4:2};
}

function drawAtlas(ctx:CanvasRenderingContext2D,a:Atlas,index:number,x:number,y:number,sx:number,sy=sx):boolean{
  const image=getCachedImage(a.src);if(!image)return false;
  const i=clamp(index,0,a.frames-1),[ax,ay]=a.anchors[i];
  ctx.drawImage(image,(i%a.cols)*a.w,Math.floor(i/a.cols)*a.h,a.w,a.h,x-ax*sx,y-ay*sy,a.w*sx,a.h*sy);
  return true;
}

/** In the existing enemy-local coordinates (already scaled by facing).
 * New cast atlases face LEFT just like the original Atakhan sheets. */
export function drawBeastAtakhanCast(ctx:CanvasRenderingContext2D,e:EnemyEntity):boolean {
  const a=e.atakhanAction;
  if(e.dead||!a)return false;
  const sample=beastAtakhanCastFrame(a);if(!sample)return false;
  const scale=e.h*1.37/202;
  ctx.save();ctx.scale(-1,1);
  const drawn=drawAtlas(ctx,ATAKHAN_BEAST_ATLASES[sample.pose],sample.frame,0,0,scale);
  ctx.restore();return drawn;
}

function zoneWarnings(ctx:CanvasRenderingContext2D,a:AtakhanAction,progress:number):void{
  ctx.save();
  ctx.fillStyle='rgba(190,18,60,.12)';ctx.strokeStyle='rgba(251,113,133,.56)';ctx.lineWidth=1.5;
  for(const z of a.zones){
    ctx.fillRect(z.x,z.y,z.w,z.h);ctx.strokeRect(z.x,z.y,z.w,z.h);
    ctx.fillStyle='rgba(251,113,133,.8)';ctx.fillRect(z.x,z.y+z.h-3,z.w*clamp(progress,0,1),3);
    ctx.fillStyle='rgba(190,18,60,.12)';
  }
  ctx.restore();
}
function drawClawVfx(ctx:CanvasRenderingContext2D,a:AtakhanAction,frame:number):void{
  // All six visual frames retain one anchor/scale; no per-frame enlargement of
  // early wisps. The full contact slash is fitted to the locked damage zone.
  for(const z of a.zones){
    ctx.save();ctx.translate(z.x+z.w/2,z.y+z.h/2);ctx.scale(-a.facing,1);
    drawAtlas(ctx,ATAKHAN_BEAST_ATLASES.slash,frame,0,0,z.w/294,z.h/204);
    ctx.restore();
  }
}
const RING_RADIUS_PIXELS=[160,152,138,115,97,81,69,59] as const;
const RING_HEIGHT_PIXELS=[220,189,160,137,124,103,81,65] as const;
export function beastRingVisualGeometry(index:number,radius:number,width:number){
  const i=clamp(index,0,7),outer=radius+width/2;
  // Preserve the common center of every shrinking ring, measuring the outer
  // art bounds against actual simulation band radii and flattening depth.
  return {sx:outer/RING_RADIUS_PIXELS[i],sy:Math.min(90,Math.max(26,outer*.22))/RING_HEIGHT_PIXELS[i]};
}
function drawRing(ctx:CanvasRenderingContext2D,a:AtakhanAction,index:number,alpha:number):void{
  const radius=atakhanRingRadius(index);
  const {sx,sy}=beastRingVisualGeometry(index,radius,a.ringWidth??ATAKHAN_RINGS.width);
  ctx.save();ctx.globalAlpha*=alpha;
  drawAtlas(ctx,ATAKHAN_BEAST_ATLASES.rings,index,a.originX,a.originY-3,sx,sy);
  ctx.restore();
}

/** Locked, world-space telegraphs and authored effects. A true return suppresses
 * the legacy Cầu Gió attack graphics for this cast, even if images are loading. */
export function drawBeastAtakhanAttack(ctx:CanvasRenderingContext2D,e:EnemyEntity):boolean{
  const a=e.atakhanAction;if(!a?.beast||e.dead)return false;
  const cast=beastAtakhanCastFrame(a);if(!cast)return false;
  ctx.save();
  if(a.kind==='cleave'){
    if(!a.resolved)zoneWarnings(ctx,a,a.elapsed/a.windup);
    // Show anticipation followed by the three actual contact/recovery frames.
    if(a.elapsed>=a.windup*.12)drawClawVfx(ctx,a,cast.frame);
  }else if(a.kind==='rings'){
    const interval=(a.channelDuration??ATAKHAN_RINGS.channelDuration)/ATAKHAN_RINGS.count;
    const emitted=clamp(a.pulseIndex??0,0,8);
    if(emitted>0){
      const prev=emitted-1,last=a.windup+prev*interval;
      const age=Math.max(0,a.elapsed-last);
      if(age<.32)drawRing(ctx,a,prev,1-age/.32);
    }
    if(!a.resolved&&emitted<8){
      const next=a.nextPulseAt??(a.windup+emitted*interval);
      const t=emitted===0?a.elapsed/a.windup:1-(next-a.elapsed)/interval;
      // Actual band's warning remains visible on a low-memory/loading device.
      zoneWarnings(ctx,a,t);
      drawRing(ctx,a,emitted,.12+.17*clamp(t,0,1));
    }
  }else if(a.kind==='energy'&&!a.resolved){
    // One directional lane, not the unrelated legacy fan of three/five orbs.
    const {x,y}=atakhanEnergyOrigin(a.originX,a.originY,a.facing,e.h);
    ctx.strokeStyle='rgba(251,113,133,.7)';ctx.lineWidth=1.5;ctx.setLineDash([6,7]);
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a.angle)*ATAKHAN_ENERGY.range,y+Math.sin(a.angle)*ATAKHAN_ENERGY.range);ctx.stroke();ctx.setLineDash([]);
  }
  ctx.textAlign='center';ctx.font='700 11px "Beaufort for LoL", Georgia, serif';
  const label=ATAKHAN_SKILLS[a.kind].name;
  const w=ctx.measureText(label).width+14;
  const labelY=a.originY-e.h*1.86-14;
  ctx.fillStyle='rgba(7,11,20,.86)';ctx.fillRect(a.originX-w/2,labelY,w,18);
  ctx.fillStyle='#fecdd3';ctx.fillText(label,a.originX,labelY+13);
  ctx.restore();return true;
}

/** Distinct pairs of the supplied sheet follow each physical projectile.
 * The leading edge, not its long trailing streak, is anchored to hit center. */
export function beastProjectileFrame(p:Projectile,time:number):number{
  const index=clamp(Math.floor(p.atakhanEnergyIndex??0),0,3);
  return index*2+Math.floor(Math.max(0,time)*16)%2;
}
export function drawBeastAtakhanProjectile(ctx:CanvasRenderingContext2D,p:Projectile,time:number):boolean{
  if(!p.atakhanEnergyShot)return false;
  const index=beastProjectileFrame(p,time);
  const scale=Math.max(1,p.radius*2.2)/43;
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.vy,p.vx));ctx.scale(-1,1);
  const drawn=drawAtlas(ctx,ATAKHAN_BEAST_ATLASES.shots,index,0,0,scale);
  ctx.restore();return drawn;
}

type RendBody=AtakhanRendCarrier&{x:number;y:number;w:number;h:number;hp?:number};
export function beastRendFrame(stacks:number):number{
  return clamp(Math.floor((Math.max(1,stacks)-1)*6/ATAKHAN_REND_MAX),0,5);
}
export function drawBeastAtakhanRend(ctx:CanvasRenderingContext2D,body:RendBody,time:number,deckOffset=0):boolean{
  const stacks=atakhanRendStacks(body,time);if(stacks<=0||(body.hp??1)<=0)return false;
  const frame=beastRendFrame(stacks);
  const size=Math.max(body.w*2.0,body.h*1.25);
  // One transparent, tiered target overlay using the actual expiring stack state.
  ctx.save();ctx.globalAlpha*=.76;
  const drawn=drawAtlas(ctx,ATAKHAN_BEAST_ATLASES.passive,frame,body.x+body.w/2,body.y+body.h*.68+deckOffset,size/195,size*.58/165);
  ctx.restore();return drawn;
}
