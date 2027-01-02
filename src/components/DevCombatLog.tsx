import {useMemo,useState} from 'react';
import {Download,Swords} from 'lucide-react';
import type {DevDamageLogEntry} from '../game/types';
import {CHAMPION_PORTRAITS,IRELIA_ICONS,KARMA_ICONS,SHEN_ICONS,YUNARA_ICONS,XIN_ICONS,ZAAHEN_ICONS,LAST_BREATH_ICON_SRC} from '../game/worldData';
import {ZED_ICONS} from '../game/champions/zedAssets';
import {YONE_ASSETS} from '../game/yone';
import {combatLogAction,combatLogChampion,combatLogActualHp,combatTimelineTotals,buildCombatTimeline,DEV_COMBAT_LOG_LIMIT,type CombatTimelineFilter,type CombatTimelineOrder} from '../game/systems/devCombatLog';
const skillIcons={
  yasuo:{q:'/assets/aistudio/image_aae412ae.png',w:'/assets/aistudio/image_f4f11d62.png',e:'/assets/aistudio/image_a2c359c0.png',r:LAST_BREATH_ICON_SRC},
  yone:{q:YONE_ASSETS+'/q.png',w:YONE_ASSETS+'/w.png',e:YONE_ASSETS+'/e-start.png',r:YONE_ASSETS+'/r.png'},
  shen:SHEN_ICONS,irelia:IRELIA_ICONS,karma:KARMA_ICONS,zed:ZED_ICONS,yunara:YUNARA_ICONS,xinzhao:XIN_ICONS,zaahen:ZAAHEN_ICONS,
};
const num=(n:number)=>n.toLocaleString('vi-VN',{maximumFractionDigits:1});
const FILTERS=['all','outgoing','incoming'] as const;
const timeLabel=(seconds:number)=>seconds<60?num(seconds)+'s':Math.floor(seconds/60)+':'+(seconds%60).toFixed(1).padStart(4,'0').replace('.',',');
const amountClass='whitespace-nowrap px-1.5 py-1.5 text-right font-semibold tabular-nums';
function DamageCell({value,direction}:{value:number|undefined;direction:'outgoing'|'incoming'}){
  return <td className={amountClass+' '+(direction==='outgoing'?'text-teal-200':'text-rose-300')}>{value===undefined?<span className="font-normal text-slate-600">–</span>:<span data-dev-log-hp="">{num(value)}</span>}</td>;
}
export function DevCombatLogRow({log}:{log:DevDamageLogEntry}){
  const source=log.sourceChampion??combatLogChampion(log.sourceName),target=log.targetChampion??combatLogChampion(log.targetName);
  const action=log.action??combatLogAction(log.sourceName,log.hitType,source);
  const key=action==='EQ'?'q':action.toLowerCase();
  const icon=source&&(['q','w','e','r'].includes(key))?skillIcons[source][key as 'q'|'w'|'e'|'r']:undefined;
  const kind=log.damageKind==='magic'?'Phép':log.damageKind==='true'?'Chuẩn':log.damageKind==='crit'?'Chí mạng':log.damageKind==='physical'?'Vật lý':'';
  const hp=combatLogActualHp(log);
  const actionLabel=action==='A'?'Đánh thường':action==='?'?'Hiệu ứng':action;
  return <tr data-dev-log-id={log.id} data-dev-log-action={action} className="border-t border-slate-800 align-top odd:bg-slate-950/40">
    <td className="whitespace-nowrap px-1.5 py-2 text-[10px] tabular-nums text-slate-400"><time>{timeLabel(log.timeSec)}</time></td>
    <td className="min-w-0 px-1.5 py-1.5">
      <details className="group">
        <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
          <div className="flex items-start gap-1.5">
            <span className="relative flex size-6 shrink-0 items-center justify-center overflow-hidden rounded border border-slate-600 bg-slate-900" title={actionLabel}>{icon?<img src={icon} alt="" className="size-full object-cover"/>:<Swords className="size-3.5 text-slate-300" aria-hidden="true"/>}<b className="absolute bottom-0 right-0 bg-black/85 px-0.5 text-[8px] leading-none">{action}</b></span>
            <div className="min-w-0 break-words">
              <div className="flex items-start gap-1 font-semibold text-slate-100">{source&&<img src={CHAMPION_PORTRAITS[source]} alt="" className="mt-px size-3.5 shrink-0 rounded object-cover"/>}<span>{log.sourceName}</span></div>
              <div className="mt-0.5 flex items-center gap-1 text-slate-400">→ {target&&<img src={CHAMPION_PORTRAITS[target]} alt="" className="size-3.5 shrink-0 rounded object-cover"/>}<span className="break-words">{log.targetName}</span></div>
              <div className="mt-0.5 flex flex-wrap gap-x-1.5 text-[10px] text-slate-400">
                <span>{actionLabel}</span>{kind&&<span className={kind==='Phép'?'text-sky-300':kind==='Chuẩn'?'text-slate-100':'text-orange-300'}>{kind}</span>}
                {!!log.shieldAbsorbed&&<span className="text-sky-300">Khiên {num(log.shieldAbsorbed)}</span>}
                {hp===0&&<span className="text-slate-300">{log.note||'Không mất HP'}</span>}
                {!log.direction&&<span>{num(hp)} HP · chưa rõ chiều</span>}
                <span className="text-teal-300 group-open:hidden">Chi tiết ▾</span><span className="hidden text-teal-300 group-open:inline">Thu gọn ▴</span>
              </div>
            </div>
          </div>
        </summary>
        <div className="mt-1.5 space-y-0.5 border-l-2 border-slate-700 pl-1.5 text-[10px] text-slate-400">
          <div><strong className="text-slate-200">{num(hp)} HP</strong> thực mất</div>
          <div>Gốc {num(log.rawDamage)} · Sau giảm {num(log.finalDamage+(log.shieldAbsorbed??0))}</div>
          {!!log.shieldAbsorbed&&<div className="text-sky-300">Khiên {num(log.shieldAbsorbed)}</div>}
          {log.damageSplit&&<div>{num(log.damageSplit.physical)} VL + {num(log.damageSplit.magic)} phép</div>}
          {log.note&&<div className="break-words">{log.note}</div>}
        </div>
      </details>
    </td>
    <DamageCell value={log.direction==='outgoing'?hp:undefined} direction="outgoing"/>
    <DamageCell value={log.direction==='incoming'?hp:undefined} direction="incoming"/>
  </tr>;
}
function exportCombatLog(logs:readonly DevDamageLogEntry[]){
  const blob=new Blob([JSON.stringify({version:1,events:[...logs].reverse()},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='runeterra-combat-log-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function DevCombatLog({logs,fullByDefault=false}:{logs:readonly DevDamageLogEntry[];fullByDefault?:boolean}){
  const [expanded,setExpanded]=useState(fullByDefault),[filter,setFilter]=useState<CombatTimelineFilter>('all'),[page,setPage]=useState(0),[order,setOrder]=useState<CombatTimelineOrder>(fullByDefault?'oldest':'newest');
  const timeline=useMemo(()=>buildCombatTimeline(logs,filter,order),[logs,filter,order]);
  const totals=useMemo(()=>combatTimelineTotals(logs),[logs]);
  const size=expanded?50:8;
  const pageCount=Math.max(1,Math.ceil(timeline.events.length/size));
  const active=Math.min(page,pageCount-1);
  const visible=timeline.events.slice(active*size,(active+1)*size);
  const groups=new Map<number,DevDamageLogEntry[]>();
  for(const log of visible){
    const second=Math.floor(log.timeSec);
    const current=groups.get(second);
    if(current)current.push(log);else groups.set(second,[log]);
  }
  return <div data-dev-combat-log="" className="min-w-0 space-y-2">
    <div className="grid grid-cols-2 gap-1.5 text-xs tabular-nums">
      <div className="rounded border border-teal-800/70 bg-teal-950/40 p-2"><div className="text-[10px] text-teal-300">Gây · HP thực mất</div><strong className="text-base text-teal-100">{num(totals.outgoing)}</strong></div>
      <div className="rounded border border-rose-800/70 bg-rose-950/40 p-2"><div className="text-[10px] text-rose-300">Nhận · HP thực mất</div><strong className="text-base text-rose-100">{num(totals.incoming)}</strong></div>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-1">
      <span className="text-[10px] text-slate-400">{logs.length} sự kiện{logs.length>=DEV_COMBAT_LOG_LIMIT?' · '+DEV_COMBAT_LOG_LIMIT+' gần nhất':''}{!!totals.shield&&' · Khiên '+num(totals.shield)}{!!totals.unknown&&' · Chưa rõ chiều '+num(totals.unknown)}</span>
      <div className="flex gap-1">
        <button type="button" className="rounded border border-slate-600 px-2 py-1 text-[11px] text-teal-200" onClick={()=>{setExpanded(v=>!v);setPage(0);setOrder(expanded?'newest':'oldest');}}>{expanded?'Thu gọn':'Xem cả trận'}</button>
        <button type="button" aria-label="Tải log trận" title="Tải log JSON" disabled={!logs.length} className="rounded border border-slate-600 p-1 text-slate-300 disabled:opacity-40" onClick={()=>exportCombatLog(logs)}><Download className="size-3.5"/></button>
      </div>
    </div>
    <div className="grid grid-cols-3 gap-1">{FILTERS.map(f=><button key={f} type="button" aria-pressed={filter===f} onClick={()=>{setFilter(f);setPage(0);}} className={'min-h-8 rounded border px-1 py-1 text-[11px] '+(filter===f?'border-teal-400 bg-teal-950 text-teal-100':'border-slate-700 text-slate-400')}>{f==='all'?'Tất cả':f==='outgoing'?'Gây':'Nhận'}</button>)}</div>
    <div className="flex items-center justify-between gap-1 text-[10px] text-slate-400"><span>Timeline · HP thực mất</span><button type="button" className="rounded border border-slate-700 px-2 py-1 text-slate-200" onClick={()=>{setOrder(v=>v==='oldest'?'newest':'oldest');setPage(0);}}>{order==='oldest'?'Cũ → mới':'Mới → cũ'}</button></div>
    {visible.length>0?<div className={'overflow-auto overscroll-contain rounded border border-slate-700 '+(expanded?'max-h-[min(46dvh,440px)]':'max-h-56')}>
      <table data-dev-combat-timeline="" className="w-full min-w-[235px] border-collapse text-left text-[11px] leading-snug">
        <thead className="sticky top-0 z-10 bg-slate-900 text-[10px] text-slate-300"><tr><th scope="col" className="px-1.5 py-2">Lúc</th><th scope="col" className="px-1.5 py-2">Tình huống</th><th scope="col" className="px-1.5 py-2 text-right text-teal-300">Gây</th><th scope="col" className="px-1.5 py-2 text-right text-rose-300">Nhận</th></tr></thead>
        {[...groups].map(([second,events])=>{
          const group=timeline.groups.get(second)!;
          return <tbody key={second} data-dev-log-second={second}>
            <tr className="border-y border-slate-700 bg-slate-800/90 text-[10px]">
              <th scope="row" colSpan={2} className="px-1.5 py-1.5 text-slate-200">{timeLabel(second)} · {group.events.length} đòn <span className="font-normal text-slate-400">/ giây</span></th>
              <td className={amountClass+' text-teal-200'}>{num(group.totals.outgoing)}</td>
              <td className={amountClass+' text-rose-300'}>{num(group.totals.incoming)}</td>
            </tr>
            {events.map(log=><DevCombatLogRow log={log} key={log.id}/>)}
          </tbody>;
        })}
      </table>
    </div>:<p className="py-2 text-center text-[11px] text-slate-500">Chưa có đòn đánh nào được ghi nhận.</p>}
    {timeline.events.length>size&&<div className="flex justify-between items-center gap-1 text-[11px] text-slate-300"><button type="button" disabled={active===0} onClick={()=>setPage(active-1)} className="min-h-8 rounded border border-slate-700 px-2 py-1 disabled:opacity-40">Trang trước</button><span>{active+1}/{pageCount}</span><button type="button" disabled={active+1>=pageCount} onClick={()=>setPage(active+1)} className="min-h-8 rounded border border-slate-700 px-2 py-1 disabled:opacity-40">Trang sau</button></div>}
  </div>;
}
