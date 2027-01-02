import type {RegionDef,NpcDef} from '../types';
import {isRestHub,REST_CAMP_IMAGE,REST_NPC_SLOTS,REST_NPC_CELL_W,REST_NPC_CELL_H,restNpcAtlasSrc} from '../campaign/restHubs';
import {getCachedImage} from './imageCache';
/** Two copies of one painted canopy; no new map-specific assets or collision. */
export function drawRestCamp(ctx:CanvasRenderingContext2D,region:RegionDef,cameraX:number,viewW:number) {
 if((!isRestHub(region.id)&&region.id!=='ionia_atakhan_camp')||region.id==='rest_zaun'||typeof Image==='undefined')return;
 const image=getCachedImage(REST_CAMP_IMAGE);if(!image)return;
 const w=438,h=w*image.naturalHeight/image.naturalWidth;
 for(const x of region.id==='ionia_atakhan_camp'?[760]:[181,661]){
  if(x+w<cameraX-32||x>cameraX+viewW+32)continue;
  ctx.drawImage(image,x,region.groundY-h,w,h);
 }
}


/** One compact five-character sprite atlas for this region, shared by shop and
 * guide render. No per-frame slicing allocation; the normal image cache owns it. */
export function drawRegionalRestNpc(ctx:CanvasRenderingContext2D,region:RegionDef,npc:NpcDef,playerX:number,time:number):boolean{
 if(!isRestHub(region.id)||typeof Image==='undefined')return false;
 const index=(REST_NPC_SLOTS as readonly string[]).indexOf(npc.id);if(index<0)return false;
 const atlas=getCachedImage(restNpcAtlasSrc(region.id));if(!atlas)return false;
 const h=100,w=h*REST_NPC_CELL_W/REST_NPC_CELL_H;
 ctx.save();
 ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(npc.x,npc.y,21,5,0,0,Math.PI*2);ctx.fill();
 ctx.translate(npc.x,npc.y);ctx.scale(playerX>=npc.x?1:-1,1);
 ctx.drawImage(atlas,index*REST_NPC_CELL_W,0,REST_NPC_CELL_W,REST_NPC_CELL_H,-w/2,-h,w,h);
 ctx.restore();ctx.save();ctx.textAlign='center';ctx.font='bold 13px "Beaufort for LoL", Georgia, serif';
 const tw=ctx.measureText(npc.name).width+12;ctx.fillStyle='rgba(7,11,20,.82)';ctx.fillRect(npc.x-tw/2,npc.y-121,tw,19);
 ctx.fillStyle='#f4db95';ctx.fillText(npc.name,npc.x,npc.y-107);
 ctx.font='bold 15px sans-serif';ctx.fillStyle=npc.id==='rest_guide'?'#f6d670':'#8ce1d2';
 ctx.fillText(npc.id==='rest_guide'?'!':'$',npc.x,npc.y-126+Math.sin(time*4)*2);
 ctx.restore();return true;
}
