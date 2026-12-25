import type { RegionDef } from '../types';
import type { GameEngineContext } from './context';
import { REGIONS } from '../worldData';
import { TEMPLE_GATE_X } from './windTemple';
import { bridgeArenaBounds } from './bridgeBossPhases';

type Body = { x: number; y: number; w: number; h: number };
const EPS = 1e-6;

/** One-way platforms are deliberately permeable from the side/below. Solid walls are not. */
export function intersectsSolidTerrain(region: RegionDef, body: Body): boolean {
  return region.platforms.some(wall => !wall.oneWay &&
    body.x + body.w > wall.x + EPS && body.x < wall.x + wall.w - EPS &&
    body.y + body.h > wall.y + EPS && body.y < wall.y + wall.h - EPS);
}

function bounds(ctx: GameEngineContext, body: Body, margin: number, enforceGate: boolean) {
  const region = REGIONS[ctx.save.currentRegion];
  const arena = bridgeArenaBounds(ctx.bridgeAssist);
  let min = Math.max(margin, arena?.left ?? margin);
  let max = Math.min(region.width - body.w - margin, (arena?.right ?? region.width) - body.w);
  if (enforceGate && region.id === 'ionia_wind_temple' && !ctx.save.templeBellsSolved && ctx.templeBellStep !== 3) {
    const gate = TEMPLE_GATE_X - 50;
    if (body.x + body.w <= gate + EPS) max = Math.min(max, gate - body.w);
  }
  return { min, max: Math.max(min,max) };
}

/** Sweep a horizontal skill movement against the first solid wall, map edge and locked temple gate.
 * Apply from the actual position each tick, not from an imaginary destination. */
export function limitSkillTravelX(ctx: GameEngineContext, body: Body, desiredX: number, margin = 12, enforceGate = true): number {
  const region = REGIONS[ctx.save.currentRegion];
  const { min, max } = bounds(ctx, body, margin, enforceGate);
  return limitSolidHorizontalTravel(region,body,Math.max(min, Math.min(max, desiredX)));
}
/** Pure side collision used by both real movement and approach simulation. */
export function limitSolidHorizontalTravel(region:RegionDef,body:Body,desiredX:number):number {
  let next=desiredX;
  for (const wall of region.platforms) {
    if (wall.oneWay || body.y + body.h <= wall.y + EPS || body.y >= wall.y + wall.h - EPS) continue;
    if (next > body.x && body.x + body.w <= wall.x + EPS && next + body.w > wall.x) next = wall.x - body.w;
    if (next < body.x && body.x >= wall.x + wall.w - EPS && next < wall.x + wall.w) next = wall.x + wall.w;
  }
  return next;
}

/** Find a real, unobstructed footing close to the desired position, including one-way tops.
 * Uses full hitbox width; prefers nearby platforms and the requested elevation. */
export function findSkillFooting(ctx: GameEngineContext, body: Body, desiredX: number, desiredFoot: number, enforceGate = true): { x: number; y: number } | undefined {
  const region = REGIONS[ctx.save.currentRegion];
  const {min,max} = bounds(ctx,body,12,enforceGate);
  let best: {x:number;y:number;score:number} | undefined;
  for (const floor of region.platforms) {
    const left = Math.max(min,floor.x), right = Math.min(max,floor.x + floor.w - body.w);
    if (left > right || floor.y < body.h || floor.y > region.height) continue;
    // Include the nearest point and edge candidates if another wall overlaps the preferred position.
    const nearest = Math.max(left,Math.min(right,desiredX));
    for (const x of [nearest,left,right]) {
      const candidate = {x,y:floor.y-body.h,w:body.w,h:body.h};
      if (intersectsSolidTerrain(region,candidate)) continue;
      const score = Math.abs(x-desiredX) + Math.abs(floor.y-desiredFoot)*1.25;
      if (!best || score < best.score) best={x,y:candidate.y,score};
    }
  }
  return best && {x:best.x,y:best.y};
}

/** Teleports may fly through terrain visually but must finish outside solid material.
 * Preserve a valid airborne destination (Yone E anchor) rather than snap every recall to ground. */
