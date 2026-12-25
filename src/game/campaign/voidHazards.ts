import type {GameEngineContext} from '../systems/context';
import {damagePlayer} from '../systems/combat';
import {VOID_RUPTURES,voidRupturePhase} from './voidRegion';

/** Map-local, telegraphed Hư Không ruptures. 4% raw magic damage each pulse, shield/resists apply. */
export function tickVoidHazards(ctx:GameEngineContext,dt:number){
 if(ctx.dev.isDevMode||ctx.save.currentRegion!=='void_abyss'||ctx.gameState!=='PLAYING'||ctx.player.hp<=0)return;
 const p=ctx.player,center=p.x+p.w/2,foot=p.y+p.h;
 for(const r of VOID_RUPTURES){
  const current=voidRupturePhase(ctx.time,r.phase),previous=voidRupturePhase(ctx.time-dt,r.phase);
  if(previous<3.8&&current>=3.8&&Math.abs(center-r.x)<r.w/2&&foot>r.y-r.height&&foot<=r.y+6){
   damagePlayer(ctx,p.maxHp*.04,'skill','Xung Hư Không','normal','magic',false,false,undefined,true);
   break;
  }
 }
}
