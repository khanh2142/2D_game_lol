import type {XinState} from './xinzhaoCombat';
import {getCachedImage} from '../systems/imageCache';
export const XIN_SPRITES={
 idle:{src:'/assets/xinzhao/idle.webp',frames:16,cols:4,w:416,h:240},
 run:{src:'/assets/xinzhao/run.webp',frames:6,cols:6,w:416,h:240},
 jump:{src:'/assets/xinzhao/jump.webp',frames:5,cols:5,w:416,h:240},
 basic:{src:'/assets/xinzhao/basic.webp',frames:6,cols:6,w:416,h:240},
 hurt:{src:'/assets/xinzhao/hurt.webp',frames:4,cols:4,w:416,h:240},
 defeat:{src:'/assets/xinzhao/death.webp',frames:5,cols:5,w:416,h:240},
} as const;
type Body={onGround:boolean;vx:number;vy?:number;hitFlashTimer:number;defeatTimer:number;facing:1|-1; x:number;y:number;w:number;h:number};
type Visual={actionKind:string;actionTimer:number;actionDuration:number;hurtAnimTimer:number;xin?:XinState};
const frame=(n:number,t:number)=>Math.min(n-1,Math.max(0,Math.floor(n*t)));
export function selectXinPose(b:Body,v:Visual,time:number):{pose:keyof typeof XIN_SPRITES;frame:number}{
 if(b.defeatTimer>0)return {pose:'defeat',frame:frame(5,b.defeatTimer/.72)};
 if(v.hurtAnimTimer>0)return {pose:'hurt',frame:frame(4,1-v.hurtAnimTimer/.36)};
 if(v.actionTimer>0&&['basic','q','w','r'].includes(v.actionKind))return {pose:'basic',frame:frame(6,1-v.actionTimer/Math.max(.001,v.actionDuration))};
 if(v.actionTimer>0&&v.actionKind==='e')return {pose:'run',frame:frame(6,1-v.actionTimer/Math.max(.001,v.actionDuration))};
 if(!b.onGround){const vy=b.vy??0;return {pose:'jump',frame:vy< -550?0:vy< -250?1:vy< -70?2:vy<100?3:4};}
 if(Math.abs(b.vx)>22)return {pose:'run',frame:Math.floor(Math.max(0,time)*12)%6};
 return {pose:'idle',frame:Math.floor(Math.max(0,time)*10)%XIN_SPRITES.idle.frames};
}
let last=-Infinity;
export function drawXinModel(ctx:CanvasRenderingContext2D,b:Body,v:Visual,time:number){
 if(time<last||time-last>=2){last=time;for(const def of Object.values(XIN_SPRITES))getCachedImage(def.src);}
 const p=selectXinPose(b,v,time);let def=XIN_SPRITES[p.pose],im=getCachedImage(def.src),i=p.frame;
 if(!im){def=XIN_SPRITES.idle;im=getCachedImage(def.src);i=0;}
 const x=b.x+b.w/2,y=b.y+b.h;
 if(b.defeatTimer<=0&&(v.xin?.rRemaining??0)>0){
  // Render the actual world-space damage immunity boundary, not a larger decorative dome.
  ctx.save();ctx.translate(x,b.y+b.h/2);
  ctx.strokeStyle='rgba(255,211,111,.8)';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,150,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle='rgba(253,230,138,.045)';ctx.fill();ctx.restore();
 }
 if(im?.complete&&im.naturalWidth){
  ctx.save();ctx.translate(x,y);ctx.scale(b.facing,1);const h=98,w=h*def.w/def.h;
  ctx.drawImage(im,(i%def.cols)*def.w,Math.floor(i/def.cols)*def.h,def.w,def.h,-w/2,-h+3,w,h);ctx.restore();
 }
}
