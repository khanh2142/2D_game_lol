import type {RegionDef} from '../types';
import {getCachedImage} from './imageCache';

/** One map-local packed atlas: four hand-painted props + supplied Noxus crest. */
export const NOXUS_SCENERY_ATLAS='/assets/terrain/painted/noxus-props.webp';
const cells={
 tower:[4,4,274,376],
 banner:[388,4,155,376],
 arch:[772,4,376,317],
 monument:[4,388,376,294],
 crest:[388,388,162,164],
} as const;
type Prop=Exclude<keyof typeof cells,'crest'>;
type Placement=readonly [Prop,number,number,number]; // kind, world x, height, opacity
const fortress:readonly Placement[]=[
 ['monument',310,90,.72],['banner',560,200,.77],
 ['tower',1110,310,.67],['banner',1480,205,.80],
 ['arch',2070,230,.62],['banner',2460,210,.77],
 ['tower',2960,280,.67],['monument',3270,90,.75],
 ['banner',3510,250,.81],['arch',3810,235,.72],
];
const camp:readonly Placement[]=[['banner',410,275,.72],['banner',920,275,.74]];
const roadInlays=[420,930,1690,2320,3120,3710] as const;

const groundAt=(region:RegionDef,x:number)=>region.platforms.find(p=>!p.oneWay&&x>=p.x&&x<p.x+p.w)?.y??region.groundY;

function sprite(ctx:CanvasRenderingContext2D,img:HTMLImageElement,key:keyof typeof cells,x:number,y:number,w:number,h:number){
 const [sx,sy,sw,sh]=cells[key];
 ctx.drawImage(img,sx,sy,sw,sh,x,y,w,h);
}
function crest(ctx:CanvasRenderingContext2D,img:HTMLImageElement,x:number,y:number,size:number,alpha=1){
 ctx.save();ctx.globalAlpha*=alpha;
 sprite(ctx,img,'crest',x-size/2,y-size/2,size,size);
 ctx.restore();
}
/** Backdrops are drawn before all platforms and actors. They never alter collisions. */
export function drawNoxusScenery(ctx:CanvasRenderingContext2D,region:RegionDef,cameraX:number,viewW:number):void{
 const props=region.id==='noxus_bastion'?fortress:region.id==='rest_noxus'?camp:undefined;
 if(!props)return;
 const img=getCachedImage(NOXUS_SCENERY_ATLAS);if(!img)return;
 for(const [kind,cx,h,opacity] of props){
  const cell=cells[kind],w=h*cell[2]/cell[3],x=cx-w/2,y=groundAt(region,cx)-h-8;
  if(x+w<cameraX-16||x>cameraX+viewW+16)continue;
  ctx.save();ctx.globalAlpha=opacity;
  sprite(ctx,img,kind,x,y,w,h);
  if(kind==='banner')crest(ctx,img,x+w*.50,y+h*.38,w*.39,.9);
  else if(kind==='monument')crest(ctx,img,x+w*.50,y+h*.55,h*.29,.75);
  else if(kind==='arch'){
   crest(ctx,img,x+w*.23,y+h*.49,w*.08,.82);
   crest(ctx,img,x+w*.79,y+h*.49,w*.08,.82);
  }else if(kind==='tower')crest(ctx,img,x+w*.49,y+h*.67,w*.13,.57);
  ctx.restore();
 }
}
/** Flat worn crest motifs painted on the stone deck, beneath actors. */
export function drawNoxusRoadInlays(ctx:CanvasRenderingContext2D,region:RegionDef,cameraX:number,viewW:number):void{
 if(region.id!=='noxus_bastion')return;
 const img=getCachedImage(NOXUS_SCENERY_ATLAS);if(!img)return;
 ctx.save();ctx.globalAlpha=.42;
 for(const x of roadInlays){
  if(x+28<cameraX||x-28>cameraX+viewW)continue;
  sprite(ctx,img,'crest',x-27,groundAt(region,x)-24,54,24);
 }
 ctx.restore();
}
