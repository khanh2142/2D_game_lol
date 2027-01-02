import type {GameEngineContext} from '../systems/context';
import {sweepSkillTravel} from '../systems/skillTerrain';
import {REGIONS} from '../worldData';
import {XIN_E_TIMING,xinEDashProgress} from './xinzhaoTiming';
type Body={x:number;y:number;w:number;h:number;facing:1|-1};
type MovingBody=Body&{vx:number;vy:number;onGround:boolean};
export interface XinEDashPath {startX:number;startY:number;dest:number;destY:number;facing:1|-1;targetUid?:number}
const center=(b:Body)=>({x:b.x+b.w/2,y:b.y+b.h/2});
export const XIN_E_RANGE=260,XIN_E_MARKED_RANGE=430;
/** Stop in melee range along the target ray, or travel full ordinary reach on a free cast. */
export function planXinEDash(ctx:GameEngineContext,body:Body,target?:Body):XinEDashPath|undefined{
 const start=center(body),t=target?center(target):undefined;
 const dx=t?t.x-start.x:body.facing*XIN_E_RANGE,dy=t?t.y-start.y:0;
 const distance=Math.hypot(dx,dy),facing:1|-1=dx===0?body.facing:dx>0?1:-1;
 const length=t?Math.max(0,distance-48):XIN_E_RANGE;
 const desiredX=body.x+(distance?dx/distance*length:0),desiredY=body.y+(distance?dy/distance*length:0);
 const end=sweepSkillTravel(ctx,body,desiredX,desiredY,undefined,12);
 // Targeted casts cannot be spent on a foe blocked by solid terrain or locked progression.
 if(t&&(Math.hypot(end.x-desiredX,end.y-desiredY)>12||Math.hypot(end.x+body.w/2-t.x,end.y+body.h/2-t.y)>105))return;
 return {startX:body.x,startY:body.y,dest:end.x,destY:end.y,facing};
}
export function advanceXinEDash(ctx:GameEngineContext,body:MovingBody,path:XinEDashPath,remaining:number,dt:number):void{
 const progress=xinEDashProgress(1-Math.max(0,remaining-dt)/XIN_E_TIMING.travel);
 const x=path.startX+(path.dest-path.startX)*progress,y=path.startY+(path.destY-path.startY)*progress;
 const end=sweepSkillTravel(ctx,body,x,y,undefined,12);
 body.vx=dt>0?(end.x-body.x)/dt:0;body.vy=0;body.x=end.x;body.y=end.y;
 body.onGround=REGIONS[ctx.save.currentRegion].platforms.some(f=>Math.abs(f.y-(body.y+body.h))<=.001&&body.x+body.w>f.x&&body.x<f.x+f.w);
 if(remaining<=dt+1e-8)body.vx=0;
}
