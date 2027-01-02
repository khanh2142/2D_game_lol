import type {XinState} from './xinzhaoCombat';
import {getCachedImage} from '../systems/imageCache';
import {drawXinWSpirit,sampleXinWSpirit,XIN_W_SPIRIT_ATLAS} from './xinzhaoWVisual';
import {XIN_CHALLENGE_ICON} from '../systems/xinChallengeVisual';
import {XIN_W_TIMING,XIN_W_RANGE,XIN_R_RADIUS,XIN_E_TIMING} from './xinzhaoTiming';
export const XIN_SPRITES={
 idle:{src:'/assets/xinzhao/idle.webp',frames:6,cols:3,w:416,h:240},
 run:{src:'/assets/xinzhao/run.webp',frames:6,cols:6,w:416,h:240},
 jump:{src:'/assets/xinzhao/jump.webp',frames:5,cols:5,w:416,h:264},
 basic:{src:'/assets/xinzhao/basic.webp',frames:6,cols:6,w:416,h:240},
 hurt:{src:'/assets/xinzhao/hurt.webp',frames:4,cols:4,w:416,h:240},
 qAttack:{src:'/assets/xinzhao/qAttack.webp',frames:12,cols:4,w:512,h:288},
 w:{src:'/assets/xinzhao/w.webp',frames:12,cols:4,w:512,h:288},
 e:{src:'/assets/xinzhao/e.webp',frames:5,cols:3,w:512,h:288},
 r:{src:'/assets/xinzhao/r.webp',frames:6,cols:3,w:512,h:288},
 defeat:{src:'/assets/xinzhao/death.webp',frames:5,cols:5,w:416,h:240},
} as const;
export const XIN_R_RING={src:'/assets/xinzhao/rRing.webp',w:320,h:144,cols:3,frames:6} as const;
export const XIN_R_ORBIT_ICON='/assets/xinzhao/icons/demacia-r.png';
export const XIN_Q_GLOW={src:'/assets/xinzhao/qGlow.webp',frames:4,w:128,h:48} as const;
type Body={onGround:boolean;vx:number;vy?:number;hitFlashTimer:number;defeatTimer:number;facing:1|-1; x:number;y:number;w:number;h:number};
type Visual={actionKind:string;actionTimer:number;actionDuration:number;hurtAnimTimer:number;xin?:XinState};
const frame=(n:number,t:number)=>Math.min(n-1,Math.max(0,Math.floor(n*t)));
// Match the 6 fps cadence of the original Yasuo/Yone idle loops.
export function xinIdleFrame(time:number):number{
 return Math.floor(Math.max(0,time)*6)%XIN_SPRITES.idle.frames;
}
export function selectXinPose(b:Body,v:Visual,time:number):{pose:keyof typeof XIN_SPRITES;frame:number}{
 if(b.defeatTimer>0)return {pose:'defeat',frame:frame(5,b.defeatTimer/.72)};
 if(v.hurtAnimTimer>0)return {pose:'hurt',frame:frame(4,1-v.hurtAnimTimer/.36)};
 if(v.actionTimer>0){
  const progress=1-v.actionTimer/Math.max(.001,v.actionDuration);
  if(v.actionKind==='basic'){
   const strike=v.xin?.qVisualStrike;
   // Each landed/attempted empowered basic plays only its own four-frame row.
   if(strike&&strike>=1&&strike<=3)return {pose:'qAttack',frame:(strike-1)*4+frame(4,progress)};
   return {pose:'basic',frame:frame(6,progress)};
  }
  if(v.actionKind==='w'){
   const elapsed=v.actionDuration-v.actionTimer;
   // Ten sweep frames before the shared 270 ms thrust; two thrust frames afterward.
   return {pose:'w',frame:elapsed<XIN_W_TIMING.thrust-1e-7?frame(10,elapsed/XIN_W_TIMING.thrust):elapsed<XIN_W_TIMING.recover?10:11};
  }
  if(v.actionKind==='e'){
   const elapsed=progress*XIN_E_TIMING.action;
   return {pose:'e',frame:elapsed<.026?0:elapsed<.068?1:elapsed<XIN_E_TIMING.travel?2:elapsed<.235?3:4};
  }
  if(v.actionKind==='r')return {pose:'r',frame:frame(6,progress)};
  // Q activation empowers the spear without playing an attack before one is issued.
 }
 if(!b.onGround){const vy=b.vy??0;return {pose:'jump',frame:vy< -550?0:vy< -250?1:vy< -70?2:vy<100?3:4};}
 if(Math.abs(b.vx)>22)return {pose:'run',frame:Math.floor(Math.max(0,time)*12)%6};
 return {pose:'idle',frame:xinIdleFrame(time)};
}
// Per-frame spear-tip anchors in source pixels; the light stays on the physical spear,
 // not the character body. The four supplied light frames are additive, not a second spear.
