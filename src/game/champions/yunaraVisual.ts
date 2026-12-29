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
type State={actionTimer:number;actionDuration:number;actionKind:string;hurtAnimTimer:number};
const frame=(n:number,t:number)=>Math.min(n-1,Math.max(0,Math.floor(n*t)));
export function selectYunaraPose(body:Body,state:State,time:number):{pose:Pose;frame:number}{
 if(body.defeatTimer>0)return {pose:'defeat',frame:frame(5,body.defeatTimer/.72)};
 if(state.hurtAnimTimer>0)return {pose:'hurt',frame:frame(4,1-state.hurtAnimTimer/YUNARA_HURT_DURATION)};
 if(state.actionTimer>0&&(state.actionKind==='basic'||state.actionKind==='w'))return {pose:'basic',frame:frame(6,1-state.actionTimer/Math.max(.001,state.actionDuration))};
 if(!body.onGround){const vy=body.vy??0;return {pose:'jump',frame:vy< -550?0:vy< -250?1:vy< -70?2:vy<100?3:4};}
 if(Math.abs(body.vx)>22)return {pose:'run',frame:Math.floor(Math.max(0,time)*12)%6};
 return {pose:'idle',frame:Math.floor(Math.max(0,time)*5)%4};
}
