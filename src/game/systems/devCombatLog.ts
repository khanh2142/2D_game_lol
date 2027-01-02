import type {ChampionKind,DevDamageLogEntry} from '../types';
import {CHAMPION_NAMES} from '../worldData';
export const DEV_COMBAT_LOG_LIMIT=2000;
export function combatLogChampion(name:string):ChampionKind|undefined{
  return (Object.keys(CHAMPION_NAMES) as ChampionKind[]).find(c=>new RegExp('(?:^|[^a-z])'+CHAMPION_NAMES[c]+'(?:$|[^a-z])','i').test(name));
}
export function combatLogAction(label:string,hitType:DevDamageLogEntry['hitType'],champion?:ChampionKind):NonNullable<DevDamageLogEntry['action']>{
  if(hitType==='basic')return 'A';
  if(/(?:^|[^a-z])E\s*\+?\s*Q[123]?(?:$|[^a-z])/i.test(label))return 'EQ';
  const match=/(?:^|[^a-z])([QWER])[123]?(?:$|[^a-z])/i.exec(label);
  if(match)return match[1].toUpperCase() as 'Q'|'W'|'E'|'R';
  if(/phi tiêu|bão kiếm|lốc xoáy|tử kiếm/i.test(label)||(champion==='zed'&&/^(?:Bot )?Zed(?: \(Zed(?: \(Shadow\))?\)| \(Shadow\))?$/i.test(label)))return 'Q';
  if(/trảm hồn|tường gió/i.test(label))return 'W';
  if(/đường kiếm|quét kiếm|vô ảnh bộ|nhập xác|xuất hồn/i.test(label))return 'E';
  if(/dấu ấn tử thần|trăn trối|đoạt mệnh/i.test(label))return 'R';
  return '?';
}
export function combatLogHpDamage(damage:number,hp:number,floor=0){
  return Math.min(Math.max(0,damage),Math.max(0,hp-floor));
}
export function summarizeCombatLog(logs:readonly DevDamageLogEntry[]){
  return logs.reduce((sum,log)=>({hp:sum.hp+(log.hpDamage??log.finalDamage),shield:sum.shield+(log.shieldAbsorbed??0),raw:sum.raw+log.rawDamage}),{hp:0,shield:0,raw:0});
}

export type CombatTimelineFilter = 'all' | 'outgoing' | 'incoming';
export type CombatTimelineOrder = 'newest' | 'oldest';
export const combatLogActualHp=(log:DevDamageLogEntry)=>log.hpDamage??log.finalDamage;
export function combatTimelineTotals(logs:readonly DevDamageLogEntry[]){
  return logs.reduce((sum,log)=>{
    const hp=combatLogActualHp(log);
    if(log.direction==='outgoing')sum.outgoing+=hp;
    else if(log.direction==='incoming')sum.incoming+=hp;
    else sum.unknown+=hp;
    sum.shield+=log.shieldAbsorbed??0;
    return sum;
  },{outgoing:0,incoming:0,unknown:0,shield:0});
}
export function buildCombatTimeline(logs:readonly DevDamageLogEntry[],filter:CombatTimelineFilter,order:CombatTimelineOrder){
  const sign=order==='oldest'?1:-1;
  const events=logs.filter(log=>filter==='all'||log.direction===filter)
    .sort((a,b)=>sign*(a.timeSec-b.timeSec||a.id-b.id));
  const groups=new Map<number,{events:DevDamageLogEntry[];totals:ReturnType<typeof combatTimelineTotals>}>();
  for(const log of events){
    const second=Math.floor(log.timeSec);
    let group=groups.get(second);
    if(!group){group={events:[],totals:combatTimelineTotals([])};groups.set(second,group);}
    group.events.push(log);
  }
  for(const group of groups.values())group.totals=combatTimelineTotals(group.events);
  return {events,groups};
}

// Actual HP loss by damage type. Mixed hits are apportioned after mitigation,
// shields and overkill, never double-counting the displayed raw split.
export const RECAP_DAMAGE_TYPES=['physical','magic','true','unknown'] as const;
export type RecapDamageType=typeof RECAP_DAMAGE_TYPES[number];
type RecapSide={total:number;shield:number;damage:Record<RecapDamageType,number>;sources:Record<string,number>};
export function buildCombatRecap(logs:readonly DevDamageLogEntry[]){
  const side=():RecapSide=>({total:0,shield:0,damage:{physical:0,magic:0,true:0,unknown:0},sources:{}});
  const result={outgoing:side(),incoming:side(),unknown:0};
  for(const log of logs){
    const hp=Math.max(0,combatLogActualHp(log));
    if(!log.direction){result.unknown+=hp;continue;}
    const s=result[log.direction];
    s.total+=hp;s.shield+=Math.max(0,log.shieldAbsorbed??0);
    if(!hp)continue;
    const split=log.damageSplit;
    if(split&&split.physical+split.magic>0&&log.damageKind!=='true'){
      const physical=hp*split.physical/(split.physical+split.magic);
      s.damage.physical+=physical;s.damage.magic+=hp-physical;
    }else{
      const kind=log.damageKind==='crit'?'physical':log.damageKind??'unknown';
      s.damage[kind]+=hp;
    }
    const action=log.action??combatLogAction(log.sourceName,log.hitType,log.sourceChampion??combatLogChampion(log.sourceName));
    const label=action==='A'?'Đánh thường':action==='?'?'Hiệu ứng khác':action;
    s.sources[label]=(s.sources[label]??0)+hp;
  }
  return result;
}
