import {ADAPTIVE_CHARGE_SECONDS,type AdaptiveShellState} from './adaptiveShell';
import {getCachedImage} from './imageCache';

export const ADAPTIVE_SHELL_SRC='/assets/effects/adaptive-shell.webp';
export const ADAPTIVE_SHELL_CELL=192;
const LOOP=[2,3,4,3] as const;
type Body={x:number;y:number;w:number;h:number;hp:number;adaptiveShell?:AdaptiveShellState};

// Use the actual defense buff, never a second independently armed effect.
// Form briefly, then pulse in place until combat ends.
export function sampleAdaptiveShell(body:Body,active:boolean,time:number){
 const state=body.adaptiveShell;
 if(!active||!state||body.hp<=0||state.remaining<=0)return null;
 const age=Math.max(0,time-state.armedAt-ADAPTIVE_CHARGE_SECONDS);
 const frame=age<.2?Math.min(1,Math.floor(age*10+1e-8)):
   state.remaining<.18?5:LOOP[Math.floor((age-.2)*7+1e-8)%LOOP.length];
 const w=Math.max(body.w*2.12,body.h*1.3),h=body.h*1.17;
 return {frame,x:body.x+body.w/2-w/2,y:body.y+body.h*.49-h/2,w,h,alpha:.82*Math.min(1,state.remaining/.18)};
}

export function drawAdaptiveShell(ctx:CanvasRenderingContext2D,body:Body,active:boolean,time:number){
 const p=sampleAdaptiveShell(body,active,time);if(!p)return;
 const img=typeof Image==='undefined'?null:getCachedImage(ADAPTIVE_SHELL_SRC);if(!img)return;
 const cell=ADAPTIVE_SHELL_CELL;
 ctx.save();ctx.globalAlpha*=p.alpha;
 ctx.drawImage(img,p.frame%3*cell,Math.floor(p.frame/3)*cell,cell,cell,p.x,p.y,p.w,p.h);
 ctx.restore();
}
