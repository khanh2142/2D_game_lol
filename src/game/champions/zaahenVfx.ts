import {getCachedImage} from '../systems/imageCache';
import {ZAAHEN_SKILL_TIMING,zaahenQStrikeFrame,ZAAHEN_R_RISE,ZAAHEN_R_HOVER_END} from './zaahenTiming';

const CELL=320;
export const ZAAHEN_VFX={
 q:{src:'/assets/zaahen/vfx/q.webp',w:CELL,h:CELL,cols:4,frames:8},
 w:{src:'/assets/zaahen/vfx/w.webp',w:CELL,h:CELL,cols:4,frames:8},
 e:{src:'/assets/zaahen/vfx/e.webp',w:CELL,h:CELL,cols:4,frames:8},
 r:{src:'/assets/zaahen/vfx/r.webp',w:CELL,h:CELL,cols:4,frames:8},
} as const;
type Skill=keyof typeof ZAAHEN_VFX;
type Body={x:number;y:number;w:number;h:number;facing:1|-1;defeatTimer:number};
type Visual={actionKind:string;actionTimer:number;actionDuration:number;zaahen?:{qVisualStrike?:1|2;reviving?:number;pending?:{kind:string;toX?:number;facing:1|-1;flight?:{landY:number}}}};
type Sample={skill:Skill;frame:number;x:number;y:number;anchorX:number;anchorY:number;sx:number;sy:number;facing:1|-1};
const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,n));
/** VFX authored contact frames differ from the model (E sweep and R impact at index 4). */
export function zaahenVfxFrame(skill:'w'|'e'|'r',elapsed:number,impactOverride?:number){
 const {recovery}=ZAAHEN_SKILL_TIMING[skill],impact=impactOverride??ZAAHEN_SKILL_TIMING[skill].impact,contact=skill==='w'?3:4;
 if(skill==='r'&&elapsed<impact){if(elapsed<ZAAHEN_R_RISE)return 0;if(elapsed<ZAAHEN_R_HOVER_END)return 1;return elapsed<(ZAAHEN_R_HOVER_END+impact)/2?2:3;}
 return elapsed<impact?clamp(Math.floor(Math.max(0,elapsed)/impact*contact),0,contact-1):
  clamp(contact+Math.floor((elapsed-impact)/recovery*(8-contact)),contact,7);
}
/** Keep all hitbox/range logic in combat. These anchors only position the supplied effect art. */
export function sampleZaahenVfx(body:Body,visual:Visual):Sample|undefined{
 if(body.defeatTimer>0||(visual.zaahen?.reviving??0)>0||visual.actionTimer<=0)return;
 const elapsed=Math.max(0,visual.actionDuration-visual.actionTimer),facing=visual.zaahen?.pending?.facing??body.facing;
 const cx=body.x+body.w/2,feet=body.y+body.h,waist=body.y+body.h/2;
 if(visual.actionKind==='basic'&&visual.zaahen?.qVisualStrike){
  const strike=visual.zaahen.qVisualStrike,frame=zaahenQStrikeFrame(strike,elapsed/Math.max(.001,visual.actionDuration));
  return {skill:'q',frame,x:cx+facing*46,y:strike===1?waist:feet,anchorX:160,anchorY:strike===1?170:255,sx:.65,sy:.65,facing};
 }
 if(visual.actionKind==='w'){
  const frame=zaahenVfxFrame('w',elapsed);
  return {skill:'w',frame,x:cx,y:waist,anchorX:20,anchorY:168,sx:240/280,sy:.65,facing};
 }
 if(visual.actionKind==='e'){
  const frame=zaahenVfxFrame('e',elapsed),sweep=frame>=4;
  return {skill:'e',frame,x:cx+(sweep?0:-35*facing),y:waist,anchorX:160,anchorY:165,sx:sweep?1.5:1,sy:sweep?1.5:1,facing:sweep?(facing===1?-1:1):facing};
 }
 if(visual.actionKind==='r'){
  const frame=zaahenVfxFrame('r',elapsed,visual.actionDuration-ZAAHEN_SKILL_TIMING.r.recovery);
  const landingLeft=visual.zaahen?.pending?.kind==='r'?visual.zaahen.pending.toX:undefined;
  return {skill:'r',frame,x:landingLeft===undefined?cx:landingLeft+body.w/2,y:visual.zaahen?.pending?.flight?visual.zaahen.pending.flight.landY+body.h:feet,anchorX:160,anchorY:260,sx:310/278,sy:310/278,facing};
 }
}
/** R's telegraph/impact stays on the ground, not attached to the airborne model. */
export function drawZaahenVfx(ctx:CanvasRenderingContext2D,sample:Sample){
 const image=getCachedImage(ZAAHEN_VFX[sample.skill].src);
 if(!image)return false;
 const {x,y,frame,anchorX,anchorY,sx,sy,facing}=sample;
 ctx.save();ctx.translate(x,y);ctx.scale(facing,1);
 ctx.drawImage(image,frame%4*CELL,Math.floor(frame/4)*CELL,CELL,CELL,-anchorX*sx,-anchorY*sy,CELL*sx,CELL*sy);
 ctx.restore();return true;
}
let lastPrewarm=-Infinity;
export function prewarmZaahenVfx(time:number){
 if(time>=lastPrewarm&&time-lastPrewarm<2)return;
 lastPrewarm=time;
 for(const atlas of Object.values(ZAAHEN_VFX))getCachedImage(atlas.src);
}
