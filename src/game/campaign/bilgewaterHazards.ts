import type {GameEngineContext} from '../systems/context';
import {damagePlayer} from '../systems/combat';
import {BILGEWATER_SURGES,bilgewaterSurgePhase} from './bilgewater';

/** A warning tide line precedes the breaking wave. Dry upper platforms avoid it. */
export function tickBilgewaterSurges(ctx:GameEngineContext,dt:number){
 if(ctx.dev.isDevMode||ctx.player.hp<=0||ctx.gameState!=='PLAYING')return;
 if(Math.floor(ctx.time*2)===Math.floor((ctx.time-dt)*2))return;
 const p=ctx.player,x=p.x+p.w/2,foot=p.y+p.h;
 if(BILGEWATER_SURGES.some(s=>ctx.save.currentRegion===s.region&&bilgewaterSurgePhase(ctx.time,s.phase)>=3.5&&x>=s.left&&x<=s.right&&foot>s.y-118&&foot<=s.y+5))
  damagePlayer(ctx,p.maxHp*.035,'skill','Sóng dữ Bilgewater','normal','magic',false,false,undefined,true);
}
