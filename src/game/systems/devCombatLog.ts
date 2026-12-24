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
