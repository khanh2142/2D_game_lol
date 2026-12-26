import type {RegionDef} from '../types';
import {isRestHub,REST_CAMP_IMAGE} from '../campaign/restHubs';
import {getCachedImage} from './imageCache';
/** Two copies of one painted canopy; no new map-specific assets or collision. */
export function drawRestCamp(ctx:CanvasRenderingContext2D,region:RegionDef,cameraX:number,viewW:number) {
 if(!isRestHub(region.id)||typeof Image==='undefined')return;
 const image=getCachedImage(REST_CAMP_IMAGE);if(!image)return;
 const w=438,h=w*image.naturalHeight/image.naturalWidth;
 for(const x of [181,661]){
  if(x+w<cameraX-32||x>cameraX+viewW+32)continue;
  ctx.drawImage(image,x,region.groundY-h,w,h);
 }
}
