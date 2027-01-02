import {useMemo} from 'react';
import type {DevDamageLogEntry} from '../game/types';
import {buildCombatRecap, RECAP_DAMAGE_TYPES, DEV_COMBAT_LOG_LIMIT, type RecapDamageType} from '../game/systems/devCombatLog';
const colors:Record<RecapDamageType,string>={physical:'#fb923c',magic:'#38bdf8',true:'#e2e8f0',unknown:'#64748b'};
const labels:Record<RecapDamageType,string>={physical:'Vật lý',magic:'Phép',true:'Chuẩn',unknown:'Chưa rõ'};
const num=(n:number)=>n.toLocaleString('vi-VN',{maximumFractionDigits:1});
const pct=(n:number,total:number)=>total?Math.round(n/total*100):0;
function DamageRing({title,side,direction}:{title:string;side:ReturnType<typeof buildCombatRecap>['outgoing'];direction:'outgoing'|'incoming'}){
  const keys=RECAP_DAMAGE_TYPES.filter(key=>side.damage[key]>0 || key!=='unknown');
  let offset=0;
  const stops=keys.filter(key=>side.damage[key]>0).map(key=>{
    const start=offset;offset+=side.damage[key]/side.total*100;
    return colors[key]+' '+start+'% '+Math.min(100,offset)+'%';
  });
  const top=Object.entries(side.sources).sort((a,b)=>b[1]-a[1])[0];
  return <section data-recap-direction={direction} className="min-w-0 rounded-lg border border-slate-700 bg-slate-950/70 p-2.5">
    <h3 className={'mb-2 text-center text-xs font-bold '+(direction==='outgoing'?'text-teal-300':'text-rose-300')}>{title}</h3>
    <div className="mx-auto flex size-24 items-center justify-center rounded-full p-2 sm:size-28" role="img" aria-label={title+': '+num(side.total)+' HP; '+keys.map(k=>labels[k]+' '+pct(side.damage[k],side.total)+'%').join(', ')} style={{background:stops.length?'conic-gradient('+stops.join(', ')+')':'#334155'}}>
      <div className="flex size-full flex-col items-center justify-center rounded-full bg-slate-950 text-center">
        <strong className="text-sm font-bold tabular-nums text-slate-100 sm:text-base">{num(side.total)}</strong><span className="text-[9px] text-slate-400">HP thực mất</span>
      </div>
    </div>
    <div className="mt-2 space-y-1 text-[10px] tabular-nums sm:text-xs">
      {keys.map(k=><div key={k} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-1"><span className="flex items-center gap-1 text-slate-300"><span className="size-2 shrink-0 rounded-sm" style={{background:colors[k]}}/>{labels[k]}</span><span className="text-right text-slate-100">{num(side.damage[k])} <span className="text-slate-400">({pct(side.damage[k],side.total)}%)</span></span></div>)}
    </div>
    <div className="mt-2 border-t border-slate-800 pt-1.5 text-[10px] leading-snug text-slate-400">
      <div>Khiên hấp thụ: <b className="text-sky-300">{num(side.shield)}</b></div>
      {top&&<div className="mt-1">Nguồn lớn nhất: <b className="text-slate-200">{top[0]} · {pct(top[1],side.total)}%</b></div>}
    </div>
  </section>;
}
export function CombatRecap({logs}:{logs:readonly DevDamageLogEntry[]}){
  const recap=useMemo(()=>buildCombatRecap(logs),[logs]);
  return <section data-practice-combat-recap="" className="space-y-2">
    <div className="flex flex-wrap items-center justify-between gap-1"><h3 className="text-sm font-semibold text-slate-100">Tóm tắt giao tranh</h3><span className="text-[10px] text-slate-400">{logs.length} sự kiện</span></div>
    <div className="grid grid-cols-2 gap-2"><DamageRing title="Sát thương gây" side={recap.outgoing} direction="outgoing"/><DamageRing title="Sát thương nhận" side={recap.incoming} direction="incoming"/></div>
    {logs.length>=DEV_COMBAT_LOG_LIMIT&&<p className="text-[10px] text-slate-400">Thống kê {DEV_COMBAT_LOG_LIMIT} sự kiện gần nhất.</p>}
    {!!recap.unknown&&<p className="text-[10px] text-slate-400">Chưa rõ chiều sát thương: {num(recap.unknown)} HP.</p>}
  </section>;
}
