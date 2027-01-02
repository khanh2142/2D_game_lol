import {restHubForRegion} from '../campaign/restHubs';
import type {Platform, RegionId} from '../types';
import {getCachedImage} from './imageCache';

const ATLAS_ROOT='/assets/terrain/painted/';
const ZAUN_PAINTED_ATLAS=ATLAS_ROOT+'zaun-materials.webp';
const PILTOVER_PAINTED_ATLAS=ATLAS_ROOT+'piltover-materials.webp';
const PILTOVER_WOOD_ATLAS=ATLAS_ROOT+'piltover-wood.webp';
const BILGEWATER_STONE_ATLAS=ATLAS_ROOT+'bilgewater-stone.webp';
const BILGEWATER_WOOD_ATLAS=ATLAS_ROOT+'bilgewater-wood.webp';
const ISLES_STONE_ATLAS=ATLAS_ROOT+'isles-stone.webp';
const ISLES_WOOD_ATLAS=ATLAS_ROOT+'isles-wood.webp';
const ISLES_MOSS_ATLAS=ATLAS_ROOT+'isles-moss.webp';
const IXTAL_STONE_ATLAS=ATLAS_ROOT+'ixtal-stone.webp';
const IXTAL_TEMPLE_ATLAS=ATLAS_ROOT+'ixtal-temple.webp';
const IXTAL_WOOD_ATLAS=ATLAS_ROOT+'ixtal-wood.webp';
const IXTAL_MOSS_ATLAS=ATLAS_ROOT+'ixtal-moss.webp';
const VOID_CHITIN_ATLAS=ATLAS_ROOT+'void-chitin.webp';
const SHURIMA_SANDSTONE_ATLAS=ATLAS_ROOT+'shurima-sandstone.webp';
const DEMACIA_PETRICITE_ATLAS=ATLAS_ROOT+'demacia-petricite.webp';
const FRELJORD_ICE_ATLAS=ATLAS_ROOT+'freljord-ice.webp';
const TARGON_CELESTIAL_ATLAS=ATLAS_ROOT+'targon-celestial.webp';
const NOXUS_BASALT_ATLAS=ATLAS_ROOT+'noxus-basalt.webp';
const IONIA_SLATE_ATLAS=ATLAS_ROOT+'ionia-slate.webp';

/** Region families share authored materials, but keep their own background and geometry. */
export function getPaintedTerrainAtlas(id:RegionId,style?:Platform['style']):string|undefined{
  id=restHubForRegion(id)?.next??id;
  if(id.startsWith('zaun_'))return ZAUN_PAINTED_ATLAS;
  if(id.startsWith('piltover_'))return style==='wood'?PILTOVER_WOOD_ATLAS:PILTOVER_PAINTED_ATLAS;
  if(id.startsWith('bilgewater_'))return style==='wood'||style==='bridge'?BILGEWATER_WOOD_ATLAS:BILGEWATER_STONE_ATLAS;
  if(id.startsWith('isles_'))return style==='wood'||style==='bridge'?ISLES_WOOD_ATLAS:style==='moss'?ISLES_MOSS_ATLAS:ISLES_STONE_ATLAS;
  if(id.startsWith('ixtal_')){
    if(style==='wood'||style==='bridge')return IXTAL_WOOD_ATLAS;
    if(style==='moss'||id==='ixtal_mistwood')return IXTAL_MOSS_ATLAS;
    return id==='ixtal_elemental_valley'?IXTAL_STONE_ATLAS:IXTAL_TEMPLE_ATLAS;
  }
  if(id.startsWith('void_'))return VOID_CHITIN_ATLAS;
  if(id==='shurima_ruins')return SHURIMA_SANDSTONE_ATLAS;
  if(id.startsWith('demacia_'))return style==='wood'||style==='bridge'?BILGEWATER_WOOD_ATLAS:style==='moss'?IXTAL_MOSS_ATLAS:DEMACIA_PETRICITE_ATLAS;
  if(id.startsWith('freljord_'))return FRELJORD_ICE_ATLAS;
  if(id.startsWith('targon_'))return style==='wood'||style==='bridge'?BILGEWATER_WOOD_ATLAS:id==='targon_rakkor'||id==='targon_solari'?SHURIMA_SANDSTONE_ATLAS:TARGON_CELESTIAL_ATLAS;
  if(id==='noxus_bastion')return NOXUS_BASALT_ATLAS;
  if(id==='ionia_village'||id==='ionia_wind_temple'||id==='ionia_border_gate'){
    if(style==='wood'||style==='bridge')return BILGEWATER_WOOD_ATLAS;
    if(id==='ionia_border_gate'&&style==='moss')return IXTAL_STONE_ATLAS;
    return IONIA_SLATE_ATLAS;
  }
  if(id==='ionia_forest'||id==='ionia_kennen_race'||id==='ionia_atakhan_camp'){
    if(style==='wood'||style==='bridge')return IXTAL_WOOD_ATLAS;
    if(style==='stone')return id==='ionia_kennen_race'?IONIA_SLATE_ATLAS:IXTAL_STONE_ATLAS;
    return IXTAL_MOSS_ATLAS;
  }
  if(id==='ionia_spirit_falls')return IXTAL_STONE_ATLAS;
  if(id==='shadow_order_ruins')return IONIA_SLATE_ATLAS;
  return undefined;
}

