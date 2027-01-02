import {drawZaahenVfx,prewarmZaahenVfx,sampleZaahenVfx} from './zaahenVfx';
import {ZAAHEN_BODY_SCALE} from './championBody';
import {ZAAHEN_SKILL_TIMING,zaahenSkillFrame,zaahenQStrikeFrame,zaahenRVisualLift} from './zaahenTiming';
import {getCachedImage} from '../systems/imageCache';
import {ZAAHEN_MAX_STACKS,ZAAHEN_REVIVE_DURATION,type ZaahenState} from './zaahenCombat';
export const ZAAHEN_IDLE={src:'/assets/zaahen/idle.webp',w:224,h:240,cols:3,frames:6} as const;
export const ZAAHEN_SPRITES={
 idle:{...ZAAHEN_IDLE,pivots:[236,236,236,236,236,236]},
 attack1:{src:'/assets/zaahen/attack1.webp',w:224,h:240,cols:3,frames:6,pivots:[236,236,236,236,236,236]},
 attack2:{src:'/assets/zaahen/attack2.webp',w:224,h:240,cols:3,frames:6,pivots:[236,236,236,236,236,236]},
 run:{src:'/assets/zaahen/run.webp',w:320,h:256,cols:3,frames:6,pivots:[236,236,236,236,236,236]},
 jump:{src:'/assets/zaahen/jump.webp',w:256,h:288,cols:3,frames:6,pivots:[267,252,231,215,250,267]},
 die:{src:'/assets/zaahen/die.webp',w:256,h:240,cols:3,frames:6,pivots:[236,236,236,236,236,236]},
 hurt:{src:'/assets/zaahen/hurt.webp',w:224,h:240,cols:3,frames:6,pivots:[236,236,236,236,236,236]},
 q:{src:'/assets/zaahen/q.webp',w:320,h:320,cols:4,frames:8,pivots:[284,284,284,284,284,284,284,284]},
 w:{src:'/assets/zaahen/w.webp',w:320,h:320,cols:4,frames:8,pivots:[284,284,284,284,284,284,284,284]},
 e:{src:'/assets/zaahen/e.webp',w:320,h:320,cols:4,frames:8,pivots:[284,284,284,284,284,284,284,284]},
 r:{src:'/assets/zaahen/r.webp',w:320,h:320,cols:4,frames:8,pivots:[284,284,284,284,284,284,284,284]},
} as const;
type Pose=keyof typeof ZAAHEN_SPRITES;
type Body={x:number;y:number;w:number;h:number;facing:1|-1;defeatTimer:number;vx:number;vy?:number;onGround:boolean};
type Visual={zaahen?:ZaahenState;actionTimer:number;actionDuration:number;actionKind:string;hurtAnimTimer?:number};
const frame=(progress:number)=>Math.max(0,Math.min(5,Math.floor(progress*6)));
export function selectZaahenPose(b:Body,v:Visual,time:number):{pose:Pose;frame:number}{
 if((v.zaahen?.reviving??0)>0)return {pose:'die',frame:5-frame(1-(v.zaahen?.reviving??0)/ZAAHEN_REVIVE_DURATION)};
 if(b.defeatTimer>0)return {pose:'die',frame:frame(b.defeatTimer/.8)};
 if((v.hurtAnimTimer??0)>0&&!(v.actionTimer>0&&(v.actionKind==='w'||v.actionKind==='e'||v.actionKind==='r'||(v.actionKind==='basic'&&v.zaahen?.qVisualStrike))))return {pose:'hurt',frame:frame(1-v.hurtAnimTimer!/.36)};
 if(v.actionTimer>0){
  const elapsed=Math.max(0,v.actionDuration-v.actionTimer),progress=elapsed/Math.max(.001,v.actionDuration);
  if(v.actionKind==='w'||v.actionKind==='e'||v.actionKind==='r')return {pose:v.actionKind,frame:zaahenSkillFrame(v.actionKind,elapsed,v.actionKind==='r'?v.actionDuration-ZAAHEN_SKILL_TIMING.r.recovery:undefined)};
  if(v.actionKind==='basic'){
   const strike=v.zaahen?.qVisualStrike;
   if(strike)return {pose:'q',frame:zaahenQStrikeFrame(strike,progress)};
   return {pose:v.zaahen?.basicVariant===1?'attack2':'attack1',frame:frame(progress)};
  }
 }
 if((v.hurtAnimTimer??0)>0)return {pose:'hurt',frame:frame(1-v.hurtAnimTimer!/.36)};
 if(!b.onGround){const vy=b.vy??0;return {pose:'jump',frame:vy<-550?0:vy<-280?1:vy<-80?2:vy<85?3:vy<350?4:5};}
 if(Math.abs(b.vx)>22)return {pose:'run',frame:Math.floor(Math.max(0,time)*10)%6};
 return {pose:'idle',frame:Math.floor(Math.max(0,time)*6)%6};
}
export function drawZaahenModel(ctx:CanvasRenderingContext2D,b:Body,v:Visual,time:number){
 prewarmZaahenVfx(time);
 const vfx=sampleZaahenVfx(b,v);
 if(vfx?.skill==='r')drawZaahenVfx(ctx,vfx);

 let choice=selectZaahenPose(b,v,time),def=ZAAHEN_SPRITES[choice.pose],image=getCachedImage(def.src);
 if(!image){choice={pose:'idle',frame:Math.floor(Math.max(0,time)*6)%6};def=ZAAHEN_SPRITES.idle;image=getCachedImage(def.src);}
 if(!image)return;const index=choice.frame,scale=106/240*ZAAHEN_BODY_SCALE;
 const lift=choice.pose==='r'&&!v.zaahen?.pending?.flight?zaahenRVisualLift(v.actionDuration-v.actionTimer):0;
 ctx.save();ctx.translate(b.x+b.w/2,b.y+b.h-lift);ctx.scale(b.facing,1);
 if((v.zaahen?.reviving??0)>0){ctx.globalAlpha*=.85+.1*Math.sin(time*20);ctx.shadowColor='#fbbf24';ctx.shadowBlur=15;}
 else if(b.defeatTimer>0){ctx.globalAlpha*=Math.max(0,1-Math.max(0,b.defeatTimer-.8)/1.2);}
 else if((v.zaahen?.stacks??0)>=ZAAHEN_MAX_STACKS){ctx.shadowColor='#ef4444';ctx.shadowBlur=9;}
 ctx.drawImage(image,index%def.cols*def.w,Math.floor(index/def.cols)*def.h,def.w,def.h,-def.w/2*scale,-def.pivots[index]*scale,def.w*scale,def.h*scale);
 ctx.restore();
 if(vfx&&vfx.skill!=='r')drawZaahenVfx(ctx,vfx);
}
