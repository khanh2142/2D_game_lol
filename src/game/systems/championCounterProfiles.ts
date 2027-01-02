import type {ChampionKind} from '../types';
import type {GameEngineContext} from './context';

/** Target-indexed, reusable combat knowledge. Rules only observe actual/telegraphed
 * game state. No future inputs, extra invulnerability or cooldown bypass. */
export type CounterSignal='lineWindup'|'ireliaCut'|'karmaCast'|'shenDash'|'zedShadowCast'|'yasuoReadyTornado'|'zaahenWindup';
export interface ChampionCounterProfile {
  readonly danger:string;
  readonly response:string;
  readonly punishWindow:string;
  readonly signals:readonly CounterSignal[];
  readonly lineDodgeWindup?:number;
  readonly readyTornadoSpacing?:boolean;
  readonly ireliaVsYonePolicy?:boolean;
  readonly ireliaCutThreat?:boolean;
}
const DEFAULT_COUNTER:ChampionCounterProfile={danger:'Kỹ năng đang tung',response:'Né theo hướng và địa hình, giữ khoảng cách hợp tướng.',punishWindow:'Phản công sau động tác.',signals:[]};
export const CHAMPION_COUNTER_PROFILES:Readonly<Record<ChampionKind,ChampionCounterProfile>>={
  yasuo:{
    danger:'Q3 sẵn sàng; E+Q3 áp sát; R lên mục tiêu bị hất tung; W chặn đạn.',
    response:'Tách khỏi đường lốc, nhảy/né sau khi thấy đạn thật. Không ném projectile qua Tường Gió.',
    punishWindow:'Sau Q3 trượt hay E vừa hết; tránh lao vào khi Yasuo còn Q3.',
    signals:['yasuoReadyTornado'],readyTornadoSpacing:true,
  },
  yone:{
    danger:'Q3 lao/hất tung, R vận chiêu theo đường thẳng; E ghi damage rồi thu hồn.',
    response:'Né Q3/R theo tín hiệu hiện ra; nhảy chỉ nếu còn đủ thời gian. Giữ phòng ngự khi E đang còn.',
    punishWindow:'Q3 hoặc R đã trượt, hoặc Yone vừa trở về điểm xuất hồn.',
    signals:['lineWindup'],lineDodgeWindup:.10,ireliaVsYonePolicy:true,
  },
  irelia:{
    danger:'E hai lưỡi, R đánh dấu, Q reset; đủ 4 nội tại tăng AD/tốc đánh; W giảm damage.',
    response:'Tránh đường E/R, đừng dồn sát thương vào W đang gồng. Giữ phòng thủ khi thấy E bắt đầu cắt.',
    punishWindow:'Sau W kết thúc hoặc Q không reset; ép khi nội tại ít stack.',
    signals:['ireliaCut'],ireliaCutThreat:true,
  },
  karma:{
    danger:'Q đạn thẳng, W dây trói, đòn cường hóa Mantra và R vùng.',
    response:'Né đường Q, thoát dây trước khi trói, không đứng trong vùng R báo trước; lưu áp sát để phản công.',
    punishWindow:'Khiên E tắt, Q/R đã trượt hoặc Mantra vừa tiêu.',
    signals:['karmaCast'],
  },
  shen:{
    danger:'E khiêu khích, W bảo hộ chặn đánh thường, Q ba đòn theo HP tối đa.',
    response:'Tránh đường E; đừng đánh thường khi mục tiêu nằm trong vòm W. Dùng kỹ năng hoặc đợi hết vòm.',
    punishWindow:'Sau E trượt, W hết hoặc ba đòn Q đã dùng.',
    signals:['shenDash'],
  },
  zaahen:{danger:'Q tái kích hoạt hất tung; W kéo và choáng 0,25s, E áp sát, R giáng hồi máu; đủ 8 Quyết Đoán có thể hồi sinh nếu CD sẵn sàng.',response:'Né W/R theo tín hiệu đang vận chiêu và ngắt trao đổi 5 giây để mất stack. Không khô máu khi đủ stack và hồi sinh sẵn sàng.',punishWindow:'Sau W trượt, R tiếp đất không trúng hoặc hết stack; tận dụng 60s hồi chiêu hồi sinh.',signals:['zaahenWindup']},
  xinzhao:{danger:'Tam Kích hất tung, W đánh dấu và E áp sát.',response:'Né đâm W; vào vòng Bán Nguyệt Thương để gây sát thương.',punishWindow:'Sau Tam Kích hoặc khi R hết hiệu lực.',signals:['lineWindup']},
  yunara:{danger:'Đòn đánh xa, Q tăng tốc đánh và R cường hóa W/E.',response:'Né W, giữ thế phòng thủ khi R đang hoạt động.',punishWindow:'Khi R kết thúc hoặc E vừa dùng.',signals:['lineWindup']},
  zed:{
    danger:'Bóng W/R tạo nhiều nguồn Q/E; dấu R ghi damage rồi nổ.',
    response:'Đổi hướng khi thấy phi tiêu, tách khỏi cụm bóng. Phòng thủ lúc Zed đang dồn dấu R, không đuổi theo bóng mù.',
    punishWindow:'Sau đổi bóng, hết dấu R hoặc Q trượt.',
    signals:['zedShadowCast'],
  },
};
export function getChampionCounterProfile(opponent:ChampionKind|string):ChampionCounterProfile{
  return Object.prototype.hasOwnProperty.call(CHAMPION_COUNTER_PROFILES,opponent)?CHAMPION_COUNTER_PROFILES[opponent as ChampionKind]:DEFAULT_COUNTER;
}
/** Each bot queries exactly one profile for its opponent; only visible cues are
 * returned, never an instruction to dodge when the bot is in CC/on cooldown. */
export function observeCounterThreat(ctx:GameEngineContext,profile=getChampionCounterProfile(ctx.getChampion())):boolean{
  return profile.signals.some(signal=>{
    switch(signal){
      case 'lineWindup':return ctx.yone?.action?.kind==='q3'||ctx.yone?.action?.kind==='r';
      case 'ireliaCut':return Boolean(ctx.allyChampion?.ireliaECut||ctx.allyChampion?.ireliaRLaunch);
      case 'karmaCast':return (ctx.allyChampion?.actionTimer??0)>0&&(ctx.allyChampion?.actionKind==='q'||ctx.allyChampion?.actionKind==='w'||ctx.allyChampion?.actionKind==='r');
      case 'shenDash':return (ctx.player?.dashingTimer??0)>0;
      case 'zaahenWindup':return Boolean(ctx.allyChampion?.zaahen?.pending&&['w','e','r'].includes(ctx.allyChampion.zaahen.pending.kind));
      case 'zedShadowCast':return Boolean(ctx.projectiles?.some(p=>p.fromPlayer&&p.isSkill&&p.life>0));
      // Ready tornado is a spacing risk, not an actual damage windup.
      case 'yasuoReadyTornado':return false;
    }
  });
}
