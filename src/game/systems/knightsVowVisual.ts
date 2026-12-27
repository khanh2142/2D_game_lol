import {vowDebtRemaining,type VowDebtHolder} from './knightsVow';
import {getCachedImage} from './imageCache';

export const VOW_RAIN_SRC='/assets/effects/knights-vow-rain.webp';
export const VOW_RAIN_CELL={width:144,height:174} as const;
type Body=VowDebtHolder&{x:number;y:number;w:number;h:number;hp:number};

// Follow actual outstanding debt, including after unequip; no duplicate timer
// or separate particles. One shared atlas and one draw per affected wearer.
export function sampleVowRain(body:Body,time:number){
 if(body.hp<=0||!body.vowDebt?.length||vowDebtRemaining(body)<=0)return null;
 // Constrain the full sprite cell to the torso's hitbox, not the arms or surrounding world.
 const w=body.w*.86,h=body.h;
 const frame=Math.floor(Math.max(0,time)*10+1e-8)%6;
 return {frame,x:body.x+(body.w-w)/2,y:body.y,w,h,alpha:.95};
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
