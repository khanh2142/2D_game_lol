import type {Platform,RegionId,RegionDef} from '../types';
import {getCachedImage} from './imageCache';

/** Two mirrored branch variants in one local WebP, shared by all Ionia maps. */
export const IONIA_BRANCH_ATLAS='/assets/terrain/painted/ionia-sakura-branches.webp';
/** Shared natural cherry trunk and fork, behind the unchanged branch atlas. */
export const IONIA_BRANCH_TRUNK='/assets/terrain/painted/ionia-sakura-trunk.webp';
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
/** Root x matches the visible branch base, not the cliff or ground front.
 * The bottom extends just behind the actual local walkable solid floor. */
export function ioniaTrunkLayout(region:Readonly<RegionDef>,p:Readonly<Platform>){
 if(!isIoniaSakuraPlatform(region.id,p))return null;
 const {w,x,flip}=branchLayout(p);
 const rootX=flip?x+w-w*.065:x+w*.065;
 const floor=region.platforms.reduce<Platform|undefined>((best,f)=>
  !f.oneWay&&rootX>=f.x&&rootX<f.x+f.w&&f.y>p.y&&(!best||f.y<best.y)?f:best,undefined);
 if(!floor)return null;
 // The painted fork sits 14.5% down the sprite; align its solid upper
 // branch with the existing bark root. The natural base stays behind the road.
 const bottom=floor.y+12,depth=bottom-p.y,height=depth/.855,top=bottom-height;
 const width=Math.min(145,Math.max(46,Math.min(w*.33,depth*.37+43)));
 const anchor=flip?.70:.30;
 return {x:rootX-width*anchor,y:top,w:width,h:height,rootX,floorY:floor.y,flip};
}
/** Behind ALL walkable geometry, branches and actors. No extra colliders. */
export function drawIoniaSakuraTrunks(ctx:CanvasRenderingContext2D,region:Readonly<RegionDef>,cameraX:number,viewW:number){
 if(typeof Image==='undefined'||!region.platforms.some(p=>isIoniaSakuraPlatform(region.id,p)))return;
 const img=getCachedImage(IONIA_BRANCH_TRUNK);if(!img)return;
 ctx.save();
 for(const p of region.platforms){
  const t=ioniaTrunkLayout(region,p);
  if(!t||t.x+t.w<cameraX-12||t.x>cameraX+viewW+12)continue;
  if(t.flip){
   ctx.save();ctx.translate(t.x+t.w,0);ctx.scale(-1,1);ctx.drawImage(img,0,t.y,t.w,t.h);ctx.restore();
  }else ctx.drawImage(img,t.x,t.y,t.w,t.h);
 }
 ctx.restore();
}
/** The continuous bark top is lined up with the existing one-way support y.
 * Off-deck blossoms and roots are scenery; the collision never changes. */
export function drawIoniaSakuraBranch(ctx:CanvasRenderingContext2D,id:RegionId,p:Readonly<Platform>,cameraX:number,viewW:number,time:number):boolean{
 if(!isIoniaSakuraPlatform(id,p)||typeof Image==='undefined')return false;
 if(p.x+p.w+190<cameraX||p.x-190>cameraX+viewW)return true;
 const img=getCachedImage(IONIA_BRANCH_ATLAS);if(!img)return false;
 const {w,h,x,y,cell,flip}=branchLayout(p);
 ctx.save();
 if(flip){ctx.translate(x+w,0);ctx.scale(-1,1);}
 else ctx.translate(x,0);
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