const TIP:Partial<Record<keyof typeof XIN_SPRITES,readonly ((readonly [number,number,number])|undefined)[]>>={
 idle:Array.from({length:XIN_SPRITES.idle.frames},()=>[355,77,-.48] as const),
 run:[[364,125,-.19],[356,131,-.19],[336,123,-.18],[356,130,-.17],[353,127,-.17],[355,123,-.18]],
 jump:[[360,142,-.27],[380,96,-.33],[360,104,-.31],[323,109,-.34],[345,110,-.32]],
 basic:[[316,77,-.62],[325,119,-.29],[366,134,-.14],[383,134,-.06],[365,112,-.26],[316,82,-.57]],
 hurt:[[345,74,-.46],[304,57,-.68],[327,72,-.57],[345,75,-.46]],
 w:[[399,182,-.13],[393,190,-.12],[360,200,.02],[288,222,.6],[149,210,2.96],[152,200,3.14],undefined,[387,191,-.15],[386,179,-.1],[378,177,-.1],[386,172,-.08],[406,166,-.12]],
 e:[[400,181,-.22],[421,147,-.27],[433,180,-.16],[442,189,.01],[388,129,-.47]],
 r:[[385,219,.19],[375,153,-.24],[388,108,-.54],[402,111,-.45],[407,187,.1],[378,142,-.42]],
};
export function xinSpearGlows(b:Pick<Body,'defeatTimer'>,v:Visual){return b.defeatTimer<=0&&(v.xin?.qStacks??0)>0&&(v.xin?.qRemaining??0)>0;}
export function sampleXinRIcons(remaining:number){
 if(remaining<=0)return [];
 const phase=-remaining*Math.PI*2/1.25;
 return [0,Math.PI].map(delta=>{
  const angle=phase+delta,depth=Math.sin(angle);
  return {x:Math.cos(angle)*37,y:depth*10,front:depth>=0,alpha:depth>=0?1:.84,size:depth>=0?32:29};
 });
}
export function drawXinRIcons(ctx:CanvasRenderingContext2D,b:Pick<Body,'x'|'y'|'w'|'h'|'defeatTimer'>,remaining:number,front:boolean,
 image?:CanvasImageSource|null){
 if(b.defeatTimer>0||remaining<=0)return;
 const icon=image===undefined?getCachedImage(XIN_R_ORBIT_ICON):image;
 if(!icon)return;
 const x=b.x+b.w/2,y=b.y+b.h*.47;
 for(const orb of sampleXinRIcons(remaining)){
  if(orb.front!==front)continue;
  ctx.save();ctx.globalAlpha*=orb.alpha;ctx.shadowColor='rgba(255,219,145,.68)';ctx.shadowBlur=3;
  ctx.drawImage(icon,x+orb.x-orb.size/2,y+orb.y-orb.size/2,orb.size,orb.size);ctx.restore();
 }
}
export function drawXinRBoundary(ctx:CanvasRenderingContext2D,x:number,y:number,remaining:number,image?:CanvasImageSource|null){
 if(remaining<=0)return;
 const art=image===undefined?getCachedImage(XIN_R_RING.src):image;
 ctx.save();ctx.translate(x,y);
 if(art){
  const f=((Math.floor(-remaining*12)%XIN_R_RING.frames)+XIN_R_RING.frames)%XIN_R_RING.frames;
  // The authored perspective ring replaces the flat gold outline. Its long
  // axis matches the 300px diameter of the unchanged gameplay boundary.
  const w=XIN_R_RADIUS*2*1.09,h=w*XIN_R_RING.h/XIN_R_RING.w;
  ctx.drawImage(art,(f%3)*XIN_R_RING.w,Math.floor(f/3)*XIN_R_RING.h,XIN_R_RING.w,XIN_R_RING.h,-w/2,-h/2,w,h);
 }else{
  ctx.strokeStyle='rgba(255,211,111,.8)';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,XIN_R_RADIUS,0,Math.PI*2);ctx.stroke();
 }
 ctx.restore();
}
let last=-Infinity;
export function drawXinModel(ctx:CanvasRenderingContext2D,b:Body,v:Visual,time:number){
 if(time<last||time-last>=2){last=time;for(const def of Object.values(XIN_SPRITES))getCachedImage(def.src);getCachedImage(XIN_Q_GLOW.src);getCachedImage(XIN_W_SPIRIT_ATLAS.src);getCachedImage(XIN_CHALLENGE_ICON);getCachedImage(XIN_R_ORBIT_ICON);getCachedImage(XIN_R_RING.src);}
 const p=selectXinPose(b,v,time);let pose=p.pose,def=XIN_SPRITES[pose],im=getCachedImage(def.src),i=p.frame;
 if(!im){pose='idle';def=XIN_SPRITES.idle;im=getCachedImage(def.src);i=0;}
 const x=b.x+b.w/2,y=b.y+b.h;
 if(b.defeatTimer<=0&&(v.xin?.rRemaining??0)>0){
  drawXinRBoundary(ctx,x,b.y+b.h/2,v.xin!.rRemaining);
  drawXinRIcons(ctx,b,v.xin!.rRemaining,false);
 }
 if(im?.complete&&im.naturalWidth){
  ctx.save();ctx.translate(x,y);ctx.scale(b.facing,1);const scale=98/240,h=def.h*scale,w=def.w*scale;
  const sx=(i%def.cols)*def.w,sy=Math.floor(i/def.cols)*def.h;
  if(pose==='e'&&v.actionKind==='e'){
   const path=v.xin?.pending;
   if(path?.kind==='e'&&i>0&&i<3){
    const incline=Math.max(-.66,Math.min(.66,Math.atan2(path.destY-path.startY,Math.abs(path.dest-path.startX))))*.75;
    ctx.translate(0,-h*.45);ctx.rotate(incline);ctx.translate(0,h*.45);
   }
   const elapsed=v.actionDuration-v.actionTimer,progress=Math.max(0,Math.min(1,elapsed/XIN_E_TIMING.travel));
   const strength=Math.sin(progress*Math.PI);
   if(elapsed<XIN_E_TIMING.travel&&strength>.03){
    ctx.save();ctx.globalAlpha*=strength*.72;
    const trail=ctx.createLinearGradient(-94,-40,15,-40);
    trail.addColorStop(0,'rgba(94,165,255,0)');trail.addColorStop(.7,'rgba(128,193,255,.55)');trail.addColorStop(1,'rgba(230,246,255,.85)');
    ctx.fillStyle=trail;ctx.beginPath();ctx.moveTo(-94,-34);ctx.quadraticCurveTo(-38,-52,15,-40);ctx.quadraticCurveTo(-42,-31,-94,-34);ctx.fill();
    ctx.strokeStyle=trail;ctx.lineWidth=1.6;
    for(const y of [-25,-53]){ctx.beginPath();ctx.moveTo(-81,y);ctx.lineTo(7,y-3);ctx.stroke();}
    ctx.restore();
   }
  }
  const spirit=pose==='w'?sampleXinWSpirit(i,v.actionDuration-v.actionTimer,XIN_W_RANGE,scale):undefined;
  if(spirit)drawXinWSpirit(ctx,spirit);
  ctx.drawImage(im,sx,sy,def.w,def.h,-w/2,-h+3,w,h);
  const anchor=TIP[pose]?.[i];
  if(anchor&&xinSpearGlows(b,v)){
   const glow=getCachedImage(XIN_Q_GLOW.src);
   if(glow?.complete&&glow.naturalWidth){
    const g=Math.floor(Math.max(0,time)*12)%XIN_Q_GLOW.frames;
    ctx.save();ctx.translate(-w/2+anchor[0]*scale,-h+3+anchor[1]*scale);ctx.rotate(anchor[2]);
    ctx.globalCompositeOperation='screen';
    const pulse=.72+.18*Math.sin(time*Math.PI*5);
    const halo=ctx.createRadialGradient(-6,0,1,-6,0,13);
    halo.addColorStop(0,'rgba(255,232,155,.83)');halo.addColorStop(.35,'rgba(156,207,255,.55)');halo.addColorStop(1,'rgba(95,170,255,0)');
    ctx.globalAlpha=pulse;ctx.fillStyle=halo;ctx.fillRect(-19,-13,26,26);
    ctx.globalAlpha=1;ctx.drawImage(glow,g*128,0,128,48,-49,-10,55,20);ctx.restore();
   }
  }
  ctx.restore();
 }
 if(b.defeatTimer<=0&&(v.xin?.rRemaining??0)>0)drawXinRIcons(ctx,b,v.xin!.rRemaining,true);
}
