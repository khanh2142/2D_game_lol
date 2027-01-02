import type {EnemyEntity} from '../types';
import type {XinState} from '../champions/xinzhaoCombat';
import {XIN_E_MARKED_RANGE} from '../champions/xinzhaoDash';
import {getCachedImage} from './imageCache';
import {ireliaMarkAnchor} from './ireliaMarkVisual';
import {skillChannelAnchor} from './skillChannel';

export const XIN_CHALLENGE_ICON='/assets/xinzhao/icons/challenged.webp';
const SIZE=30;
export function isXinChallengeMarked(state:Pick<XinState,'challengeUid'|'challengeRemaining'>|undefined,uid:number):boolean {
 return state?.challengeUid===uid&&state.challengeRemaining>0;
}
export function drawXinChallengeOnEnemy(ctx:CanvasRenderingContext2D,enemy:EnemyEntity,state:Pick<XinState,'challengeUid'|'challengeRemaining'>|undefined,
 image:CanvasImageSource|null=isXinChallengeMarked(state,enemy.uid)?getCachedImage(XIN_CHALLENGE_ICON):null){
 if(enemy.dead||!image||!isXinChallengeMarked(state,enemy.uid))return;
 const anchor=ireliaMarkAnchor(enemy);
 const y=anchor.y-((enemy.ireliaMarkTimer??0)>0?SIZE+3:0);
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.drawImage(image,anchor.x-SIZE/2,y-SIZE/2,SIZE,SIZE);ctx.restore();
}
export function drawXinChallengeOnPlayer(ctx:CanvasRenderingContext2D,player:{x:number;y:number;w:number;h:number;hp:number},
 enemies:readonly EnemyEntity[],surfaceOffset=0,image?:CanvasImageSource|null){
 if(player.hp<=0||!enemies.some(e=>!e.dead&&e.hp>0&&e.bot?.champion==='xinzhao'&&isXinChallengeMarked(e.bot.ionian?.visual.xin,-1)))return;
 const icon=image===undefined?getCachedImage(XIN_CHALLENGE_ICON):image;
 if(!icon)return;
 const anchor=skillChannelAnchor(player,surfaceOffset);
 const stacked=enemies.some(e=>!e.dead&&e.bot?.champion==='irelia'&&(e.bot.ionian?.marked??0)>0);
 const y=Math.min(anchor.y-17-SIZE,player.y+surfaceOffset-64-SIZE)-(stacked?SIZE+3:0);
 ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.drawImage(icon,anchor.x-SIZE/2,y,SIZE,SIZE);ctx.restore();
}


/** E's two-dimensional reach uses the same body center and range as combat.
 * Draw only while a living target has the caster's live W challenge.
 */
export function drawXinChallengeRange(ctx:CanvasRenderingContext2D,
 holder:{x:number;y:number;w:number;h:number;hp:number;dead?:boolean},
 state:Pick<XinState,'challengeUid'|'challengeRemaining'>|undefined,
 target:{x:number;y:number;w:number;h:number;hp:number;uid:number;dead?:boolean}|undefined,
 surfaceOffset=0,hostile=false,eReady=true){
 if(!eReady||holder.hp<=0||holder.dead||!target||target.hp<=0||target.dead||!isXinChallengeMarked(state,target.uid))return;
 const x=holder.x+holder.w/2,y=holder.y+holder.h/2;
 const within=Math.hypot(target.x+target.w/2-x,target.y+target.h/2-y)<=XIN_E_MARKED_RANGE;
 ctx.save();
 // Cool thin/dashed boundary cannot be confused with the solid golden R ring.
 ctx.strokeStyle=hostile?(within?'rgba(251,113,133,.63)':'rgba(251,113,133,.32)'):(within?'rgba(125,211,252,.68)':'rgba(125,211,252,.34)');
 ctx.lineWidth=1.75;ctx.setLineDash([8,9]);
 ctx.beginPath();ctx.arc(x,y+surfaceOffset,XIN_E_MARKED_RANGE,0,Math.PI*2);ctx.stroke();
 ctx.restore();
}
