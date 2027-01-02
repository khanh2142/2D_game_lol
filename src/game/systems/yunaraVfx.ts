import {YUNARA_W_ORB} from '../champions/yunaraWBalance';
import {YUNARA_W2} from '../champions/yunaraW2';
import type {Projectile} from '../types';
import {getCachedImage} from './imageCache';

// Player-provided atlases; W2 contains 3 warning frames and 5 needle frames.
export const YUNARA_VFX={
 basic:{src:'/assets/yunara/vfx/basic.webp',w:112,h:112},
 w:{src:'/assets/yunara/vfx/w.webp',w:144,h:144,cols:4},
 w2:{src:'/assets/yunara/vfx/w2.webp',w:448,h:64,cols:4},
 q:{src:'/assets/yunara/vfx/q.webp',w:176,h:176},
 e:{src:'/assets/yunara/vfx/e.webp',w:224,h:120},
 r:{src:'/assets/yunara/vfx/r.webp',w:176,h:176},
} as const;
export type YunaraVfxKind=keyof typeof YUNARA_VFX;
export const yunaraVfxFrame=(progress:number)=>Math.max(0,Math.min(5,Math.floor(progress*6)));
function frame(ctx:CanvasRenderingContext2D,kind:YunaraVfxKind,i:number,x:number,y:number,w:number,h:number,alpha=1):boolean {
 const def=YUNARA_VFX[kind],img=getCachedImage(def.src);
 if(!img)return false;
 ctx.save();ctx.globalAlpha*=alpha;
 const cols=kind==='w'||kind==='w2'?4:3;
 ctx.drawImage(img,i%cols*def.w,Math.floor(i/cols)*def.h,def.w,def.h,x,y,w,h);
 ctx.restore();return true;
}
export function yunaraProjectileVfx(proj:Projectile):'basic'|'w'|'w2'|undefined {
 if(proj.yunaraBasic)return 'basic';
 if(proj.yunaraSlow)return proj.piercing?'w2':'w';
 return undefined;
}
// The eight authored frames already turn the two beads by 45° each.
// Rotate only the fractional remainder between them for smooth motion.
export function yunaraWSpinPose(age:number){
 const angle=((age*13)%(Math.PI*2)+Math.PI*2)%(Math.PI*2);
 const step=Math.PI/4,index=Math.min(7,Math.floor(angle/step));
 return {index,remainder:angle-index*step};
}
// Visible bounds of the supplied W2 warning (frame 1, alpha > 65).
export const YUNARA_W2_LASER_START=20/448*YUNARA_W2.range;
const YUNARA_W2_LASER_END=431/448*YUNARA_W2.range;
const E_TIP=[361,404,493,496,477,397].map(x=>x/512);
export function drawYunaraProjectile(ctx:CanvasRenderingContext2D,proj:Projectile,time:number):boolean{
 const kind=yunaraProjectileVfx(proj);
 if(!kind)return false;
 if((proj.yunaraLaunchDelay??0)>1e-8)return true;
 if(kind==='w2'&&proj.yunaraW2){
  const state=proj.yunaraW2,angle=Math.atan2(proj.vy,proj.vx),warning=state.windupLeft>1e-8;
  const progress=Math.max(0,Math.min(1,1-proj.life/(YUNARA_W2.range/YUNARA_W2.speed)));
  // Freeze the warning at the cast origin, not at the moving projectile.
  ctx.save();ctx.translate(state.originX,state.originY);ctx.rotate(angle);
  const laneFrame=warning?(state.windupLeft>YUNARA_W2.windup/2?0:1):progress>.85?7:1;
  const laneAlpha=warning?1:Math.max(0.05,1-Math.max(0,progress-.75)*3.8);
  frame(ctx,'w2',laneFrame,0,-26,YUNARA_W2.range,52,laneAlpha);
  if(warning){ctx.restore();return true;}
  // Continuous magical beam from cast origin to the actual swept front.
  // Collision remains the same, including Wind Wall clipping the moving front.
  const start=YUNARA_W2_LASER_START;
  const length=Math.max(0,Math.min(YUNARA_W2_LASER_END,Math.hypot(proj.x-state.originX,proj.y-state.originY))-start);
  const opacity=Math.max(.2,1-Math.max(0,progress-.75)/.25*.8);
  if(length>0){
   // Lavender spirit energy with a pale gold core and feathered violet edges.
   const aura=ctx.createLinearGradient(0,-24,0,24);
   aura.addColorStop(0,'rgba(142,68,232,0)');aura.addColorStop(.22,'rgba(132,67,213,0.35)');
   aura.addColorStop(.5,'rgba(211,151,255,0.88)');aura.addColorStop(.78,'rgba(132,67,213,0.35)');aura.addColorStop(1,'rgba(142,68,232,0)');
   ctx.globalAlpha=opacity;ctx.fillStyle=aura;ctx.shadowColor='#b16eff';ctx.shadowBlur=12;
   ctx.fillRect(start,-24,length,48);
   const core=ctx.createLinearGradient(0,-9,0,9);
   core.addColorStop(0,'rgba(223,177,255,0)');core.addColorStop(.28,'#bd88f4');core.addColorStop(.5,'#fff2cc');core.addColorStop(.72,'#bd88f4');core.addColorStop(1,'rgba(223,177,255,0)');
   ctx.fillStyle=core;ctx.shadowBlur=4;ctx.fillRect(start,-9,length,18);
   ctx.fillStyle='#fff5dc';ctx.globalAlpha=opacity*.9;ctx.shadowColor='#f3d593';ctx.shadowBlur=5;
   ctx.fillRect(start,-1.3,length,2.6);
  }
  ctx.restore();return true;
 }
 const life=kind==='basic'?.85:kind==='w'?YUNARA_W_ORB.range/YUNARA_W_ORB.speed:YUNARA_W2.range/YUNARA_W2.speed;
 const age=proj.yunaraWOrb?.age??Math.max(0,life-proj.life);
 const spin=kind==='w'?yunaraWSpinPose(age):undefined;
 const i=kind==='w2'?yunaraVfxFrame(age/life):spin?.index??Math.floor(age*14)%6;
 ctx.save();ctx.translate(proj.x,proj.y);
 let ok=false;
 if(kind==='w2'){
  ctx.rotate(Math.atan2(proj.vy,proj.vx));
  const w=150,h=34;
  ok=frame(ctx,kind,Math.min(6,2+i),-w*.94,-h*.5,w,h);
 }else{
  const size=kind==='basic'?(proj.yunaraBasic?.empowered?42:36):proj.yunaraWOrb?.expanded?118:64;
  if(kind==='w'){ctx.rotate(spin!.remainder);if(proj.yunaraWOrb?.expanded)ctx.globalAlpha*=Math.min(1,proj.yunaraWOrb.lingerLeft/.18);}
  if(kind==='basic'&&proj.yunaraBasic?.empowered){
   // Distinguish empowered shots without duplicating the sprite.
   ctx.shadowColor='#c084fc';ctx.shadowBlur=4;
  }
  ok=frame(ctx,kind,i,-size/2,-size/2,size,size);
  // Source-over reinforces translucent trails while fully opaque bead pixels
  // remain unchanged. Same frame/transform, so no new beads or visual reach.
  if(kind==='w'&&ok)frame(ctx,kind,i,-size/2,-size/2,size,size,.45);
 }
 ctx.restore();return ok;
}
export type YunaraCastVisual={actionKind:string;actionTimer:number;actionDuration:number;yunaraQRemaining?:number;yunaraRRemaining?:number;yunaraEVisualFacing?:1|-1};
export function yunaraCastVfx(state:YunaraCastVisual,defeatTimer:number):'q'|'e'|'r'|undefined{
 if(defeatTimer>0||state.actionTimer<=0||state.actionDuration<=0)return;
 if(state.actionKind==='q'&&(state.yunaraQRemaining??0)>0)return 'q';
 if(state.actionKind==='r'&&(state.yunaraRRemaining??0)>0)return 'r';
 if(state.actionKind==='e')return 'e';
}
export function drawYunaraCastVfx(ctx:CanvasRenderingContext2D,state:YunaraCastVisual,defeatTimer:number,facing:1|-1):boolean{
 const kind=yunaraCastVfx(state,defeatTimer);
 if(!kind)return false;
 const progress=1-Math.min(1,Math.max(0,state.actionTimer/state.actionDuration));
 const i=yunaraVfxFrame(progress);
 // Coordinates are in the champion's existing floor-anchored transform.
 // Q uses only the purple orbit, not the four physical beads from this sheet.
 if(kind==='q')return frame(ctx,kind,i,-55,-104,110,110,.70*(1-progress*.4));
 if(kind==='r')return frame(ctx,kind,i,-62,-113,124,124,.9);
 const w=100,h=w*120/224;
 ctx.save();ctx.scale((state.yunaraEVisualFacing??facing)*facing,1);
 const ok=frame(ctx,kind,i,-w*E_TIP[i]+8,-48-h*.5,w,h,.88);
 ctx.restore();return ok;
}

// Preload only when Yunara is actually visible (Campaign transformations can
// happen after initial entry preparation). Refresh occasionally after cache LRU.
let lastPrewarm=-Infinity;
export function prewarmYunaraVfx(time:number){
 if(time>=lastPrewarm&&time-lastPrewarm<2)return;
 lastPrewarm=time;
 for(const def of Object.values(YUNARA_VFX))getCachedImage(def.src);
}
