import {ATAKHAN_DISSOLVE_SRC} from './atakhanDeathVisual';
import {REVIVE_VFX_SECONDS,REVIVE_VFX_SRC} from './reviveVisual';
/** Pure timing and asset URLs. Safe to import from combat/encounter/entry without circular render dependencies. */
export const XIN_DISSOLVE_SECONDS=2.4;
export const XIN_DISSOLVE_SRC='/assets/xinzhao/dissolve.webp';
export const YUNARA_GRIEF_SRC='/assets/yunara/grief.webp';
export const FINAL_BOSS_STAGE_MOVE_SECONDS=.65;
export const ZAAHEN_SUMMON_SRC='/assets/zaahen/vfx/summon.webp';
export const ZAAHEN_SUMMON_SECONDS=2.4;
export const XIN_FAREWELL_SECONDS=8.8;
export const FINAL_FAREWELL_LINES=[
  {from:.25,to:2.15,speaker:'yunara',text:'Xin Zhao! Đừng bỏ cuộc…'},
  {from:2.25,to:5.30,speaker:'xinzhao',text:'Yunara, ta phải ngăn hắn. Hãy để ta làm điều cuối cùng này.'},
  {from:5.40,to:6.75,speaker:'yunara',text:'Không… Xin Zhao!'},
  {from:6.85,to:8.65,speaker:'xinzhao',text:'Hãy sống tiếp. Ta tin cô.'},
] as const;
const offset=XIN_FAREWELL_SECONDS;
const reviveStart=offset+13.95,reviveEnd=reviveStart+REVIVE_VFX_SECONDS;
export const FINAL_AFTER_LINES=[
 {from:reviveEnd+.20,to:reviveEnd+2.10,speaker:'player',text:'Xin Zhao đâu rồi?'},
 {from:reviveEnd+2.20,to:reviveEnd+4.90,speaker:'yunara',text:'Anh ấy đã hy sinh để cứu chúng ta…'},
 {from:reviveEnd+5.00,to:reviveEnd+7.60,speaker:'zaahen',text:'Đừng để sự hy sinh của hắn vô nghĩa. Chúng ta còn việc phải làm.'},
] as const;
export const FINAL_ZAAHEN_CINEMATIC={
  farewellEnd:offset,bossGrowls:[.15,2.95,5.75,8.55,offset+5.3,offset+8.1] as const,dissolve:offset+XIN_DISSOLVE_SECONDS,bossRoar:offset+XIN_DISSOLVE_SECONDS+.05,summonEnd:offset+4.8,appear:offset+4.2, cast:offset+10.50, apex:offset+10.80, descend:offset+10.95, impact:offset+11.20, recover:offset+11.45, reviveStart,revivePeak:reviveStart+1.20,reviveEnd,fade:reviveEnd+7.80,end:reviveEnd+8.45,
  height:218,
} as const;
export const FINAL_ZAAHEN_LINES=[
  {from:offset+5.30,to:offset+7.65,speaker:'zaahen',text:'Xin Zhao… lời hứa của ngươi, ta sẽ giữ.'},
  {from:offset+7.75,to:offset+10.40,speaker:'zaahen',text:'Atakhan, cơn đói của ngươi kết thúc ở đây.'},
] as const;
export const FINAL_ZAAHEN_CINEMATIC_ASSETS=[ATAKHAN_DISSOLVE_SRC,REVIVE_VFX_SRC,'/assets/zaahen/run.webp',XIN_DISSOLVE_SRC,ZAAHEN_SUMMON_SRC,YUNARA_GRIEF_SRC,'/assets/zaahen/idle.webp','/assets/zaahen/r.webp','/assets/zaahen/vfx/r.webp','/assets/bosses/atakhan/death.webp'] as const;
