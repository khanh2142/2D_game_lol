import type {PlayerSaveData} from '../types';
import {isIoniaGearEquipped} from './ioniaGear';
import {getCachedImage} from './imageCache';

export const THORN_REACTION_SRC='/assets/effects/thorn-reaction.webp';
export const THORN_REACTION_CELL=192;
export const THORN_REACTION_SECONDS=.36;
export type ThornReaction={startedAt:number;item:'brambleVest'|'thornmail'};
type Carrier={hp:number;thornReaction?:ThornReaction};
type Body=Carrier&{x:number;y:number;w:number;h:number};

// Invoke only when a real incoming hit activates the existing wound passive.
// One short non-looping animation per wearer; rapid hits don't pin frame zero.
export function armThornReaction(body:Carrier,gear:PlayerSaveData['ioniaGear'],time:number):void{
 if(body.hp<=0)return;
 const item=isIoniaGearEquipped(gear,'thornmail')?'thornmail':isIoniaGearEquipped(gear,'brambleVest')?'brambleVest':undefined;
 if(!item)return;
 const old=body.thornReaction,age=time-(old?.startedAt??-Infinity);
 if(old?.item===item&&age>=0&&age<THORN_REACTION_SECONDS)return;
 body.thornReaction={startedAt:time,item};
}

export function sampleThornReaction(body:Body,time:number){
 const reaction=body.thornReaction;
 if(body.hp<=0||!reaction)return null;
 const age=time-reaction.startedAt;
 if(age<0||age>=THORN_REACTION_SECONDS)return null;
 const frame=Math.min(5,Math.floor(age/THORN_REACTION_SECONDS*6+1e-8));
 const full=reaction.item==='thornmail';
 const w=Math.max(body.w*2.7,body.h*1.45)*(full?1:.85);
 const h=body.h*1.45*(full?1:.86);
 return {frame,x:body.x+body.w/2-w/2,y:body.y+body.h*.48-h/2,w,h,alpha:(full?1:.72)*(frame===5?Math.max(0,(THORN_REACTION_SECONDS-age)/(THORN_REACTION_SECONDS/6)):1)};
}

export function drawThornReaction(ctx:CanvasRenderingContext2D,body:Body,time:number):void{
 const p=sampleThornReaction(body,time);
 if(!p)return;
 const img=typeof Image==='undefined'?null:getCachedImage(THORN_REACTION_SRC);
 if(!img)return;
 const cell=THORN_REACTION_CELL;
 ctx.save();ctx.globalAlpha*=p.alpha;
 ctx.drawImage(img,p.frame%3*cell,Math.floor(p.frame/3)*cell,cell,cell,p.x,p.y,p.w,p.h);
 ctx.restore();
}
