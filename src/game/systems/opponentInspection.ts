import {getEquippedLethality} from './ioniaGear';
import {effectiveLifesteal} from './bloodthirster';
import {cleaverReducedArmor} from './blackCleaver';
import {zaahenBonusAD} from '../champions/zaahenCombat';
import {baseHealthRegen} from './healthRegen';
import {healingScale} from './grievousWounds';
import type {EnemyEntity,EnemyKind} from '../types';
import {CHAMPION_PORTRAITS,CHAMPION_PASSIVES,CHAMPION_STAT_ICONS,CRITICAL_HIT_ICON_SRC, LAST_BREATH_ICON_SRC, getChampionBasicAttackTime} from '../worldData';
import {monsterModelSrc} from './monsterModels';
import {computePlayerDefense,getChampionCritChance} from './combat';
import {botGearDefense,botMoveSpeed} from './devBotGear';
import {skillHaste,crowdControlScale} from './bootEffects';
import {getEquippedCritChanceBonus,ioniaGearBonus} from './ioniaGear';
import {guinsooAttackSpeed} from './guinsoo';
import {ireliaPassiveAttackBonus,ireliaPassiveAttackSpeedMultiplier} from '../champions/ireliaPassive';
import {shenQSpeed} from '../champions/shenKit';
import {dariusAttack,DARIUS} from '../champions/dariusKit';
import {ATAKHAN_SKILLS} from './atakhanCombat';
import {ALLY_CHAMPION_SKILLS,isPlayableIonianAlly} from '../champions/ioniaAlliesCombat';
import {ZED_ICONS} from '../champions/zedAssets';
import {YONE_ASSETS} from '../yone';

