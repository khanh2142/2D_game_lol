import React,{useState} from 'react';
import type {HudSnapshot} from '../game/types';
import {IONIA_GEAR,getGearDescription,type IoniaGear} from '../game/systems/ioniaGear';
import {itemBorderClass} from '../game/systems/bagItems';
import {resourceStyle} from '../game/systems/combatResource';
import {ItemDescription} from './ItemTooltip';
import {SkillDescription} from './SkillDescription';

type Opponent=NonNullable<HudSnapshot['activeBoss']>;
const number=new Intl.NumberFormat('vi-VN',{maximumFractionDigits:1});
const fmt=(value:number)=>Number.isFinite(value)?number.format(value):'∞';
export function OpponentInspectionPanel({target}:{target:Opponent}){
 const [tab,setTab]=useState<'stats'|'skills'>('stats'),[item,setItem]=useState<number|null>(null),[skill,setSkill]=useState<string|null>(null);
 const info=target.inspection,gear=target.devGear??[],normal=gear.filter(id=>IONIA_GEAR[id].slot!=='boots'),boots=gear.find(id=>IONIA_GEAR[id].slot==='boots');
 if(!info)return <p className="text-xs text-slate-300">Chưa có thông tin mục tiêu.</p>;
 const slots:(IoniaGear|undefined)[]=[...Array.from({length:5},(_,i)=>normal[i]),boots];
 const activeItem=item!==null?slots[item]:undefined;
 const activeSkill=info.skills.find(s=>s.key===skill)??info.skills[0];
 return <section data-opponent-inspection={target.uid} className="space-y-2">
  <div className="flex items-center gap-2 border border-slate-700 bg-slate-900/70 p-2">
   <span className="relative block size-12 shrink-0 overflow-hidden border border-rose-400/70">
    <img src={info.portrait.src} alt={target.name} className={info.portrait.strip?'absolute left-0 top-0 h-full w-[200%] max-w-none object-fill':'h-full w-full object-contain'}/>
   </span>
   <div className="min-w-0 flex-1 text-xs">
    <strong>{target.name}{target.level!==undefined?' · Lv.'+target.level:''}</strong>
    <div className="text-rose-200" data-opponent-vital="hp">HP: {fmt(target.hp)}/{fmt(target.maxHp)}{target.shield>0?' · Khiên '+fmt(target.shield):''}</div>
    {target.resource&&<div style={{color:resourceStyle(target.resource.kind,target.champion).color}} data-opponent-vital="resource">{resourceStyle(target.resource.kind,target.champion).label}: {fmt(target.resource.current)}/{fmt(target.resource.max)}</div>}
   </div><span className="text-[10px] text-slate-400">Chỉ xem</span>
  </div>
  <div className="grid gap-2 md:grid-cols-2">
   <div className="min-w-0">
    <div role="group" aria-label="Thông tin đối thủ" className="mb-2 grid grid-cols-2 gap-1">
     {(['stats','skills'] as const).map(t=><button type="button" key={t} data-opponent-tab={t} aria-pressed={tab===t} onClick={()=>setTab(t)} className={`min-h-10 border text-xs font-semibold ${tab===t?'border-teal-400 text-teal-200 bg-teal-950/60':'border-slate-700 text-slate-300'}`}>{t==='stats'?'Chỉ số':'Kỹ năng'}</button>)}
    </div>
    {tab==='stats'?<div data-opponent-stats="" className="grid grid-cols-2 gap-1">{info.stats.map(s=><div key={s.label} className="min-w-0 border border-slate-700 bg-slate-900/70 p-1.5 text-xs">
      <div className="flex items-center gap-1 text-[10px] text-slate-400"><img src={s.icon} alt="" className="size-4 object-contain"/><span>{s.label}</span></div>
      <strong className="block text-slate-100">{s.format==='percent'?fmt(s.value*100)+'%':s.format==='decimal'?fmt(s.value):fmt(Math.round(s.value))}</strong>
     </div>)}</div>:<div data-opponent-skills="">
     {info.skills.length===0?<p className="text-xs text-slate-400">Không có bộ kỹ năng riêng.</p>:<>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Kỹ năng đối thủ">{info.skills.map(s=><button type="button" key={s.key} aria-label={s.name} aria-pressed={activeSkill?.key===s.key} data-opponent-skill={s.key} onClick={()=>setSkill(s.key)} className={`relative size-11 overflow-hidden border ${activeSkill?.key===s.key?'border-teal-400':'border-slate-700'}`}>
       <img src={s.icon} alt="" className="h-full w-full object-contain"/>
       <span className="absolute bottom-0 right-0 bg-slate-950 px-1 text-[10px]">{s.key.length<=2?s.key:''}</span>
       {s.remaining!==undefined&&s.remaining>0&&<span className="absolute inset-0 grid place-items-center bg-black/50 text-xs font-bold">{fmt(s.remaining)}</span>}
      </button>)}</div>
      {activeSkill&&<article className="mt-2 border border-slate-700 p-2 text-xs text-slate-200"><strong>{activeSkill.name}</strong>{activeSkill.remaining!==undefined&&<span className="ml-1 text-teal-200">{activeSkill.remaining>0?'Hồi '+fmt(activeSkill.remaining)+'s':'Sẵn sàng'}</span>}<SkillDescription detail={activeSkill.detail}/></article>}
     </>}
    </div>}
   </div>
   <div className="min-w-0 border border-slate-700 p-2">
    <h3 className="mb-1 text-xs font-semibold text-teal-200">Trang bị đang mang · {gear.length}/6</h3>
    <div className="grid grid-cols-6 gap-1" data-opponent-gear-slots="">
      {slots.map((id,i)=>id?<button key={i} type="button" data-opponent-gear={id} aria-label={IONIA_GEAR[id].title} aria-pressed={item===i} onClick={()=>setItem(item===i?null:i)} className={`aspect-square w-full border bg-slate-950 ${itemBorderClass(id)} ${item===i?'ring-2 ring-teal-300':''}`}><img src={IONIA_GEAR[id].icon} alt={IONIA_GEAR[id].title} className="h-full w-full object-contain"/></button>:<div key={i} data-opponent-empty-slot={i} className="aspect-square grid place-items-center border border-slate-800 bg-slate-950/60 text-[9px] text-slate-500">{i===5?'Giày':'—'}</div>)}
    </div>
    {(target.hpPotions!==undefined||target.mpPotions!==undefined)&&<p className="mt-2 text-xs text-slate-300">Bình máu: {target.hpPotions??0} · Bình năng lượng: {target.mpPotions??0}</p>}
    {activeItem?<article className="mt-2 border border-slate-700 bg-slate-900 p-2 text-xs text-slate-200"><strong className="text-amber-200">{IONIA_GEAR[activeItem].title}</strong><p className="mt-1 leading-relaxed"><ItemDescription description={getGearDescription(activeItem)}/></p></article>:<p className="mt-2 text-[11px] text-slate-400">{gear.length?'Chạm vào trang bị để xem hiệu ứng.':'Không có trang bị.'}</p>}
   </div>
  </div>
 </section>;
}
