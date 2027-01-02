/** Pure timing and asset URLs. Safe to import from combat/encounter/entry without circular render dependencies. */
export const XIN_DISSOLVE_SECONDS=2.4;
export const XIN_DISSOLVE_SRC='/assets/xinzhao/dissolve.webp';
export const FINAL_ZAAHEN_CINEMATIC={
  dissolve: XIN_DISSOLVE_SECONDS, cast:8.10, apex:8.92, descend:9.70, impact:10.25, recover:10.80, fade:13.00, end:13.65,
  height:218,
} as const;
export const FINAL_ZAAHEN_LINES=[
  {from:2.90,to:5.25,text:'Xin Zhao… lời hứa của ngươi, ta sẽ giữ.'},
  {from:5.35,to:8.00,text:'Atakhan, cơn đói của ngươi kết thúc ở đây.'},
] as const;
export const FINAL_ZAAHEN_CINEMATIC_ASSETS=[XIN_DISSOLVE_SRC,'/assets/zaahen/idle.webp','/assets/zaahen/r.webp','/assets/zaahen/vfx/r.webp','/assets/bosses/atakhan/death.webp'] as const;
