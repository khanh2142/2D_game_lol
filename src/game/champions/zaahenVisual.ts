import {getCachedImage} from '../systems/imageCache';
import {ZAAHEN_MAX_STACKS,type ZaahenState} from './zaahenCombat';
export const ZAAHEN_IDLE={src:'/assets/zaahen/idle.webp',w:224,h:240,cols:3,frames:6} as const;
type Body={x:number;y:number;w:number;h:number;facing:1|-1;defeatTimer:number;vx:number};
export function drawZaahenModel(ctx:CanvasRenderingContext2D,b:Body,v:{zaahen?:ZaahenState;actionTimer:number;actionDuration:number;actionKind:string},time:number){
 const image=getCachedImage(ZAAHEN_IDLE.src);if(!image)return;
 const index=Math.floor(Math.max(0,time)*6)%6,scale=106/240;
 const r=v.zaahen?.pending;const lift=r?.kind==='r'?Math.sin(Math.PI*(1-r.remaining/r.duration))*32:0;
 ctx.save();ctx.translate(b.x+b.w/2,b.y+b.h-lift);ctx.scale(b.facing,1);
 if(b.defeatTimer>0){ctx.globalAlpha*=Math.max(0,1-b.defeatTimer/1.2);}
 else if((v.zaahen?.reviving??0)>0){ctx.globalAlpha*=.65+.2*Math.sin(time*20);ctx.shadowColor='#fbbf24';ctx.shadowBlur=15;}
 else if((v.zaahen?.stacks??0)>=ZAAHEN_MAX_STACKS){ctx.shadowColor='#ef4444';ctx.shadowBlur=9;}
 // Only the authored idle sheet is available; skill arcs are rendered separately.
 ctx.drawImage(image,index%3*224,Math.floor(index/3)*240,224,240,-112*scale,-236*scale,224*scale,240*scale);
 ctx.restore();
}
