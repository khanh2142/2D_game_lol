import {xinQBonus,xinPassiveBonus,xinPassiveHeal,xinWSweep,xinWThrust,xinEDamage,xinRDamage,zaahenQ1Bonus,zaahenQ2Bonus,zaahenQHeal,zaahenWDamage,zaahenEDamage,zaahenRDamage,yunaraBasicMagic,yunaraQMagic,yunaraQSplash,yunaraWRaw} from '../champions/newChampionDamage';
import {YUNARA_W_ORB} from '../champions/yunaraWBalance';
import {infinityEdgeCritBonus} from './infinityEdge';
import type {HudSnapshot} from '../types';
import {SWEEPING_BLADE} from '../worldData';
import {CRITICAL_DAMAGE_MULTIPLIER as CRIT} from './combat';
import {YASUO_FLOW_SHIELD_RATIO,YASUO_R_SHIELD_RATIO} from './yasuoFlow';
import {YONE_MOVES,yoneBasicStrikeDamage,YONE_E_ECHO_RATIO,YONE_EXECUTE_HP_RATIO} from '../yone';
import {ireliaQAttackRatio,IRELIA_Q_MARK_BONUS,IRELIA_E_MAGIC_RATIO,IRELIA_R_ATTACK_RATIO} from '../champions/ireliaSkillBalance';
import {ireliaQOnHitDamage} from './ireliaQOnHit';
import {ireliaWStrikeRatio,IRELIA_W_MAX_HOLD,ireliaWGuardMultiplier} from '../champions/ireliaWBalance';
import {IRELIA_PASSIVE_MAX,IRELIA_PASSIVE_ATTACK,IRELIA_PASSIVE_ATTACK_SPEED} from '../champions/ireliaPassive';
import {IRELIA_Q_KILL_HEAL_CAP,IRELIA_Q_KILL_HEAL_RATIO} from '../champions/ireliaQ';
import {KARMA_BLAST_POWER,KARMA_R_AP_RATIO,KARMA_R_BASE_DAMAGE,KARMA_R_WARNING_SECONDS,KARMA_R_STUN_SECONDS} from '../champions/karmaMantraBlast';
import {KARMA_W_TICK_RATIO,KARMA_W_BURST_RATIO,KARMA_MANTRA_W_TICK_RATIO,KARMA_MANTRA_W_BURST_RATIO,KARMA_MANTRA_MAX_STACKS} from '../champions/karmaPassive';
import {KARMA_E,KARMA_MANTRA_E} from '../champions/karmaShield';
import {shenEDamage,shenQDamage,shenRShield,shenPassiveShield,SHEN_W_SECONDS} from '../champions/shenKit';
import {shenSoloRecovery} from './shenSoloRecall';
export type SkillPreviewRow={kind:'physical'|'magic'|'shield'|'heal'|'speed'|'control'|'time';label:string;value:number|string};
const row=(kind:SkillPreviewRow['kind'],label:string,value:number|string):SkillPreviewRow=>({kind,label,value:typeof value==='number'?Math.round(value):value});
const sum=(...values:number[])=>values.reduce((acc,v)=>acc+Math.round(v),0);
const pct=(ratio:number)=>Math.round(ratio*100)+'%';
/** Current stats, raw damage before target mitigation. Random crit and situational item bonuses excluded; guaranteed crit included. */
export function getSkillPreview(hud:HudSnapshot,skill:string):SkillPreviewRow[]{
 const ad=hud.attackDamage??0,ap=hud.magicPower??0,hp=hud.maxHp??0,current=Number.isFinite(hud.hp)?hud.hp:hp;
 const targetHp=hud.activeBoss?.maxHp??1000,targetLabel=hud.activeBoss?' · '+hud.activeBoss.name:' · VD địch 1.000 HP';
 const ie=infinityEdgeCritBonus(hud.ioniaGear,ad);
 const crit=(raw:number)=>raw*CRIT+ie;
 if(hud.champion==='yasuo'){
   if(skill==='Q')return [row('physical','Q1/Q2 · 100% công',ad),row('physical','Q3 · 135% công, chí mạng',crit(ad*1.35)),row('physical','E-Q / E-Q3 · chí mạng',Math.round(crit(ad*1.2))+' / '+Math.round(crit(ad*1.55)))];
   if(skill==='W')return [row('shield','Chặn đạn bay','100%')];
   if(skill==='E')return [row('magic','90% SMPT',ap*SWEEPING_BLADE.apRatio)];
   if(skill==='R'){const hits=[.4,.4,.5,.75*CRIT].map(r=>Math.round(ad*r*1.2));return [row('physical','Tổng trên mỗi mục tiêu',sum(...hits)+Math.round(ie)),row('shield','Khiên R',hp*YASUO_R_SHIELD_RATIO)];}
   return [row('shield','Khiên đầy Nộ',hp*YASUO_FLOW_SHIELD_RATIO)];
 }
 if(hud.champion==='yone'){
   if(skill==='Q')return [row('physical','Q1/Q2',ad*YONE_MOVES.qLeft.strike.multiplier),row('physical','Q3 · chí mạng',crit(ad*YONE_MOVES.q3.strike.multiplier))];
   if(skill==='W'){const d=ad*YONE_MOVES.w.strike.multiplier;return [row('magic','Sát thương',d),row('shield','Khiên 1 mục tiêu / tối đa 3',Math.round(d*.75)+' / '+Math.round(d*1.15))];}
   if(skill==='E')return [row('physical',hud.yoneEchoPreview!==undefined?'Sát thương nhập xác hiện tại':'Mỗi 100 sát thương ghi dấu', (hud.yoneEchoPreview??100)*YONE_E_ECHO_RATIO),row('control','Ngưỡng kết liễu'+targetLabel,targetHp*YONE_EXECUTE_HP_RATIO)];
   if(skill==='R'){const d=Math.round(ad*YONE_MOVES.r.strike.multiplier*CRIT);return [row('physical','Phần vật lý',Math.ceil(d/2)+Math.round(ie)),row('magic','Phần phép',Math.floor(d/2)),row('physical','Tổng · chí mạng',d+Math.round(ie))];}
   return [row('physical','Kiếm trái · 100% công',yoneBasicStrikeDamage(ad,ap,false,YONE_MOVES.slashLeft.strike.multiplier)),row('magic','Kiếm phải · 100% công + 5% SMPT',yoneBasicStrikeDamage(ad,ap,true,YONE_MOVES.slashRight.strike.multiplier))];
 }
 if(hud.champion==='karma'){
   if(skill==='Q')return [row('magic','Q thường',ap*1.3),row('magic','Mantra Q · lần đầu / nổ sau',Math.round(ap*2.1)+' / '+Math.round(ap*KARMA_BLAST_POWER)),row('magic','Mantra Q · tổng nếu trúng cả hai',sum(ap*2.1,ap*KARMA_BLAST_POWER))];
   if(skill==='W')return [row('magic','W · mỗi nhịp / nổ',Math.round(ap*KARMA_W_TICK_RATIO)+' / '+Math.round(ap*KARMA_W_BURST_RATIO)),row('magic','W · tổng 3 nhịp + nổ',3*Math.round(ap*KARMA_W_TICK_RATIO)+Math.round(ap*KARMA_W_BURST_RATIO)),row('magic','Mantra W · mỗi nhịp / nổ',Math.round(ap*KARMA_MANTRA_W_TICK_RATIO)+' / '+Math.round(ap*KARMA_MANTRA_W_BURST_RATIO)),row('magic','Mantra W · tổng mỗi mục tiêu',3*Math.round(ap*KARMA_MANTRA_W_TICK_RATIO)+Math.round(ap*KARMA_MANTRA_W_BURST_RATIO))];
   if(skill==='E')return [row('shield','E thường',hp*KARMA_E.shieldRatio),row('shield','Mantra E · khiên bản thân',hp*KARMA_MANTRA_E.shieldRatio),row('heal','Mantra E · hồi bản thân tối đa',hp*KARMA_MANTRA_E.healRatio)];
   if(skill==='R')return [row('magic','R',KARMA_R_BASE_DAMAGE+ap*KARMA_R_AP_RATIO),row('time','Cảnh báo / choáng',KARMA_R_WARNING_SECONDS+'s / '+KARMA_R_STUN_SECONDS+'s')];
   return [row('time','Số chiêu thường để cường hóa',KARMA_MANTRA_MAX_STACKS)];
 }
 if(hud.champion==='shen'){
   if(skill==='Q'){const normal=[2,1,0].map(n=>Math.round(shenQDamage(targetHp,ap,false,n))),strong=[2,1,0].map(n=>Math.round(shenQDamage(targetHp,ap,true,n)));return [row('physical','Đòn đánh mỗi nhát',ad*.85),row('magic','Q thường · thêm'+targetLabel,normal.join(' / ')),row('magic','Q xuyên · thêm'+targetLabel,strong.join(' / '))];}
   if(skill==='W')return [row('shield','Chặn đòn đánh thường', '100%'),row('time','Thời gian vùng bảo hộ',SHEN_W_SECONDS+'s')];
   if(skill==='E')return [row('magic','Sát thương phép',shenEDamage(hp,ap))];
   if(skill==='R'){const self=shenSoloRecovery({hp:current,maxHp:hp});return [row('shield','R solo · khiên',self.shield),row('heal','R solo · hồi theo HP thiếu hiện tại',self.heal),row('shield','R đồng minh · VD 1.000 HP, còn 500',shenRShield({maxHp:1000,hp:500},ap))];}
   return [row('shield','Lá Chắn Kiếm Khí',shenPassiveShield(hp))];
 }
 if(hud.champion==='irelia'){
   if(skill==='Q'){
     const bonus=ireliaQOnHitDamage(hud.ioniaGear,ap,hud.activeBoss?.hp??1000,!hud.activeBoss||!!hud.activeBoss.champion||hud.activeBoss.isDummy);
     return [row('physical','120% công · Q không dấu',ad*ireliaQAttackRatio(false)),row('physical','Q trúng dấu · +'+pct(IRELIA_Q_MARK_BONUS),ad*ireliaQAttackRatio(true)),...(bonus.physical>0?[row('physical','On-hit vật lý · 50%',bonus.physical)]:[]),...(bonus.magic>0?[row('magic','On-hit phép · 50%',bonus.magic)]:[]),row('heal','Hạ gục · hồi tối đa trước giảm trừ',Math.min(IRELIA_Q_KILL_HEAL_CAP,(ad*ireliaQAttackRatio(false)+bonus.physical+bonus.magic)*IRELIA_Q_KILL_HEAL_RATIO))];
   }
   if(skill==='W')return [row('physical','Nhả ngay / giữ tối đa',Math.floor(ad*ireliaWStrikeRatio(0))+' / '+Math.floor(ad*ireliaWStrikeRatio(IRELIA_W_MAX_HOLD))),row('shield','Giảm sát thương vật lý/phép',pct(1-ireliaWGuardMultiplier('physical'))),row('shield','Giảm sát thương chuẩn',pct(1-ireliaWGuardMultiplier('true')))];
   if(skill==='E')return [row('magic','105% SMPT',ap*IRELIA_E_MAGIC_RATIO)];
   if(skill==='R')return [row('magic','Một lần trúng · '+pct(IRELIA_R_ATTACK_RATIO)+' công',ad*IRELIA_R_ATTACK_RATIO)];
   const stacks=hud.allyChampion?.ireliaPassiveStacks??0;
   return [row('physical','Công cộng hiện tại / tối đa',stacks*IRELIA_PASSIVE_ATTACK+' / '+IRELIA_PASSIVE_MAX*IRELIA_PASSIVE_ATTACK),row('speed','Tốc đánh cộng hiện tại / tối đa',pct(stacks*IRELIA_PASSIVE_ATTACK_SPEED)+' / '+pct(IRELIA_PASSIVE_MAX*IRELIA_PASSIVE_ATTACK_SPEED))];
 }
 if(hud.champion==='zaahen'){
   if(skill==='Q')return [row('physical','Q1 tổng 2 nhát (chưa crit)',sum(.95*ad,zaahenQ1Bonus(ad))),row('physical','Q1 nhát thứ hai',zaahenQ1Bonus(ad)),row('heal','Hồi Q1',zaahenQHeal(ad,hp)),row('physical','Q2 đòn đánh + thêm',.95*ad+zaahenQ2Bonus(ad)),row('control','Hất tung','0,75s')];
   if(skill==='W')return [row('physical','Đâm',zaahenWDamage(ad)),row('control','Tầm / choáng','240px / 0,25s')];
   if(skill==='E')return [row('physical','Quét',zaahenEDamage(ad)),row('control','Lướt / bán kính','180 / 110px')];
   if(skill==='R')return [row('physical','Bổ xuống',zaahenRDamage(ad)),row('heal','Hồi trên HP thực tế gây mất','30%'),row('control','Bán kính chạm đất','155px')];
   return [row('physical','SMCK cộng tối đa',32),row('heal','Hồi sinh',hp*.35),row('time','Hồi nội tại','60s')];
 }
 if(hud.champion==='xinzhao'){
   if(skill==='Q')return [row('physical','Mỗi đòn thêm',xinQBonus(ad)),row('physical','Mỗi đòn trước crit/nội tại',ad*.95+xinQBonus(ad)),row('control','Đòn 3 hất tung','0,75s')];
   if(skill==='W')return [row('physical','Quét / đâm',Math.round(xinWSweep(ad))+' / '+Math.round(xinWThrust(ad))),row('physical','Tổng',sum(xinWSweep(ad),xinWThrust(ad)))];
   if(skill==='E')return [row('magic','Sát thương phép',xinEDamage(ap)),row('speed','Tốc đánh trong 4s','40%')];
   if(skill==='R')return [row('physical','Sát thương với HP hiện tại'+(hud.activeBoss?' · '+hud.activeBoss.name:' · VD địch 1.000 HP'),xinRDamage(ad,hud.activeBoss?.hp??1000,!!hud.activeBoss&&!hud.activeBoss.champion&&!hud.activeBoss.isDummy)),row('time','Vòng miễn sát thương','4s')];
   return [row('physical','Đòn 3 thêm',xinPassiveBonus(ad)),row('heal','Đòn 3 hồi',xinPassiveHeal(ad,hp))];
 }
 if(hud.champion==='yunara'){
   if(skill==='Q')return [row('magic','Phép thêm mỗi đòn cường hóa',yunaraQMagic(ap)),row('magic','Tổng phép mỗi đòn cường hóa',yunaraBasicMagic(ad,ap,false,true)),row('physical','Lan mỗi mục tiêu',yunaraQSplash(ad)),row('speed','Tốc đánh thêm','45% / 4s')];
   if(skill==='W'){const raw=yunaraWRaw(ad,ap,false);return [row('magic','Thường · đòn đầu',raw*YUNARA_W_ORB.initialRatio),row('magic','Thường · mỗi nhịp xoáy',raw*YUNARA_W_ORB.pulseRatio),row('magic','Thường · tối đa 5 hit',sum(raw*YUNARA_W_ORB.initialRatio,...Array(YUNARA_W_ORB.maxPulses).fill(raw*YUNARA_W_ORB.pulseRatio))),row('magic','Siêu Phàm · laser/mục tiêu',yunaraWRaw(ad,ap,true))];}
   if(skill==='E')return [row('speed','Thường · tốc chạy','28% / 2s'),row('control','Siêu Phàm · lướt','150px / 0,18s')];
   if(skill==='R')return [row('time','Thời gian Siêu Phàm','15s'),row('magic','Phép thêm mỗi đòn',yunaraQMagic(ap)),row('magic','W laser mỗi mục tiêu',yunaraWRaw(ad,ap,true)),row('speed','Tốc đánh thêm','45%')];
   return [row('physical','Đòn thường',ad),row('magic','Phép kèm đòn thường',yunaraBasicMagic(ad,ap,false,false)),row('magic','Phép kèm khi crit',yunaraBasicMagic(ad,ap,true,false))];
 }
 if(hud.champion==='zed'){
   const base=hud.level*3+60; // Zed currently resolves these coefficients from level, not equipped AD.
   if(skill==='Q')return [row('physical','Mỗi phi tiêu · chỉ số theo cấp',base*.82)];
   if(skill==='E')return [row('physical','Mỗi mục tiêu · chí mạng',crit(base*.95))];
   if(skill==='R')return [row('physical','Nổ dấu ấn cơ bản · chí mạng',crit(hud.level*3+45)),row('physical',hud.zedMarkPreview!==undefined?'Nổ dấu ấn hiện tại':'Ví dụ đã ghi dấu 100 sát thương',crit(hud.level*3+45+.35*(hud.zedMarkPreview??100)))];
   if(skill==='W')return [row('time','Bóng tồn tại','4,5s')];
   return [row('magic','Nội tại · 6% HP mục tiêu'+targetLabel,targetHp*.06)];
 }
 return [];
}
