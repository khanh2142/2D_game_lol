import {CHAMPION_NAMES} from '../championData';
import type {ChampionKind} from '../types';
import type {FinalAtakhanEncounter} from './finalAtakhan';
import {drawReviveVfx} from './reviveVisual';
import {YUNARA_SPRITES,drawYunaraBody} from '../champions/yunaraVisual';
import {drawAtakhanDefeat} from './atakhanRenderer';
import {getCachedImage} from './imageCache';
import {ZAAHEN_BODY_SCALE} from '../champions/championBody';
import {ZAAHEN_SPRITES} from '../champions/zaahenVisual';
import {drawZaahenVfx,zaahenVfxFrame} from '../champions/zaahenVfx';
import {zaahenSkillFrame,ZAAHEN_R_RISE,ZAAHEN_R_HOVER_END,ZAAHEN_R_IMPACT,ZAAHEN_SKILL_TIMING} from '../champions/zaahenTiming';

import {FINAL_ZAAHEN_CINEMATIC,FINAL_ZAAHEN_LINES,FINAL_FAREWELL_LINES,FINAL_AFTER_LINES,XIN_DISSOLVE_SECONDS,XIN_DISSOLVE_SRC,ZAAHEN_SUMMON_SRC,YUNARA_GRIEF_SRC,FINAL_BOSS_STAGE_MOVE_SECONDS} from './finalAtakhanCinematicTiming';
export {FINAL_ZAAHEN_CINEMATIC,FINAL_ZAAHEN_LINES,FINAL_FAREWELL_LINES,FINAL_AFTER_LINES,FINAL_ZAAHEN_CINEMATIC_ASSETS} from './finalAtakhanCinematicTiming';