// Atlas layout: top-left stone deck, top-right metal rim, bottom-left face,
// bottom-right deeper masonry. Tile at a stable world-space phase, alternating
// horizontal/vertical reflection to avoid seams across scrolling and platforms.
// Cache a small 2x2 mirrored tile per atlas/cell/size, not a whole map.
// Patterns belong to the current canvas and source image; weak keys let
// regionImageCache evict a region's decoded image and derived textures together.
const patternCache=new WeakMap<HTMLImageElement,WeakMap<CanvasRenderingContext2D,Map<string,CanvasPattern|null>>>();
function mirroredTilePattern(ctx:CanvasRenderingContext2D,img:HTMLImageElement,cell:number,tw:number,th:number):CanvasPattern|null{
 if(typeof document==='undefined'||typeof ctx.createPattern!=='function')return null;
 let perContext=patternCache.get(img);if(!perContext){perContext=new WeakMap();patternCache.set(img,perContext);}
 let patterns=perContext.get(ctx);if(!patterns){patterns=new Map();perContext.set(ctx,patterns);}
 const key=cell+':'+tw+':'+th;
 if(patterns.has(key))return patterns.get(key)??null;
 let pattern:CanvasPattern|null=null;
 try{
  const tile=document.createElement('canvas');tile.width=tw*2;tile.height=th*2;
  const t=tile.getContext('2d');
  if(t){
   const sw=img.naturalWidth/2,sh=img.naturalHeight/2,sx=cell%2*sw,sy=Math.floor(cell/2)*sh;
   for(let iy=0;iy<2;iy++)for(let ix=0;ix<2;ix++){
    t.save();t.translate(ix*tw+(ix?tw:0),iy*th+(iy?th:0));t.scale(ix?-1:1,iy?-1:1);
    t.drawImage(img,sx,sy,sw,sh,0,0,tw,th);t.restore();
   }
   pattern=ctx.createPattern(tile,'repeat');
  }
 }catch{/* Older or headless canvas: use the exact former draw path. */}
 patterns.set(key,pattern);return pattern;
}
function fillTiles(ctx:CanvasRenderingContext2D,img:HTMLImageElement,cell:number,x:number,y:number,w:number,h:number,tw:number,th:number):void{
 if(w<=0||h<=0)return;
 const pattern=mirroredTilePattern(ctx,img,cell,tw,th);
 if(pattern){
  // Same stable tile origin as the previous path: world x=0, layer top y.
  ctx.save();ctx.translate(0,y);ctx.fillStyle=pattern;ctx.fillRect(x,0,w,h);ctx.restore();return;
 }
 const sw=img.naturalWidth/2,sh=img.naturalHeight/2;
 const sx=cell%2*sw,sy=Math.floor(cell/2)*sh;
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
 for(let iy=0;iy<Math.ceil(h/th);iy++){
  const ty=y+iy*th;
  for(let ix=Math.floor(x/tw);ix*tw<x+w;ix++){
   const tx=ix*tw;
   ctx.save();ctx.translate(tx+(ix%2!==0?tw:0),ty+(iy%2?th:0));ctx.scale(ix%2!==0?-1:1,iy%2?-1:1);
   ctx.drawImage(img,sx,sy,sw,sh,0,0,tw,th);ctx.restore();
  }
 }
 ctx.restore();
}
export function drawPaintedTerrain(ctx:CanvasRenderingContext2D,plat:Readonly<Platform>,id:RegionId,cameraX:number,viewW:number):boolean{
 const source=getPaintedTerrainAtlas(id,plat.style);
 if(!source||typeof Image==='undefined')return false;
 const img=getCachedImage(source);
 if(!img)return false; // Loading or missing new art: keep existing depth renderer.
 const {x,y,w,h,oneWay}=plat;
 const left=Math.max(x,cameraX-32),right=Math.min(x+w,cameraX+viewW+32);
 if(left>=right)return true;
 const elevated=!!oneWay||h<=32;
 const top=y-(elevated?7:27),face=y+(elevated?5:15),bottom=y+h;
 const rim=Math.min(elevated?8:15,Math.max(0,bottom-face));
 const body=face+rim;
 ctx.save();ctx.beginPath();ctx.rect(x,top,w,bottom-top);ctx.clip();
 // Side face and deep rock are independently tiled at fixed size, not stretched
 // across the whole terrain height. The physical support is still precisely y.
 if(bottom>body){
  fillTiles(ctx,img,2,left,body,right-left,Math.min(bottom-body,125),210,125);
  if(bottom>body+125)fillTiles(ctx,img,3,left,body+125,right-left,bottom-body-125,200,140);
  const shade=ctx.createLinearGradient(0,body,0,bottom);
  shade.addColorStop(0,'rgba(8,13,13,.07)');shade.addColorStop(1,'rgba(8,16,16,.48)');
  ctx.fillStyle=shade;ctx.fillRect(left,body,right-left,bottom-body);
 }
 fillTiles(ctx,img,0,left,top,right-left,face-top,elevated?96:192,face-top);
 if(rim>0)fillTiles(ctx,img,1,left,face,right-left,rim,elevated?96:192,rim);
 // The hidden Shadow Order arena reuses Ionian masonry under cooler nocturnal light.
 if(id==='shadow_order_ruins'){ctx.fillStyle='rgba(28,20,45,.28)';ctx.fillRect(left,top,right-left,bottom-top);}
 // Narrow edge light, not a neon outline. Never extend collision or cover units.
 ctx.fillStyle='rgba(195,184,143,.22)';ctx.fillRect(left,y,right-left,1);
 ctx.fillStyle='rgba(15,19,19,.35)';ctx.fillRect(left,face+rim-1,right-left,1);
 ctx.restore();return true;
}
