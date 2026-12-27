import type {GameEngineContext} from './context';
import type {Particle, PlayerSaveData} from '../types';
import {deadMansChargeValue,hasDeadMansPlate} from './deadMansPlate';
import {getCachedImage} from './imageCache';

/** Shared 6-frame user-supplied dust atlas. The front (right) edge is anchored
 * near the heel; flip the same sheet for leftward movement. */
export const DEAD_MANS_DUST_SRC='/assets/effects/deadmans-dust.webp';
export const DEAD_MANS_DUST_CELL={width:240,height:76,anchorX:230,baseline:70} as const;
export const DEAD_MANS_DUST_SECONDS=.36;
export const DEAD_MANS_DUST_INTERVAL=.12;
type Walker={x:number;y:number;w:number;h:number;onGround:boolean;hp:number;deadMansCharge?:number};
type DustContext=Pick<GameEngineContext,'particles'|'effectOffsetAt'|'time'>;
const lastSpawn=new WeakMap<Walker,{time:number;particles:Particle[]}>();
export function spawnDeadMansDust(ctx:DustContext,body:Walker,gear:PlayerSaveData['ioniaGear'],walkDx:number,dt:number):boolean{
 if(body.hp<=0||!body.onGround||!hasDeadMansPlate(gear)||!Number.isFinite(walkDx)||!Number.isFinite(dt)||dt<=0||Math.abs(walkDx)<=8*dt)return false;
 const prev=lastSpawn.get(body);
 if(prev?.particles===ctx.particles&&ctx.time>=prev.time&&ctx.time-prev.time<DEAD_MANS_DUST_INTERVAL-1e-8)return false;
 lastSpawn.set(body,{time:ctx.time,particles:ctx.particles});
 const facing=walkDx>0?1:-1,full=deadMansChargeValue(body)===100;
 const x=body.x+body.w/2-facing*body.w*.25,y=body.y+body.h;
 // Reserve the large plume for a ready proc, not nearly-full charge.
 const size=full?Math.max(64,Math.min(120,body.w*2.5)):Math.max(20,Math.min(34,body.w*.65));
 ctx.particles.push({kind:'deadMansDust',facing,x,y,visualOffsetY:ctx.effectOffsetAt?.(x,y)??0,
  vx:0,vy:0,gravity:0,size,color:'#b29770',alpha:full?.98:.42,life:DEAD_MANS_DUST_SECONDS,maxLife:DEAD_MANS_DUST_SECONDS});
 return true;
}
type DustSprite={x:number;y:number;facing:number;size:number;alpha:number;frame:number};
function drawDustFrame(ctx:CanvasRenderingContext2D,p:DustSprite){
 const img=typeof Image==='undefined'?null:getCachedImage(DEAD_MANS_DUST_SRC);
 if(!img)return;
 const {width,height,anchorX,baseline}=DEAD_MANS_DUST_CELL,scale=p.size/width;
 ctx.save();ctx.globalAlpha*=p.alpha;
 ctx.translate(p.x,p.y);ctx.scale(p.facing===-1?-1:1,1);
 ctx.drawImage(img,(p.frame%3)*width,Math.floor(p.frame/3)*height,width,height,-anchorX*scale,-baseline*scale,p.size,height*scale);
 ctx.restore();
}
export function drawDeadMansDust(ctx:CanvasRenderingContext2D,p:Particle){
 if(p.life<=0)return;
 const frame=Math.max(0,Math.min(5,Math.floor((1-p.life/p.maxLife)*6+1e-8)));
 const fade=Math.min(1,p.life/(p.maxLife/6));
 drawDustFrame(ctx,{x:p.x,y:p.y+(p.visualOffsetY??0),facing:p.facing??1,size:p.size,alpha:p.alpha*fade,frame});
}
// The equipped visual loops at the feet independently of ground trails. Use
// the middle frames in a smooth ping-pong so idle never becomes invisible.
const PRESENCE_FRAMES=[2,3,4,3] as const;
export function sampleDeadMansPresence(body:Walker&{facing:number;vx:number},equipped:boolean,time:number):DustSprite|null{
 if(!equipped||body.hp<=0)return null;
 const facing=body.facing===-1?-1:1,full=deadMansChargeValue(body)===100;
 const running=body.onGround&&Math.abs(body.vx)>8;
 const size=(full?Math.max(48,Math.min(86,body.w*1.93)):Math.max(18,Math.min(32,body.w*.58)))*(running?.78:1);
 return {x:body.x+body.w/2-facing*body.w*.14,y:body.y+body.h,facing,size,
  alpha:(full?1:.50)*(body.onGround?1:.64),frame:PRESENCE_FRAMES[Math.floor(Math.max(0,time)*10+1e-8)%PRESENCE_FRAMES.length]};
}
export function drawDeadMansPresence(ctx:CanvasRenderingContext2D,body:Walker&{facing:number;vx:number},equipped:boolean,time:number){
 const presence=sampleDeadMansPresence(body,equipped,time);
 if(presence)drawDustFrame(ctx,presence);
}

// Second user-supplied six-frame atlas: smoke blooms at the rear torso,
// then drifts backward/upward as it disperses. Keep it behind the actor.
export const DEAD_MANS_BACK_SMOKE_SRC='/assets/effects/deadmans-back-smoke.webp';
export const DEAD_MANS_BACK_SMOKE_CELL={width:176,height:77,anchorX:146,baseline:69} as const;
export function sampleDeadMansBackSmoke(body:Walker&{facing:number;vx:number},equipped:boolean,time:number):DustSprite|null{
 if(!equipped||body.hp<=0)return null;
 const facing=body.facing===-1?-1:1,full=deadMansChargeValue(body)===100;
 const frame=Math.floor(Math.max(0,time)*10+1e-8)%6;
 const size=full?Math.max(58,Math.min(92,body.w*1.97)):Math.max(20,Math.min(34,body.w*.62));
 return {x:body.x+body.w/2-facing*(body.w*.40+frame*(full?1.8:.5)),
  y:body.y+body.h*.56-frame*(full?.7:.25),facing,size,
  alpha:(full?.75:.46)*(frame===5?.65:1),frame};
}
export function drawDeadMansBackSmoke(ctx:CanvasRenderingContext2D,body:Walker&{facing:number;vx:number},equipped:boolean,time:number){
 const p=sampleDeadMansBackSmoke(body,equipped,time);if(!p)return;
 const img=typeof Image==='undefined'?null:getCachedImage(DEAD_MANS_BACK_SMOKE_SRC);if(!img)return;
 const {width,height,anchorX,baseline}=DEAD_MANS_BACK_SMOKE_CELL,scale=p.size/width;
 ctx.save();ctx.globalAlpha*=p.alpha;
 ctx.translate(p.x,p.y);ctx.scale(p.facing===-1?-1:1,1);
 ctx.drawImage(img,(p.frame%3)*width,Math.floor(p.frame/3)*height,width,height,-anchorX*scale,-baseline*scale,p.size,height*scale);
 ctx.restore();
}
