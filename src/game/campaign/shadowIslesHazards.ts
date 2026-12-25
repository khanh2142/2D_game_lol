import {reduceSlow} from '../systems/deadMansPlate';
import type {GameEngineContext} from '../systems/context';
import {damagePlayer} from '../systems/combat';
import {ISLES_MIST_ZONES,ISLES_RIFTS,islesMistPhase} from './shadowIsles';

/** Sương Đen rises and fades on a five-second cycle. Upper platforms are safe. */
export function applyIslesMist(ctx:GameEngineContext){
 const p=ctx.player;
 if(ctx.dev.isDevMode||ctx.save.currentRegion!=='isles_forest'||!p.onGround||p.dashingTimer>0)return;
 const x=p.x+p.w/2,foot=p.y+p.h;
 if(ISLES_MIST_ZONES.some(z=>x>=z.left&&x<=z.right&&Math.abs(foot-z.y)<8&&islesMistPhase(ctx.time,z.phase)>=2))
  p.vx*=reduceSlow(.65,ctx.save.ioniaGear);
}
/** Warning shimmer then a brief spectral eruption; only the lower path is affected. */
export function tickIslesRifts(ctx:GameEngineContext,dt:number){
 if(ctx.dev.isDevMode||ctx.save.currentRegion!=='isles_helia'||ctx.player.hp<=0||ctx.gameState!=='PLAYING')return;
 if(Math.floor(ctx.time*2)===Math.floor((ctx.time-dt)*2))return;
 const p=ctx.player,x=p.x+p.w/2,foot=p.y+p.h;
 if(ISLES_RIFTS.some(r=>islesMistPhase(ctx.time,r.phase)>=3.6&&Math.abs(x-r.x)<r.w/2&&foot>r.y-145&&foot<=r.y+8))
  damagePlayer(ctx,p.maxHp*.035,'skill','Khe Linh Hồn','normal','magic',false,false,undefined,true);
}
