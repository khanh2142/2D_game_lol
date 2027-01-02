/** Shared R flight phases, including the ground-preview baseline. */
export const ZAAHEN_R_RISE=.30,ZAAHEN_R_HOLD=.15,ZAAHEN_R_MIN_FALL=.20;
export const ZAAHEN_R_HOVER_END=ZAAHEN_R_RISE+ZAAHEN_R_HOLD;
export const ZAAHEN_R_IMPACT=ZAAHEN_R_HOVER_END+ZAAHEN_R_MIN_FALL;
/** Hit timing is shared by simulation and the authored animation sheets. */
export const ZAAHEN_SKILL_TIMING={
 w:{impact:.27,recovery:.18,impactFrame:3},
 e:{impact:.24,recovery:.18,impactFrame:3},
 r:{impact:ZAAHEN_R_IMPACT,recovery:.18,impactFrame:5},
} as const;
export type ZaahenTimedSkill=keyof typeof ZAAHEN_SKILL_TIMING;
export const zaahenActionDuration=(skill:ZaahenTimedSkill)=>ZAAHEN_SKILL_TIMING[skill].impact+ZAAHEN_SKILL_TIMING[skill].recovery;
const clamp=(x:number,min:number,max:number)=>Math.min(max,Math.max(min,x));
/** Each 8-frame sheet follows the actual hit rather than a free-running loop. */
export function zaahenSkillFrame(skill:ZaahenTimedSkill,elapsed:number,impactOverride?:number):number{
 const {recovery,impactFrame}=ZAAHEN_SKILL_TIMING[skill],impact=impactOverride??ZAAHEN_SKILL_TIMING[skill].impact;
 if(skill==='r'&&elapsed<impact){if(elapsed<ZAAHEN_R_RISE)return clamp(Math.floor(Math.max(0,elapsed)/ZAAHEN_R_RISE*3),0,2);return elapsed<ZAAHEN_R_HOVER_END?3:4;}
 if(elapsed<impact)return clamp(Math.floor(Math.max(0,elapsed)/impact*impactFrame),0,impactFrame-1);
 return clamp(impactFrame+Math.floor((elapsed-impact)/recovery*(8-impactFrame)),impactFrame,7);
}
export function zaahenQStrikeFrame(strike:1|2,progress:number):number{
 return (strike===1?0:4)+clamp(Math.floor(progress*4),0,3);
}

/** Additional render-only lift. The sheet still supplies the pose and ground impact. */
export const ZAAHEN_R_VISUAL_HEIGHT=104;
export function zaahenRVisualLift(elapsed:number):number{
 const impact=ZAAHEN_R_IMPACT;
 if(elapsed<=0||elapsed>=impact)return 0;
 // Fast take-off, slower apex, accelerating downward slam.
 const progress=elapsed<ZAAHEN_R_RISE?Math.sin(elapsed/ZAAHEN_R_RISE*Math.PI/2):elapsed<ZAAHEN_R_HOVER_END?1:1-((elapsed-ZAAHEN_R_HOVER_END)/(impact-ZAAHEN_R_HOVER_END))**2;
 return ZAAHEN_R_VISUAL_HEIGHT*progress;
}
