export const YUNARA_MAX_STACKS=4;
export const YUNARA_HURT_DURATION=.36;
export const YUNARA_ATTACK_DURATION=.30;
export const YUNARA_SPRITES={
 idle:{src:'/assets/yunara/idle.webp',frames:4,w:192,h:232},
 run:{src:'/assets/yunara/run.webp',frames:6,w:256,h:232},
 jump:{src:'/assets/yunara/jump.webp',frames:5,w:224,h:232},
 basic:{src:'/assets/yunara/basic.webp',frames:6,w:224,h:232},
 hurt:{src:'/assets/yunara/hurt.webp',frames:4,w:224,h:232},
 defeat:{src:'/assets/yunara/death.webp',frames:5,w:224,h:232}
} as const;
type Pose='idle'|'run'|'jump'|'basic'|'hurt'|'defeat';
type Body={onGround:boolean;vx:number;vy?:number;hitFlashTimer:number;defeatTimer:number};
type State={actionTimer:number;actionDuration:number;actionKind:string;hurtAnimTimer:number;yunaraE2Visual?:boolean};
const frame=(n:number,t:number)=>Math.min(n-1,Math.max(0,Math.floor(n*t)));
export function selectYunaraPose(body:Body,state:State,time:number):{pose:Pose;frame:number}{
 if(body.defeatTimer>0)return {pose:'defeat',frame:frame(5,body.defeatTimer/.72)};
 if(state.hurtAnimTimer>0)return {pose:'hurt',frame:frame(4,1-state.hurtAnimTimer/YUNARA_HURT_DURATION)};
 if(state.actionTimer>0&&(state.actionKind==='basic'||state.actionKind==='w'))return {pose:'basic',frame:frame(6,1-state.actionTimer/Math.max(.001,state.actionDuration))};
 const dash=yunaraE2Pose(state);if(dash)return {pose:'run',frame:dash.frame};
 if(!body.onGround){const vy=body.vy??0;return {pose:'jump',frame:vy< -550?0:vy< -250?1:vy< -70?2:vy<100?3:4};}
 if(Math.abs(body.vx)>22)return {pose:'run',frame:Math.floor(Math.max(0,time)*12)%6};
 return {pose:'idle',frame:Math.floor(Math.max(0,time)*5)%4};
}

// Centers in the original atlas cell (not world space). Some running/casting
// frames have occluded or released beads; do not paint extra floating orbs.
export const YUNARA_ORB_CENTERS:Readonly<Record<Exclude<Pose,'defeat'>,readonly (readonly (readonly [number,number])[])[]>>={
 idle:[
  [[44,60],[39,100],[151,77],[151,110]],
  [[44,53],[37,96],[153,68],[153,104]],
  [[44,57],[41,96],[159,87],[159,114]],
  [[44,60],[39,100],[151,77],[151,110]],
 ],
 run:[
  [[68,56],[46,89],[174,99]],
  [[67,53],[179,93]],
  [[63,62],[182,83],[172,148]],
  [[66,51],[51,112],[180,86],[154,123]],
  [[74,54],[47,85],[188,80],[176,111]],
  [[66,57],[60,92],[177,84],[161,116]],
 ],
 jump:[
  [[66,69],[54,111],[172,99],[166,129]],
  [[60,53],[51,100],[166,81],[164,112]],
  [[57,56],[45,100],[162,78],[161,109]],
  [[52,57],[41,101],[159,77],[159,114]],
  [[61,57],[49,101],[169,81],[168,112]],
 ],
 basic:[
  [[56,68],[55,110],[161,86],[161,115]],
  [[58,66],[53,114],[163,97]],
  [[57,67],[51,115],[159,80],[166,99]],
  [[56,67],[52,113],[159,73]], // detached projectile is drawn separately
  [[65,66],[63,111],[168,87],[172,116]],
  [[60,67],[58,111],[163,84],[163,115]],
 ],
 hurt:[
  [[61,62],[55,103],[166,80],[166,112]],
  [[45,59],[38,94],[148,68],[164,96]],
  [[69,62],[54,100],[176,80],[178,110]],
  [[62,63],[55,104],[168,78],[166,111]],
 ],
};

export function yunaraOrbGlowMode(defeatTimer:number, state:{yunaraQRemaining?:number;yunaraRRemaining?:number}):'q'|'r'|null {
 if(defeatTimer>0)return null;
 if((state.yunaraRRemaining??0)>0)return 'r';
 return (state.yunaraQRemaining??0)>0?'q':null;
}

