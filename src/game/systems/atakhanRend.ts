import {mercurialImmune} from './mercurialState';
/** Transient Atakhan beast resistance shred. Never persisted or used by Cầu Gió. */
export const ATAKHAN_REND_MAX=50;
export const ATAKHAN_REND_SECONDS=4;
export const ATAKHAN_REND_AURA_SECONDS=2;
export const ATAKHAN_REND_AURA_RANGE=460;
export interface AtakhanRend {stacks:number;expiresAt:number}
export interface AtakhanRendCarrier {atakhanRend?:AtakhanRend}
export function atakhanRendRemaining(body:AtakhanRendCarrier,time:number):number{
 return Math.max(0,(body.atakhanRend?.expiresAt??0)-time);
}
export function atakhanRendStacks(body:AtakhanRendCarrier,time:number):number{
 return atakhanRendRemaining(body,time)>0?body.atakhanRend?.stacks??0:0;
}
export function applyAtakhanRend(body:AtakhanRendCarrier,time:number,count:number):void{
 if(mercurialImmune(body,time)||!Number.isFinite(count)||count<=0)return;
 body.atakhanRend={stacks:Math.min(ATAKHAN_REND_MAX,atakhanRendStacks(body,time)+Math.floor(count)),expiresAt:time+ATAKHAN_REND_SECONDS};
}
export function atakhanRendDefense(base:number,body:AtakhanRendCarrier,time:number):number{
 return Math.max(0,base-atakhanRendStacks(body,time));
}
