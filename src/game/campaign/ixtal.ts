// Fan-made continuation after Targon. All points are world-space gameplay data.
import type { EnemySpawn, Platform, Portal, QuestDef, RegionDef, RegionId } from '../types';
import type { EnemyTemplate } from '../worldData';

export const IXTAL_REGIONS=['ixtal_mistwood','ixtal_elemental_valley','ixtal_axiom_ruins','ixtal_ixaocan'] as const;
export type IxtalRegion=typeof IXTAL_REGIONS[number];
export const isIxtalRegion=(id:RegionId):id is IxtalRegion=>(IXTAL_REGIONS as readonly string[]).includes(id);
export const IXTAL_START_QUEST_INDEX=13;
export const IXTAL_AXIOM_QUEST='q_ixtal_axiom';
export const IXTAL_AXIOMS=[
 {id:'earth',label:'Đất',x:1400,y:660,color:'#f9bb64'},
 {id:'water',label:'Nước',x:410,y:720,color:'#71e8e0'},
 {id:'wind',label:'Gió',x:2270,y:520,color:'#d8ffc1'},
] as const;
export const IXTAL_AXIOM_HINT='Đất → Nước → Gió';
export function normalizeIxtalAxiomStep(v:unknown):number{return typeof v==='number'&&Number.isInteger(v)?Math.max(0,Math.min(3,v)):0;}
export function nearbyIxtalAxiom(region:RegionId,x:number,y:number){return region==='ixtal_axiom_ruins'?IXTAL_AXIOMS.find(a=>Math.hypot(a.x-x,a.y-y)<=90):undefined;}
// Summoner's Rift jungle creatures as roaming monsters, and Qiyana of Ixaocan.
// The campaign encounter is an adaptation, not Qiyana's complete PC champion kit.
export const IXTAL_ENEMIES={
 ixtal_mist_stalker:{name:'Sói Hắc Ám',isBoss:false,w:64,h:57,hp:2250,atk:190,speed:170,attackRange:90,attackType:'leap',telegraphDuration:.52,expReward:320,goldReward:210,primaryColor:'#194b38',accentColor:'#c5ed82'},
 ixtal_earth_guard:{name:'Quái Đá (Krug)',isBoss:false,w:64,h:85,hp:2900,atk:205,speed:112,attackRange:94,attackType:'melee',telegraphDuration:.61,expReward:350,goldReward:240,primaryColor:'#5c7650',accentColor:'#ffcb74'},
 ixtal_water_weaver:{name:'Cóc Thành Tinh',isBoss:false,hovers:true,w:52,h:66,hp:1980,atk:188,magicPower:205,speed:103,attackRange:380,attackType:'ranged',telegraphDuration:.65,expReward:360,goldReward:245,primaryColor:'#367b85',accentColor:'#84f3e1'},
 ixtal_axiom_sentinel:{name:'Bùa Xanh',isBoss:false,w:69,h:90,hp:3300,atk:225,speed:125,attackRange:105,attackType:'melee',telegraphDuration:.65,expReward:410,goldReward:275,primaryColor:'#63745a',accentColor:'#ffe5a7'},
 boss_ixtal_axiarch:{name:'Qiyana',isBoss:true,hovers:true,w:120,h:150,hp:7200,atk:270,magicPower:315,speed:115,attackRange:500,attackType:'summon',telegraphDuration:1.0,expReward:1750,goldReward:2300,primaryColor:'#446454',accentColor:'#9fffe2'},
} satisfies Record<string,EnemyTemplate>;
const base=(id:IxtalRegion,name:string,subtitle:string,width:number,groundY:number,skyTop:string,skyBottom:string,ambientColor:string):RegionDef=>({
 id,name,subtitle,width,height:1080,groundY,skyTop,skyBottom,ambientColor,particleType:'spirit',bgImage:'/assets/terrain/ixtal/'+id+'.svg',spawnX:125,spawnY:groundY,npcs:[],platforms:[],portals:[],spawns:[],
});
const solid=(x:number,y:number,w:number,style:Platform['style']='moss'):Platform=>({x,y,w,h:1080-y,style});
const ledge=(x:number,y:number,w:number,style:Platform['style']='moss'):Platform=>({x,y,w,h:26,oneWay:true,style});
const enemy=(kind:EnemySpawn['kind'],x:number,y:number,min:number,max:number,respawnSec=56):EnemySpawn=>({kind,x,y,patrolMinX:min,patrolMaxX:max,respawnSec});
const portal=(id:string,x:number,y:number,targetRegion:RegionId,targetX:number,targetY:number,label:string,requiredQuestIndex?:number):Portal=>({id,x,y,targetRegion,targetX,targetY,label,...(requiredQuestIndex===undefined?{}:{requiredQuestIndex})});
export const IXTAL_MAPS:Record<IxtalRegion,RegionDef>={
 ixtal_mistwood:{
  ...base('ixtal_mistwood','Rừng Màn Sương','Ixtal · Rừng cổ thụ',3000,700,'#143933','#87b494','#bce9a8'),
  // Descend into a basin, climb out across roots; the canopy is a parallel route.
  platforms:[solid(0,700,460),solid(460,780,580),solid(1040,710,520),solid(1560,640,430),solid(1990,720,1010),ledge(200,550,245,'wood'),ledge(600,630,300,'wood'),ledge(1200,535,260,'wood'),ledge(1700,480,205,'wood'),ledge(2290,565,260,'wood')],
  portals:[portal('ixtal_back',65,700,'targon_summit',2790,650,'Đỉnh Targon'),portal('mist_valley',2885,720,'ixtal_elemental_valley',125,730,'Thung Lũng Nguyên Tố',14)],
  spawns:[enemy('ixtal_mist_stalker',330,700,175,420),enemy('ixtal_mist_stalker',710,780,500,990),enemy('ixtal_mist_stalker',1290,710,1080,1510),enemy('ixtal_earth_guard',1430,535,1250,1440),enemy('ixtal_mist_stalker',1830,640,1620,1940),enemy('ixtal_water_weaver',2390,565,2300,2530),enemy('ixtal_mist_stalker',2670,720,2390,2800)],
 },
 ixtal_elemental_valley:{
  ...base('ixtal_elemental_valley','Thung Lũng Nguyên Tố','Ixtal · Thủy vực và tầng đá',3180,730,'#2d6665','#b9ce9c','#a0f7db'),
  // A broad raised mineral ridge, river basin, then two low terraces. Islands are optional.
  platforms:[solid(0,730,530,'stone'),solid(530,650,620,'stone'),solid(1150,570,480,'stone'),solid(1630,685,510,'stone'),solid(2140,770,410,'stone'),solid(2550,700,630,'stone'),ledge(650,480,240,'stone'),ledge(1340,400,200,'stone'),ledge(1850,520,280,'stone'),ledge(2210,600,230,'stone')],
  portals:[portal('valley_back',65,730,'ixtal_mistwood',2800,720,'Rừng Màn Sương'),portal('valley_axiom',3070,700,'ixtal_axiom_ruins',125,720,'Tàn Tích Axiom',15)],
  spawns:[enemy('ixtal_earth_guard',360,730,180,480),enemy('ixtal_earth_guard',830,650,600,1090),enemy('ixtal_water_weaver',780,480,680,850),enemy('ixtal_earth_guard',1410,570,1200,1570),enemy('ixtal_water_weaver',1960,520,1880,2100),enemy('ixtal_earth_guard',2340,770,2200,2490),enemy('ixtal_earth_guard',2810,700,2600,3010)],
 },
 ixtal_axiom_ruins:{
  ...base('ixtal_axiom_ruins','Tàn Tích Axiom','Ixtal · Giải mã ba nguyên tố',2900,720,'#173b37','#81966e','#d4f7ba'),
  platforms:[solid(0,720,780,'stone'),solid(780,780,400,'stone'),solid(1180,720,360,'stone'),solid(1540,660,520,'stone'),solid(2060,730,840,'stone'),ledge(1240,660,260,'stone'),ledge(1700,500,240,'stone'),ledge(2150,520,260,'stone'),ledge(2080,625,170,'stone')],
  portals:[portal('axiom_back',65,720,'ixtal_elemental_valley',2980,700,'Thung Lũng Nguyên Tố'),portal('axiom_city',2790,730,'ixtal_ixaocan',125,720,'Ixaocan',16)],
  spawns:[enemy('ixtal_axiom_sentinel',620,720,500,740),enemy('ixtal_water_weaver',1010,780,820,1120),enemy('ixtal_earth_guard',1400,720,1220,1510),enemy('ixtal_axiom_sentinel',1840,660,1620,2010),enemy('ixtal_water_weaver',1810,500,1720,1910),enemy('ixtal_axiom_sentinel',2610,730,2420,2730)],
 },
 ixtal_ixaocan:{
  ...base('ixtal_ixaocan','Ixaocan','Ixtal · Thành phố nguyên tố',3220,720,'#13394d','#9fc8aa','#e3ffb3'),
  // Stepped entrance, descending garden and wide ceremonial arena for the boss.
  platforms:[solid(0,720,530,'stone'),solid(530,650,520,'stone'),solid(1050,580,420,'stone'),solid(1470,675,480,'stone'),solid(1950,720,1270,'stone'),ledge(205,530,240,'stone'),ledge(760,485,215,'stone'),ledge(1590,525,210,'stone'),ledge(2160,545,230,'stone'),ledge(2850,530,220,'stone')],
  portals:[portal('ixaocan_back',65,720,'ixtal_axiom_ruins',2700,730,'Tàn Tích Axiom'),portal('ixaocan_harbor',3110,720,'piltover_harbor',125,715,'Cảng Nhật Tiến',17)],
  spawns:[enemy('ixtal_axiom_sentinel',380,720,220,490),enemy('ixtal_earth_guard',830,650,600,1010),enemy('ixtal_water_weaver',1200,580,1100,1430),enemy('ixtal_axiom_sentinel',1760,675,1510,1900),enemy('ixtal_water_weaver',2280,545,2180,2370),enemy('boss_ixtal_axiarch',2740,720,2420,3060,200)],
 },
};
export const IXTAL_QUESTS:QuestDef[]=[
 {id:'q_ixtal_mistwood',title:'Dấu Vết Trong Màn Sương',description:'Vệt năng lượng trên đỉnh Targon dẫn xuống miền rừng Ixtal. Hạ 4 Sói Hắc Ám mở đường vào thung lũng.',regionHint:'Rừng Màn Sương',targetRegion:'ixtal_mistwood',targetEnemyKind:'ixtal_mist_stalker',targetCount:4,rewardGold:1400,rewardExp:950,unlocksRegion:'ixtal_elemental_valley'},
 {id:'q_ixtal_valley',title:'Nhịp Đập Của Đất',description:'Quái Đá (Krug) đang chặn các lối dọc thung lũng. Hạ 4 Quái Đá để tới di tích Axiom.',regionHint:'Thung Lũng Nguyên Tố',targetRegion:'ixtal_elemental_valley',targetEnemyKind:'ixtal_earth_guard',targetCount:4,rewardGold:1700,rewardExp:1050,unlocksRegion:'ixtal_axiom_ruins'},
 {id:IXTAL_AXIOM_QUEST,title:'Mạch Axiom',description:'Kích hoạt đúng thứ tự Đất → Nước → Gió. Nếu sai, mạch tắt và phải làm lại từ Đất. Ba trụ nằm ở các độ cao khác nhau.',regionHint:'Tàn Tích Axiom',targetRegion:'ixtal_axiom_ruins',targetCount:3,rewardGold:2000,rewardExp:1400,unlocksRegion:'ixtal_ixaocan'},
 {id:'q_ixtal_axiarch',title:'Trái Tim Thành Ixaocan',description:'Mạch nguyên tố dẫn đến quảng trường của Ixaocan, nơi Nữ Hoàng Nguyên Tố Qiyana thách đấu người lạ. Né những loạt phép nguyên tố và thắng cuộc thử thách.',regionHint:'Ixaocan',targetRegion:'ixtal_ixaocan',targetEnemyKind:'boss_ixtal_axiarch',targetCount:1,rewardGold:3300,rewardExp:2000,unlocksRegion:'piltover_harbor'},
];
