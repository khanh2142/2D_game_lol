// Run: node --import ./scripts/test-preload.mjs ./scripts/normalize-items-doc.mjs [--check]
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {
 IONIA_GEAR,IONIA_GEAR_IDS,GEAR_RECIPES,UPGRADED_BOOTS,BOOTS_UPGRADE_COST,
 getGearDescription,isIoniaGearActive,
} from '../src/game/systems/ioniaGear.ts';

import {getPracticeGearGroups} from '../src/game/systems/practiceGearGroups.ts';
import {REST_NPC_ROSTERS,REST_NPC_SLOTS} from '../src/game/campaign/restHubs.ts';

const money='<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">';
const fmt=n=>n.toLocaleString('vi-VN');
const gold=n=>fmt(n)+'&nbsp;&#8288;'+money;
const merchantNames={merchant_arelia:'Karma',merchant_irelia:'Irelia',merchant_shen:'Shen',merchant_hayun:'Hayun'};
const merchantName=gear=>gear.shopRegion==='ionia_village'?merchantNames[gear.merchant]:REST_NPC_ROSTERS[gear.shopRegion][REST_NPC_SLOTS.indexOf(gear.merchant)]+' ('+gear.shopRegion.slice(5)+')';
const tableHeader='| Icon | Vật phẩm | Loại | Giá&nbsp;&#8288;mua | Giá&nbsp;&#8288;bán&nbsp;&#8288;(vàng) | Cấp yêu cầu | NPC / nguồn | Chỉ số và hiệu ứng |\n| :---: | :--- | :--- | ---: | ---: | :--- | :--- | :--- |';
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
 if('arcaneCost' in gear)return fmt(gear.arcaneCost)+' Arcane Orb';
 if('hextechCost' in gear)return fmt(gear.hextechCost)+' Lõi Hextech';
 if(!recipe)return gold(gear.cost);
 const parts=recipe.materials.map(m=>m.count+' '+IONIA_GEAR[m.id].title);
 const actual=recipe.materials.reduce((sum,m)=>sum+IONIA_GEAR[m.id].cost*m.count,recipe.gold);
 if(actual!==gear.cost)throw new Error('Giá công thức không khớp danh mục: '+id+' '+actual+' vs '+gear.cost);
 if(recipe.gold)parts.push(gold(recipe.gold));
 return parts.join(' + ')+' (tổng '+gold(gear.cost)+')';
}
function category(id){
 const gear=IONIA_GEAR[id];
 return 'arcaneCost' in gear?'Arcane':'hextechCost' in gear?'Hextech':gear.slot==='boots'?'Giày / di chuyển':gear.merchant==='merchant_irelia'?'Công kích / tốc đánh':gear.merchant==='merchant_arelia'?'Phép / hồi kỹ năng':'Phòng thủ / sinh lực';
}
const GRID_START='<!-- ITEMS_GRID_START -->',GRID_END='<!-- ITEMS_GRID_END -->';
const itemAnchor=id=>'item-'+id.toLowerCase();
const plain=value=>value.replace(/<img[^>]*alt="([^"]*)"[^>]*>/g,'$1').replace(/<[^>]*>/g,'').replace(/&nbsp;|&#8288;/g,' ').replace(/\*\*/g,'').replace(/\s+/g,' ').trim();
const escape=value=>String(value).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const SPECIAL_ITEMS=[
 {id:'hp',icon:'public/assets/icon/poro_health_potion.png',group:'consumables'},
 {id:'mp',icon:'public/assets/items/mana-potion.png',group:'consumables'},
 {id:'trial',icon:'public/assets/items/champion-trial.png',group:'resources'},
 {id:'hextechCore',icon:'public/assets/items/hextech-core.webp',group:'resources'},
 {id:'arcaneOrb',icon:'public/assets/items/hextech-anomaly.svg',group:'resources'},
 {id:'stardust',icon:'public/assets/icons/stardust.svg',group:'resources'},
];
function gridCard(item){
 const tip=escape(item.title+' · '+item.price+' · '+item.level+' · '+item.vendor+' · '+item.detail);
 return '<td align="center" width="120"><a href="#'+itemAnchor(item.id)+'" title="'+tip+'"><img src="'+item.icon+'" width="48" alt="'+escape(item.title)+'" title="'+tip+'"><br><b>'+escape(item.title)+'</b></a><br><sub>'+escape(item.price)+'</sub></td>';
}
function gridGroup(label,items){
 if(!items.length)return '';
 const rows=[];
 for(let i=0;i<items.length;i+=4)rows.push('<tr>'+items.slice(i,i+4).map(gridCard).join('')+'</tr>');
 return '### '+label+'\n\n<table>\n'+rows.join('\n')+'\n</table>\n\n';
}
function itemGrid(gearDetails,specialDetails){
 const groups=getPracticeGearGroups(1000,'type'),byId=new Map(groups.map(g=>[g.id,g]));
 const order=['hextech','arcane','starter','attack','magic','defense','boots','other'];
 const groupCards=order.map(id=>byId.get(id)).filter(Boolean).map(g=>gridGroup(g.label,g.items.map(id=>gearDetails.get(id))));
 return GRID_START+'\n## Lưới vật phẩm theo loại\n\nDi chuột lên icon hoặc tên để xem chỉ số, nguồn mua và nội tại. Trên điện thoại, chạm icon hoặc tên để nhảy đúng dòng chi tiết.\n\n'+
   '**Nhóm:** [Hextech](#hextech) · [Arcane](#arcane) · [Khởi đầu](#khởi-đầu) · [Tấn công](#tấn-công--tốc-đánh) · [Phép](#phép-thuật--hồi-kỹ-năng) · [Phòng thủ](#phòng-thủ--sinh-lực) · [Giày](#giày--di-chuyển) · [Tiêu hao](#bình-hồi-phục) · [Tài nguyên](#tài-nguyên-và-đặc-biệt)\n\n'+
   groupCards.join('')+gridGroup('Bình hồi phục',specialDetails.filter(x=>x.group==='consumables'))+gridGroup('Tài nguyên và đặc biệt',specialDetails.filter(x=>x.group==='resources'))+gridGroup('Trang bị tạm khóa',IONIA_GEAR_IDS.filter(id=>!isIoniaGearActive(id)).map(id=>gearDetails.get(id)))+
   GRID_END+'\n\n';
}
export function normalizeItemsMarkdown(md){
 const previousGridStart=md.indexOf(GRID_START),previousGridEnd=md.indexOf(GRID_END);
 if(previousGridStart>=0&&previousGridEnd>=0)md=md.slice(0,previousGridStart)+md.slice(previousGridEnd+GRID_END.length).replace(/^\n\n/,'');
 const start=md.indexOf('### T1 – Cơ bản');
 const end=md.indexOf('### Đặc biệt',start);
 if(start<0||end<0)throw new Error('Không tìm thấy các bảng trang bị');
 const existing=new Map();
 for(const row of md.slice(start,end).split('\n')){
  if(!row.startsWith('| <img '))continue;
  const cells=row.split('|').slice(1,-1).map(s=>s.trim());
  const icon=cells[0].match(/src="([^"]+)"/)?.[1];
  if(icon){if(cells.length!==8)throw new Error('Sai cấu trúc dòng: '+icon);existing.set(icon,cells);}
 }
 const rowsByTier={t1:[],t2:[],t3:[],inactive:[]},gearDetails=new Map();
 for(const id of [...IONIA_GEAR_IDS].sort((a,b)=>IONIA_GEAR[a].cost-IONIA_GEAR[b].cost||IONIA_GEAR[a].title.localeCompare(IONIA_GEAR[b].title,'vi'))){
  const gear=IONIA_GEAR[id],icon='public'+gear.icon,old=existing.get(icon),active=isIoniaGearActive(id);
  // Keep detailed player-facing effect reference when present; trade metadata and grouping are generated from code.
  const detail=active?(old?.[7]??getGearDescription(id)):getGearDescription(id);
  const cells=['<img src="'+icon+'" width="40" alt="'+gear.title+'">','<a name="'+itemAnchor(id)+'"></a>'+gear.title+(active?'':' (tạm khóa)'),('hextechCost' in gear||'arcaneCost' in gear)?category(id):old?.[2]??category(id),
   purchase(id),('hextechCost' in gear||'arcaneCost' in gear)?'Không bán lại':gold(Math.floor(gear.cost/3)),'Lv'+gear.minLevel,merchantName(gear)+(active?'':' (đã ẩn)'),detail];
  gearDetails.set(id,{id,title:gear.title,icon,price:active?('hextechCost' in gear?fmt(gear.hextechCost)+' Lõi Hextech':'arcaneCost' in gear?fmt(gear.arcaneCost)+' Arcane Orb':fmt(gear.cost)+' vàng'):'Tạm khóa',level:'Lv'+gear.minLevel,vendor:merchantName(gear),detail:plain(detail)});
  rowsByTier[documentationTier(id)].push('| '+cells.join(' | ')+' |');
 }
 const format=(title,notes,rows)=>'### '+title+'\n\n'+(notes?notes+'\n\n':'')+tableHeader+'\n'+rows.join('\n')+'\n\n';
 const tables=
  format('T1 – Cơ bản','Trang bị mở đầu và nguyên liệu chỉ số thuần Lv10 chưa qua ghép. Tối đa **7 ô trang bị**: 6 ô linh hoạt (đồ hoặc bình HP/MP) và 1 ô Giày riêng. Ô nhanh 1–6 dùng bình hoặc trang bị kích hoạt đã gắn; ba lô vẫn có Sử dụng bình trực tiếp dù đầy ô. Ba lô Campaign 128 ô, Dev 256 ô; PC 64 ô/trang, mobile 32 ô/trang với nút ‹/›; bình cùng loại xếp chồng. Kiếm Doran, Khiên Doran và Nhẫn Doran dùng chung ô Starter; đổi món tự trả món cũ vào ba lô.',rowsByTier.t1)+
  format('T2 – Nâng cao','Giày nâng cấp, món đặc thù Lv10, trang bị ghép Lv10–15. Lưỡi hái, Phong ấn hắc ám và Mũ Doran dùng chung đúng một ô T2 hiệu ứng; các món chỉ số tự do có thể đeo nhiều bản nếu còn ô.',rowsByTier.t2)+
  format('T3 – Cao cấp','Trang bị hoàn chỉnh Lv20 trở lên. Mỗi món có nội tại riêng và giới hạn tương ứng.',rowsByTier.t3)+
  format('Tạm khóa','Các món chưa mở lại: không mua/trang bị được; vật phẩm cũ vẫn giữ và có thể bán.',rowsByTier.inactive)+
  'Ghép nhanh dùng nguyên liệu có sẵn trong ba lô trước, sau đó đồ đang đeo. Có thể mua thẳng thành phẩm tại NPC tương ứng, chỉ trả phần nguyên liệu còn thiếu và phí ghép. Nếu đủ ô thì tự trang bị; nếu không, đưa vào ba lô.\n\n';
 let result=md.slice(0,start)+tables+md.slice(end);
 const specialDetails=[];
 result=result.split('\n').map(row=>{
  if(!row.startsWith('| <img '))return row;
  const cells=row.split('|').slice(1,-1).map(s=>s.trim()),icon=cells[0].match(/src="([^"]+)"/)?.[1];
  const item=SPECIAL_ITEMS.find(x=>x.icon===icon);if(!item)return row;
  const title=plain(cells[1]);specialDetails.push({...item,title,price:plain(cells[3]),level:plain(cells[5]),vendor:plain(cells[6]),detail:plain(cells[7])});
  cells[1]='<a name="'+itemAnchor(item.id)+'"></a>'+title;
  return '| '+cells.join(' | ')+' |';
 }).join('\n');
 const grid=itemGrid(gearDetails,specialDetails);
 result=result.replace('## 1. Danh sách vật phẩm',grid+'## 1. Danh sách vật phẩm');
 result=result.replace(/Các mục trong mỗi tier được sắp xếp theo giá mua tăng dần\./,'Các mục trong mỗi tier được sắp xếp theo **tổng giá mua tăng dần** (cùng giá xếp theo tên). Giá, nguyên liệu, cấp yêu cầu và NPC lấy từ danh mục game; Vật phẩm tạm khóa được tách riêng.');
 result=result.replace(' · [Đặc biệt](#đặc-biệt)',' · [Tạm khóa](#tạm-khóa) · [Đặc biệt](#đặc-biệt)');
 result=result.replace(' · [Tạm khóa](#tạm-khóa) · [Tạm khóa](#tạm-khóa)',' · [Tạm khóa](#tạm-khóa)');
 result=result.replace('Chỉ 6 vật phẩm hiện hành. Khi thêm/xóa/đổi giá hoặc hiệu ứng vật phẩm cần cập nhật ITEMS.md, MECHANICS.md và CHANGELOG.md.','Danh mục trang bị được chuẩn hóa theo IONIA_GEAR, công thức ghép và tier/cấp; khi thêm/xóa/đổi giá hoặc hiệu ứng vật phẩm cần cập nhật ITEMS.md, MECHANICS.md và CHANGELOG.md.');
 return result;
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1]){
 const path=fileURLToPath(new URL('../ITEMS.md',import.meta.url)),old=readFileSync(path,'utf8'),next=normalizeItemsMarkdown(old);
 if(process.argv.includes('--check')){
  if(next!==old){console.error('ITEMS.md chưa đúng nhóm/giá; chạy script không có --check để cập nhật.');process.exitCode=1;}
  else console.log('ITEMS.md đúng nhóm, giá và công thức.');
 }else{writeFileSync(path,next);console.log('Đã chuẩn hóa ITEMS.md.');}
}
