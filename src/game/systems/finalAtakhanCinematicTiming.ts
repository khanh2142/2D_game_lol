/** Pure timing and asset URLs. Safe to import from combat/encounter/entry without circular render dependencies. */
export const FINAL_ZAAHEN_CINEMATIC={
  cast:5.7, apex:6.52, descend:7.30, impact:7.85, recover:8.40, fade:10.60, end:11.25,
  height:218,
} as const;
export const FINAL_ZAAHEN_LINES=[
  {from:.50,to:2.85,text:'Xin Zhao… lời hứa của ngươi, ta sẽ giữ.'},
  {from:2.95,to:5.60,text:'Atakhan, cơn đói của ngươi kết thúc ở đây.'},
] as const;
export const FINAL_ZAAHEN_CINEMATIC_ASSETS=['/assets/zaahen/idle.webp','/assets/zaahen/r.webp','/assets/zaahen/vfx/r.webp','/assets/bosses/atakhan/death.webp'] as const;
