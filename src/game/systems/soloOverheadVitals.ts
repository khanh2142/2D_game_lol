import type {ChampionKind} from '../types';
import type {GameEngineContext} from './context';
import {resourceStyle,type ResourceMeter} from './combatResource';
import {eclipseShield} from './eclipse';
import {bloodthirsterShield} from './bloodthirster';
import {shieldbowShield} from './shieldbow';
import {oriEquipped,oriShieldRemaining} from './arcaneItemRules';
export type SoloVitals={hp:number;maxHp:number;shield:number;resource?:ResourceMeter};
/** Practice/solo or a single champion opponent in Dev; never Campaign, mobs, or boss scenes. */
export function soloPlayerVitals(ctx:GameEngineContext):SoloVitals|undefined{
 const p=ctx.player,gear=ctx.save.ioniaGear,time=ctx.time;
 if(p.hp<=0||!ctx.dev.isDevMode||ctx.dev.bossScenarioId||ctx.finalAtakhan||ctx.dev.practiceEnding)return;
 const solo=Boolean(ctx.dev.practice)||(ctx.enemies.length===1&&!!ctx.enemies[0].bot&&!ctx.enemies[0].isDummy);
 if(!solo)return;
 return {hp:p.hp,maxHp:p.maxHp,shield:ctx.yone.shield+eclipseShield(gear,ctx.eclipse,time)+bloodthirsterShield(p,gear,time)+shieldbowShield(p,gear,time)+(oriEquipped(gear)?oriShieldRemaining(p,time):0),resource:p.resource};
}
const ratio=(value:number,max:number)=>Number.isFinite(value)&&Number.isFinite(max)&&max>0?Math.max(0,Math.min(1,value/max)):0;
const BAR_W=48,BAR_H=5;
/** Match the enemy's 48px × 5px overhead bars, but use green for the player.
 * World-space placement follows the head, including the bridge surface projection. */
export function drawSoloPlayerVitals(ctx:CanvasRenderingContext2D,body:{x:number;y:number;w:number;hp:number},v:SoloVitals|undefined,champion:ChampionKind|undefined,offset=0):void{
 if(!v||body.hp<=0||v.maxHp<=0)return;
 const x=body.x+body.w/2-BAR_W/2,y=body.y+offset-16;
 const hp=ratio(v.hp,v.maxHp)*BAR_W,shield=ratio(v.shield,v.maxHp)*BAR_W;
 const frame=(at:number)=>{ctx.fillStyle='rgba(7, 11, 20, 0.85)';ctx.fillRect(x-1,at-1,BAR_W+2,BAR_H+2);};
 ctx.save();
 frame(y);
 if(shield>0){ctx.fillStyle='#f8fafc';ctx.fillRect(x,y,Math.min(BAR_W,hp+shield),BAR_H);}
 ctx.fillStyle='#22c55e';ctx.fillRect(x,y,hp,shield>0?BAR_H-1:BAR_H);
 if(shield>0){ctx.fillStyle='rgba(7,11,20,0.85)';ctx.fillRect(x,y+BAR_H-1,BAR_W,1);ctx.fillStyle='#f8fafc';ctx.fillRect(x,y+BAR_H-1,shield,1);}
 if(v.resource&&v.resource.max>0){const ry=y+BAR_H+2;frame(ry);ctx.fillStyle=resourceStyle(v.resource.kind,champion).color;ctx.fillRect(x,ry,ratio(v.resource.current,v.resource.max)*BAR_W,BAR_H);}
 ctx.restore();
}
