import type {GameEngineContext} from '../systems/context';
import {damagePlayer} from '../systems/combat';
import {FRELJORD_GUSTS,FRELJORD_FISSURES,freljordWeatherPhase} from './freljord';

// Wind modifies the velocity only on the exposed ground; physics still handles
// terrain collision. Dashes, hard CC and Dev mode are unchanged.
export function applyFreljordWind(ctx:GameEngineContext){
 const p=ctx.player;
 if(ctx.dev.isDevMode||ctx.save.currentRegion!=='freljord_pass'||!p.onGround||p.dashingTimer>0||ctx.duelKnockup>0||ctx.duelStunnedUntilLanding||(ctx.duelStunTimer??0)>0)return;
 const x=p.x+p.w/2,foot=p.y+p.h;
 const gust=FRELJORD_GUSTS.find(g=>x>=g.left&&x<=g.right&&Math.abs(foot-g.y)<6&&freljordWeatherPhase(ctx.time,g.phase)>=3);
 if(gust)p.vx+=gust.direction*105;
}
// Warning lasts 1 second before the ice spikes rise; at most one hit per
// eruption, and elevated platforms provide a safe route.
export function tickFreljordFissures(ctx:GameEngineContext,dt:number){
 if(ctx.dev.isDevMode||ctx.save.currentRegion!=='freljord_ice'||ctx.player.hp<=0||ctx.gameState!=='PLAYING')return;
 const p=ctx.player,x=p.x+p.w/2,foot=p.y+p.h;
 for(const f of FRELJORD_FISSURES){
   const phase=freljordWeatherPhase(ctx.time,f.phase);
   const prev=freljordWeatherPhase(ctx.time-dt,f.phase);
   if(phase>=3.35&&phase<4.15&&prev<3.35&&Math.abs(x-f.x)<f.w/2&&foot>f.y-160&&foot<=f.y+7){
     damagePlayer(ctx,p.maxHp*.07,'skill','Khe Nứt Chân Băng','normal','magic',false,false,undefined,true);
     break;
   }
 }
}
