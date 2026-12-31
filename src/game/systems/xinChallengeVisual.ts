import type {EnemyEntity} from '../types';
import type {XinState} from '../champions/xinzhaoCombat';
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
