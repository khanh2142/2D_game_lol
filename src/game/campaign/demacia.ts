// Demacia chapter: fan-game adaptation of established Runeterra units.
import type {EnemySpawn,Platform,Portal,QuestDef,RegionDef,RegionId} from '../types';
import type {EnemyTemplate} from '../worldData';
export const DEMACIA_REGIONS=['demacia_fields','demacia_petricite','demacia_silver','demacia_capital'] as const;
export type DemaciaRegion=typeof DEMACIA_REGIONS[number];
export const isDemaciaRegion=(id:RegionId):id is DemaciaRegion=>(DEMACIA_REGIONS as readonly string[]).includes(id);
export const DEMACIA_START_QUEST_INDEX=33;
export const DEMACIA_ENEMIES={
 demacia_vanguard:{name:'Vệ Binh Tiên Phong',isBoss:false,w:65,h:95,hp:5100,atk:460,speed:150,attackRange:106,attackType:'melee',telegraphDuration:.62,expReward:800,goldReward:460,primaryColor:'#e9e0ca',accentColor:'#4e79b8'},
 demacia_mageseeker:{name:'Thợ Săn Pháp Sư',isBoss:false,w:60,h:94,hp:4200,atk:405,magicPower:460,speed:140,attackRange:335,attackType:'ranged',telegraphDuration:.72,expReward:850,goldReward:480,primaryColor:'#d2c4a8',accentColor:'#8baac1'},
 demacia_silverwing:{name:'Kỵ Binh Cánh Bạc',isBoss:false,w:88,h:84,hp:4550,atk:420,speed:205,attackRange:115,attackType:'leap',telegraphDuration:.55,expReward:870,goldReward:490,primaryColor:'#d7c9b0',accentColor:'#88a5dc'},
 demacia_laurent:{name:'Kiếm Sĩ Nhà Laurent',isBoss:false,w:63,h:102,hp:4900,atk:485,speed:177,attackRange:120,attackType:'melee',telegraphDuration:.48,expReward:920,goldReward:520,primaryColor:'#6d93b4',accentColor:'#d7b25a'},
 boss_demacia_galio:{name:'Galio',isBoss:true,w:210,h:178,hp:18500,atk:590,magicPower:655,speed:116,attackRange:490,attackType:'summon',telegraphDuration:1.02,expReward:4700,goldReward:5700,primaryColor:'#e9e3cc',accentColor:'#d7b14f'},
} satisfies Record<string,EnemyTemplate>;
const base=(id:DemaciaRegion,name:string,subtitle:string,width:number,groundY:number,skyTop:string,skyBottom:string,ambientColor:string):RegionDef=>({
 id,name,subtitle,width,height:1080,groundY,skyTop,skyBottom,ambientColor,particleType:'spirit',bgImage:'/assets/terrain/painted/'+id+'.webp',spawnX:125,spawnY:groundY,npcs:[],platforms:[],portals:[],spawns:[],
});
const solid=(x:number,y:number,w:number,style:Platform['style']='stone'):Platform=>({x,y,w,h:1080-y,style});
const ledge=(x:number,y:number,w:number,style:Platform['style']='stone'):Platform=>({x,y,w,h:26,oneWay:true,style});
const enemy=(kind:EnemySpawn['kind'],x:number,y:number,min:number,max:number,respawnSec=60):EnemySpawn=>({kind,x,y,patrolMinX:min,patrolMaxX:max,respawnSec});
const portal=(id:string,x:number,y:number,targetRegion:RegionId,targetX:number,targetY:number,label:string,requiredQuestIndex?:number):Portal=>({id,x,y,targetRegion,targetX,targetY,label,...(requiredQuestIndex===undefined?{}:{requiredQuestIndex})});
export const DEMACIA_MAPS:Record<DemaciaRegion,RegionDef>={
 demacia_fields:{
   ...base('demacia_fields','Đồng Bằng Demacia','Demacia · Đồng lúa vàng và tường Petricite',3500,735,'#4a8ac0','#e1e4be','#d8e8b3'),
   platforms:[solid(0,735,520,'moss'),solid(520,650,400,'moss'),solid(920,715,610,'moss'),solid(1530,790,460,'moss'),solid(1990,690,590),solid(2580,740,920),ledge(200,575,240,'wood'),ledge(610,485,230,'wood'),ledge(1180,550,290,'wood'),ledge(1700,610,230),ledge(2170,525,340),ledge(2810,580,290)],
   portals:[portal('demacia_forest',3390,740,'demacia_petricite',125,725,'Rừng Petricite',34)],
   spawns:[enemy('demacia_vanguard',350,735,185,470),enemy('demacia_vanguard',720,650,550,875),enemy('demacia_silverwing',1200,715,960,1480),enemy('demacia_vanguard',1750,790,1570,1940),enemy('demacia_mageseeker',2300,525,2250,2440),enemy('demacia_vanguard',2750,740,2620,3050),enemy('demacia_silverwing',3160,740,3000,3300)],
 },
 demacia_petricite:{
   ...base('demacia_petricite','Rừng Petricite','Demacia · Rừng trắng và phế tích cổ',3450,725,'#386e73','#b4cbb1','#dce6c8'),
   platforms:[solid(0,725,470,'moss'),solid(470,790,650,'moss'),solid(1120,680,620,'moss'),solid(1740,585,410,'moss'),solid(2150,675,680,'moss'),solid(2830,720,620),ledge(190,550,220,'wood'),ledge(680,620,330,'wood'),ledge(1170,515,300,'wood'),ledge(1850,420,230,'wood'),ledge(2360,505,270),ledge(3000,550,260)],
   portals:[portal('demacia_forest_back',65,725,'demacia_fields',3280,740,'Đồng Bằng Demacia'),portal('demacia_forest_silver',3340,720,'demacia_silver',125,740,'Thành Bạc',35)],
   spawns:[enemy('demacia_mageseeker',300,725,180,425),enemy('demacia_silverwing',800,790,500,1060),enemy('demacia_mageseeker',1370,680,1150,1680),enemy('demacia_mageseeker',1960,585,1770,2100),enemy('demacia_laurent',2470,675,2180,2780),enemy('demacia_mageseeker',3100,720,2860,3280),enemy('demacia_silverwing',2440,505,2380,2590)],
 },
 demacia_silver:{
   ...base('demacia_silver','Thành Bạc','Demacia · Mái ngói xanh và sân đấu Laurent',3650,740,'#5c80bb','#e2d9c4','#e6d9b4'),
   platforms:[solid(0,740,580),solid(580,640,410),solid(990,545,500),solid(1490,650,530),solid(2020,740,440),solid(2460,665,580),solid(3040,720,610),ledge(230,560,220),ledge(630,460,260),ledge(1120,385,220),ledge(1640,485,300),ledge(2160,570,210),ledge(2670,485,260),ledge(3200,535,250)],
   portals:[portal('demacia_silver_back',65,740,'demacia_petricite',3220,720,'Rừng Petricite'),portal('demacia_silver_capital',3540,720,'demacia_capital',125,725,'Đại Thành Demacia',36)],
   spawns:[enemy('demacia_laurent',380,740,200,540),enemy('demacia_laurent',750,640,620,940),enemy('demacia_mageseeker',1230,545,1030,1450),enemy('demacia_laurent',1760,650,1530,1970),enemy('demacia_silverwing',2250,740,2060,2420),enemy('demacia_laurent',2740,665,2490,2990),enemy('demacia_vanguard',3290,720,3080,3510)],
 },
 demacia_capital:{
   ...base('demacia_capital','Đại Thành Demacia','Demacia · Quảng trường Tượng Vệ Thần',3820,725,'#5279a0','#f6e6c5','#fff0c6'),
   platforms:[solid(0,725,590),solid(590,635,470),solid(1060,540,460),solid(1520,635,620),solid(2140,725,1680),ledge(240,555,250),ledge(690,465,290),ledge(1150,385,255),ledge(1700,470,300),ledge(2230,560,210),ledge(3350,550,280)],
   portals:[portal('demacia_capital_back',65,725,'demacia_silver',3420,720,'Thành Bạc')],
   spawns:[enemy('demacia_vanguard',360,725,180,550),enemy('demacia_laurent',800,635,630,1010),enemy('demacia_mageseeker',1280,540,1100,1460),enemy('demacia_silverwing',1810,635,1550,2090),enemy('demacia_vanguard',2300,725,2180,2520),enemy('boss_demacia_galio',3000,725,2690,3410,220)],
 },
};
export const DEMACIA_QUESTS:QuestDef[]=[
 {id:'q_demacia_fields',title:'Tiền Đồn Ánh Sáng',description:'Vượt đồng bằng và đánh bại 4 Vệ Binh Tiên Phong. Dùng các bờ ruộng và bậc đá để né đòn.',regionHint:'Đồng Bằng Demacia',targetRegion:'demacia_fields',targetEnemyKind:'demacia_vanguard',targetCount:4,rewardGold:4900,rewardExp:3300,unlocksRegion:'demacia_petricite'},
 {id:'q_demacia_petricite',title:'Bí Mật Rừng Trắng',description:'Hạ 4 Thợ Săn Pháp Sư đang canh giữ rừng Petricite và tàn tích Mageseeker.',regionHint:'Rừng Petricite',targetRegion:'demacia_petricite',targetEnemyKind:'demacia_mageseeker',targetCount:4,rewardGold:5400,rewardExp:3550,unlocksRegion:'demacia_silver'},
 {id:'q_demacia_silver',title:'Thử Thách Kiếm Gia',description:'Hạ 4 Kiếm Sĩ Nhà Laurent trong Thành Bạc để giành quyền tiến vào đại thành.',regionHint:'Thành Bạc',targetRegion:'demacia_silver',targetEnemyKind:'demacia_laurent',targetCount:4,rewardGold:5900,rewardExp:3800,unlocksRegion:'demacia_capital'},
 {id:'q_demacia_galio',title:'Vệ Thần Thức Tỉnh',description:'Đá Petricite bừng sáng; Galio thức tỉnh. Vượt thử thách của Vệ Thần ở quảng trường để tiếp tục hành trình.',regionHint:'Đại Thành Demacia',targetRegion:'demacia_capital',targetEnemyKind:'boss_demacia_galio',targetCount:1,rewardGold:7400,rewardExp:5500},
];
