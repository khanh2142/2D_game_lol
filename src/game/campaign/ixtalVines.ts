import type {GameEngineContext} from '../systems/context';
import type {RegionId} from '../types';
export type VinePoint={x:number;y:number};
export type IxtalVine={id:string;region:RegionId;a:VinePoint;b:VinePoint;anchor:VinePoint};
export const IXTAL_VINES:readonly IxtalVine[]=[
 {id:'mist_root',region:'ixtal_mistwood',a:{x:330,y:700},b:{x:760,y:630},anchor:{x:540,y:390}},
 {id:'mist_canopy',region:'ixtal_mistwood',a:{x:820,y:630},b:{x:1330,y:535},anchor:{x:1080,y:315}},
 {id:'valley_canopy',region:'ixtal_elemental_valley',a:{x:400,y:730},b:{x:760,y:480},anchor:{x:580,y:280}},
];
export function nearbyIxtalVine(ctx:GameEngineContext){
 const p=ctx.player;
 if(!p.onGround||p.hp<=0||ctx.fallsClimb)return undefined;
 const foot={x:p.x+p.w/2,y:p.y+p.h};
 const candidates=IXTAL_VINES.filter(v=>v.region===ctx.save.currentRegion).flatMap(vine=>[[vine.a,vine.b],[vine.b,vine.a]].map(([from,to])=>({vine,from,to,distance:Math.abs(foot.x-from.x)})))
  .filter(c=>Math.abs(foot.y-c.from.y)<=10&&c.distance<=65).sort((a,b)=>a.distance-b.distance);
 return candidates[0];
}
export function startIxtalVine(ctx:GameEngineContext,link:NonNullable<ReturnType<typeof nearbyIxtalVine>>):boolean{
 const p=ctx.player;
 if(p.dashingTimer>0||p.ultTimer>0||ctx.yone.action||ctx.duelKnockup>0||ctx.duelStunnedUntilLanding||(ctx.duelStunTimer??0)>0||(ctx.duelRoot??0)>0)return false;
 ctx.fallsClimb={fromX:p.x,fromY:p.y,toY:link.to.y-p.h,age:0,seconds:1.35,swing:{region:link.vine.region,id:link.vine.id,toX:link.to.x-p.w/2}};
 p.vx=p.vy=0;p.onGround=false;return true;
}
export function drawIxtalVines(ctx:CanvasRenderingContext2D,region:RegionId,player:{x:number;y:number;w:number;h:number},active:string|undefined,time:number){
 for(const v of IXTAL_VINES.filter(v=>v.region===region)){
  ctx.save();const target=active===v.id?{x:player.x+player.w/2,y:player.y+player.h*.2}:{x:v.a.x+Math.sin(time*2)*3,y:v.a.y-55};
  for(const [color,width] of [['#253f2b',9],['#8cae4b',3]] as const){
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(v.anchor.x,v.anchor.y);ctx.quadraticCurveTo((target.x+v.anchor.x)/2-12,(target.y+v.anchor.y)/2+14,target.x,target.y);ctx.stroke();
  }
  ctx.fillStyle='#d0e886';for(const end of [v.a,v.b]){ctx.beginPath();ctx.ellipse(end.x,end.y-6,19,5,0,0,Math.PI*2);ctx.fill();}
  ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillStyle='#ecf8c6';ctx.fillText('DÂY LEO',v.anchor.x,v.anchor.y-12);ctx.restore();
 }
}
