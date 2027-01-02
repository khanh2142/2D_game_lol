import {HEXTECH_CORE_ICON,HEXTECH_GUNBLADE_COST,HEXTECH_ANOMALY_ICON} from '../game/campaign/piltoverHextech';
import { useEffect, useState } from 'react';
import { Sword, X } from 'lucide-react';
import type { ChampionKind } from '../game/types';
import { CHAMPION_NAMES,CHAMPION_PORTRAITS } from '../game/worldData';
import { IONIA_GEAR,equippedGearIds,gearCount,getGearDescription } from '../game/systems/ioniaGear';
import {getPracticeGearGroups,type PracticeGearGroupMode} from '../game/systems/practiceGearGroups';
import {ItemTooltip,getItemRecipe,itemPriceLabel} from './ItemTooltip';
import {itemBorderClass} from '../game/systems/bagItems';
import { PRACTICE_DEFAULT_CONFIG,PRACTICE_MAX_LEVEL,changePracticeGear,practiceLevel,resolvePracticeConfig,selectPracticePreset,type PracticeConfig,type PracticeSide,type PracticePreset } from '../game/systems/practiceMode';

import {ACTIVE_CHAMPIONS} from '../game/championAvailability';
const champions=ACTIVE_CHAMPIONS;
const presets:{id:PracticePreset;label:string}[]=[{id:'none',label:'Không đồ'},{id:'high',label:'Đồ cao'},{id:'custom',label:'Tự chọn'}];
export function GearPicker({side,level,onChange}:{side:PracticeSide;level:number;onChange:(side:PracticeSide)=>void}){
 const [groupMode,setGroupMode]=useState<PracticeGearGroupMode>('type');
 const groups=getPracticeGearGroups(level,groupMode);
 const ids=equippedGearIds(side.gear);
 return <>
  <div className="grid grid-cols-3 gap-1" aria-label="Chọn trang bị">
   {presets.map(p=><button type="button" data-practice-preset={p.id} key={p.id} aria-pressed={side.preset===p.id}
    onClick={()=>onChange(selectPracticePreset(side,p.id))} className={`min-h-9 rounded border px-1 text-xs ${side.preset===p.id?'border-teal-400 bg-teal-950 text-teal-100':'border-slate-700 text-slate-300'}`}>{p.label}</button>)}
  </div>
  <div data-practice-equipment-count className="flex items-center justify-between text-[11px] text-slate-300"><span>Trang bị {ids.length}/7</span><span>6 ô thường + 1 giày</span></div>
  <div className="grid grid-cols-7 gap-1">
   {Array.from({length:7},(_,i)=>{
    const id=i===6?ids.find(i=>IONIA_GEAR[i].slot==='boots'):ids.filter(i=>IONIA_GEAR[i].slot!=='boots')[i];
    return id?<ItemTooltip key={i} id={id} description={getGearDescription(id)} price={(id==='arcaneHand'||id==='arcaneOri')?'1 Arcane Orb':(id==='hextechGunblade'||id==='hextechGlp'||id==='hextechRevolver'||id==='hextechProtobelt'||id==='hextechAlternator')?((id==='hextechRevolver'||id==='hextechAlternator')?'100 Lõi Hextech':'300 Lõi Hextech'):itemPriceLabel('buy',IONIA_GEAR[id].cost)} recipe={getItemRecipe(id)} detail='Đang trang bị · Luyện tập miễn phí' touchReveal><button type="button" disabled={side.preset!=='custom'} title={side.preset==='custom'?'Gỡ '+IONIA_GEAR[id].title:IONIA_GEAR[id].title} aria-label={'Trang bị '+IONIA_GEAR[id].title}
      className="aspect-square w-full rounded border border-teal-500/60 bg-slate-950 p-0.5"
      onClick={()=>onChange({...side,gear:changePracticeGear(side.gear,id,level,true)})}><img className="h-full w-full rounded object-contain" src={IONIA_GEAR[id].icon} alt=""/></button></ItemTooltip>:
      <div key={i} className="flex aspect-square items-center justify-center rounded border border-dashed border-slate-700 bg-slate-950/50 text-[9px] text-slate-500">{i===6?'Giày':''}</div>;
   })}
  </div>
  {side.preset==='custom'&&<div className="space-y-2 rounded border border-slate-700 bg-slate-950/50 p-1.5" data-practice-gear-list={groupMode}>
   <div className="grid grid-cols-3 gap-1" role="group" aria-label="Nhóm trang bị">
    {([{id:'type',label:'Loại'},{id:'style',label:'Bậc màu'},{id:'price',label:'Giá'}] as const).map(mode=><button type="button" key={mode.id} aria-pressed={groupMode===mode.id} data-practice-group-mode={mode.id} onClick={()=>setGroupMode(mode.id)} className={`min-h-9 rounded border px-1 text-[11px] font-semibold ${groupMode===mode.id?'border-teal-400 bg-teal-950 text-teal-100':'border-slate-700 text-slate-300'}`}>{mode.label}</button>)}
   </div>
   {groups.map(group=><section key={group.id} data-practice-gear-group={group.id} aria-label={group.label}>
    <div className="mb-1 flex items-center justify-between text-[10px] font-semibold text-slate-300"><span>{group.label}</span><span className="text-slate-500">{group.items.length}</span></div>
    <div className="grid grid-cols-6 gap-1">{group.items.map(id=><ItemTooltip key={id} id={id} description={getGearDescription(id)} price={(id==='arcaneHand'||id==='arcaneOri')?'1 Arcane Orb':(id==='hextechGunblade'||id==='hextechGlp'||id==='hextechRevolver'||id==='hextechProtobelt'||id==='hextechAlternator')?((id==='hextechRevolver'||id==='hextechAlternator')?'100 Lõi Hextech':'300 Lõi Hextech'):itemPriceLabel('buy',IONIA_GEAR[id].cost)} recipe={getItemRecipe(id)} detail='Luyện tập: không tốn vàng' touchReveal><button type="button" data-practice-item={id} title={`${IONIA_GEAR[id].title} · ${(id==='arcaneHand'||id==='arcaneOri')?'1 Arcane Orb':(id==='hextechGunblade'||id==='hextechGlp'||id==='hextechRevolver'||id==='hextechProtobelt'||id==='hextechAlternator')?((id==='hextechRevolver'||id==='hextechAlternator')?'100 Lõi Hextech':'300 Lõi Hextech'):IONIA_GEAR[id].cost.toLocaleString('vi-VN')+' vàng'}`} aria-label={'Thêm '+IONIA_GEAR[id].title}
     className="min-w-0 w-full rounded focus-visible:ring-2 focus-visible:ring-teal-400" onClick={()=>onChange({...side,gear:changePracticeGear(side.gear,id,level)})}>
     <span className={`relative block aspect-square overflow-hidden rounded border p-0.5 hover:border-teal-400 ${itemBorderClass(id)}`}>
      <img className="h-full w-full rounded object-contain" src={IONIA_GEAR[id].icon} alt=""/>
      {gearCount(side.gear,id)>0&&<span className="absolute bottom-0 right-0 rounded bg-teal-900 px-1 text-[10px] text-white">{gearCount(side.gear,id)}</span>}
     </span>
     <span className="flex items-center justify-center gap-0.5 text-[9px] leading-tight text-amber-200">{(id==='arcaneHand'||id==='arcaneOri')?1:(id==='hextechGunblade'||id==='hextechGlp'||id==='hextechRevolver'||id==='hextechProtobelt'||id==='hextechAlternator')?((id==='hextechRevolver'||id==='hextechAlternator')?100:HEXTECH_GUNBLADE_COST):IONIA_GEAR[id].cost.toLocaleString('vi-VN')}<img className="size-2.5" src={(id==='arcaneHand'||id==='arcaneOri')?HEXTECH_ANOMALY_ICON:(id==='hextechGunblade'||id==='hextechGlp'||id==='hextechRevolver'||id==='hextechProtobelt'||id==='hextechAlternator')?HEXTECH_CORE_ICON:'/assets/icons/money_icon.svg'} alt={(id==='arcaneHand'||id==='arcaneOri')?'Arcane Orb':(id==='hextechGunblade'||id==='hextechGlp'||id==='hextechRevolver'||id==='hextechProtobelt'||id==='hextechAlternator')?'Lõi Hextech':'vàng'}/></span>
    </button></ItemTooltip>)}</div>
   </section>)}
   {!groups.length&&<p className="py-2 text-center text-[11px] text-slate-400">Chưa có trang bị ở cấp này.</p>}
  </div>}
 </>;
}
function Side({label,side,level,onChange}:{label:string;side:PracticeSide;level:number;onChange:(next:PracticeSide)=>void}){
 return <section className="min-w-0 space-y-2 rounded-lg border border-slate-700 bg-slate-900/75 p-2.5" aria-label={label}>
  <header className="flex items-center gap-2">
   <img src={CHAMPION_PORTRAITS[side.champion]} alt="" className="h-10 w-10 rounded-lg border border-slate-600 object-cover"/>
   <div><div className="text-[11px] font-semibold uppercase tracking-wide text-teal-300">{label}</div><strong className="text-lg">{CHAMPION_NAMES[side.champion]}</strong></div>
  </header>
  <div className="grid grid-cols-6 gap-1">
   {champions.map(ch=><button type="button" key={ch} data-practice-champion={ch} aria-label={label+': '+CHAMPION_NAMES[ch]} title={CHAMPION_NAMES[ch]}
     aria-pressed={side.champion===ch} className={`aspect-square overflow-hidden rounded border ${side.champion===ch?'border-teal-300 ring-1 ring-teal-300':'border-slate-600 opacity-80 hover:opacity-100'}`}
     onClick={()=>onChange({...side,champion:ch})}><img className="h-full w-full object-cover" src={CHAMPION_PORTRAITS[ch]} alt=""/></button>)}
  </div>
  <GearPicker side={side} level={level} onChange={onChange}/>
 </section>;
}
export function PracticeSetup({onStart,onClose,initialConfig}:{onStart:(config:PracticeConfig)=>void;onClose:()=>void;initialConfig?:PracticeConfig}){
 const [config,setConfig]=useState(()=>resolvePracticeConfig(initialConfig??PRACTICE_DEFAULT_CONFIG));
 useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.code==='Escape'){e.preventDefault();onClose();}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[onClose]);
 const updateSide=(key:'player'|'opponent',side:PracticeSide)=>setConfig(c=>resolvePracticeConfig({...c,[key]:side}));
 return <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-2 sm:p-5" role="dialog" aria-modal="true" aria-label="Thiết lập Luyện tập" data-practice-setup>
  <div className="flex max-h-[calc(100dvh-1rem)] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-amber-300/45 bg-[#0b1220] text-slate-100 shadow-2xl">
   <header className="flex items-center justify-between border-b border-slate-700 p-3">
    <div><h2 className="font-display text-xl font-bold text-amber-200">Luyện tập · Đấu với bot</h2><p className="text-xs text-slate-400">Chọn tướng và trang bị cho hai bên.</p></div>
    <button type="button" aria-label="Đóng Luyện tập" onClick={onClose} className="flex size-9 items-center justify-center rounded border border-slate-600"><X size={18}/></button>
   </header>
   <div className="overflow-y-auto p-2.5 sm:p-4">
    <label className="mb-3 flex items-center justify-between gap-3 text-sm text-slate-300">Cấp độ chung
      <input type="number" min={1} max={PRACTICE_MAX_LEVEL} value={config.level} onChange={e=>setConfig(c=>resolvePracticeConfig({...c,level:practiceLevel(e.target.valueAsNumber)}))}
       aria-label="Cấp độ chung" className="min-h-10 w-24 rounded border border-slate-600 bg-slate-950 px-2 text-center font-bold text-amber-200"/></label>
    <div className="grid gap-2.5 md:grid-cols-2">
     <Side label="Bạn" side={config.player} level={config.level} onChange={side=>updateSide('player',side)}/>
     <Side label="Bot" side={config.opponent} level={config.level} onChange={side=>updateSide('opponent',side)}/>
    </div>
    <p className="mt-3 text-xs leading-relaxed text-slate-400">Hồi chiêu và sát thương thật · Trang bị tích lũy bắt đầu đủ cộng dồn · Không bình hồi phục · Không ảnh hưởng Hành trình.</p>
   </div>
   <footer className="flex gap-2 border-t border-slate-700 p-2.5">
    <button type="button" onClick={onClose} className="min-h-11 flex-1 rounded border border-slate-600 text-sm font-medium">Quay lại</button>
    <button type="button" onClick={()=>onStart(resolvePracticeConfig(config))} className="flex min-h-11 flex-[2] items-center justify-center gap-2 rounded bg-teal-400 text-sm font-bold text-slate-950"><Sword size={18}/>Bắt đầu đấu</button>
   </footer>
  </div>
 </div>;
}
