/** Pure timing and asset URLs. Safe to import from combat/encounter/entry without circular render dependencies. */
export const XIN_DISSOLVE_SECONDS=2.4;
export const XIN_DISSOLVE_SRC='/assets/xinzhao/dissolve.webp';
export const ZAAHEN_SUMMON_SRC='/assets/zaahen/vfx/summon.webp';
export const ZAAHEN_SUMMON_SECONDS=2.4;
export const FINAL_ZAAHEN_CINEMATIC={
  dissolve: XIN_DISSOLVE_SECONDS,summonEnd:4.8,appear:4.2, cast:10.50, apex:11.32, descend:12.10, impact:12.65, recover:13.20, fade:15.40, end:16.05,
  height:218,
} as const;
export const FINAL_ZAAHEN_LINES=[
  {from:5.30,to:7.65,text:'Xin Zhao… lời hứa của ngươi, ta sẽ giữ.'},
  {from:7.75,to:10.40,text:'Atakhan, cơn đói của ngươi kết thúc ở đây.'},
] as const;
export const FINAL_ZAAHEN_CINEMATIC_ASSETS=[XIN_DISSOLVE_SRC,ZAAHEN_SUMMON_SRC,'/assets/zaahen/idle.webp','/assets/zaahen/r.webp','/assets/zaahen/vfx/r.webp','/assets/bosses/atakhan/death.webp'] as const;
