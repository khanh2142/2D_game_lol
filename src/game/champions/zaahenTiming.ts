/** Hit timing is shared by simulation and the authored animation sheets. */
export const ZAAHEN_SKILL_TIMING={
 w:{impact:.27,recovery:.18,impactFrame:3},
 e:{impact:.24,recovery:.18,impactFrame:3},
 r:{impact:.55,recovery:.18,impactFrame:5},
} as const;
export type ZaahenTimedSkill=keyof typeof ZAAHEN_SKILL_TIMING;
export const zaahenActionDuration=(skill:ZaahenTimedSkill)=>ZAAHEN_SKILL_TIMING[skill].impact+ZAAHEN_SKILL_TIMING[skill].recovery;
const clamp=(x:number,min:number,max:number)=>Math.min(max,Math.max(min,x));
/** Each 8-frame sheet follows the actual hit rather than a free-running loop. */
export function zaahenSkillFrame(skill:ZaahenTimedSkill,elapsed:number):number{
 const {impact,recovery,impactFrame}=ZAAHEN_SKILL_TIMING[skill];
 if(elapsed<impact)return clamp(Math.floor(Math.max(0,elapsed)/impact*impactFrame),0,impactFrame-1);
 return clamp(impactFrame+Math.floor((elapsed-impact)/recovery*(8-impactFrame)),impactFrame,7);
}
export function zaahenQStrikeFrame(strike:1|2,progress:number):number{
 return (strike===1?0:4)+clamp(Math.floor(progress*4),0,3);
}
