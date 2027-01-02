import type {GameEngineContext} from '../systems/context';
import {REGIONS} from '../worldData';
import {intersectsSolidTerrain,sweepSkillTravel} from '../systems/skillTerrain';
import {ZAAHEN_R_RISE,ZAAHEN_R_HOVER_END,ZAAHEN_R_MIN_FALL,ZAAHEN_R_VISUAL_HEIGHT} from './zaahenTiming';

type Body={x:number;y:number;w:number;h:number;facing:1|-1;vx:number;vy:number;onGround:boolean};
export const ZAAHEN_R_RANGE=110;
type Target=Pick<Body,'x'|'y'|'w'|'h'>;
export function zaahenRTargetInReach(a:Target,b:Target){return Math.hypot(b.x+b.w/2-a.x-a.w/2,b.y+b.h/2-a.y-a.h/2)<=ZAAHEN_R_RANGE+1e-8;}
export interface ZaahenRFlight {fromX:number;fromY:number;apexX:number;apexY:number;landY:number;duration:number}
export function planZaahenRFlight(ctx:GameEngineContext,b:Body,target?:Target):ZaahenRFlight|undefined{
 const region=REGIONS[ctx.save.currentRegion];
 const plan=(x:number,y=b.y-ZAAHEN_R_VISUAL_HEIGHT,exact=false)=>{
  const apex=sweepSkillTravel(ctx,b,x,y,undefined,12);
  if(exact&&(Math.abs(apex.x-x)>.01||Math.abs(apex.y-Math.max(0,y))>.01))return undefined;
  const floors=region.platforms.filter(f=>f.y>=apex.y+b.h-1e-6&&apex.x+b.w>f.x+(f.oneWay?4:0)&&apex.x<f.x+f.w-(f.oneWay?4:0))
    .sort((a,b)=>a.y-b.y);
  const floor=floors.find(f=>!intersectsSolidTerrain(region,{x:apex.x,y:f.y-b.h,w:b.w,h:b.h}));
  if(!floor)return undefined;
  const landY=floor.y-b.h;
  return {fromX:b.x,fromY:b.y,apexX:apex.x,apexY:apex.y,landY,duration:ZAAHEN_R_HOVER_END+Math.max(ZAAHEN_R_MIN_FALL,(landY-apex.y)/1900)};
 };
 if(target&&zaahenRTargetInReach(b,target)){
  const x=target.x+target.w/2-b.w/2,y=Math.min(b.y-ZAAHEN_R_VISUAL_HEIGHT,target.y-b.h-4);
  const aimed=plan(x,y,true);if(aimed)return aimed;
 }
 return plan(b.x+b.facing*ZAAHEN_R_RANGE)??plan(b.x);
}
/** Own the physical trajectory while airborne; normal physics resumes on the landing tick. */
export function advanceZaahenRFlight(b:Body,flight:ZaahenRFlight,elapsed:number){
 if(elapsed>=flight.duration-1e-8){b.x=flight.apexX;b.y=flight.landY;b.vx=b.vy=0;b.onGround=true;return true;}
 if(elapsed<ZAAHEN_R_RISE){
  const p=Math.sin(Math.max(0,elapsed)/ZAAHEN_R_RISE*Math.PI/2);
  b.x=flight.fromX+(flight.apexX-flight.fromX)*p;b.y=flight.fromY+(flight.apexY-flight.fromY)*p;
 }else if(elapsed<ZAAHEN_R_HOVER_END){b.x=flight.apexX;b.y=flight.apexY;}
 else{const p=(elapsed-ZAAHEN_R_HOVER_END)/(flight.duration-ZAAHEN_R_HOVER_END);b.x=flight.apexX;b.y=flight.apexY+(flight.landY-flight.apexY)*p*p;}
 b.vx=b.vy=0;b.onGround=false;return false;
}
