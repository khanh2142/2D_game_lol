import {XIN_W_TIMING} from './xinzhaoTiming';

/** The original physical weapon remains completely unchanged. The attached
 * spirit spear uses the measured hand-side tip of the two thrust atlas cells. */
const THRUST_CELLS={10:{tip:386,y:172},11:{tip:406,y:166}} as const;
type Cell=keyof typeof THRUST_CELLS;
const isThrustCell=(i:number):i is Cell=>i===10||i===11;
export const XIN_W_MODEL_SCALE=98/240;
export function sampleXinWSpirit(frame:number,elapsed:number,range:number,scale=XIN_W_MODEL_SCALE){
 if(!isThrustCell(frame)||elapsed<XIN_W_TIMING.thrust-1e-7)return undefined;
 const anchor=THRUST_CELLS[frame];
 const start=(anchor.tip-256)*scale-6;
 const retractStart=XIN_W_TIMING.thrust+.055;
 const progress=Math.max(0,Math.min(1,(elapsed-retractStart)/(XIN_W_TIMING.action-retractStart)));
 const strength=.5+.5*Math.cos(progress*Math.PI);
 const tip=start+(range-start)*strength;
 return {start,tip,y:-288*scale+3+anchor.y*scale,alpha:Math.sqrt(strength)*.85};
}

/** A translucent, sharply pointed spirit weapon attached to the real tip.
 * It is drawn behind the original full sprite and never owns collision. */
export function drawXinWSpirit(ctx:CanvasRenderingContext2D,spirit:NonNullable<ReturnType<typeof sampleXinWSpirit>>){
 const {start,tip,y,alpha}=spirit,len=tip-start;
 if(len<1||alpha<=0)return;
 const head=Math.min(36,len*.45),neck=tip-head,wide=Math.min(10,head*.38);
 ctx.save();ctx.globalAlpha*=alpha;
 const aura=ctx.createLinearGradient(start,y,tip,y);
 aura.addColorStop(0,'rgba(79,184,255,.23)');
 aura.addColorStop(.38,'rgba(61,169,255,.43)');
 aura.addColorStop(.82,'rgba(156,225,255,.72)');
 aura.addColorStop(1,'rgba(222,250,255,.96)');
 ctx.fillStyle=aura;ctx.shadowColor='#6dbbff';ctx.shadowBlur=7;
 ctx.beginPath();ctx.moveTo(start,y-2);
 ctx.lineTo(neck,y-3);ctx.lineTo(neck+3,y-wide);
 ctx.lineTo(tip,y);ctx.lineTo(neck+3,y+wide);
 ctx.lineTo(neck,y+3);ctx.lineTo(start,y+2);ctx.closePath();ctx.fill();
 // Subtle inner edge; no opaque wooden texture or separate detached object.
 ctx.shadowBlur=0;ctx.strokeStyle='rgba(196,241,255,.85)';ctx.lineWidth=1.2;
 ctx.beginPath();ctx.moveTo(start,y);ctx.lineTo(neck,y);ctx.lineTo(tip,y);ctx.stroke();
 ctx.strokeStyle='rgba(165,223,255,.7)';ctx.lineWidth=.9;ctx.beginPath();
 ctx.moveTo(neck,y-3);ctx.lineTo(neck+3,y-wide);ctx.lineTo(tip,y);
 ctx.lineTo(neck+3,y+wide);ctx.lineTo(neck,y+3);ctx.stroke();ctx.restore();
}
