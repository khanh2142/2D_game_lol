import {vowDebtRemaining,type VowDebtHolder} from './knightsVow';
import {getCachedImage} from './imageCache';

export const VOW_RAIN_SRC='/assets/effects/knights-vow-rain.webp';
export const VOW_RAIN_CELL={width:144,height:174,groundY:159} as const;
type Body=VowDebtHolder&{x:number;y:number;w:number;h:number;hp:number};

// Follow actual outstanding debt, including after unequip; no duplicate timer
// or separate particles. One shared atlas and one draw per affected wearer.
export function sampleVowRain(body:Body,time:number){
 if(body.hp<=0||!body.vowDebt?.length||vowDebtRemaining(body)<=0)return null;
 const cell=VOW_RAIN_CELL,scale=Math.max(84,Math.min(136,body.h*1.85))/cell.height;
 const frame=Math.floor(Math.max(0,time)*10+1e-8)%6;
 return {frame,x:body.x+body.w/2-cell.width*scale/2,y:body.y+body.h-cell.groundY*scale,
  w:cell.width*scale,h:cell.height*scale,alpha:.95};
}

export function drawVowRain(ctx:CanvasRenderingContext2D,body:Body,time:number){
 const p=sampleVowRain(body,time);if(!p)return;
 const img=typeof Image==='undefined'?null:getCachedImage(VOW_RAIN_SRC);
 if(!img)return;
 const {width,height}=VOW_RAIN_CELL;
 ctx.save();ctx.globalAlpha*=p.alpha;ctx.globalCompositeOperation='screen';
 ctx.drawImage(img,p.frame%3*width,Math.floor(p.frame/3)*height,width,height,p.x,p.y,p.w,p.h);
 ctx.restore();
}
