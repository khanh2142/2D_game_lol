export const MERCURIAL_COOLDOWN=45,MERCURIAL_IMMUNITY=1,MERCURIAL_UNTARGETABLE=.75;
export interface MercurialState {readyAt:number;immuneUntil:number;untargetableUntil:number}
export type MercurialCarrier={mercurial?:MercurialState};
const state=(body:unknown)=>(body as MercurialCarrier|null|undefined)?.mercurial;
export const mercurialImmune=(body:unknown,now:number)=>(state(body)?.immuneUntil??0)>now;
export const mercurialUntargetable=(body:unknown,now:number)=>(state(body)?.untargetableUntil??0)>now;
export const mercurialCooldown=(body:unknown,now:number)=>Math.max(0,(state(body)?.readyAt??0)-now);
export const mercurialRemaining=(body:unknown,now:number)=>Math.max(0,(state(body)?.immuneUntil??0)-now);
