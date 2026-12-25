import type {GameEngineContext} from '../systems/context';
import {damagePlayer} from '../systems/combat';
import {ZAUN_BELTS,ZAUN_VENTS,zaunVentPhase} from './zaun';
/** Safe upper routes avoid the floor belts; normal physics still owns collisions. */
export function applyZaunConveyor(ctx:GameEngineContext){
 const p=ctx.player;
 if(ctx.dev.isDevMode||ctx.save.currentRegion!=='zaun_industrial'||!p.onGround||p.dashingTimer>0||ctx.duelKnockup>0||ctx.duelStunnedUntilLanding||(ctx.duelStunTimer??0)>0)return;
 const x=p.x+p.w/2,foot=p.y+p.h;
 const belt=ZAUN_BELTS.find(b=>x>=b.left&&x<=b.right&&Math.abs(foot-b.y)<5);
 if(belt)p.vx+=belt.speed;
}
/** Visible warning before each vent; damage once per half-second while inside. */
export function tickZaunVents(ctx:GameEngineContext,dt:number){
 if(ctx.dev.isDevMode||ctx.save.currentRegion!=='zaun_sump'||ctx.player.hp<=0||ctx.gameState!=='PLAYING')return;
 if(Math.floor(ctx.time*2)===Math.floor((ctx.time-dt)*2))return;
 const p=ctx.player,x=p.x+p.w/2,foot=p.y+p.h;
 if(ZAUN_VENTS.some(v=>zaunVentPhase(ctx.time,v.phase)>=2.5&&Math.abs(x-v.x)<v.w/2&&foot>v.y-150&&foot<=v.y+5))
  damagePlayer(ctx,p.maxHp*.035,'skill','Khí Hóa Kỹ','normal','magic',false,false,undefined,true);
}
