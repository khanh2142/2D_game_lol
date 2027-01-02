import {getSkillPreview,type SkillPreviewRow} from '../game/systems/skillPreview';
import { CHAMPION_STAT_ICONS } from '../game/worldData';
import { useState } from 'react';
import type { HudSnapshot } from '../game/types';
import { CHAMPION_PASSIVES, LAST_BREATH, LAST_BREATH_ICON_SRC, Q3_MIN_COOLDOWN, YASUO_TORNADO_RECOVERY } from '../game/worldData';
import { YONE_ASSETS, YONE_E_ECHO_RATIO, YONE_EXECUTE_HP_RATIO, YONE_MOVES, YONE_Q3_RECOVERY, YONE_SPIRIT_DURATION } from '../game/yone';

import { ALLY_CHAMPION_SKILLS, isPlayableIonianAlly } from '../game/champions/ioniaAlliesCombat';
import { SkillDescription } from './SkillDescription';
import { ZED_ICONS } from '../game/champions/zedAssets';

const vi = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
const previewIcon:Record<SkillPreviewRow['kind'],string>={physical:CHAMPION_STAT_ICONS.attack,magic:CHAMPION_STAT_ICONS.magicPower,shield:CHAMPION_STAT_ICONS.armor,heal:CHAMPION_STAT_ICONS.health,speed:CHAMPION_STAT_ICONS.attackSpeed,control:CHAMPION_STAT_ICONS.magicResist,time:CHAMPION_STAT_ICONS.skillHaste};
const previewColor={physical:'text-orange-300',magic:'text-sky-300',shield:'text-slate-200',heal:'text-emerald-300',speed:'text-teal-300',control:'text-purple-300',time:'text-slate-300'} as const;
export function SkillPreviewValues({hud,skill}:{hud:HudSnapshot;skill:string}){
 const values=getSkillPreview(hud,skill);if(!values.length)return null;
 return <div data-skill-preview="" className="mt-2 space-y-1 border-t border-slate-700 pt-2">
  <p className="text-[10px] text-slate-400">Theo chỉ số hiện tại · sát thương trước giáp/kháng phép</p>
  {values.map(({kind,label,value},i)=><div key={i} data-skill-value={kind} className="flex items-center justify-between gap-1.5 text-[11px]">
    <span className="inline-flex min-w-0 items-center gap-1 text-slate-400"><img src={previewIcon[kind]} alt="" className="size-[13.6px] shrink-0 object-contain"/>{label}</span>
    <strong className={`shrink-0 font-mono-num ${previewColor[kind]}`}>{typeof value==='number'?vi.format(value):value}</strong>
  </div>)}
 </div>;
}

