import {PILTOVER_LIFT} from '../campaign/piltover';
import type {RegionId} from '../types';
import type { GameEngineContext } from './context';

export const FALLS_REGION='ionia_spirit_falls';
export const FALLS_QUEST='q_ionia_spirit_falls';
export const FALLS_ROPE={x:755,topY:465,lowY:700};
export const FALLS_GROTTO={left:1220,right:1810,floor:765};
export const FALLS_MARKER_X=2075;
const CLIMB_SECONDS=1.45;

export type FallsClimb={fromX:number;fromY:number;toY:number;age:number;liftX?:number;seconds?:number;swing?:{region:RegionId;id:string;toX:number}};

export function nearFallsRope(ctx:GameEngineContext):'up'|'down'|undefined {
  const p=ctx.player,lift=ctx.save.currentRegion==='piltover_academy',rope=lift?PILTOVER_LIFT:FALLS_ROPE,gap=Math.abs(p.x+p.w/2-rope.x);
  if((ctx.save.currentRegion!==FALLS_REGION&&!lift) || ctx.fallsClimb || !p.onGround || p.hp<=0 || gap>72) return;
  const foot=p.y+p.h;
  if(Math.abs(foot-rope.lowY)<8) return 'up';
  if(Math.abs(foot-rope.topY)<8) return 'down';
}

export function nearFallsMarker(ctx:GameEngineContext):boolean {
  const p=ctx.player;
  return ctx.save.currentRegion===FALLS_REGION && Math.abs(p.x+p.w/2-FALLS_MARKER_X)<88 &&
    Math.abs(p.y+p.h-FALLS_GROTTO.floor)<48 && p.hp>0;
}

export function startFallsClimb(ctx:GameEngineContext,direction:'up'|'down'):boolean {
  const p=ctx.player;
  if(nearFallsRope(ctx)!==direction || p.dashingTimer>0 || p.ultTimer>0 || ctx.yone.action ||
      ctx.duelKnockup>0 || ctx.duelStunnedUntilLanding || (ctx.duelStunTimer??0)>0 || (ctx.duelRoot??0)>0) return false;
  const lift=ctx.save.currentRegion==='piltover_academy',rope=lift?PILTOVER_LIFT:FALLS_ROPE;
  ctx.fallsClimb={fromX:p.x,fromY:p.y,toY:(direction==='up'?rope.topY:rope.lowY)-p.h,age:0,...(lift?{liftX:rope.x,seconds:1.75}:{})};
  p.vx=p.vy=0;
  p.onGround=false;
  return true;
}

export function advanceFallsClimb(ctx:GameEngineContext,dt:number):boolean {
  const climb=ctx.fallsClimb,p=ctx.player;
  if(!climb) return false;
  if (ctx.save.currentRegion!==(climb.swing?.region??(climb.liftX===undefined?FALLS_REGION:'piltover_academy')) || p.hp<=0 || ctx.duelKnockup>0 || ctx.duelStunnedUntilLanding || (ctx.duelStunTimer??0)>0) {
    ctx.fallsClimb=undefined;
    return false;
  }
  const seconds=climb.seconds??CLIMB_SECONDS;
  climb.age=Math.min(seconds,climb.age+dt);
  const f=climb.age/seconds;
  const t=f*f*(3-2*f);
  if(climb.swing){p.x=climb.fromX+(climb.swing.toX-climb.fromX)*t;p.y=climb.fromY+(climb.toY-climb.fromY)*t-Math.sin(Math.PI*f)*100;}
  else{p.x=climb.fromX+((climb.liftX??FALLS_ROPE.x)-p.w/2-climb.fromX)*Math.min(1,f*5);p.y=climb.fromY+(climb.toY-climb.fromY)*t;}
  p.vx=p.vy=0;
  p.onGround=false;
  if(f>=1) {
    p.y=climb.toY;p.onGround=true;p.jumpsLeft=2;
    ctx.fallsClimb=undefined;
  }
  return true;
}
