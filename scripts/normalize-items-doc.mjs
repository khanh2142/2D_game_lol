// Run: node --import ./scripts/test-preload.mjs ./scripts/normalize-items-doc.mjs [--check]
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {
 IONIA_GEAR,IONIA_GEAR_IDS,GEAR_RECIPES,UPGRADED_BOOTS,BOOTS_UPGRADE_COST,
 getGearDescription,isIoniaGearActive,
} from '../src/game/systems/ioniaGear.ts';

import {getPracticeGearGroups} from '../src/game/systems/practiceGearGroups.ts';
import {REST_NPC_ROSTERS,REST_NPC_SLOTS} from '../src/game/campaign/restHubs.ts';
import {HEXTECH_CORE_ICON,HEXTECH_ANOMALY_ICON,HEXTECH_ANOMALY_COST,HEXTECH_CORE_LOOT} from '../src/game/campaign/piltoverHextech.ts';
import {STARDUST_ICON,TARGON_STARDUST_REQUIRED,STARDUST_LOOT} from '../src/game/campaign/targonStardust.ts';
import {potionBuyPrice, MANA_POTION_BASE_HEAL_PERCENT,MANA_POTION_MAX_HEAL_PERCENT,MANA_POTION_ICON_SRC} from '../src/game/systems/bagItems.ts';
import {PORO_POTION_BASE_HEAL_PERCENT,PORO_POTION_MAX_HEAL_PERCENT,PORO_POTION_ICON_SRC} from '../src/game/worldData.ts';

