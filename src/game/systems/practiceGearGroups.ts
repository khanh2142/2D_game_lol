import {itemRarity} from './bagItems';
import {IONIA_GEAR,IONIA_GEAR_IDS,isIoniaGearActive,type IoniaGear} from './ioniaGear';

export type PracticeGearGroupMode='type'|'style'|'price';
type Group={id:string;label:string;items:IoniaGear[]};
type GroupDef={id:string;label:string;match:(id:IoniaGear)=>boolean};

const typeGroups:GroupDef[]=[
 {id:'arcane',label:'Arcane',match:id=>id==='arcaneHand'||id==='arcaneOri'},
 {id:'hextech',label:'Hextech',match:id=>IONIA_GEAR[id].slot==='hextech'},
 {id:'starter',label:'Khởi đầu',match:id=>IONIA_GEAR[id].slot==='starter'},
 {id:'attack',label:'Tấn công / tốc đánh',match:id=>IONIA_GEAR[id].slot!=='starter'&&IONIA_GEAR[id].merchant==='merchant_irelia'},
 {id:'magic',label:'Phép thuật / hồi kỹ năng',match:id=>IONIA_GEAR[id].slot!=='starter'&&IONIA_GEAR[id].merchant==='merchant_arelia'},
 {id:'defense',label:'Phòng thủ / sinh lực',match:id=>IONIA_GEAR[id].slot!=='starter'&&IONIA_GEAR[id].merchant==='merchant_shen'},
 {id:'boots',label:'Giày / di chuyển',match:id=>IONIA_GEAR[id].slot==='boots'},
];
const styleGroups:GroupDef[]=[
 {id:'normal',label:'Thường · viền xám',match:id=>itemRarity(id)==='normal'},
 {id:'expensive',label:'Giá cao · viền vàng',match:id=>itemRarity(id)==='expensive'},
 {id:'vip',label:'VIP · viền tím',match:id=>itemRarity(id)==='vip'},
];
const priceGroups:GroupDef[]=[
 {id:'arcane',label:'Arcane Orb',match:id=>id==='arcaneHand'||id==='arcaneOri'},
 {id:'hextech',label:'Lõi Hextech',match:id=>id==='hextechGunblade'||id==='hextechGlp'||id==='hextechRevolver'||id==='hextechProtobelt'||id==='hextechAlternator'},
 {id:'low',label:'Dưới 1.000 vàng',match:id=>IONIA_GEAR[id].cost<1000},
 {id:'mid',label:'1.000 – 1.999 vàng',match:id=>IONIA_GEAR[id].cost>=1000&&IONIA_GEAR[id].cost<2000},
 {id:'high',label:'2.000 – 3.999 vàng',match:id=>IONIA_GEAR[id].cost>=2000&&IONIA_GEAR[id].cost<4000},
 {id:'top',label:'Từ 4.000 vàng',match:id=>IONIA_GEAR[id].cost>=4000},
];
/** Group all legal items exactly once, sorted by actual purchase price within each group. */
export function getPracticeGearGroups(level:number,mode:PracticeGearGroupMode):Group[]{
 const items=IONIA_GEAR_IDS.filter(id=>isIoniaGearActive(id)&&IONIA_GEAR[id].minLevel<=level)
  .sort((a,b)=>('hextechCost' in IONIA_GEAR[a]&&'hextechCost' in IONIA_GEAR[b]?(IONIA_GEAR[a] as {hextechCost:number}).hextechCost-(IONIA_GEAR[b] as {hextechCost:number}).hextechCost:IONIA_GEAR[a].cost-IONIA_GEAR[b].cost)||IONIA_GEAR[a].title.localeCompare(IONIA_GEAR[b].title,'vi'));
 const definitions=mode==='type'?typeGroups:mode==='style'?styleGroups:priceGroups;
 const remaining=new Set(items), result:Group[]=[];
 for(const group of definitions){
  const matched=items.filter(id=>remaining.has(id)&&group.match(id));
  for(const id of matched)remaining.delete(id);
  if(matched.length)result.push({id:group.id,label:group.label,items:matched});
 }
 if(remaining.size)result.push({id:'other',label:'Khác',items:[...remaining]});
 return result;
}