export function safeSkillDestination(ctx: GameEngineContext, body: Body, x: number, y: number, grounded = false, enforceGate = true): { x:number;y:number } {
  const region = REGIONS[ctx.save.currentRegion];
  const {min,max} = bounds(ctx,body,12,enforceGate);
  const clamped = Math.max(min, Math.min(max,x));
  const point = {x:clamped,y,w:body.w,h:body.h};
  if (!grounded && Number.isFinite(y) && y+body.h<=region.height && !intersectsSolidTerrain(region,point)) return {x:clamped,y};
  return findSkillFooting(ctx,body,clamped,y+body.h,enforceGate) ??
    findSkillFooting(ctx,body,region.spawnX,region.spawnY,enforceGate) ?? {x:body.x,y:body.y};
}

/** Sweep a skill along an arbitrary 2D vector. Sample in small world-space
 * increments to prevent crossing a solid floor, side or locked portal;
 * one-way tops remain permeable to a directional dash. */
export function sweepSkillTravel(ctx:GameEngineContext, body:Body, desiredX:number, desiredY:number,
  target?:Body, margin=20, enforceGate=true):{x:number;y:number;contact:boolean}{
  const region=REGIONS[ctx.save.currentRegion];
  const {min,max}=bounds(ctx,body,margin,enforceGate);
  const x=Math.max(min,Math.min(max,desiredX));
  const y=Math.max(0,Math.min(region.height-body.h,desiredY));
  const dx=x-body.x,dy=y-body.y;
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3));
  let lastX=body.x,lastY=body.y;
  const touches=(xx:number,yy:number)=>!!target&&xx+body.w>=target.x&&xx<=target.x+target.w&&yy+body.h>=target.y&&yy<=target.y+target.h;
  let contact=touches(lastX,lastY);
  for(let i=1;i<=steps;i++){
    const nextX=body.x+dx*i/steps,nextY=body.y+dy*i/steps;
    const point={...body,x:nextX,y:nextY};
    if(intersectsSolidTerrain(region,point))break;
    lastX=nextX;lastY=nextY;contact ||= touches(lastX,lastY);
  }
  return {x:lastX,y:lastY,contact};
}

/** A targeted dash may pass through ordinary terrain, but must touch its
 * target and end in a valid hitbox. Locked progression gates stay solid. */
export function phaseTargetedSkillTravel(ctx:GameEngineContext,body:Body,desiredX:number,desiredY:number,
  target:Body,margin=20,enforceGate=true):{x:number;y:number;contact:boolean}{
  const region=REGIONS[ctx.save.currentRegion];
  const {min,max}=bounds(ctx,body,margin,enforceGate);
  if(enforceGate&&region.id==='ionia_wind_temple'&&!ctx.save.templeBellsSolved&&ctx.templeBellStep!==3
    && body.x+body.w<=TEMPLE_GATE_X-50+EPS && target.x+target.w/2>TEMPLE_GATE_X-50){
    return sweepSkillTravel(ctx,body,desiredX,desiredY,undefined,margin,enforceGate);
  }
  const x=Math.max(min,Math.min(max,desiredX));
  const y=Math.max(0,Math.min(region.height-body.h,desiredY));
  const dx=x-body.x,dy=y-body.y,steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3));
  const touches=(xx:number,yy:number)=>xx+body.w>=target.x&&xx<=target.x+target.w&&yy+body.h>=target.y&&yy<=target.y+target.h;
  let contact=false;
  let safe:{x:number;y:number;contact:boolean}|undefined;
  for(let i=0;i<=steps;i++){
    const xx=body.x+dx*i/steps,yy=body.y+dy*i/steps;
    contact ||= touches(xx,yy);
    if(contact&&xx>=min-EPS&&xx<=max+EPS&&yy>=0&&yy+body.h<=region.height+EPS
      && !intersectsSolidTerrain(region,{...body,x:xx,y:yy})){
      safe={x:xx,y:yy,contact:true};
    }
  }
  // No legal landing on/after contact: do not phase into terrain or award a
  // hit from a remote fallback position. Use the ordinary collision sweep.
  return safe ?? sweepSkillTravel(ctx,body,desiredX,desiredY,target,margin,enforceGate);
}