const currencyIcons={
 gold:{path:'public/assets/icons/money_icon.svg',label:'vàng'},
 hextech:{path:'public'+HEXTECH_CORE_ICON,label:'Lõi Hextech'},
 arcane:{path:'public'+HEXTECH_ANOMALY_ICON,label:'Arcane Orb'},
 stardust:{path:'public'+STARDUST_ICON,label:'Bụi Sao'}
};
const currencyIcon=key=>'<img src="'+currencyIcons[key].path+'" width="14" height="14" alt="'+currencyIcons[key].label+'" title="'+currencyIcons[key].label+'">';
const money=currencyIcon('gold');
const fmt=n=>n.toLocaleString('vi-VN');
const currency=(amount,key)=>fmt(amount)+'&nbsp;&#8288;'+currencyIcon(key);
const gold=n=>currency(n,'gold');
const merchantNames={merchant_arelia:'Karma',merchant_irelia:'Irelia',merchant_shen:'Shen',merchant_hayun:'Kennen'};
const merchantName=gear=>gear.shopRegion==='ionia_village'?merchantNames[gear.merchant]:REST_NPC_ROSTERS[gear.shopRegion][REST_NPC_SLOTS.indexOf(gear.merchant)]+' ('+gear.shopRegion.slice(5)+')';
export function documentationTier(id){
 const gear=IONIA_GEAR[id];
 if(!isIoniaGearActive(id))return 'inactive';
 if(gear.minLevel>=20)return 't3';
 if(gear.minLevel<=3||(gear.minLevel===10&&!GEAR_RECIPES[id]&&gear.slot!=='advanced'&&gear.slot!=='boots'))return 't1';
 return 't2';
}
function purchase(id){
 if(!isIoniaGearActive(id))return 'Không bán';
 const gear=IONIA_GEAR[id],recipe=GEAR_RECIPES[id];
 if(UPGRADED_BOOTS.includes(id))return '1 Giày thường + '+gold(BOOTS_UPGRADE_COST)+' (tổng '+gold(gear.cost)+')';
 if('arcaneCost' in gear)return currency(gear.arcaneCost,'arcane');
 if('hextechCost' in gear)return currency(gear.hextechCost,'hextech');
 if(!recipe)return gold(gear.cost);
 const parts=recipe.materials.map(m=>m.count+' '+IONIA_GEAR[m.id].title);
 const actual=recipe.materials.reduce((sum,m)=>sum+IONIA_GEAR[m.id].cost*m.count,recipe.gold);
 if(actual!==gear.cost)throw new Error('Giá công thức không khớp danh mục: '+id+' '+actual+' vs '+gear.cost);
 if(recipe.gold)parts.push(gold(recipe.gold));
 return parts.join(' + ')+' (tổng '+gold(gear.cost)+')';
}
const GRID_START='<!-- ITEMS_GRID_START -->',GRID_END='<!-- ITEMS_GRID_END -->';
const itemAnchor=id=>'item-'+id.toLowerCase();
const plain=value=>String(value).replace(/<img[^>]*alt="([^"]*)"[^>]*>/g,'$1').replace(/<[^>]*>/g,'').replace(/&nbsp;|&#8288;/g,' ').replace(/\*\*/g,'').replace(/\s+/g,' ').trim();
const escape=value=>String(value).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
/** Native HTML tooltip text is plain, while expanded details use currency icons. */
function richText(text){
 return escape(text).replace(/(\d[\d.,–-]*)\s+(Lõi Hextech|Arcane Orb|Bụi Sao|vàng|Lõi)(?![a-zA-Z])/gu,
  (_,amount,unit)=>amount+'&nbsp;&#8288;'+currencyIcon(unit==='vàng'?'gold':unit==='Arcane Orb'?'arcane':unit==='Bụi Sao'?'stardust':'hextech'));
}
function potionDoc(id,title,icon,base,max){
 const lo=potionBuyPrice(id,base),hi=potionBuyPrice(id,max),heal=id==='hp'?'HP':'MP';
 return {id,title,icon:'public'+icon,group:'consumables',price:fmt(lo)+'–'+fmt(hi)+'&nbsp;&#8288;'+money,level:'Không',vendor:'Karma / NPC bình tại trạm nghỉ',
  sell:fmt(Math.floor(lo/3))+'–'+fmt(Math.floor(hi/3))+'&nbsp;&#8288;'+money,detail:'Hồi '+base+'% '+heal+' tối đa trong 6 giây; nâng cấp tối đa '+max+'%. '+(id==='hp'?'Karma tặng 2 bình lần đầu.':'Chỉ dùng khi tướng có mana.')+' Có thể gắn vào một ô nhanh hoặc dùng trực tiếp trong ba lô.'};
}
const SPECIAL_ITEMS=[
 potionDoc('hp','Bình máu Poro',PORO_POTION_ICON_SRC,PORO_POTION_BASE_HEAL_PERCENT,PORO_POTION_MAX_HEAL_PERCENT),
 potionDoc('mp','Bình hồi năng lượng',MANA_POTION_ICON_SRC,MANA_POTION_BASE_HEAL_PERCENT,MANA_POTION_MAX_HEAL_PERCENT),
 {id:'trial',title:'Thẻ Biến Đổi Champion',icon:'public/assets/items/champion-trial.png',group:'resources',price:'Không bán',sell:'Không bán lại',level:'Không',vendor:'Thắng Atakhan',detail:'Một thẻ duy nhất, dùng vô hạn. Đổi giữa các champion tại Làng Ionia hoặc trạm nghỉ an toàn, ngoài giao chiến; giữ form đến lần đổi tiếp. EXP theo mức gốc từ lần đổi đầu. Không bán/thả, không hồi tài nguyên khi đổi.'},
 {id:'hextechCore',title:'Lõi Hextech',icon:'public'+HEXTECH_CORE_ICON,group:'resources',price:'Không bán',sell:'Không bán lại',level:'Không',vendor:'Quái/boss Campaign Piltover',detail:'Quái thường '+Math.round(HEXTECH_CORE_LOOT.normal.chance*100)+'% rơi '+HEXTECH_CORE_LOOT.normal.min+'–'+HEXTECH_CORE_LOOT.normal.max+' Lõi Hextech; Rồng Công Nghệ '+Math.round(HEXTECH_CORE_LOOT.boss.chance*100)+'% rơi '+HEXTECH_CORE_LOOT.boss.min+'–'+HEXTECH_CORE_LOOT.boss.max+' Lõi Hextech. Đổi '+HEXTECH_ANOMALY_COST+' Lõi Hextech tại Viktor. Không chiếm ô trang bị, lưu riêng.'},
 {id:'arcaneOrb',title:'Arcane Orb',icon:'public'+HEXTECH_ANOMALY_ICON,group:'resources',price:currency(HEXTECH_ANOMALY_COST,'hextech'),sell:'Không bán lại',level:'Không',vendor:'Viktor · Trạm An Toàn Zaun',detail:'Đổi mỗi lần nhận 1 Arcane Orb, không mất vàng, lưu riêng; 1 Arcane Orb đổi trang bị Arcane tại Viktor.'},
 {id:'stardust',title:'Bụi Sao',icon:'public'+STARDUST_ICON,group:'resources',price:'Không bán',sell:'Không bán lại',level:'Không',vendor:'Quái/boss Campaign Targon',detail:'Quái thường '+Math.round(STARDUST_LOOT.normal.chance*100)+'% rơi '+STARDUST_LOOT.normal.min+'–'+STARDUST_LOOT.normal.max+' Bụi Sao; boss '+Math.round(STARDUST_LOOT.boss.chance*100)+'% rơi '+STARDUST_LOOT.boss.min+'–'+STARDUST_LOOT.boss.max+' Bụi Sao. Dâng '+TARGON_STARDUST_REQUIRED+' Bụi Sao mở Đỉnh Targon một lần; phần dư dành cho trang bị thiên giới bổ sung sau. Không chiếm ô trang bị, lưu riêng.'},
];
function gridCard(item){
 const tip=escape(item.title+' · '+plain(item.price)+' · '+item.level+' · '+item.vendor+' · '+item.detail);
 return '<td align="center" valign="top" width="120"><details><summary title="'+tip+'"><a name="'+itemAnchor(item.id)+'"></a><img src="'+item.icon+'" width="48" alt="'+escape(item.title)+'" title="'+tip+'"><br><b>'+escape(item.title)+'</b><br><sub>'+item.price+'</sub></summary><p align="left"><b>'+escape(item.level)+'</b> · '+escape(item.vendor)+'<br><b>Chỉ số &amp; nội tại:</b> '+richText(item.detail)+'<br><b>Mua / ghép:</b> '+(item.recipe??item.price)+'<br><b>Bán lại:</b> '+item.sell+'</p></details></td>';
}
function gridGroup(label,items){
 if(!items.length)return '';
 const rows=[];
 for(let i=0;i<items.length;i+=4)rows.push('<tr>'+items.slice(i,i+4).map(gridCard).join('')+'</tr>');
 return '### '+label+'\n\n<table>\n'+rows.join('\n')+'\n</table>\n\n';
}
function itemGrid(){
 const gearDetails=new Map(IONIA_GEAR_IDS.map(id=>{
  const gear=IONIA_GEAR[id],active=isIoniaGearActive(id),special='hextechCost' in gear||'arcaneCost' in gear;
  return [id,{id,title:gear.title,icon:'public'+gear.icon,price:active?('hextechCost' in gear?currency(gear.hextechCost,'hextech'):'arcaneCost' in gear?currency(gear.arcaneCost,'arcane'):gold(gear.cost)):'Tạm khóa',recipe:purchase(id),sell:special?'Không bán lại':gold(Math.floor(gear.cost/3)),level:'Lv'+gear.minLevel,vendor:merchantName(gear),detail:getGearDescription(id)}];
 }));
 const groups=getPracticeGearGroups(1000,'type'),byId=new Map(groups.map(g=>[g.id,g]));
 const order=['hextech','arcane','starter','attack','magic','defense','boots','other'];
 const groupCards=order.map(id=>byId.get(id)).filter(Boolean).map(g=>gridGroup(g.label,g.items.map(id=>gearDetails.get(id))));
 return GRID_START+'\n## 1. Lưới vật phẩm theo loại\n\nDi chuột lên icon để xem nhanh chỉ số và nội tại; bấm icon hoặc tên để mở chi tiết ngay trong ô.\n\n'+
  '**Đơn vị:** '+Object.keys(currencyIcons).map(key=>currencyIcon(key)+' '+currencyIcons[key].label).join(' · ')+'\n\n'+
  '**Nhóm:** [Hextech](#hextech) · [Arcane](#arcane) · [Khởi đầu](#khởi-đầu) · [Tấn công](#tấn-công--tốc-đánh) · [Phép](#phép-thuật--hồi-kỹ-năng) · [Phòng thủ](#phòng-thủ--sinh-lực) · [Giày](#giày--di-chuyển) · [Tiêu hao](#bình-hồi-phục) · [Tài nguyên](#tài-nguyên-và-đặc-biệt)\n\n'+
  groupCards.join('')+gridGroup('Bình hồi phục',SPECIAL_ITEMS.filter(x=>x.group==='consumables'))+gridGroup('Tài nguyên và đặc biệt',SPECIAL_ITEMS.filter(x=>x.group==='resources'))+gridGroup('Trang bị tạm khóa',IONIA_GEAR_IDS.filter(id=>!isIoniaGearActive(id)).map(id=>gearDetails.get(id)))+
  'Tối đa **7 ô trang bị**: 6 ô linh hoạt (đồ hoặc bình HP/MP) và 1 ô Giày riêng. Ô nhanh 1–6 dùng đồ đã gắn; ba lô vẫn có Sử dụng bình trực tiếp dù đầy ô. Ba lô Campaign 128 ô, Dev 256 ô; PC 64 ô/trang, mobile 32 ô/trang. Kiếm Doran, Khiên Doran và Nhẫn Doran dùng chung ô Starter; Lưỡi hái, Phong Ấn Hắc Ám và Mũ Doran dùng chung ô T2 hiệu ứng. Ghép nhanh dùng nguyên liệu trong ba lô trước, sau đó đồ đang đeo.\n\n'+
  GRID_END+'\n\n';
}
export function normalizeItemsMarkdown(md){
 md=md.replace(/\r\n/g,'\n');
 const gridStart=md.indexOf(GRID_START),end=md.indexOf('## 2. Nâng cấp bình hồi phục');
 if(gridStart<0||end<0)throw new Error('Không tìm thấy phần lưới hoặc nâng cấp bình');
 let rest=md.slice(end);
 rest=rest.replace('**Giá mua mỗi bình tăng 10 vàng mỗi bậc nâng cấp của loại bình đó.**','**Giá mua mỗi bình tăng '+gold(10)+' mỗi bậc nâng cấp của loại bình đó.**');
 rest=rest.replace('| Gốc | 8% | 10% | 0 | 0 |','| Gốc | 8% | 10% | '+gold(0)+' | '+gold(0)+' |');
 rest=rest.replace('công thức ghép và tier/cấp','công thức ghép, loại và cấp');
 return md.slice(0,gridStart)+itemGrid()+rest;
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const path=fileURLToPath(new URL('../ITEMS.md',import.meta.url)),old=readFileSync(path,'utf8'),next=normalizeItemsMarkdown(old);
 if(process.argv.includes('--check')){
  if(next!==old.replace(/\r\n/g,'\n')){console.error('ITEMS.md chưa đúng nhóm/giá; chạy script không có --check để cập nhật.');process.exitCode=1;}
  else console.log('ITEMS.md đúng nhóm, giá và công thức.');
 }else{writeFileSync(path,next);console.log('Đã chuẩn hóa ITEMS.md.');}
}
