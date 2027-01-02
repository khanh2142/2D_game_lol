/** Shared W timing keeps the pose, committed thrust and attached spear visual in sync. */
export const XIN_W_TIMING={action:.54,thrust:.27,recover:.43} as const;
export const XIN_W_RANGE=260;

export const XIN_R_RADIUS=150;
/** Shared physical travel and pose timing, no change to damage or reach. */
export const XIN_E_TIMING={travel:.18,impact:.20,action:.29} as const;
export function xinEDashProgress(progress:number){
 const t=Math.max(0,Math.min(1,progress));
 return t*t*(3-2*t);
}
