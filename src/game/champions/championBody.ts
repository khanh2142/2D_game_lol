import type {ChampionKind} from '../types';

export const DEFAULT_CHAMPION_BODY={w:38,h:68} as const;
export const ZAAHEN_BODY_SCALE=1.1;
export function championBodySize(champion:ChampionKind){
 const scale=champion==='zaahen'?ZAAHEN_BODY_SCALE:1;
 return {w:Math.round(DEFAULT_CHAMPION_BODY.w*scale),h:Math.round(DEFAULT_CHAMPION_BODY.h*scale)};
}
/** Preserve center and footing across form changes, including mid-air. */
export function resizeChampionBody(body:{x:number;y:number;w:number;h:number},champion:ChampionKind){
 const size=championBodySize(champion);
 body.x+=(body.w-size.w)/2;
 body.y+=body.h-size.h;
 body.w=size.w;body.h=size.h;
}