export function ChampionSkillPanel({ hud }: { hud: HudSnapshot }) {
  const [selected, setSelected] = useState('Nội tại');
  const yone = hud.champion === 'yone';
  const passive = CHAMPION_PASSIVES[hud.champion];
  const damage = (ratio: number) => vi.format(Math.round(hud.attackDamage * ratio));
  const cd = (seconds: number) => `Hồi ${vi.format(seconds)} giây`;
  const skills: Array<{ key: string; name: string; icon: string; note?: string; detail: string; mantraDetail?: string }> = isPlayableIonianAlly(hud.champion) ? [
    { key: 'Nội tại', name: passive.label, icon: passive.icon, note: undefined, detail: ALLY_CHAMPION_SKILLS[hud.champion].passiveDetail },
    ...ALLY_CHAMPION_SKILLS[hud.champion].skills.map((skill) => ({
      key: skill.key,
      name: skill.name,
      icon: skill.icon,
      note: cd(skill.key === 'Q' ? hud.maxCdQ : skill.key === 'W' ? hud.maxCdW : skill.key === 'E' ? hud.maxCdE : hud.maxCdR),
      detail: skill.detail,
      mantraDetail: skill.mantraDetail,
    })),
  ] : hud.champion === 'zed' ? [
    { key: 'Nội tại', name: passive.label, icon: ZED_ICONS.passive, detail: 'Đòn đánh lên mục tiêu dưới 50% máu gây thêm sát thương phép bằng 6% máu tối đa của chúng.' },
    { key: 'Q', name: 'Phi Tiêu Sắc Lẻm', icon: ZED_ICONS.q, note: cd(hud.maxCdQ), detail: 'Tự động phóng phi tiêu đến vị trí mục tiêu đã chọn cách đây 0,5 giây. Zed và mọi Bóng tồn tại cùng ném một phi tiêu.' },
    { key: 'W', name: 'Phân Thân Bóng Tối', icon: ZED_ICONS.w, note: cd(hud.maxCdW), detail: 'Lần đầu tạo Bóng tồn tại 4,5 giây.\nTái kích hoạt: Bấm W lần nữa để đổi chỗ với Bóng trong tầm 460.' },
    { key: 'E', name: 'Đường Kiếm Bóng Tối', icon: ZED_ICONS.e, note: cd(hud.maxCdE), detail: 'Chém vòng tròn quanh Zed và các Bóng. Bóng trúng mục tiêu làm chậm; đòn đánh từ nhiều nguồn chỉ gây sát thương một lần.' },
    { key: 'R', name: 'Dấu Ấn Tử Thần', icon: ZED_ICONS.r, note: cd(hud.maxCdR), detail: 'Lao ra sau mục tiêu gần nhất, để lại Bóng R và đặt dấu ấn 3 giây.\nDấu ấn: phát nổ theo sát thương đã gây.\nTái kích hoạt: bấm R lần nữa để đổi về Bóng R.' },
  ] : yone ? [
    { key: 'Nội tại', name: passive.label, icon: passive.icon, detail: 'Đòn đánh thường luân phiên hai kiếm.\nKiếm trái: gây sát thương vật lý bằng 100% Công kích.\nKiếm phải: gây sát thương phép bằng 100% Công kích + 5% Sức mạnh phép thuật. Cả hai đều có thể chí mạng.' },
    { key: 'Q', name: 'Tử Kiếm', icon: `${YONE_ASSETS}/q.png`, note: `Q1–Q2: ${cd(hud.maxCdQ)} · Q3: ${cd(Q3_MIN_COOLDOWN)}`, detail: `Q1 và Q2: mỗi cú ${damage(YONE_MOVES.qLeft.strike.multiplier)} sát thương vật lý gốc, có thể chí mạng.\nQ3: Trúng hai lần mở Q3 để lao tới, hất tung và chí mạng khi trúng; hồi động tác ${vi.format(YONE_Q3_RECOVERY)} giây.` },
    { key: 'W', name: 'Trảm Hồn', icon: `${YONE_ASSETS}/w.png`, note: cd(hud.maxCdW), detail: `Chém phía trước, gây ${damage(YONE_MOVES.w.strike.multiplier)} sát thương phép gốc. Nếu trúng, nhận khiên trong 2 giây; khiên lớn hơn khi trúng nhiều mục tiêu.` },
    { key: 'E', name: 'Xuất Hồn / Nhập Xác', icon: `${YONE_ASSETS}/e-start.png`, note: cd(hud.maxCdE), detail: `Xuất hồn trong ${vi.format(YONE_SPIRIT_DURATION)} giây. Khi bấm E, không thể bị chọn làm mục tiêu và miễn sát thương 0,1 giây.\nNhập xác: gây lại ${vi.format(YONE_E_ECHO_RATIO * 100)}% sát thương đã ghi dấu.\nKết liễu: Mục tiêu có dấu còn tối đa ${vi.format(YONE_EXECUTE_HP_RATIO * 100)}% máu có thể bị kết liễu; không áp dụng cho bù nhìn.` },
    { key: 'R', name: 'Đoạt Mệnh', icon: `${YONE_ASSETS}/r.png`, note: cd(hud.maxCdR), detail: 'Lao và chém theo đường thẳng trong tầm ' + YONE_MOVES.r.strike.reach + ' px, hất tung rồi kéo mục tiêu trúng về điểm cuối. Luôn chí mạng, hiển thị hai phần sát thương vật lý và phép trong cùng một đòn.' },
  ] : [
    { key: 'Nội tại', name: passive.label, icon: passive.icon, detail: `Di chuyển để tích Nộ. Đủ 100 Nộ tạo ngay khiên bằng 3% Máu tối đa. Nộ giữ đầy tới khi khiên hấp thụ sát thương; sau đó khiên duy trì tối đa 1,25 giây.` },
    { key: 'Q', name: 'Bão Kiếm / Lốc Xoáy', icon: '/assets/aistudio/image_aae412ae.png', note: `Q1–Q2: ${cd(hud.maxCdQ)} · Q3: ${cd(Q3_MIN_COOLDOWN)}`, detail: `Q1/Q2 hồi theo tốc đánh, sàn 0,65s, không giảm thêm bằng điểm hồi kỹ năng. Q1 và Q2: mỗi cú ${damage(1)} sát thương vật lý gốc, có thể chí mạng.\nQ3: Tích đủ hai lần, phóng lốc hất tung, sau đó hồi động tác ${vi.format(YASUO_TORNADO_RECOVERY)} giây; bấm Q3 trong lúc lướt E để xoáy quanh người.` },
    { key: 'W', name: 'Tường Gió', icon: '/assets/aistudio/image_f4f11d62.png', note: cd(hud.maxCdW), detail: 'Dựng tường gió chặn đạn bay của địch. Không chặn đòn chém cận chiến.' },
    { key: 'E', name: 'Quét Kiếm', icon: '/assets/aistudio/image_a2c359c0.png', note: cd(hud.maxCdE), detail: 'Lướt theo hướng đang quay mặt, gây sát thương phép bằng 90% SMPT lên mục tiêu đi qua.\nCombo Q + E: Có thể bấm Q trong lúc lướt để chém xoáy thay vì đâm thẳng hoặc phóng lốc.' },
    { key: 'R', name: 'Trăn Trối', icon: LAST_BREATH_ICON_SRC, note: cd(hud.maxCdR), detail: 'Chỉ dùng lên mục tiêu đang bị hất tung trong tầm ' + LAST_BREATH.range + ' px, không phụ thuộc hướng nhìn. Ba nhát đầu gây sát thương vật lý và không chí mạng; nhát cuối hạ mục tiêu xuống luôn chí mạng.\nKhiên nội tại: Khi dùng thành công, nhận khiên bằng 4% máu tối đa trong suốt R và thêm 1,75 giây sau khi đáp. Sau khi đáp, nhận 20% xuyên giáp vật lý trong 5 giây; kiếm sáng và có bộ đếm. Nếu không nhận sát thương, khiên trở về 3% và vẫn giữ đầy Nộ.' },
  ];
  const selectedSkill = skills.find(skill => skill.key === selected) ?? skills[0];
  return (
    <section id="champion-skills-panel" aria-labelledby="champion-skills-tab">
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Chọn kỹ năng">
        {skills.map(skill => {
          const active = skill.key === selectedSkill.key;
          return (
            <button key={skill.key} type="button" data-champion-skill={skill.key}
              aria-label={`${skill.key} · ${skill.name}`} aria-pressed={active}
              aria-controls="champion-skill-detail" title={skill.name}
              onClick={() => setSelected(skill.key)}
              className={`relative h-11 w-11 shrink-0 cursor-pointer overflow-hidden border bg-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 ${active
                ? 'border-teal-300 ring-1 ring-teal-400' : 'border-slate-700 hover:border-teal-400'}`}>
              <img src={skill.icon} alt="" className="h-full w-full object-cover" />
              {skill.key !== 'Nội tại' && (
                <span aria-hidden="true" className="absolute bottom-0 right-0 bg-slate-950/95 px-1 text-[9px] font-bold leading-3 text-slate-100">{skill.key}</span>
              )}
            </button>
          );
        })}
      </div>
      <article id="champion-skill-detail" aria-live="polite" className="border border-slate-700/80 bg-slate-900/70 p-3">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <h3 className="text-sm font-semibold text-slate-100"><span className="text-teal-300">{selectedSkill.key}</span> · {selectedSkill.name}</h3>
          {selectedSkill.note && <span className="text-xs text-slate-400">{selectedSkill.note}</span>}
        </div>
        <SkillDescription detail={selectedSkill.detail} mantraDetail={selectedSkill.mantraDetail}/>
        <SkillPreviewValues hud={hud} skill={selectedSkill.key}/>
      </article>
    </section>
  );
}
