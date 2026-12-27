import type {GameEngineContext} from './context';
import type {Particle} from '../types';
import {getCachedImage} from './imageCache';

/** User supplied six-frame sheet, packed as a 3×2 transparent atlas with
 * equal cells and a shared baseline. The small first puff grows naturally. */
export const JUMP_DUST_SRC='/assets/effects/jump-dust.webp';
export const JUMP_DUST_FRAMES=6;
export const JUMP_DUST_SECONDS=.42;
export const JUMP_DUST_CELL={width:230,height:88,baseline:83} as const;
export function jumpDustFrame(life:number,maxLife=JUMP_DUST_SECONDS){
 return Math.max(0,Math.min(JUMP_DUST_FRAMES-1,Math.floor((1-life/maxLife)*JUMP_DUST_FRAMES+1e-8)));
}
export function spawnJumpDust(ctx:Pick<GameEngineContext,'particles'|'effectOffsetAt'>,x:number,footY:number,bodyWidth:number,airborne=false){
 const size=Math.max(88,Math.min(132,bodyWidth*2.6))*(airborne?.78:1);
 // Fixed world position, so the puff never follows a moving character.
 ctx.particles?.push({kind:'jumpDust',x,y:footY,visualOffsetY:ctx.effectOffsetAt?.(x,footY)??0,
  vx:0,vy:0,gravity:0,size,color:'#c8c1b9',alpha:airborne?.82:1,life:JUMP_DUST_SECONDS,maxLife:JUMP_DUST_SECONDS});
}
export function drawJumpDust(ctx:CanvasRenderingContext2D,p:Particle){
 if(p.life<=0)return;
 const img=typeof Image==='undefined'?null:getCachedImage(JUMP_DUST_SRC);
 if(!img)return; // Common atlas is preloaded; do not show unrelated blue particles.
 const frame=jumpDustFrame(p.life,p.maxLife),{width,height,baseline}=JUMP_DUST_CELL;
 const scale=p.size/width,alpha=Math.min(1,p.life/(p.maxLife/JUMP_DUST_FRAMES));
 ctx.save();ctx.globalAlpha*=p.alpha*alpha;
 ctx.drawImage(img,(frame%3)*width,Math.floor(frame/3)*height,width,height,
  p.x-p.size/2,p.y+(p.visualOffsetY??0)-baseline*scale,p.size,height*scale);
 ctx.restore();
}
