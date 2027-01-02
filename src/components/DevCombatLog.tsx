import {useMemo,useState} from 'react';
import {Download,Swords} from 'lucide-react';
import type {ChampionKind,DevDamageLogEntry} from '../game/types';
import {CHAMPION_NAMES,CHAMPION_PORTRAITS,IRELIA_ICONS,KARMA_ICONS,SHEN_ICONS,YUNARA_ICONS,XIN_ICONS,ZAAHEN_ICONS,LAST_BREATH_ICON_SRC} from '../game/worldData';
import {ZED_ICONS} from '../game/champions/zedAssets';
import {YONE_ASSETS} from '../game/yone';
import {combatLogAction,combatLogChampion,summarizeCombatLog,DEV_COMBAT_LOG_LIMIT} from '../game/systems/devCombatLog';
const skillIcons={
  yasuo:{q:'/assets/aistudio/image_aae412ae.png',w:'/assets/aistudio/image_f4f11d62.png',e:'/assets/aistudio/image_a2c359c0.png',r:LAST_BREATH_ICON_SRC},
  yone:{q:YONE_ASSETS+'/q.png',w:YONE_ASSETS+'/w.png',e:YONE_ASSETS+'/e-start.png',r:YONE_ASSETS+'/r.png'},
  shen:SHEN_ICONS,irelia:IRELIA_ICONS,karma:KARMA_ICONS,zed:ZED_ICONS,yunara:YUNARA_ICONS,xinzhao:XIN_ICONS,zaahen:ZAAHEN_ICONS,
};
const num=(n:number)=>n.toLocaleString('vi-VN',{maximumFractionDigits:1});
const FILTERS=['all','outgoing','incoming'] as const;
type Filter=typeof FILTERS[number];
export function DevCombatLogRow({log}:{log:DevDamageLogEntry}){
  const source=log.sourceChampion??combatLogChampion(log.sourceName),target=log.targetChampion??combatLogChampion(log.targetName);
  const action=log.action??combatLogAction(log.sourceName,log.hitType,source);
  const key=action==='EQ'?'q':action.toLowerCase();
  const icon=source&&(['q','w','e','r'].includes(key))?skillIcons[source][key as 'q'|'w'|'e'|'r']:undefined;
  const name=(c:ChampionKind|undefined,fallback:string)=>c?CHAMPION_NAMES[c]:fallback;
  const kind=log.damageKind==='magic'?'Phép':log.damageKind==='true'?'Chuẩn':log.damageKind==='physical'||log.damageKind==='crit'?'Vật lý':'';
  return <article data-dev-log-id={log.id} data-dev-log-action={action} className="rounded-sm border border-slate-700/75 bg-slate-950/75 p-1.5 text-[10px]">
    <div className="flex items-center gap-1.5">
      {source&&<img src={CHAMPION_PORTRAITS[source]} alt="" className="size-6 shrink-0 rounded object-cover"/>}
      <span className="min-w-0 truncate font-semibold text-slate-200" title={log.sourceName}>{name(source,log.sourceName)}</span>
      <span title={log.sourceName} className="relative flex size-6 shrink-0 items-center justify-center overflow-hidden rounded border border-slate-600 bg-slate-900">{icon?<img src={icon} alt={action} className="size-full object-cover"/>:<Swords className="size-3.5 text-slate-300" aria-hidden="true"/>}<b className="absolute bottom-0 right-0 bg-black/85 px-0.5 text-[8px] leading-none">{action}</b></span>
      <span className="text-slate-500">→</span>
      {target&&<img src={CHAMPION_PORTRAITS[target]} alt="" className="size-6 shrink-0 rounded object-cover"/>}
      <span className="min-w-0 truncate font-semibold text-slate-200" title={log.targetName}>{name(target,log.targetName)}</span>
      <time className="ml-auto shrink-0 text-slate-400">{num(log.timeSec)}s</time>
    </div>
    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono-num">
      <strong data-dev-log-hp="" className={log.direction==='incoming'?'text-rose-300':'text-amber-300'}>{num(log.hpDamage??log.finalDamage)} HP</strong>
      <span className="text-slate-400">Gốc {num(log.rawDamage)}</span>
      <span className="text-slate-300">Sau giảm {num(log.finalDamage+(log.shieldAbsorbed??0))}</span>
      {!!log.shieldAbsorbed&&<span className="text-sky-300">Khiên {num(log.shieldAbsorbed)}</span>}
      {kind&&<span className={kind==='Phép'?'text-sky-300':kind==='Chuẩn'?'text-slate-100':'text-orange-300'}>{kind}</span>}
    </div>
    <div className="mt-0.5 break-words text-slate-400">{log.sourceName} · {log.note}{log.damageSplit&&<span> · {num(log.damageSplit.physical)} VL + {num(log.damageSplit.magic)} phép</span>}</div>
  </article>;
}
function exportCombatLog(logs:readonly DevDamageLogEntry[]){
  const blob=new Blob([JSON.stringify({version:1,events:[...logs].reverse()},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='runeterra-combat-log-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function DevCombatLog({logs}:{logs:readonly DevDamageLogEntry[]}){
  const [expanded,setExpanded]=useState(false),[filter,setFilter]=useState<Filter>('all'),[page,setPage]=useState(0);
  const shown=useMemo(()=>logs.filter(log=>filter==='all'||log.direction===filter),[logs,filter]);
  const totals=useMemo(()=>summarizeCombatLog(shown),[shown]);
  const size=expanded?50:8;
  const active=Math.min(page,Math.max(0,Math.ceil(shown.length/size)-1));
  return <div data-dev-combat-log="" className="space-y-1.5">
    <div className="flex items-center justify-between gap-1">
      <span className="text-[10px] text-slate-400">{logs.length}/{DEV_COMBAT_LOG_LIMIT} sự kiện</span>
      <div className="flex gap-1">
        <button type="button" className="rounded border border-slate-600 px-2 py-1 text-[10px] text-teal-200" onClick={()=>{setExpanded(v=>!v);setPage(0);setFilter('all');}}>{expanded?'Thu gọn':'Xem cả trận'}</button>
        <button type="button" aria-label="Tải log trận" title="Tải log JSON" disabled={!logs.length} className="rounded border border-slate-600 p-1 text-slate-300 disabled:opacity-40" onClick={()=>exportCombatLog(logs)}><Download className="size-3.5"/></button>
      </div>
    </div>
    {expanded&&<><div className="grid grid-cols-3 gap-1">{FILTERS.map(f=><button key={f} type="button" aria-pressed={filter===f} onClick={()=>{setFilter(f);setPage(0);}} className={'rounded border px-1 py-1 text-[10px] '+(filter===f?'border-teal-400 text-teal-200':'border-slate-700 text-slate-400')}>{f==='all'?'Tất cả':f==='outgoing'?'Gây sát thương':'Nhận sát thương'}</button>)}</div><div className="flex flex-wrap gap-2 text-[10px] text-slate-300">HP {num(totals.hp)} <span className="text-sky-300">Khiên {num(totals.shield)}</span> Gốc {num(totals.raw)}</div></>}
    <div className={'space-y-1 overflow-y-auto overscroll-contain '+(expanded?'max-h-[min(52dvh,440px)]':'max-h-40')}>
      {!shown.length?<p className="py-2 text-center text-[11px] text-slate-500">Chưa có đòn đánh nào được ghi nhận.</p>:shown.slice(active*size,(active+1)*size).map(log=><DevCombatLogRow log={log} key={log.id}/>)}
    </div>
    {expanded&&shown.length>size&&<div className="flex justify-between items-center text-[10px] text-slate-300"><button type="button" disabled={active===0} onClick={()=>setPage(active-1)} className="px-2 py-1 disabled:opacity-40">Mới hơn</button><span>{active+1}/{Math.ceil(shown.length/size)}</span><button type="button" disabled={(active+1)*size>=shown.length} onClick={()=>setPage(active+1)} className="px-2 py-1 disabled:opacity-40">Cũ hơn</button></div>}
  </div>;
}
