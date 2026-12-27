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
 const facing=walkDx>0?1:-1,charge=deadMansChargeValue(body)/100;
 const x=body.x+body.w/2-facing*body.w*.25,y=body.y+body.h;
 const size=Math.max(64,Math.min(120,body.w*(1.65+charge*.85)));
 ctx.particles.push({kind:'deadMansDust',facing,x,y,visualOffsetY:ctx.effectOffsetAt?.(x,y)??0,
  vx:0,vy:0,gravity:0,size,color:'#b29770',alpha:.58+.4*charge,life:DEAD_MANS_DUST_SECONDS,maxLife:DEAD_MANS_DUST_SECONDS});
 return true;
}
export function drawDeadMansDust(ctx:CanvasRenderingContext2D,p:Particle){
 if(p.life<=0)return;
 const img=typeof Image==='undefined'?null:getCachedImage(DEAD_MANS_DUST_SRC);
 if(!img)return;
 const {width,height,anchorX,baseline}=DEAD_MANS_DUST_CELL,scale=p.size/width;
 const frame=Math.max(0,Math.min(5,Math.floor((1-p.life/p.maxLife)*6+1e-8)));
 const fade=Math.min(1,p.life/(p.maxLife/6));
 ctx.save();ctx.globalAlpha*=p.alpha*fade;
 ctx.translate(p.x,p.y+(p.visualOffsetY??0));ctx.scale(p.facing===-1?-1:1,1);
 ctx.drawImage(img,(frame%3)*width,Math.floor(frame/3)*height,width,height,-anchorX*scale,-baseline*scale,p.size,height*scale);
 ctx.restore();
}
