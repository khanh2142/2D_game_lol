import { XIN_W_RANGE, XIN_W_TIMING } from './xinzhaoTiming';
import {YUNARA_W_ORB} from './yunaraWBalance';
import { YUNARA_MAX_STACKS } from './yunaraVisual';
import { SHEN_R_SOLO_COOLDOWN, shenRCooldown } from './shenKit';
import { IRELIA_W_COOLDOWN } from './ireliaWBalance';
import {IRELIA_Q_MARK_BONUS,IRELIA_Q_ON_HIT_SCALE} from './ireliaSkillBalance';
import { IRELIA_Q_KILL_HEAL_CAP, IRELIA_Q_KILL_HEAL_RATIO } from './ireliaQ';
import { KARMA_R_AP_RATIO, KARMA_R_BASE_DAMAGE, KARMA_R_COOLDOWN, KARMA_R_RADIUS, KARMA_R_TARGET_RANGE, KARMA_R_WARNING_SECONDS, KARMA_R_STUN_SECONDS } from './karmaMantraBlast';
import type { CombatSkill } from '../types';
import { getChampionQCooldown, IRELIA_ICONS, KARMA_ICONS, SHEN_ICONS, YUNARA_ICONS, XIN_ICONS, ZAAHEN_ICONS } from '../worldData';

export type PlayableIonianAlly = 'karma' | 'shen' | 'irelia' | 'yunara' | 'xinzhao' | 'zaahen';

export const ALLY_CHAMPION_COOLDOWNS: Record<PlayableIonianAlly, Record<CombatSkill, number>> = {
  karma: { Q: 3.2, W: 6.5, E: 5.5, R: KARMA_R_COOLDOWN },
  shen: { Q: 4.2, W: 8.5, E: 6.5, R: SHEN_R_SOLO_COOLDOWN },
  irelia: { Q: 4, W: IRELIA_W_COOLDOWN, E: 7.5, R: 20 },
  yunara: {Q:1,W:8,E:7,R:35},
  xinzhao:{Q:6,W:7,E:9,R:24},
  zaahen:{Q:6,W:9,E:8,R:30},
};

export interface AllySkillMeta {
  key: CombatSkill;
  name: string;
  label: string;
  icon: string;
  detail: string;
  mantraDetail?: string;
}

