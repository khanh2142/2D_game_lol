export const IRELIA_Q_RANGE_X = 300;
export const IRELIA_Q_STOP_GAP = 5;
export const IRELIA_Q_MISS_DISTANCE = 180;

export const IRELIA_Q_KILL_HEAL_RATIO = 0.10;
export const IRELIA_Q_KILL_HEAL_CAP = 35;

export function healIreliaQKill(caster: { hp: number; maxHp: number }, damage: number,healScale=1): number {
  if (caster.hp <= 0 || damage <= 0) return 0;
  const heal = Math.max(0, Math.min(caster.maxHp - caster.hp, Math.round(Math.min(IRELIA_Q_KILL_HEAL_CAP,damage*IRELIA_Q_KILL_HEAL_RATIO)*healScale)));
  caster.hp += heal;
  return heal;
}

type Hitbox = { x: number; w: number };

/** Left edge at contact, on the far side of the target (for either facing). */
export function getIreliaQLandingX(caster: Hitbox, target: Hitbox, facing: 1 | -1): number {
  const dx = target.x + target.w / 2 - (caster.x + caster.w / 2);
  const approach = dx === 0 ? facing : Math.sign(dx);
  return approach > 0 ? target.x + target.w + IRELIA_Q_STOP_GAP : target.x - caster.w - IRELIA_Q_STOP_GAP;
}


export function getIreliaQFacingAtLanding(caster: Hitbox, target: Hitbox, travelFacing: 1 | -1): 1 | -1 {
  const dx = target.x + target.w / 2 - (caster.x + caster.w / 2);
  return dx === 0 ? travelFacing === 1 ? -1 : 1 : dx > 0 ? 1 : -1;
}

import type { GameEngineContext } from '../systems/context';
import { phaseTargetedSkillTravel } from '../systems/skillTerrain';
import { REGIONS } from '../worldData';
type QBody={x:number;y:number;w:number;h:number};
/** Q uses its existing 300px reach in every direction, measured center to center. */
export function ireliaQInRange(caster:QBody,target:QBody):boolean{
 const dx=target.x+target.w/2-caster.x-caster.w/2;
 const dy=Math.abs(target.y-caster.y)<1e-6||Math.abs(target.y+target.h-caster.y-caster.h)<1e-6?0:target.y+target.h/2-caster.y-caster.h/2;
 return Math.abs(dx)<=IRELIA_Q_RANGE_X && Math.hypot(dx,dy)<=IRELIA_Q_RANGE_X+.000001;
}
export function planIreliaQDash(ctx:GameEngineContext,caster:QBody,target:QBody,facing:1|-1,margin=30,enforceGate=true){
 const cx=caster.x+caster.w/2,cy=caster.y+caster.h/2;
 const tx=target.x+target.w/2,ty=target.y+target.h/2;
 const dx=tx-cx,dy=Math.abs(target.y-caster.y)<1e-6||Math.abs(target.y+target.h-caster.y-caster.h)<1e-6?0:ty-cy,d=Math.hypot(dx,dy);
 const ux=d>1e-6?dx/d:facing,uy=d>1e-6?dy/d:0;
 // Exit the target's expanded hitbox on the far side of the aim ray.
 // For level horizontal targets this equals the previous exact Q offset.
 const clearance=Math.min(Math.abs(ux)>1e-6?(caster.w/2+target.w/2+IRELIA_Q_STOP_GAP)/Math.abs(ux):Infinity,
   Math.abs(uy)>1e-6?(caster.h/2+target.h/2+IRELIA_Q_STOP_GAP)/Math.abs(uy):Infinity);
 const landed=phaseTargetedSkillTravel(ctx,caster,tx+ux*clearance-caster.w/2,(dy===0?caster.y:ty+uy*clearance-caster.h/2),target,margin,enforceGate);
 const travelFacing:1|-1=Math.abs(dx)>1e-6?(dx>0?1:-1):facing;
 const landingGap=tx-(landed.x+caster.w/2);
 const landingFacing:1|-1=Math.abs(landingGap)>1e-6?(landingGap>0?1:-1):travelFacing;
 const grounded=REGIONS[ctx.save.currentRegion].platforms.some(f=>Math.abs(landed.y+caster.h-f.y)<=.001&&landed.x+caster.w>f.x&&landed.x<f.x+f.w);
 return {...landed,travelFacing,landingFacing,grounded};
}
