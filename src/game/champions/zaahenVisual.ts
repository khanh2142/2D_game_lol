import {getCachedImage} from '../systems/imageCache';
import {ZAAHEN_MAX_STACKS,type ZaahenState} from './zaahenCombat';
export const ZAAHEN_IDLE={src:'/assets/zaahen/idle.webp',w:224,h:240,cols:3,frames:6} as const;
export const ZAAHEN_SPRITES={
 idle:{...ZAAHEN_IDLE,pivots:[236,236,236,236,236,236]},
 attack1:{src:'/assets/zaahen/attack1.webp',w:224,h:240,cols:3,frames:6,pivots:[236,236,236,236,236,236]},
 attack2:{src:'/assets/zaahen/attack2.webp',w:224,h:240,cols:3,frames:6,pivots:[236,236,236,236,236,236]},
 run:{src:'/assets/zaahen/run.webp',w:224,h:240,cols:3,frames:6,pivots:[236,236,236,236,236,236]},
 jump:{src:'/assets/zaahen/jump.webp',w:224,h:272,cols:3,frames:6,pivots:[267,252,231,215,250,267]},
 die:{src:'/assets/zaahen/die.webp',w:256,h:240,cols:3,frames:6,pivots:[236,236,236,236,236,236]},
 hurt:{src:'/assets/zaahen/hurt.webp',w:224,h:240,cols:3,frames:6,pivots:[236,236,236,236,236,236]},
} as const;
type Pose=keyof typeof ZAAHEN_SPRITES;
type Body={x:number;y:number;w:number;h:number;facing:1|-1;defeatTimer:number;vx:number;vy?:number;onGround:boolean};
type Visual={zaahen?:ZaahenState;actionTimer:number;actionDuration:number;actionKind:string;hurtAnimTimer?:number};
const frame=(progress:number)=>Math.max(0,Math.min(5,Math.floor(progress*6)));
export function selectZaahenPose(b:Body,v:Visual,time:number):{pose:Pose;frame:number}{
 if(b.defeatTimer>0)return {pose:'die',frame:frame(b.defeatTimer/.8)};
 if((v.zaahen?.reviving??0)>0)return {pose:'die',frame:frame((v.zaahen?.reviving??0)/1.25)};
 if((v.hurtAnimTimer??0)>0)return {pose:'hurt',frame:frame(1-v.hurtAnimTimer!/.36)};
 const task=v.zaahen?.pending;
 if(task?.kind==='r')return {pose:'jump',frame:frame(1-task.remaining/task.duration)};
 if(v.actionTimer>0&&v.actionKind==='basic')return {pose:v.zaahen?.basicVariant===1?'attack2':'attack1',frame:frame(1-v.actionTimer/Math.max(.001,v.actionDuration))};
 if(task?.kind==='e')return {pose:'run',frame:frame(1-task.remaining/task.duration)};
 if(!b.onGround){const vy=b.vy??0;return {pose:'jump',frame:vy<-550?0:vy<-280?1:vy<-80?2:vy<85?3:vy<350?4:5};}
 if(Math.abs(b.vx)>22)return {pose:'run',frame:Math.floor(Math.max(0,time)*10)%6};
 return {pose:'idle',frame:Math.floor(Math.max(0,time)*6)%6};
}
export function drawZaahenModel(ctx:CanvasRenderingContext2D,b:Body,v:Visual,time:number){
 const r=v.zaahen?.pending,lift=r?.kind==='r'?Math.sin(Math.PI*(1-r.remaining/r.duration))*32:0;
 let choice=selectZaahenPose(b,v,time),def=ZAAHEN_SPRITES[choice.pose],image=getCachedImage(def.src);
 if(!image){choice={pose:'idle',frame:Math.floor(Math.max(0,time)*6)%6};def=ZAAHEN_SPRITES.idle;image=getCachedImage(def.src);}
 if(!image)return;const index=choice.frame,scale=106/240;
 ctx.save();ctx.translate(b.x+b.w/2,b.y+b.h-lift);ctx.scale(b.facing,1);
 if(b.defeatTimer>0){ctx.globalAlpha*=Math.max(0,1-Math.max(0,b.defeatTimer-.8)/1.2);}
 else if((v.zaahen?.reviving??0)>0){ctx.globalAlpha*=.65+.2*Math.sin(time*20);ctx.shadowColor='#fbbf24';ctx.shadowBlur=15;}
 else if((v.zaahen?.stacks??0)>=ZAAHEN_MAX_STACKS){ctx.shadowColor='#ef4444';ctx.shadowBlur=9;}
 ctx.drawImage(image,index%def.cols*def.w,Math.floor(index/def.cols)*def.h,def.w,def.h,-def.w/2*scale,-def.pivots[index]*scale,def.w*scale,def.h*scale);
 ctx.restore();
}