type Stage='farewell'|'dissolve'|'summon'|'reveal'|'rise'|'hover'|'slam'|'recover'|'aftermath'|'revive'|'postTalk';
interface Positions {startX:number;startFootY:number;bossX:number;bossFootY:number;yunaraX?:number;playerX?:number;}
const clamp=(n:number,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
const smooth=(n:number)=>{const t=clamp(n);return t*t*(3-2*t);};
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
export interface FinalZaahenSceneSample {
  stage:Stage;x:number;footY:number;groundY:number;facing:1|-1;lift:number;visibility:number;
  bossX:number;bossFootY:number;focusX:number;focusY:number;dialogue?:string;speaker?:'yunara'|'xinzhao'|'zaahen'|'player';dialogueX?:number;postYunaraX?:number;postPlayerX?:number;reviveElapsed?:number;postMoving?:boolean;postYunaraFacing?:1|-1;
  skillElapsed?:number;dissolveFrame?:number;summonFrame?:number;modelFrame:number;vfxFrame?:number;deathAge?:number;fade:number;
}

/** Maps each slowed-down, cinematic phase back to the exact existing R model
 * and VFX timing. The impact frame (model 5, effect 4) occurs at actual landing. */
export function sampleFinalZaahenCinematic(age:number,p:Positions):FinalZaahenSceneSample {
  const t=clamp(Number.isFinite(age)?age:0,0,FINAL_ZAAHEN_CINEMATIC.end);
  const c=FINAL_ZAAHEN_CINEMATIC;
  const facing:1|-1=p.bossX>=p.startX?1:-1;
  // Land along the boss's facing-side edge so the large death animation stays
  // visible rather than being obscured by Zaahen's body.
  const landX=p.bossX-facing*57;
  let stage:Stage=t<c.farewellEnd?'farewell':t<c.dissolve?'dissolve':t<c.summonEnd?'summon':'reveal',lift=0,x=p.startX,groundY=p.startFootY,skillElapsed:number|undefined;
  if(t>=c.cast&&t<c.apex){
    stage='rise';
    const q=clamp((t-c.cast)/(c.apex-c.cast));
    lift=c.height*Math.sin(q*Math.PI/2);
    x=mix(p.startX,landX,smooth(q));
    groundY=mix(p.startFootY,p.bossFootY,smooth(q));
    skillElapsed=q*ZAAHEN_R_RISE;
  }else if(t>=c.apex&&t<c.descend){
    stage='hover';lift=c.height;x=landX;groundY=p.bossFootY;
    skillElapsed=mix(ZAAHEN_R_RISE,ZAAHEN_R_HOVER_END,(t-c.apex)/(c.descend-c.apex));
  }else if(t>=c.descend&&t<c.impact){
    stage='slam';const q=clamp((t-c.descend)/(c.impact-c.descend));
    lift=c.height*(1-q*q);x=landX;groundY=p.bossFootY;
    skillElapsed=mix(ZAAHEN_R_HOVER_END,ZAAHEN_R_IMPACT,q);
  }else if(t>=c.impact&&t<c.recover){
    stage='recover';x=landX;groundY=p.bossFootY;
    skillElapsed=ZAAHEN_R_IMPACT+ZAAHEN_SKILL_TIMING.r.recovery*(t-c.impact)/(c.recover-c.impact);
  }else if(t>=c.recover){
    stage='aftermath';x=landX;groundY=p.bossFootY;
  }
  const postPlayerX=p.playerX??p.startX;
  const side=postPlayerX>1690?-1:1;
  const postYunaraX=postPlayerX+side*77,postZaahenX=postPlayerX-side*77;
  if(t>=c.reviveStart){
    stage=t<c.reviveEnd?'revive':'postTalk';
    x=mix(landX,postZaahenX,smooth((t-c.reviveStart)/1.1));
    groundY=p.startFootY;
  }
  const post=stage==='revive'||stage==='postTalk';
  const postMoving=stage==='revive'&&t-c.reviveStart<1.1;
  const footY=groundY-lift;
  // Smoothly move from the speaking character to the target before apex, then
  // keep both the slamming body and the corpse in view.
  const scenePan=smooth((t-c.cast)/(c.apex-c.cast));
  const focusX=post?postPlayerX:stage==='farewell'?(p.startX+(p.yunaraX??p.startX))/2:mix(p.startX,p.bossX-facing*25,scenePan);
  const dialogue=[...FINAL_FAREWELL_LINES,...FINAL_ZAAHEN_LINES,...FINAL_AFTER_LINES].find(line=>t>=line.from&&t<line.to);
  const focusY=groundY-100-lift*.48;
  const modelFrame=skillElapsed===undefined?Math.floor(Math.max(0,t-c.appear)*5)%6:zaahenSkillFrame('r',skillElapsed);
  return {
    stage,x,footY,groundY,facing:post?(postMoving?(postZaahenX>=landX?1:-1):(postPlayerX>=x?1:-1)):facing,lift,visibility:smooth((t-c.appear)/(c.summonEnd-c.appear)),bossX:p.bossX,bossFootY:p.bossFootY,
    focusX,focusY,dialogue:dialogue?.text,speaker:dialogue?.speaker,dialogueX:dialogue?.speaker==='player'?postPlayerX:dialogue?.speaker==='yunara'?(post?postYunaraX:p.yunaraX??p.startX):x,
    postYunaraX:post?mix(p.yunaraX??p.startX,postYunaraX,smooth((t-c.reviveStart)/1.1)):undefined,postPlayerX:post?postPlayerX:undefined,postMoving,postYunaraFacing:postMoving?(postYunaraX>=(p.yunaraX??p.startX)?1:-1):(postPlayerX>=postYunaraX?1:-1),reviveElapsed:stage==='revive'?t-c.reviveStart:undefined,
    skillElapsed,dissolveFrame:stage==='farewell'?0:stage==='dissolve'?Math.min(7,Math.floor((t-c.farewellEnd)/XIN_DISSOLVE_SECONDS*8)):undefined,summonFrame:stage==='summon'?Math.min(7,Math.floor((t-c.dissolve)/(c.summonEnd-c.dissolve)*8)):undefined,modelFrame,vfxFrame:skillElapsed===undefined?undefined:zaahenVfxFrame('r',skillElapsed),
    deathAge:t>=c.impact?t-c.impact:undefined,
    fade:smooth((t-c.fade)/(c.end-c.fade))*.94,
  };
}

/** Keep the hero's apex and boss's feet in view together on short viewports.
 * For an exceptionally short viewport, compromise instead of abruptly
 * jumping camera from the boss to the airborne character. */
export function finalZaahenCameraY(s:FinalZaahenSceneSample,viewH:number,regionH:number):number {
  const ideal=s.focusY-viewH*.5;
  const lower=s.bossFootY-viewH+18;
  const upper=s.footY-132;
  const target=lower>upper?(lower+upper)/2:clamp(ideal,lower,upper);
  return clamp(target,0,Math.max(0,regionH-viewH));
}

/** Cinematic marks keep the boss away from the prone player and Xin Zhao;
 * prefer a readable ~260px face-off on either side of the summon. */
export function finalZaahenStagingPositions(xinX:number,playerX:number,bounds:{left:number;right:number},bossW:number){
  const lo=bounds.left+bossW/2+20,hi=bounds.right-bossW/2-20;
  const candidates=[-380,-320,-260,-210,210,260,320,380].map(d=>clamp(xinX+d,lo,hi));
  const score=(x:number)=> Math.min(0,Math.abs(x-playerX)-175)*5+Math.min(0,Math.abs(x-xinX)-180)*5-Math.abs(Math.abs(x-xinX)-260)*.3;
  const bossX=candidates.sort((a,b)=>score(b)-score(a))[0];
  const opposite=bossX>=xinX?-1:1;
  const grief=[opposite*100,-opposite*100,opposite*76,-opposite*76].map(d=>clamp(xinX+d,bounds.left+30,bounds.right-30));
  const griefScore=(x:number)=>Math.min(0,Math.abs(x-playerX)-55)*3+Math.min(0,Math.abs(x-xinX)-65)*4+((x-xinX)*opposite>0?15:0);
  return {bossX,yunaraX:grief.sort((a,b)=>griefScore(b)-griefScore(a))[0]};
}
export function prepareFinalZaahenStaging(f:FinalAtakhanEncounter,playerX:number,bounds:{left:number;right:number}){
  const xin=f.allies.xinzhao.x+f.allies.xinzhao.w/2;
  const target=finalZaahenStagingPositions(xin,playerX,bounds,f.enemy.w);
  f.cinematicStage={bossFromX:f.enemy.x,bossToX:target.bossX-f.enemy.w/2,yunaraX:target.yunaraX,playerX};
}
function positions(f:FinalAtakhanEncounter):Positions {
  const a=f.allies.xinzhao,b=f.enemy;
  return {startX:a.x+a.w/2,startFootY:a.y+a.h,bossX:b.x+b.w/2,bossFootY:b.y+b.h,yunaraX:f.cinematicStage?.yunaraX,playerX:f.cinematicStage?.playerX};
}
export function finalZaahenCinematicSample(f:FinalAtakhanEncounter):FinalZaahenSceneSample {
  return sampleFinalZaahenCinematic(f.sceneAge,positions(f));
}

/** Called only during the existing reveal phase after all three have fallen.
 * No rewards or persistent state: encounter retains ownership of aftermath.
 * Set boss.dead once at the landing and leave the corpse in enemies till end.
 */
export function advanceFinalZaahenCinematic(f:FinalAtakhanEncounter,now:number,previousAge:number){
  const c=FINAL_ZAAHEN_CINEMATIC;
  if(f.phase==='reveal'&&f.cinematicStage&&!f.enemy.dead){
    const stage=f.cinematicStage,b=f.enemy,t=clamp(f.sceneAge/FINAL_BOSS_STAGE_MOVE_SECONDS);
    b.x=mix(stage.bossFromX,stage.bossToX,smooth(t));
    const xin=f.allies.xinzhao.x+f.allies.xinzhao.w/2;
    b.vx=t<1&&Math.abs(stage.bossToX-stage.bossFromX)>4?Math.sign(stage.bossToX-stage.bossFromX)*140:0;
    b.facing=b.vx!==0?(b.vx>0?1:-1):(xin>=b.x+b.w/2?1:-1);
    b.aiState='patrol';b.aiTimer=0;b.onGround=true;
  }
  const sample=finalZaahenCinematicSample(f);
  if(f.phase!=='reveal')return {sample,cast:false,impact:false,complete:false};
  f.focusX=sample.focusX;
  const cast=previousAge<c.cast&&f.sceneAge>=c.cast;
  let impact=false;
  if(f.sceneAge>=c.impact&&!f.enemy.dead){
    const boss=f.enemy;
    boss.hp=0;boss.dead=true;boss.vx=0;boss.vy=0;
    boss.retreatTime=now-(f.sceneAge-c.impact);
    boss.atakhanAction=undefined;boss.atakhanFlightPose=undefined;
    impact=true;
  }
  return {sample,cast,impact,complete:f.sceneAge>=c.end};
}

function drawDialogue(ctx:CanvasRenderingContext2D,s:FinalZaahenSceneSample,cameraX:number,cameraY:number,viewW:number,viewH:number,champion:ChampionKind){
  if(!s.dialogue)return;
  const width=Math.min(325,Math.max(150,viewW-28));
  const mobile=viewW<520;
  const left=mobile?cameraX+(viewW-width)/2:Math.max(cameraX+8,Math.min(cameraX+viewW-width-8,(s.dialogueX??s.x)-width/2));
  ctx.save();
  ctx.font='600 14px Arial, sans-serif';
  const lines:string[]=[];let line='';
  for(const word of s.dialogue.split(' ')){
    const next=line?line+' '+word:word;
    if(line&&ctx.measureText(next).width>width-30){lines.push(line);line=word;}else line=next;
  }
  if(line)lines.push(line);
  const height=32+18*lines.length;
  const top=mobile?cameraY+viewH-height-44:Math.max(cameraY+36,Math.min(cameraY+viewH-height-36,s.footY-178-height));
  ctx.globalAlpha*=s.speaker==='zaahen'?s.visibility:1;
  ctx.fillStyle='rgba(15,14,25,.94)';ctx.strokeStyle='#d3af65';ctx.lineWidth=1.3;
  ctx.beginPath();ctx.roundRect(left,top,width,height,8);ctx.fill();ctx.stroke();
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#f7d88e';ctx.font='bold 13px "Beaufort for LoL",Georgia,serif';ctx.fillText(s.speaker==='yunara'?'YUNARA':s.speaker==='xinzhao'?'XIN ZHAO':s.speaker==='player'?CHAMPION_NAMES[champion].toUpperCase():'ZAAHEN',left+width/2,top+13);
  ctx.fillStyle='#f3ebda';ctx.font='600 14px "Beaufort for LoL",Georgia,serif';
  lines.forEach((text,i)=>ctx.fillText(text,left+width/2,top+33+i*18));
  ctx.restore();
}

const XIN_DISSOLVE_ANCHORS=[[149.84,282.16],[145.63,281.51],[139.77,282.16],[136.22,281.51],[161.51,279.55],[144.33,278.25],[112.47,275.65],[112.22,275.65]] as const;
function drawXinDissolve(ctx:CanvasRenderingContext2D,s:FinalZaahenSceneSample){
  const index=s.dissolveFrame;if(index===undefined)return;
  const image=getCachedImage(XIN_DISSOLVE_SRC);if(!image)return;
  const scale=104/288,[ax,ay]=XIN_DISSOLVE_ANCHORS[index];
  ctx.save();ctx.translate(s.x,s.footY);ctx.scale(s.facing,1);
  ctx.drawImage(image,index%4*288,Math.floor(index/4)*288,288,288,-ax*scale,-ay*scale,288*scale,288*scale);ctx.restore();
}
function drawZaahenSummon(ctx:CanvasRenderingContext2D,s:FinalZaahenSceneSample){
  const index=s.summonFrame;if(index===undefined)return;
  const image=getCachedImage(ZAAHEN_SUMMON_SRC);if(!image)return;
  const scale=.62,ax=160,ay=index<4?294:293;
  ctx.save();ctx.translate(s.x,s.footY);
  ctx.drawImage(image,index%4*320,Math.floor(index/4)*320,320,320,-ax*scale,-ay*scale,320*scale,320*scale);ctx.restore();
}
function drawCinematicZaahenModel(ctx:CanvasRenderingContext2D,s:FinalZaahenSceneSample){
  const def=s.postMoving?ZAAHEN_SPRITES.run:s.skillElapsed===undefined?ZAAHEN_SPRITES.idle:ZAAHEN_SPRITES.r;
  const image=getCachedImage(def.src);
  if(!image)return;
  const frame=s.postMoving?Math.floor((s.reviveElapsed??0)*12)%6:s.modelFrame;
  const scale=106/240*ZAAHEN_BODY_SCALE;
  ctx.save();ctx.globalAlpha*=s.visibility;ctx.translate(s.x,s.footY);ctx.scale(s.facing,1);
  ctx.drawImage(image,frame%def.cols*def.w,Math.floor(frame/def.cols)*def.h,def.w,def.h,
    -def.w/2*scale,-def.pivots[frame]*scale,def.w*scale,def.h*scale);
  ctx.restore();
}

/** Bottom row only: original frames 5–8, then hold frame 8. */
export function yunaraGriefFrame(age:number){return clamp(Math.floor(Math.max(0,age-FINAL_ZAAHEN_CINEMATIC.farewellEnd)/XIN_DISSOLVE_SECONDS*4),0,3);}
function drawYunaraGrief(ctx:CanvasRenderingContext2D,f:FinalAtakhanEncounter){
  if(!f.cinematicStage)return;
  const img=getCachedImage(YUNARA_GRIEF_SRC);if(!img)return;
  const index=yunaraGriefFrame(f.sceneAge),anchor=[158.92,159.28,159.28,158.92][index];
  const xin=f.allies.xinzhao,x=f.cinematicStage.yunaraX,scale=94/279;
  ctx.save();ctx.translate(x,xin.y+xin.h);ctx.scale(xin.x+xin.w/2>=x?-1:1,1);
  ctx.drawImage(img,index*288,0,288,288,-anchor*scale,-269.15*scale,288*scale,288*scale);ctx.restore();
}

/** Render in the existing world-coordinate pass (after living enemies/allies).
 * When phase==='reveal', the standard dead-boss branch must skip this boss so
 * it can hold its final authored corpse pose through the entire aftermath. */
export function drawFinalZaahenCinematic(ctx:CanvasRenderingContext2D,f:FinalAtakhanEncounter,time:number,cameraX:number,cameraY:number,viewW:number,viewH:number,champion:ChampionKind='yasuo'){
  if(f.phase!=='reveal')return;
  const s=finalZaahenCinematicSample(f);
  if(f.enemy.dead){
    drawAtakhanDefeat(ctx,f.enemy,time,s.deathAge??0);
  }
  if(s.postYunaraX!==undefined){
    const pose=s.postMoving?'run':'idle',def=YUNARA_SPRITES[pose],img=getCachedImage(def.src);
    if(img){ctx.save();ctx.translate(s.postYunaraX,s.footY);ctx.scale(s.postYunaraFacing??1,1);drawYunaraBody(ctx,img,pose,Math.floor(time*(s.postMoving?12:5))%def.frames,94,null,time);ctx.restore();}
  }else if(f.sceneAge>=FINAL_ZAAHEN_CINEMATIC.dissolve&&f.cinematicStage){
    const pose='idle',def=YUNARA_SPRITES[pose],img=getCachedImage(def.src);
    const a=f.allies.xinzhao,x=f.cinematicStage.yunaraX;
    if(img){ctx.save();ctx.translate(x,a.y+a.h);ctx.scale(s.bossX>=x?1:-1,1);drawYunaraBody(ctx,img,pose,Math.floor(time*5)%def.frames,94,null,time);ctx.restore();}
  }else drawYunaraGrief(ctx,f);
  if(s.reviveElapsed!==undefined&&s.postPlayerX!==undefined)drawReviveVfx(ctx,s.postPlayerX,s.footY,s.reviveElapsed);
  if(s.vfxFrame!==undefined){
    drawZaahenVfx(ctx,{skill:'r',frame:s.vfxFrame,x:s.bossX,y:s.bossFootY,anchorX:160,anchorY:260,
      sx:310/278,sy:310/278,facing:s.facing});
  }
  if(s.stage==='farewell'||s.stage==='dissolve')drawXinDissolve(ctx,{...s,facing:f.cinematicStage?(f.cinematicStage.yunaraX>=s.x?1:-1):s.facing});else if(s.stage==='summon'){if(s.visibility>0)drawCinematicZaahenModel(ctx,s);drawZaahenSummon(ctx,s);}else drawCinematicZaahenModel(ctx,s);
  drawDialogue(ctx,s,cameraX,cameraY,viewW,viewH,champion);
}

/** Optional final full-view fade: invoke in screen coordinates, after world pass. */
export function drawFinalZaahenFade(ctx:CanvasRenderingContext2D,f:FinalAtakhanEncounter|undefined,viewW:number,viewH:number){
  if(f?.phase!=='reveal')return;
  const alpha=finalZaahenCinematicSample(f).fade;
  const impactAge=f.sceneAge-FINAL_ZAAHEN_CINEMATIC.impact;
  ctx.save();const bar=Math.min(30,viewH*.045);ctx.fillStyle='#07070c';ctx.fillRect(0,0,viewW,bar);ctx.fillRect(0,viewH-bar,viewW,bar);
  if(impactAge>=0&&impactAge<.1){ctx.fillStyle='rgba(255,230,165,'+(.34*(1-impactAge/.1))+')';ctx.fillRect(0,0,viewW,viewH);}
  ctx.restore();
  if(alpha<=0)return;
  ctx.save();ctx.fillStyle='rgba(5,5,13,'+alpha+')';ctx.fillRect(0,0,viewW,viewH);ctx.restore();
}
