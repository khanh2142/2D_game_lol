import {mercurialImmune} from './mercurialState';
import type { GameEngineContext } from './context';
import { limitSkillTravelX } from './skillTerrain';
import { getWalkableSpanAt } from './terrainAwareness';
import { REGIONS } from '../worldData';

export interface KnockbackMotion { toX:number; remaining:number }
type Body={x:number;y:number;w:number;h:number;vx:number;onGround:boolean;knockbackMotion?:KnockbackMotion};
const cx=(b:Body)=>b.x+b.w/2;
/** Plan a safe outward landing; obstacles/edges are allowed to shorten the throw. */
export function beginRadialKnockback(ctx:GameEngineContext,holder:Body&{facing:1|-1},target:Body,radius:number,seconds:number):void {
 if(mercurialImmune(target,ctx.time))return;
 const direction=Math.sign(cx(target)-cx(holder))||holder.facing;
 const goal=cx(holder)+direction*(radius+target.w/2+8)-target.w/2;
 let end=limitSkillTravelX(ctx,target,goal);
 const span=target.onGround?getWalkableSpanAt(REGIONS[ctx.save.currentRegion],cx(target),target.y+target.h,target.w):null;
 if(span)end=Math.max(span.minCenter-target.w/2,Math.min(span.maxCenter-target.w/2,end));
 // If already obstructed, do not pull the target back toward the caster.
 if((end-target.x)*direction<0)end=target.x;
 target.vx=0;
 target.knockbackMotion={toX:end,remaining:seconds};
}
/** Time-based ease-out, not a teleport or walking velocity (slows cannot shorten the throw). */
export function advanceKnockback(ctx:GameEngineContext,body:Body,dt:number):boolean {
 const motion=body.knockbackMotion;if(!motion)return false;
 const t=Math.min(1,Math.max(0,dt)/Math.max(1e-8,motion.remaining));
 const next=body.x+(motion.toX-body.x)*(1-(1-t)*(1-t));
 const safe=limitSkillTravelX(ctx,body,next);
 body.x=safe;body.vx=0;motion.remaining=Math.max(0,motion.remaining-dt);
 if(Math.abs(safe-next)>1e-6||motion.remaining<=1e-8)body.knockbackMotion=undefined;
 return true;
}
