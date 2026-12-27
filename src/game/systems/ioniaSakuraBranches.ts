import type {Platform,RegionId,RegionDef} from '../types';
import {getCachedImage} from './imageCache';

/** One continuous painted tree: trunk, fork, flowers and branch all share the
 * same bark grain. No independent branch or root texture is overlaid. */
export const IONIA_SAKURA_TREE='/assets/terrain/painted/ionia-sakura-tree.webp';
export const IONIA_SAKURA_VINE='/assets/terrain/painted/ionia-sakura-vine.webp';
const DECK_Y=.351,SPLIT_Y=.62,START_X=.13,END_X=.96,ROOT_X=.125;
export function isIoniaSakuraPlatform(id:RegionId,p:Readonly<Platform>):boolean{
 return !!p.oneWay&&(id==='ionia_village'||id==='ionia_forest'||id==='ionia_wind_temple'||id==='ionia_spirit_falls'||id==='ionia_border_gate'||id==='ionia_kennen_race');
}
const wrap=(v:number,span:number)=>((v%span)+span)%span;
/** Seed-based flutter in actual world coordinates: no accumulated particles. */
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

/** Preserve the branch's walking width and height from collision data. Only the
 * lower uninterrupted section of the SAME sprite is stretched to reach the
 * local walkway. The upper join and bark are never rescaled independently. */
export function ioniaTreeLayout(region:Readonly<RegionDef>,p:Readonly<Platform>,imageW:number,imageH:number){
 if(!isIoniaSakuraPlatform(region.id,p)||imageW<=0||imageH<=0)return null;
 const flip=(Math.floor(p.x/170)+Math.floor(p.y/80))%2===0;
 const w=p.w/(END_X-START_X),x=p.x-w*(flip?1-END_X:START_X);
 const rootX=x+w*(flip?1-ROOT_X:ROOT_X);
 const floor=region.platforms.reduce<Platform|undefined>((best,f)=>
  !f.oneWay&&rootX>=f.x&&rootX<f.x+f.w&&f.y>p.y&&(!best||f.y<best.y)?f:best,undefined);
 const split=Math.round(imageH*SPLIT_Y),deck=imageH*DECK_Y;
 // Keep the upper branch near its native aspect. This places the split well
 // below all flowers and the fork, inside the unbroken middle of the trunk.
 const scaleY=Math.min(.63,Math.max(.12,w/imageW*1.6));
 const topH=split*scaleY,top=p.y-deck*scaleY,join=top+topH;
 const bottom=floor?floor.y+12:join;
 return {x,w,top,topH,join,bottom,lowerH:Math.max(0,bottom-join),split,rootX,flip,floorY:floor?.y};
}

/** Seeded foliage variation stays stable across visits. Only some visible
 * trunks are wrapped, without hiding the approved bark-to-branch junction. */
export function ioniaVineLayout(p:Readonly<Platform>,tree:NonNullable<ReturnType<typeof ioniaTreeLayout>>){
 const seed=(Math.floor(p.x/17)+Math.floor(p.y/11))%7;
 if((seed!==1&&seed!==4&&seed!==5)||tree.floorY===undefined||tree.floorY-p.y<100)return null;
 const variant=seed===1?0:seed===4?1:2;
 const bottom=tree.floorY+8-(variant%2)*24;
 const y=Math.max(p.y+28,bottom-Math.min(190,(tree.floorY-p.y)*(.68+variant*.10)));
 const h=bottom-y,w=Math.min(62,Math.max(25,tree.w*.145));
 if(h<35)return null;
 const x=tree.rootX-w/2+(variant-1)*3;
 return {x,y,w,h,flip:variant%2===0?tree.flip:!tree.flip};
}
/** Draw the one-piece artwork before the walkable road, so every root is
 * physically behind the road instead of painted across the cliff front. */
export function drawIoniaSakuraTrees(ctx:CanvasRenderingContext2D,region:Readonly<RegionDef>,cameraX:number,viewW:number){
 if(typeof Image==='undefined'||!region.platforms.some(p=>isIoniaSakuraPlatform(region.id,p)))return;
 const img=getCachedImage(IONIA_SAKURA_TREE);if(!img)return;
 const iw=img.naturalWidth,ih=img.naturalHeight;
 const vineImg=getCachedImage(IONIA_SAKURA_VINE);
 for(const p of region.platforms){
  const t=ioniaTreeLayout(region,p,iw,ih);
  if(!t||t.x+t.w<cameraX-12||t.x>cameraX+viewW+12)continue;
  ctx.save();
  if(t.flip){ctx.translate(t.x+t.w,0);ctx.scale(-1,1);}
  else ctx.translate(t.x,0);
  // Draw both adjacent UV rectangles from the SAME image. The one-pixel
  // shared row prevents a canvas rasterization gap on fractional camera/DPR.
  // It lies in continuous lower bark, not at the trunk/branch junction.
  if(t.lowerH>0){
   const overlap=Math.min(1,t.topH/t.split);
   ctx.drawImage(img,0,t.split-1,iw,ih-t.split+1,0,t.join-overlap,t.w,t.lowerH+overlap);
  }
  ctx.drawImage(img,0,0,iw,t.split,0,t.top,t.w,t.topH);
  ctx.restore();
  const vine=vineImg?ioniaVineLayout(p,t):null;
  if(vine&&vineImg){
   // Decorative foliage sits on the bark; the road still occludes its foot.
   ctx.save();
   if(vine.flip){ctx.translate(vine.x+vine.w,0);ctx.scale(-1,1);ctx.drawImage(vineImg,0,vine.y,vine.w,vine.h);}
   else ctx.drawImage(vineImg,vine.x,vine.y,vine.w,vine.h);
   ctx.restore();
  }
 }
}

/** The tree artwork was already drawn in the rear pass. Skip the generic
 * platform material only when it is available, and preserve falling petals. */
export function drawIoniaSakuraBranch(ctx:CanvasRenderingContext2D,id:RegionId,p:Readonly<Platform>,cameraX:number,viewW:number,time:number):boolean{
 if(!isIoniaSakuraPlatform(id,p)||typeof Image==='undefined')return false;
 if(p.x+p.w+190<cameraX||p.x-190>cameraX+viewW)return true;
 if(!getCachedImage(IONIA_SAKURA_TREE))return false;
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
