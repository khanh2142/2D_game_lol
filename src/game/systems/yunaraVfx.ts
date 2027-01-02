import type {Projectile} from '../types';
import {getCachedImage} from './imageCache';

// Six-frame 3x2 atlases from the player's generated sheets. Only draw sizes
// change: the existing projectile hitboxes and simulation are untouched.
export const YUNARA_VFX={
 basic:{src:'/assets/yunara/vfx/basic.webp',w:112,h:112},
 w:{src:'/assets/yunara/vfx/w.webp',w:144,h:144},
 w2:{src:'/assets/yunara/vfx/w2.webp',w:240,h:112},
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
 ctx.drawImage(img,i%3*def.w,Math.floor(i/3)*def.h,def.w,def.h,x,y,w,h);
 ctx.restore();return true;
}
export function yunaraProjectileVfx(proj:Projectile):'basic'|'w'|'w2'|undefined {
 if(proj.yunaraBasic)return 'basic';
 if(proj.yunaraSlow)return proj.piercing?'w2':'w';
 return undefined;
}
const W2_TIP=[320,447,493,505,477,438].map(x=>x/512);
const E_TIP=[361,404,493,496,477,397].map(x=>x/512);
export function drawYunaraProjectile(ctx:CanvasRenderingContext2D,proj:Projectile,time:number):boolean{
 const kind=yunaraProjectileVfx(proj);
 if(!kind)return false;
 if((proj.yunaraLaunchDelay??0)>1e-8)return true;
 const life=kind==='basic'?.85:kind==='w'?510/690:570/1400;
 const age=proj.yunaraWOrb?.age??Math.max(0,life-proj.life);
 const i=kind==='w2'?yunaraVfxFrame(age/life):Math.floor(age*14)%6;
 ctx.save();ctx.translate(proj.x,proj.y);
 let ok=false;
 if(kind==='w2'){
  ctx.rotate(Math.atan2(proj.vy,proj.vx));
  const w=104,h=w*112/240;
  // Keep the leading edge aligned with the moving collision center.
  ok=frame(ctx,kind,i,-w*W2_TIP[i],-h*.5,w,h);
 }else{
  const size=kind==='basic'?(proj.yunaraBasic?.empowered?42:36):proj.yunaraWOrb?.expanded?118:64;
  if(kind==='w'){ctx.rotate(age*13);if(proj.yunaraWOrb?.expanded)ctx.globalAlpha*=Math.min(1,proj.yunaraWOrb.lingerLeft/.18);}
  if(kind==='basic'&&proj.yunaraBasic?.empowered){
   // Distinguish empowered shots without duplicating the sprite.
   ctx.shadowColor='#c084fc';ctx.shadowBlur=4;
  }
  ok=frame(ctx,kind,i,-size/2,-size/2,size,size);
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
