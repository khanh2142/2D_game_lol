import type { GameEngineContext } from '../systems/context';
import type { EnemyEntity,Projectile } from '../types';
import { damageEnemy, damagePlayer } from '../systems/combat';
import { handleEnemyDeath } from '../systems/quests';
import { applyHextechSlow } from '../systems/hextechItemRules';
import { crowdControlScale } from '../systems/bootEffects';
import { isYoneBotUntargetable,isYonePlayerUntargetable } from '../yone';

export const YUNARA_W_ORB={range:510,speed:690,contactSpeed:125,slowBudget:1.2,linger:1,interval:.25,flightPulseRadius:34,expandedRadius:56,initialRatio:.70,pulseRatio:.10,maxPulses:4} as const;
export interface YunaraWOrbState { age:number;distanceLeft:number;slowLeft:number;expanded:boolean;lingerLeft:number;pulseClock:number;hits:Map<number,number> }
export function newYunaraWOrb():YunaraWOrbState{
 return {age:0,distanceLeft:YUNARA_W_ORB.range,slowLeft:YUNARA_W_ORB.slowBudget,expanded:false,lingerLeft:YUNARA_W_ORB.linger,pulseClock:0,hits:new Map()};
}
type Body={x:number;y:number;w:number;h:number;hp:number};
const near=(p:{x:number;y:number},b:Body,r:number)=>{
 const dx=p.x-Math.max(b.x,Math.min(b.x+b.w,p.x)),dy=p.y-Math.max(b.y,Math.min(b.y+b.h,p.y));return dx*dx+dy*dy<=r*r;
};
const swept=(a:{x:number;y:number},p:Projectile,b:Body)=>{
 const n=Math.max(1,Math.ceil(Math.hypot(p.x-a.x,p.y-a.y)/8));
 for(let i=0;i<=n;i++)if(near({x:a.x+(p.x-a.x)*i/n,y:a.y+(p.y-a.y)*i/n},b,p.radius))return true;
 return false;
};
function targets(ctx:GameEngineContext,p:Projectile):Array<{key:number;body:Body;enemy?:EnemyEntity}>{
 return p.fromPlayer?ctx.enemies.filter(e=>!e.dead&&e.hp>0&&!isYoneBotUntargetable(e)&&(!e.bridgeSkirmish||ctx.bridgeAssist?.opened)).map(e=>({key:e.uid,body:e,enemy:e}))
 :ctx.player.hp>0&&!isYonePlayerUntargetable(ctx.getChampion(),ctx.yone.action)?[{key:-1,body:ctx.player}]:[];
}
/** Move only the remaining travel distance; slow briefly while overlapping targets. */
export function moveYunaraWOrb(ctx:GameEngineContext,p:Projectile,dt:number){
 const o=p.yunaraWOrb!;o.age+=dt;
 if(o.expanded){o.lingerLeft=Math.max(0,o.lingerLeft-dt);p.vx=p.vy=0;return;}
 const speed=Math.hypot(p.vx,p.vy)||YUNARA_W_ORB.speed;
 const contact=o.slowLeft>0&&targets(ctx,p).some(t=>near(p,t.body,p.radius));
 const limited=contact?Math.min(dt,o.slowLeft):0;
 o.slowLeft=Math.max(0,o.slowLeft-limited);
 const step=Math.min(o.distanceLeft,limited*YUNARA_W_ORB.contactSpeed+(dt-limited)*YUNARA_W_ORB.speed);
 const ux=p.vx/speed,uy=p.vy/speed;
 p.x+=ux*step;p.y+=uy*step;o.distanceLeft=Math.max(0,o.distanceLeft-step);
 if(dt>0){p.vx=ux*step/dt;p.vy=uy*step/dt;}
}
function hit(ctx:GameEngineContext,p:Projectile,t:ReturnType<typeof targets>[number],ratio:number,initial:boolean){
 const label=initial?'W Niệm Châu Phán Quyết':'W Niệm Châu · Xoáy';
 const dealt=t.enemy?damageEnemy(ctx,t.enemy,p.damage*ratio,false,true,label,'skill','magic',handle=>handleEnemyDeath(ctx,handle),false,{allowRandomCrit:false})
 :damagePlayer(ctx,p.damage*ratio,'skill',label,'normal','magic',false,false,undefined,!initial,p.owner);
 if(dealt!==null&&dealt>0&&initial){
  if(t.enemy)applyHextechSlow(t.enemy,ctx.time,p.yunaraSlow??.35,1.5*crowdControlScale(t.enemy.bot?.devGear?.gear),false);
  else applyHextechSlow(ctx.player,ctx.time,p.yunaraSlow??.35,1.5*crowdControlScale(ctx.save.ioniaGear),false);
 }
}
/** Called after projectile barriers, before generic hit/removal. Per-target tick cap bounds DPS. */
export function resolveYunaraWOrb(ctx:GameEngineContext,p:Projectile,previous:{x:number;y:number},dt:number):boolean{
 const o=p.yunaraWOrb!;const list=targets(ctx,p);
 if(!o.expanded){
  for(const t of list)if(!p.hitIds!.has(t.key)&&swept(previous,p,t.body)){
   p.hitIds!.add(t.key);hit(ctx,p,t,YUNARA_W_ORB.initialRatio,true);
  }
  if(o.distanceLeft<=1e-6){o.expanded=true;o.lingerLeft=YUNARA_W_ORB.linger;p.vx=p.vy=0;p.radius=YUNARA_W_ORB.expandedRadius;}
 }
 o.pulseClock+=dt;
 while(o.pulseClock+1e-8>=YUNARA_W_ORB.interval){
  o.pulseClock-=YUNARA_W_ORB.interval;
  for(const t of list){
   if(t.body.hp<=0||(t.enemy?.dead??false)||!near(p,t.body,o.expanded?YUNARA_W_ORB.expandedRadius:YUNARA_W_ORB.flightPulseRadius))continue;
   const count=o.hits.get(t.key)??0;if(count>=YUNARA_W_ORB.maxPulses)continue;
   o.hits.set(t.key,count+1);hit(ctx,p,t,YUNARA_W_ORB.pulseRatio,false);
  }
 }
 return o.expanded&&o.lingerLeft<=1e-8;
}
