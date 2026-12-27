import {DESPAIR_RADIUS} from './unendingDespair';
import {getCachedImage} from './imageCache';

export const DESPAIR_PULSE_SRC='/assets/effects/despair-pulse.webp';
export const DESPAIR_PULSE_CELL={width:216,height:162,centerY:69,artRadius:101} as const;
export const DESPAIR_PULSE_SECONDS=.42;
type Body={x:number;y:number;w:number;h:number;hp:number;despairPulseAt?:number};

// One six-frame soul burst, following the wearer, only when a 4s pulse occurs.
// Its maximum horizontal reach shares the single combat-radius constant.
export function sampleDespairPulse(body:Body,equipped:boolean,time:number){
 if(!equipped||body.hp<=0||body.despairPulseAt===undefined)return null;
 const age=time-body.despairPulseAt;
 if(age<0||age>=DESPAIR_PULSE_SECONDS)return null;
 const frame=Math.min(5,Math.floor(age/DESPAIR_PULSE_SECONDS*6+1e-8));
 const cell=DESPAIR_PULSE_CELL,scale=DESPAIR_RADIUS/cell.artRadius;
 return {frame,radius:DESPAIR_RADIUS,x:body.x+body.w/2-cell.width*scale/2,y:body.y+body.h/2-cell.centerY*scale,
  w:cell.width*scale,h:cell.height*scale,alpha:frame===5?Math.max(0,(DESPAIR_PULSE_SECONDS-age)/(DESPAIR_PULSE_SECONDS/6)):1};
}

export function drawDespairPulse(ctx:CanvasRenderingContext2D,body:Body,equipped:boolean,time:number){
 const p=sampleDespairPulse(body,equipped,time);if(!p)return;
 const img=typeof Image==='undefined'?null:getCachedImage(DESPAIR_PULSE_SRC);
 if(!img)return;
 const {width,height}=DESPAIR_PULSE_CELL;
 ctx.save();ctx.globalAlpha*=p.alpha;
 ctx.drawImage(img,p.frame%3*width,Math.floor(p.frame/3)*height,width,height,p.x,p.y,p.w,p.h);ctx.restore();
}
