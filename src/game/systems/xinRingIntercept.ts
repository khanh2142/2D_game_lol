import type {GameEngineContext} from './context';
import {XIN_R_RADIUS} from '../champions/xinzhaoTiming';
type Point={x:number;y:number};
type Body=Point&{w:number;h:number};
/** Return earliest swept entry into the protective circle. Shots already inside can leave or hit normally. */
export function xinRingEntry(body:Body,start:Point,end:Point,projectileRadius:number):{x:number;y:number;t:number}|undefined {
 const cx=body.x+body.w/2,cy=body.y+body.h/2;
 const x=start.x-cx,y=start.y-cy,dx=end.x-start.x,dy=end.y-start.y;
 const a=dx*dx+dy*dy,b=x*dx+y*dy,d=x*x+y*y;
 if(d<XIN_R_RADIUS*XIN_R_RADIUS||a<1e-10||b>=0)return;
 const r=XIN_R_RADIUS+Math.max(0,projectileRadius),c=d-r*r;
 const disc=b*b-a*c;if(disc<0)return;
 const t=c<=0?0:(-b-Math.sqrt(disc))/a;
 if(t<0||t>1)return;
 const mx=x+dx*t,my=y+dy*t,len=Math.hypot(mx,my)||1;
 return {x:cx+mx/len*XIN_R_RADIUS,y:cy+my/len*XIN_R_RADIUS,t};
}
export function findXinRingIntercept(ctx:GameEngineContext,fromPlayer:boolean,start:Point,end:Point,radius:number){
 const bodies:Body[]=fromPlayer
  ?ctx.enemies.filter(e=>!e.dead&&e.hp>0&&e.bot?.champion==='xinzhao'&&(e.bot.ionian?.visual.xin?.rRemaining??0)>0)
  :ctx.getChampion()==='xinzhao'&&ctx.player.hp>0&&(ctx.allyChampion.xin?.rRemaining??0)>0?[ctx.player]:[];
 let earliest:ReturnType<typeof xinRingEntry>;
 for(const body of bodies){const hit=xinRingEntry(body,start,end,radius);if(hit&&(!earliest||hit.t<earliest.t))earliest=hit;}
 return earliest;
}