// Small screen-blended halos preserve the painted bead texture and track the
// same frame, size, floor anchor and facing transform as the sprite itself.
export function drawYunaraOrbGlow(ctx:CanvasRenderingContext2D, pose:Pose, index:number, height:number, mode:'q'|'r', time:number){
 if(pose==='defeat')return;
 const points=YUNARA_ORB_CENTERS[pose][index];
 if(!points)return;
 const def=YUNARA_SPRITES[pose], scale=height/def.h;
 const pulse=.87+.13*Math.sin(time*(mode==='r'?8:5));
 const radius=(mode==='r'?23:18)*scale*pulse;
 ctx.save();
 ctx.globalCompositeOperation='screen';
 for(const [sx,sy] of points){
  const x=(sx-def.w/2)*scale,y=(sy-def.h)*scale;
  const gradient=ctx.createRadialGradient(x,y,0,x,y,radius);
  if(mode==='r'){
   gradient.addColorStop(0,'rgba(255,236,166,0.90)');
   gradient.addColorStop(.29,'rgba(255,198,103,0.65)');
   gradient.addColorStop(.55,'rgba(204,106,255,0.44)');
   gradient.addColorStop(1,'rgba(155,72,255,0)');
  }else{
   gradient.addColorStop(0,'rgba(228,196,255,0.84)');
   gradient.addColorStop(.33,'rgba(190,122,255,0.52)');
   gradient.addColorStop(1,'rgba(145,75,250,0)');
  }
  ctx.fillStyle=gradient;
  ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
 }
 ctx.restore();
}

/** R-only body light, driven by the alpha of the live pose. Q keeps bead glow only.
 * Two short shadow passes follow the silhouette; a dim additive layer lifts the clothes/face
 * without bleaching the painted texture. No new bitmap, no change to model scale. */
export function drawYunaraBody(ctx:CanvasRenderingContext2D,sprite:CanvasImageSource,pose:Pose,index:number,height:number,mode:'q'|'r'|null,time:number){
 const def=YUNARA_SPRITES[pose],width=height*def.w/def.h;
 const draw=()=>ctx.drawImage(sprite,index*def.w,0,def.w,def.h,-width/2,-height,width,height);
 if(mode!=='r'||pose==='defeat'){draw();return;}
 const pulse=.82+.18*Math.sin(time*7);
 ctx.save();
 ctx.globalAlpha*=.86;
 ctx.shadowColor='rgba(169,85,255,0.98)';ctx.shadowBlur=16+5*pulse;
 draw();ctx.restore();
 ctx.save();
 ctx.shadowColor='rgba(255,222,139,0.94)';ctx.shadowBlur=6+3*pulse;
 draw();ctx.restore();
 ctx.save();
 ctx.globalCompositeOperation='screen';ctx.globalAlpha*=.14+.07*pulse;
 draw();ctx.restore();
}


/** E2 uses the existing run atlas for a forward lean, then recovers to upright. */
export function yunaraE2Pose(state:State):{frame:number;lean:number}|undefined{
 if(!state.yunaraE2Visual||state.actionKind!=='e'||state.actionTimer<=0||state.actionDuration<=0)return;
 const progress=Math.max(0,Math.min(1,1-state.actionTimer/state.actionDuration));
 const reach=Math.min(1,progress/.18),recover=Math.max(0,1-Math.max(0,progress-.55)/.45);
 return {frame:progress<.2?0:progress<.6?2:4,lean:.32*reach*recover};
}
/** Two real run-sheet afterimages, behind motion; no extra image or simulation state. */
export function drawYunaraRunTrail(ctx:CanvasRenderingContext2D,sprite:CanvasImageSource,pose:Pose,index:number,height:number,body:{onGround:boolean;vx:number;facing:1|-1;defeatTimer:number},remaining:number){
 if(pose!=='run'||remaining<=0||body.defeatTimer>0||!body.onGround||Math.abs(body.vx)<=22)return;
 const def=YUNARA_SPRITES.run,width=height*def.w/def.h,back=-Math.sign(body.vx)*body.facing;
 const distance=Math.max(12,Math.min(24,Math.abs(body.vx)*.085)),fade=Math.min(1,remaining/.16);
 for(const step of [2,1]){
  ctx.save();ctx.globalAlpha*=fade*(step===2?.12:.26);
  const prev=(index-step+def.frames)%def.frames;
  ctx.drawImage(sprite,prev*def.w,0,def.w,def.h,back*distance*step-width/2,-height,width,height);
  ctx.restore();
 }
}