export const ALLY_CHAMPION_SKILLS: Record<PlayableIonianAlly, {
  passiveDetail: string;
  accent: string;
  skills: AllySkillMeta[];
}> = {
  zaahen:{accent:'#dc2626',passiveDetail:'Đánh hoặc dùng kỹ năng trúng tướng, boss hoặc bù nhìn tích Quyết Đoán (8 tối đa, làm mới trong 5 giây); mỗi điểm +2 SMCK, đầy điểm +32 SMCK. Đủ điểm và nội tại sẵn sàng khi nhận sát thương chí tử: tiêu hết điểm, hồi sinh với 35% máu tối đa; miễn sát thương 1,25 giây khi hồi sinh, hồi nội tại 60 giây.',skills:[
    {key:'Q',name:'Đại Đao Darkin',label:'Đại Đao',icon:ZAAHEN_ICONS.q,detail:'Q1 (25 MP): đặt lại đòn đánh; đòn tiếp theo gây 95% SMCK vật lý và nhát thứ hai 25 + 55% SMCK vật lý; hồi 18 + 2,5% máu tối đa + 8% SMCK.\nTái kích hoạt: trong 4 giây, Q2 miễn MP, đòn tiếp theo gây thêm 35 + 50% SMCK vật lý và hất tung 0,75s (trừ boss).'},
    {key:'W',name:'Kinh Hoàng Tái Khởi',label:'Kinh Hoàng',icon:ZAAHEN_ICONS.w,detail:'Đâm theo hướng mặt 240px, gây 45 + 65% SMCK sát thương vật lý (50 MP) rồi kéo địch trúng về phía mình, choáng 0,25s (chịu kháng hiệu ứng); không kéo/choáng boss hoặc xuyên tường.'},
    {key:'E',name:'Hoàng Kim Tốc Trảm',label:'Tốc Trảm',icon:ZAAHEN_ICONS.e,detail:'Lướt 180px theo hướng mặt, quét quanh người bán kính 110px, gây 45 + 60% SMCK sát thương vật lý (40 MP). Không xuyên tường.'},
    {key:'R',name:'Định Thần Quyết',label:'Định Thần',icon:ZAAHEN_ICONS.r,detail:'Bật lên, treo trên không 0,15s rồi lao xuống vị trí mục tiêu trong tầm 110px; nếu không có mục tiêu, lao theo hướng mặt. Chỉ khi chạm đất: gây 100 + 95% SMCK sát thương vật lý trong bán kính 155px; hồi 30% sát thương máu thực tế gây ra (100 MP).'},
  ]},
  xinzhao:{accent:'#fbbf24',passiveDetail:'Đòn đánh thường gây 95% SMCK vật lý. Quyết Đoán: mỗi đòn đánh trúng thứ 3 thêm 20 + 15% SMCK sát thương vật lý và hồi 12 + 2% máu tối đa + 8% SMCK.',skills:[
    {key:'Q',name:'Liên Hoàn Tam Kích',label:'Tam Kích',icon:XIN_ICONS.q,detail:'Đặt lại đòn đánh (30 MP); 3 đòn trúng kế tiếp trong 5s thêm 25 + 25% SMCK vật lý mỗi đòn, giảm hồi W/E/R 1s mỗi đòn.\nĐòn thứ ba: hất tung 0,75s.'},
    {key:'W',name:'Phong Lôi Thương',label:'Phong Lôi',icon:XIN_ICONS.w,detail:`Quét 130px (50 MP): 25 + 45% SMCK vật lý.\nĐâm: sau ${XIN_W_TIMING.thrust.toFixed(2).replace('.',',')}s đâm ${XIN_W_RANGE}px: 40 + 80% SMCK vật lý.\nThách Thức: Đâm trúng làm chậm 50% trong 1s; kẻ địch xa nhất còn sống trúng đâm bị đánh dấu Thách Thức 3s.`},
    {key:'E',name:'Can Trường',label:'Can Trường',icon:XIN_ICONS.e,detail:'Lao theo vị trí địch trong 260px (430px nếu Thách Thức), tốn 50 MP, kể cả chênh cao: 40 + 40% SMPT phép trong 100px, chậm 30% trong 0,6s; tăng 40% tốc đánh 4s khi trúng.\nKhông có mục tiêu: lướt 260px theo hướng nhìn, vẫn tốn mana/CD, không damage/buff. Không xuyên tường/cổng.'},
    {key:'R',name:'Bán Nguyệt Thương',label:'Bán Nguyệt',icon:XIN_ICONS.r,detail:'Quét 150px (100 MP): gây 90 + 65% SMCK + 10% máu hiện tại mục tiêu sát thương vật lý (phần sát thương theo máu hiện tại giới hạn 180 lên quái/boss); hất tung 0,55s và hất văng ra ngoài vòng mục tiêu không còn Thách Thức (trừ boss); gặp tường thì bị chặn.\nVòng bảo vệ: Trong 4s miễn sát thương từ tướng ngoài vòng và chặn projectile từ ngoài chạm viền.'},
  ]},
  yunara:{
    accent:'#c084fc',passiveDetail:`Thệ Ước Khởi Nguyên: đòn đánh gây 100% SMCK vật lý + 8 + 8% SMPT sát thương phép. Mỗi đòn chí mạng thêm 22% SMCK phép (phần phép không crit). Đánh trúng khi chưa cường hóa tích 1 Linh Châu (tối đa ${YUNARA_MAX_STACKS}).`,
    skills:[
      {key:'Q',name:'Kết Linh Thành Châu',label:'Kết Linh',icon:YUNARA_ICONS.qReady,detail:`Đủ ${YUNARA_MAX_STACKS} Linh Châu mới kích hoạt (30 MP): tiêu số châu, tăng 45% tốc đánh trong 4 giây. Mỗi đòn thêm 18 + 12% SMPT sát thương phép; lan 38% SMCK vật lý lên địch trong 85px quanh mục tiêu.\nSiêu Phàm: R tự kích hoạt trạng thái này.`},
      {key:'W',name:'Niệm Châu Phán Quyết',label:'Phán Quyết',icon:YUNARA_ICONS.w,detail:`Bắn niệm châu xoáy ${YUNARA_W_ORB.range}px (50 MP). Sát thương cơ sở phép: 35 + 55% SMCK + 35% SMPT; đòn đầu 70% cơ sở, làm chậm 35% trong 1,5s.\nXoáy: mỗi 0,25s gây 10% cơ sở, tối đa 4 nhịp mỗi địch (tổng tối đa 110% cơ sở); cuối tầm nở và tồn tại 1s.\nSiêu Phàm: Hồ Quang Hủy Diệt, báo trước 0,16s rồi phóng laser ngang 570px, không tự ngắm; 65 + 85% SMCK + 35% SMPT sát thương phép mỗi mục tiêu, chậm 50% trong 1,5s, miễn MP.`},
      {key:'E',name:'Tịnh Hồn Vũ Ảnh',label:'Vũ Ảnh',icon:YUNARA_ICONS.e,detail:'Tăng tốc chạy 28% trong 2 giây (40 MP).\nSiêu Phàm: Cực Tốc Di Hình, lướt 150px trong 0,18s, không xuyên tường/cổng khóa, miễn MP. Không gây sát thương.'},
      {key:'R',name:'Phá Ngã Đăng Thần',label:'Đăng Thần',icon:YUNARA_ICONS.r,detail:'Siêu Phàm trong 15 giây (100 MP), Q luôn cường hóa: +45% tốc đánh, thêm 18 + 12% SMPT phép trên đòn và lan 38% SMCK. W/E chuyển dạng miễn MP; giảm 80% thời gian hồi W/E còn lại khi vào/ra. R không gây damage trực tiếp.'},
    ],
  },
  karma: {
    accent: '#4ade80',
    passiveDetail: 'Mỗi lần tung thành công Q, W hoặc E thường cộng 1 điểm, dù không trúng địch.\nCường hóa (Mantra): Khi đủ 3 điểm, chiêu Q/W/E tiếp theo được cường hóa và tiêu hết điểm. R không tính.',
    skills: [
      { key: 'Q', name: 'Nội Hỏa', label: 'Nội Hỏa', icon: KARMA_ICONS.q,
        detail: 'Ngắm vị trí hiện tại của địch trong tầm rồi phóng thẳng, không bám đuổi. Nếu không có mục tiêu hợp lệ, phóng theo hướng đang nhìn. Khi trúng, nổ và gây sát thương phép quanh điểm chạm.',
        mantraDetail: 'Lần nổ đầu mạnh và rộng hơn. Sau 0,75 giây, nổ thêm một lần ngay tại điểm chạm; địch ra khỏi vòng sẽ né được.' },
      { key: 'W', name: 'Chuyên Tâm', label: 'Chuyên Tâm', icon: KARMA_ICONS.w,
        detail: 'Nối dây với một địch trong 1,75 giây, gây sát thương phép theo nhịp. Giữ đến hết để dây nổ và làm choáng 0,75 giây. Địch vượt ra ngoài vòng sẽ đứt dây.',
        mantraDetail: 'Nối dây với mọi địch trong vùng. Dây gây sát thương ở 0,45 / 0,90 / 1,35 giây như W thường (12% Sức mạnh phép mỗi nhịp), rồi nổ 69% sau 1,75 giây và làm choáng 1,5 giây nếu còn nối. W thường gây tối đa 85%; Mantra W gây tối đa 105%. Không hồi máu.' },
      { key: 'E', name: 'Linh Giáp', label: 'Linh Giáp', icon: KARMA_ICONS.e,
        detail: 'Chỉ tự tạo khiên bằng 10% máu tối đa trong 2,25 giây.',
        mantraDetail: `Karma và đồng minh trong vùng nhận khiên bằng 15% máu tối đa trong 2,25 giây và hồi 6% máu tối đa của từng người.` },
      { key: 'R', name: 'Linh Trận', label: 'Linh Trận', icon: KARMA_ICONS.r,
        detail: `Đặt vùng cố định tại vị trí địch trong tầm ${KARMA_R_TARGET_RANGE}px. Sau ${KARMA_R_WARNING_SECONDS}s, gây ${KARMA_R_BASE_DAMAGE} + ${KARMA_R_AP_RATIO*100}% SMPT trong bán kính ${KARMA_R_RADIUS}px, kéo về tâm và choáng ${KARMA_R_STUN_SECONDS}s (boss miễn khống chế không bị kéo/choáng). Không ảnh hưởng Mantra.` },
    ],
  },
  shen: {
    accent: '#818cf8',
    passiveDetail: 'Lá Chắn Kiếm Khí: dùng kỹ năng tạo khiên bằng 25 + 4% máu tối đa trong 2 giây, hồi 10 giây. Kỹ năng tác động lên tướng giúp giảm 4 giây hồi nội tại. Đòn đánh thường không cường hóa Q gây sát thương hoàn 3 nội năng mỗi đòn.',
    skills: [
      { key: 'Q', name: 'Công Kích Hoàng Hôn', label: 'Kiếm Hồn', icon: SHEN_ICONS.q, detail: 'Kéo Kiếm Hồn về, cường hóa 3 đòn: lần lượt thêm 2,5% / 2,5% / 3% máu tối đa mục tiêu + 10% Sức mạnh phép mỗi đòn.\nXuyên mục tiêu: Địch chịu 3,5% / 3,5% / 4% + 12% Sức mạnh phép mỗi đòn; xuyên tướng địch còn tăng tốc đánh. Kẻ địch bị kiếm xuyên chậm 90% trong 0,25 giây.' },
      { key: 'W', name: 'Bảo Hộ Linh Hồn', label: 'Bảo Hộ', icon: SHEN_ICONS.w, detail: 'Dựng vùng quanh Kiếm Hồn chặn đòn đánh thường cho Shen và đồng minh trong 1,5 giây. Vùng kích hoạt khi đồng minh vào, hoặc sau 2 giây.' },
      { key: 'E', name: 'Vô Ảnh Bộ', label: 'Vô Ảnh Bộ', icon: SHEN_ICONS.e, detail: 'Lướt thẳng theo hướng đang quay mặt, gây sát thương phép (35 + 9% phần máu tối đa vượt 700 + 10% Sức mạnh phép) và khiêu khích 1,75 giây. Đòn Q cường hóa hoặc E gây sát thương giúp hồi 10 nội năng.' },
      { key: 'R', name: 'Nhất Thống', label: 'Nhất Thống', icon: SHEN_ICONS.r, detail: 'Tạo khiên cho đồng minh trong 5 giây: 20% máu tối đa + 22% máu đã mất của đồng minh + 5% Sức mạnh phép của Shen. Vận sức 2,75 giây rồi cùng Kiếm Hồn dịch chuyển đến họ. Hồi chiêu cứu đồng minh 14 giây.\nKhi solo: hồi chiêu 18 giây, vận sức 2,5 giây; đòn đánh thường và kỹ năng vẫn gây sát thương, khống chế vẫn có thể ngắt vận sức. Vận sức xong dịch chuyển đến điểm an toàn xa nhất trên toàn bản đồ hiện tại (xa địch ít nhất 250 px, không vượt cổng khóa) rồi nhận khiên bằng 4% máu tối đa và hồi 10% máu đã mất. Không gây sát thương.' },
    ],
  },
  irelia: {
    accent: '#38bdf8',
    passiveDetail: 'Kỹ năng gây sát thương cho 1 cộng dồn mỗi lần tung, tối đa 4. Mỗi cộng dồn cho +6 Công và +5% tốc đánh trong 6 giây. Kỹ năng hoặc đòn đánh thường gây sát thương lên boss, tướng hoặc bù nhìn làm mới 6 giây.',
    skills: [
      { key: 'Q', name: 'Đâm Kiếm', label: 'Đâm Kiếm', icon: IRELIA_ICONS.q, detail: `Lao nhanh tới mục tiêu trong bán kính 300 px, có thể xuyên bậc và địa hình rắn nếu có điểm đáp an toàn; không xuyên cổng nhiệm vụ khóa. Gây 120% Công vật lý, không chí mạng.\nĐòn đánh: áp dụng ${Math.round(IRELIA_Q_ON_HIT_SCALE*100)}% sát thương trên đòn đánh thường trực (Cung Gỗ, Gươm Suy Vong, Đao Tím, Nanh Nashor, Guinsoo cơ bản) và hút máu; không cộng đếm đòn thường hay kích hiệu ứng tích điện/đòn thứ ba.\nĐâm Xuyên: thêm ${Math.round(IRELIA_Q_MARK_BONUS*100)}% sát thương Q gốc.\nKết liễu: hồi ${Math.round(IRELIA_Q_KILL_HEAL_RATIO * 100)}% sát thương Q sau giảm trừ, tối đa ${IRELIA_Q_KILL_HEAL_CAP} máu.\nĐặt lại Q: Trúng mục tiêu có dấu Đâm Xuyên thì tiêu dấu và đặt lại Q. Hạ gục cũng đặt lại Q; mục tiêu không dấu sống sót hoặc lao hụt vẫn tính hồi chiêu.` },
      { key: 'W', name: 'Vũ Điệu Thách Thức', label: 'Thách Thức', icon: IRELIA_ICONS.w, detail: 'Giữ tối đa 2,75 giây.\nKhi gồng: giảm 50% sát thương vật lý và phép, 40% sát thương chuẩn; không tạo khiên.\nNhát chém: tăng từ 55% đến 135% Công theo thời gian giữ. Hồi 10 giây sau khi W kết thúc.' },
      { key: 'E', name: 'Bước Nhảy Hoàn Vũ', label: 'Hoàn Vũ', icon: IRELIA_ICONS.e, detail: 'Dao đầu đặt cách 200 px theo hướng đang nhìn, dao hai cách 170 px theo hướng lúc kích hoạt.\nTái kích hoạt: Dao hai tự đặt sau 2 giây nếu không bấm lại.\nĐâm Xuyên: Đường nối hai dao gây sát thương phép, choáng 1 giây và đặt dấu Đâm Xuyên riêng lên từng mục tiêu trúng. Nếu đường nối bị Tường Gió đối phương chặn, nhát cắt bị hủy.' },
      { key: 'R', name: 'Thanh Kiếm Tiên Phong', label: 'Tiên Phong', icon: IRELIA_ICONS.r, detail: 'Phóng 4 lưỡi kiếm cùng hướng, gây 175% Công sát thương phép một lần (không chí mạng) và đặt dấu Đâm Xuyên lên mục tiêu đầu tiên trúng. Số lưỡi chạm mục tiêu không nhân sát thương.\nTường kiếm: Mục tiêu bị làm chậm 90% trong 0,5 giây; địch trong tường kiếm chữ U bị làm chậm 50%. Tường tồn tại 2 giây; hai mức không cộng dồn.' },
    ],
  },
};

export function getAllyChampionCooldowns(champion: PlayableIonianAlly, level: number, shenHasAllies=false): Record<CombatSkill, number> {
  const base = ALLY_CHAMPION_COOLDOWNS[champion];
  return {
    Q: getChampionQCooldown(champion, level),
    W: base.W,
    E: base.E,
    R: champion==='shen'?shenRCooldown(!shenHasAllies):base.R,
  };
}