export interface OpponentSkill {key:string;name:string;icon:string;detail:string;remaining?:number;}
export interface OpponentInspection {kind:EnemyKind; boss:boolean; portrait:{src:string;strip?:boolean}; stats:{label:string;value:number;icon:string;format?:'percent'|'decimal'}[];skills:OpponentSkill[];}
const I=CHAMPION_STAT_ICONS;
const physical=I.attack,magic=I.magicPower,control=I.magicResist;
function portrait(e:EnemyEntity):OpponentInspection['portrait']{
 if(e.bot)return {src:CHAMPION_PORTRAITS[e.bot.champion]};
 if(e.isDummy)return {src:'/assets/dummy/dummy_chibi_transparent.webp'};
 if(e.kind==='boss_azakana')return {src:'/assets/bosses/atakhan/portrait.webp'};
 return {src:monsterModelSrc(e.kind)??I.health};
}
const projectileSkills:Partial<Record<EnemyKind,[string,string]>>={
 boss_azir:['Loạt đạn mặt trời','Phóng 3 đạn phép hình quạt theo hướng mục tiêu (có bám đuổi).'],
 boss_targon_guardian:['Tinh thể vũ trụ','Phóng 3 đạn phép hình quạt theo hướng mục tiêu (có bám đuổi).'],
 boss_ixtal_axiarch:['Phép nguyên tố','Luân phiên 3 dạng nguyên tố (dạng đầu sát thương vật lý, hai dạng sau sát thương phép); bắn 3 tia, dưới nửa máu bắn 5.'],
 boss_hextech_drake:['Phóng điện Hextech','Phóng 1 tia phép thẳng về phía mục tiêu; dưới nửa máu bắn 5 tia.'],
 boss_chemtech_drake:['Hơi thở Hóa Kỹ','Phóng 3 tia phép hình quạt; dưới nửa máu bắn 5 tia nhanh hơn.'],
 boss_bilgewater_nautilus:['Hải lưu','Phóng 2 đạn phép hình quạt; dưới nửa máu bắn 4 đạn nhanh hơn.'],
 boss_isles_hecarim:['Loạt linh hồn','Phóng 3 đạn phép hình quạt; dưới nửa máu bắn 5 đạn nhanh hơn.'],
 boss_void_belveth:['Năng lượng Hư Không','Phóng 3 tia phép; dưới nửa máu bắn 7 tia nhanh hơn.'],
 boss_demacia_galio:['Loạt năng lượng Petricite','Phóng 3 đạn phép hình quạt; dưới nửa máu bắn 5 đạn nhanh hơn.'],
 boss_freljord_lissandra:['Loạt băng','Phóng 3 đạn phép hình quạt; dưới nửa máu bắn 5 đạn nhanh hơn.'],
};
function skills(e:EnemyEntity):OpponentSkill[]{
 const bot=e.bot;
 if(bot){
  const champ=bot.champion,cd=bot.cooldowns;
  const s=(key:string,name:string,icon:string,detail:string):OpponentSkill=>({key,name,icon,detail,remaining:key==='P'?undefined:cd[key.toLowerCase() as keyof typeof cd]});
  const passive=CHAMPION_PASSIVES[champ];
  if(isPlayableIonianAlly(champ)){
   const info=ALLY_CHAMPION_SKILLS[champ];
   return [s('P',passive.label,passive.icon,info.passiveDetail),...info.skills.map(skill=>s(skill.key,skill.name,skill.icon,skill.detail+(skill.mantraDetail?'\nCường hóa (Mantra): '+skill.mantraDetail:'')))];
  }
  if(champ==='zed')return [s('P',passive.label,passive.icon,'Đòn thường lên mục tiêu dưới 50% máu thêm sát thương phép.'),s('Q','Phi Tiêu Sắc Lẻm',ZED_ICONS.q,'Zed và bóng phóng phi tiêu về phía mục tiêu.'),s('W','Phân Thân Bóng Tối',ZED_ICONS.w,'Tạo bóng.\nTái kích hoạt: đổi chỗ với bóng.'),s('E','Đường Kiếm Bóng Tối',ZED_ICONS.e,'Chém quanh bản thể và bóng, gây sát thương; bóng làm chậm.'),s('R','Dấu Ấn Tử Thần',ZED_ICONS.r,'Lao tới mục tiêu, tạo bóng và đánh dấu.\nDấu ấn: nổ theo sát thương đã gây.')];
  if(champ==='yone')return [s('P',passive.label,passive.icon,'Luân phiên hai kiếm: trái 100% SMCK vật lý; phải 100% SMCK + 5% SMPT sát thương phép, đều có thể chí mạng.'),s('Q','Tử Kiếm',YONE_ASSETS+'/q.png','Đâm kiếm.\nQ3: đủ hai lần trúng mở Q3 lao tới, hất tung.'),s('W','Trảm Hồn',YONE_ASSETS+'/w.png','Chém phía trước gây sát thương phép, tạo khiên nếu trúng.'),s('E','Xuất Hồn',YONE_ASSETS+'/e-start.png','Xuất hồn, ghi sát thương rồi nhập xác và gây sát thương lặp lại.'),s('R','Đoạt Mệnh',YONE_ASSETS+'/r.png','Lao và chém theo đường thẳng, hất tung và kéo mục tiêu về điểm cuối; sát thương hỗn hợp vật lý và phép.')];
  return [s('P',passive.label,passive.icon,'Tích Nộ để nhận khiên khi giao chiến.'),s('Q','Bão Kiếm / Lốc Xoáy','/assets/aistudio/image_aae412ae.png','Đâm kiếm.\nQ3: đủ hai lần trúng mở lốc xoáy hất tung.'),s('W','Tường Gió','/assets/aistudio/image_f4f11d62.png','Dựng tường gió chặn đạn bay.'),s('E','Quét Kiếm','/assets/aistudio/image_a2c359c0.png','Lướt qua địch, gây sát thương phép.'),s('R','Trăn Trối',LAST_BREATH_ICON_SRC,'Tấn công mục tiêu đang bị hất tung. Khiên 4% máu tối đa đến 1,75 giây sau đáp; 20% xuyên giáp trong 5 giây sau đáp.')];
 }
 if(e.darius){const cd=e.darius.cooldowns;return [
 {key:'P',name:'Xuất Huyết',icon:I.health,detail:'Đòn trúng thêm cộng dồn xuất huyết, tối đa 5 trong 5 giây; đủ 5 tăng 25% công kích.'},
 {key:'Q',name:'Tàn Sát',icon:physical,remaining:cd.q,detail:'Xoay rìu theo vùng elip; lưỡi ngoài sát thương cao hơn cán rìu và hồi máu.'},
 {key:'W',name:'Đánh Thọt',icon:physical,remaining:cd.w,detail:'Đòn chém tăng sát thương vật lý, làm chậm 45% trong 1 giây.'},
 {key:'E',name:'Bắt Giữ',icon:control,remaining:cd.e,detail:'Kéo mục tiêu trong hình nón theo hướng ngắm, kéo 0,35 giây rồi choáng 0,4 giây.'},
 {key:'R',name:'Máy Chém Noxus',icon:physical,remaining:cd.r,detail:'Nhảy bổ gây sát thương chuẩn, tăng theo số cộng dồn Xuất Huyết.'},
 ];}
 if(e.kind==='boss_azakana')return (Object.keys(ATAKHAN_SKILLS) as (keyof typeof ATAKHAN_SKILLS)[]).map(k=>({key:k,name:ATAKHAN_SKILLS[k].name,icon:k==='volley'?magic:physical,detail:k==='volley'?'Bắn 3 hắc cầu.\nCuồng nộ: bắn 5.':k==='cleave'?'Chém vùng phía trước.':k==='rupture'?'Báo trước vùng gai trên nền rồi gây sát thương.':'Bổ nhào tới vùng đã báo trước.',remaining:undefined}));
 const specific=projectileSkills[e.kind];
 if(specific)return [{key:'A',name:specific[0],icon:magic,detail:specific[1],remaining:e.attackCooldown}];
 if(e.isDummy)return [];
 const ranged=e.attackType==='ranged'||e.attackType==='summon';
 return [{key:'A',name:e.attackType==='leap'?'Đòn lao':ranged?'Đòn đánh xa':'Đòn đánh cận chiến',icon:ranged?magic:physical,detail:ranged?(e.isBoss?'Phóng loạt đạn về mục tiêu.':'Phóng đạn về mục tiêu.'):e.attackType==='leap'?'Lao hoặc nhảy tới mục tiêu rồi gây sát thương.':'Gây sát thương khi mục tiêu trong tầm đánh.',remaining:e.attackCooldown}];
}
export function buildOpponentInspection(e:EnemyEntity,time:number):OpponentInspection{
 const stats:OpponentInspection['stats']=[],add=(label:string,value:number|undefined,icon:string,format?:'percent'|'decimal')=>{if(value!==undefined&&Number.isFinite(value))stats.push({label,value,icon,format});};
 const b=e.bot,g=b?.devGear?.gear,v=b?.ionian?.visual;
 if(!e.isDummy){
  const attack=e.darius?dariusAttack(e.atk,e.darius):e.atk+(b?.champion==='irelia'?ireliaPassiveAttackBonus(v?.ireliaPassiveStacks??0):b?.champion==='zaahen'?zaahenBonusAD(v?.zaahen):0);
  add('Công kích',attack,I.attack);add('Sức mạnh phép thuật',e.magicPower,I.magicPower);
  add('Giáp',cleaverReducedArmor(b?(e.armor??computePlayerDefense(b.level,'physical',b.champion))+botGearDefense(e,time,'physical'):e.armor??0,e,time),I.armor);
  add('Kháng phép',b?(e.magicResist??computePlayerDefense(b.level,'magic',b.champion))+botGearDefense(e,time,'magic'):e.magicResist??0,I.magicResist);
  add('Tốc chạy cơ sở',botMoveSpeed(e),I.moveSpeed);
  if(b){
   const m=b.champion==='irelia'?ireliaPassiveAttackSpeedMultiplier(v?.ireliaPassiveStacks??0):b.champion==='shen'&&v?shenQSpeed(v):b.champion==='xinzhao'&&(v?.xin?.eSpeedRemaining??0)>0?1.4:1;
   add('Tốc đánh',1/getChampionBasicAttackTime(b.champion,b.level,m,g,guinsooAttackSpeed(g,b.devGear?.guinsoo,time)),I.attackSpeed,'decimal');
   if(!e.isBoss)add('Hồi HP/giây',baseHealthRegen(g)*healingScale(e,time),I.health,'decimal');
   add('Điểm hồi kỹ năng',skillHaste(g,e),I.skillHaste);
   add('Kháng hiệu ứng',1-crowdControlScale(g,e,time),I.magicResist,'percent');
   add('Sát lực',getEquippedLethality(g),I.attack);
   add('Hút máu đòn đánh',effectiveLifesteal(e,g,time),I.lifesteal,'percent');
   add('Hút máu toàn phần',ioniaGearBonus(g).omnivamp,I.omnivamp,'percent');
   add('Tỉ lệ chí mạng',b.champion==='yasuo'||b.champion==='yone'||b.champion==='zed'?getChampionCritChance(b.level,g):getEquippedCritChanceBonus(g),CRITICAL_HIT_ICON_SRC,'percent');
  }
 }
 return {kind:e.kind,boss:e.isBoss,portrait:portrait(e),stats,skills:skills(e)};
}
