import type {Platform,RegionId} from '../types';
import {getCachedImage} from './imageCache';

/** Two mirrored branch variants in one local WebP, shared by all Ionia maps. */
export const IONIA_BRANCH_ATLAS='/assets/terrain/painted/ionia-sakura-branches.webp';
/** The approved foreshortened root connector; separate so the existing branch atlas is byte-identical. */
export const IONIA_BRANCH_DEPTH_JOIN='/assets/terrain/painted/ionia-sakura-depth-join.webp';
const cells=[
 {x:4,y:4,w:1016,h:205,anchor:.28},
 {x:4,y:224,w:1016,h:122,anchor:.43},
] as const;
export function isIoniaSakuraPlatform(id:RegionId,p:Readonly<Platform>):boolean{
 return !!p.oneWay&&(id==='ionia_village'||id==='ionia_forest'||id==='ionia_wind_temple'||id==='ionia_spirit_falls'||id==='ionia_border_gate'||id==='ionia_kennen_race');
}
const wrap=(v:number,span:number)=>((v%span)+span)%span;

/** Seed-based flutter in actual world coordinates: one phase per branch/petal,
 * no accumulated particles, no random allocations or update-loop mutation. */
export function ioniaBranchPetal(p:Readonly<Platform>,index:number,time:number){
 const seed=p.x*.037+p.y*.031+index*2.17;
 const duration=3.7+(index%3)*.55;
 const age=wrap(time+seed,duration);
 const progress=age/duration;
 const start=p.x+p.w*(.12+.76*wrap(seed*.618,1));
 return {x:start+age*8+Math.sin(age*3+seed)*13,
  y:p.y+7+age*(25+(index%3)*5)+Math.sin(age*4+seed)*3,
  angle:time*2.4+seed+Math.sin(age*6)*.7,
  alpha:Math.min(1,progress*5,(1-progress)*4)*.75,
  flutter:.8+Math.abs(Math.sin(age*6+seed))*1.3};
}
function branchLayout(p:Readonly<Platform>){
 const variation=Math.floor(p.x/170)+Math.floor(p.y/80);
 const kind=p.w<180||variation%3===1?1:0,cell=cells[kind];
 const flip=variation%2===0;
 const w=p.w/.87,h=kind===0?Math.max(62,Math.min(145,w*.28)):Math.max(43,Math.min(105,w*.19));
 const x=p.x-w*(flip?.095:.035);
 return {w,h,x,y:p.y-h*cell.anchor,cell,flip};
}
/** The continuous bark top is lined up with the existing one-way support y.
 * Off-deck blossoms and roots are scenery; the collision never changes. */
export function drawIoniaSakuraBranch(ctx:CanvasRenderingContext2D,id:RegionId,p:Readonly<Platform>,cameraX:number,viewW:number,time:number):boolean{
 if(!isIoniaSakuraPlatform(id,p)||typeof Image==='undefined')return false;
 if(p.x+p.w+190<cameraX||p.x-190>cameraX+viewW)return true;
 const img=getCachedImage(IONIA_BRANCH_ATLAS);if(!img)return false;
 const {w,h,x,y,cell,flip}=branchLayout(p);
 // First draw just the short rear join into depth, then the unchanged
 // foreground bark. Mirroring both together keeps each join on its root.
 const join=getCachedImage(IONIA_BRANCH_DEPTH_JOIN);
 ctx.save();
 if(flip){ctx.translate(x+w,0);ctx.scale(-1,1);}
 else ctx.translate(x,0);
 if(join){
  const dw=Math.max(80,Math.min(180,w*.46)),dh=dw*240/380;
  const alpha=ctx.globalAlpha;
  ctx.globalAlpha=alpha*.86;
  ctx.drawImage(join,0,0,380,240,w*.065-dw*.80,p.y+8-dh*.93,dw,dh);
  ctx.globalAlpha=alpha;
 }
 ctx.drawImage(img,cell.x,cell.y,cell.w,cell.h,0,y,w,h);
 ctx.restore();

 // A handful of seeded softly tumbling petals per visible branch. Two
 // shades and changing axis width show flutter without a sprite per petal.
 const n=Math.min(8,Math.max(3,Math.ceil(p.w/82)));
 ctx.save();
 for(let i=0;i<n;i++){
  const petal=ioniaBranchPetal(p,i,time);
  if(petal.x<cameraX-12||petal.x>cameraX+viewW+12||petal.alpha<=.02)continue;
  ctx.globalAlpha=petal.alpha;
  ctx.fillStyle=i%3===0?'#fce3e5':'#ed9cbb';
  ctx.beginPath();ctx.ellipse(petal.x,petal.y,3.8,petal.flutter,petal.angle,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
 return true;
}
