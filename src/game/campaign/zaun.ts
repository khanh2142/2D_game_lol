// Fan-game adaptation of established Legends of Runeterra units from Zaun.
import type {EnemySpawn,Platform,Portal,QuestDef,RegionDef,RegionId} from '../types';
import type {EnemyTemplate} from '../worldData';
export const ZAUN_REGIONS=['zaun_sump','zaun_industrial','zaun_market','zaun_chemtech'] as const;
export type ZaunRegion=typeof ZAUN_REGIONS[number];
export const isZaunRegion=(id:RegionId):id is ZaunRegion=>(ZAUN_REGIONS as readonly string[]).includes(id);
export const ZAUN_START_QUEST_INDEX=12;
export const ZAUN_VENT_QUEST='q_zaun_vents';
export const ZAUN_VALVES=[
 {id:'intake',label:'Van nạp',x:440,y:750},
 {id:'filter',label:'Van lọc',x:1530,y:510},
 {id:'exhaust',label:'Van xả',x:2630,y:650},
] as const;
export const ZAUN_VENTS=[{x:780,y:830,w:150,phase:0},{x:1980,y:740,w:150,phase:1.5}] as const;
export const ZAUN_BELTS=[{left:680,right:1280,y:775,speed:65},{left:1910,right:2440,y:690,speed:-65}] as const;
export function cleanZaunValves(v:unknown):string[]{return Array.isArray(v)?[...new Set(v.filter((id):id is string=>typeof id==='string'&&ZAUN_VALVES.some(n=>n.id===id)))]:[];}
export function nearbyZaunValve(region:RegionId,x:number,y:number){return region==='zaun_market'?ZAUN_VALVES.find(n=>Math.hypot(n.x-x,n.y-y)<=90):undefined;}
export function zaunVentPhase(time:number,phase:number){return ((time+phase)%4+4)%4;}
export const ZAUN_ENEMIES={
 zaun_sumpworker:{name:'Chirean Sumpworker',isBoss:false,w:58,h:72,hp:3450,atk:300,speed:155,attackRange:97,attackType:'leap',telegraphDuration:.50,expReward:555,goldReward:340,primaryColor:'#5f6571',accentColor:'#b4e96a'},
 zaun_sump_dredger:{name:'Sump Dredger',isBoss:false,w:78,h:96,hp:4200,atk:340,speed:120,attackRange:95,attackType:'melee',telegraphDuration:.66,expReward:590,goldReward:360,primaryColor:'#606e56',accentColor:'#bde977'},
 zaun_chempunk:{name:'Chempunk Shredder',isBoss:false,w:65,h:88,hp:3700,atk:300,magicPower:330,speed:130,attackRange:390,attackType:'ranged',telegraphDuration:.65,expReward:580,goldReward:350,primaryColor:'#7b446c',accentColor:'#c1f85b'},
 zaun_experimenter:{name:'Augmented Experimenter',isBoss:false,w:88,h:112,hp:4900,atk:365,magicPower:365,speed:128,attackRange:410,attackType:'ranged',telegraphDuration:.75,expReward:650,goldReward:395,primaryColor:'#677f51',accentColor:'#bcf977'},
 boss_chemtech_drake:{name:'Rồng Hóa Kỹ',isBoss:true,hovers:true,w:195,h:148,hp:13200,atk:380,magicPower:465,speed:140,attackRange:505,attackType:'summon',telegraphDuration:.95,expReward:2800,goldReward:3700,primaryColor:'#40524a',accentColor:'#aceb49'},
} satisfies Record<string,EnemyTemplate>;
const base=(id:ZaunRegion,name:string,subtitle:string,width:number,groundY:number):RegionDef=>({
 id,name,subtitle,width,height:1080,groundY,skyTop:'#152325',skyBottom:'#426459',ambientColor:'#a0db70',particleType:'spirit',bgImage:'/assets/terrain/painted/'+id+'.webp',spawnX:125,spawnY:groundY,npcs:[],platforms:[],portals:[],spawns:[],
});
const solid=(x:number,y:number,w:number):Platform=>({x,y,w,h:1080-y,style:'stone'});
const ledge=(x:number,y:number,w:number):Platform=>({x,y,w,h:26,oneWay:true,style:'stone'});
const enemy=(kind:EnemySpawn['kind'],x:number,y:number,min:number,max:number,respawnSec=55):EnemySpawn=>({kind,x,y,patrolMinX:min,patrolMaxX:max,respawnSec});
const portal=(id:string,x:number,y:number,targetRegion:RegionId,targetX:number,targetY:number,label:string,requiredQuestIndex?:number):Portal=>({id,x,y,targetRegion,targetX,targetY,label,...(requiredQuestIndex===undefined?{}:{requiredQuestIndex})});
export const ZAUN_MAPS:Record<ZaunRegion,RegionDef>={
 zaun_sump:{
  ...base('zaun_sump','Hầm Cống Sương Độc','Zaun · Sương hóa kỹ và ống cống',3300,730),
  platforms:[solid(0,730,520),solid(520,830,650),solid(1170,760,640),solid(1810,740,560),solid(2370,680,430),solid(2800,740,500),ledge(570,630,490),ledge(1300,565,300),ledge(1850,550,380),ledge(2620,500,230)],
  portals:[portal('zaun_back',65,730,'piltover_council',3380,720,'Tháp Hội Đồng'),portal('zaun_industry',3190,740,'zaun_industrial',125,720,'Rãnh Thải Công Nghiệp',22)],
  spawns:[enemy('zaun_sumpworker',330,730,170,490),enemy('zaun_sumpworker',640,630,590,1020),enemy('zaun_sump_dredger',980,830,560,1120),enemy('zaun_sumpworker',1480,760,1210,1770),enemy('zaun_chempunk',2140,550,1880,2200),enemy('zaun_sumpworker',2550,680,2410,2750),enemy('zaun_sump_dredger',3030,740,2840,3150)],
 },
 zaun_industrial:{
  ...base('zaun_industrial','Rãnh Thải Công Nghiệp','Zaun · Băng chuyền và cầu sắt',3500,720),
  platforms:[solid(0,720,680),solid(680,775,600),solid(1280,690,630),solid(1910,690,530),solid(2440,790,500),solid(2940,710,560),ledge(370,545,300),ledge(800,565,340),ledge(1370,495,370),ledge(2230,520,350),ledge(2800,570,300)],
  portals:[portal('zaun_industry_back',65,720,'zaun_sump',3100,740,'Hầm Cống Sương Độc'),portal('zaun_market_gate',3390,710,'zaun_market',125,750,'Chợ Đen Chìm',23)],
  spawns:[enemy('zaun_sump_dredger',350,720,180,640),enemy('zaun_sump_dredger',950,775,715,1240),enemy('zaun_chempunk',1500,495,1400,1710),enemy('zaun_sump_dredger',1700,690,1310,1870),enemy('zaun_sump_dredger',2180,690,1940,2400),enemy('zaun_experimenter',2710,790,2470,2900),enemy('zaun_sumpworker',3190,710,2980,3350)],
 },
 zaun_market:{
  ...base('zaun_market','Chợ Đen Chìm','Zaun · Điều tra hệ thống thông gió',3400,750),
  platforms:[solid(0,750,650),solid(650,700,570),solid(1220,765,590),solid(1810,690,460),solid(2270,650,640),solid(2910,735,490),ledge(720,520,300),ledge(1290,610,250),ledge(1450,510,290),ledge(2080,515,280),ledge(2970,550,245)],
  portals:[portal('zaun_market_back',65,750,'zaun_industrial',3300,710,'Rãnh Thải Công Nghiệp'),portal('zaun_lab_gate',3290,735,'zaun_chemtech',125,720,'Lò Luyện Hóa Kỹ',24)],
  spawns:[enemy('zaun_sumpworker',300,750,160,590),enemy('zaun_chempunk',870,520,760,990),enemy('zaun_sump_dredger',980,700,680,1170),enemy('zaun_experimenter',1630,510,1470,1700),enemy('zaun_sumpworker',2060,690,1845,2230),enemy('zaun_chempunk',2700,650,2300,2870),enemy('zaun_sump_dredger',3120,735,2940,3250)],
 },
 zaun_chemtech:{
  ...base('zaun_chemtech','Lò Luyện Hóa Kỹ','Zaun · Hang Rồng Hóa Kỹ',3650,720),
  platforms:[solid(0,720,610),solid(610,790,570),solid(1180,710,620),solid(1800,650,480),solid(2280,720,1370),ledge(360,535,225),ledge(780,600,300),ledge(1400,535,300),ledge(1890,475,290),ledge(2390,540,230),ledge(3250,555,200)],
  portals:[portal('zaun_lab_back',65,720,'zaun_market',3200,735,'Chợ Đen Chìm')],
  spawns:[enemy('zaun_sump_dredger',350,720,180,570),enemy('zaun_experimenter',860,790,650,1140),enemy('zaun_sumpworker',1430,710,1210,1760),enemy('zaun_chempunk',2020,475,1910,2150),enemy('zaun_experimenter',2500,540,2410,2590),enemy('boss_chemtech_drake',3070,720,2610,3530,200)],
 }
};
export const ZAUN_QUESTS:QuestDef[]=[
 {id:'q_zaun_sump',title:'Bước Xuống Thành Phố Ngầm',description:'Hạ 4 Chirean Sumpworker. Tránh luồng khí hóa kỹ: khi ống phát sáng, chuẩn bị nhảy lên cầu sắt.',regionHint:'Hầm Cống Sương Độc',targetRegion:'zaun_sump',targetEnemyKind:'zaun_sumpworker',targetCount:4,rewardGold:2600,rewardExp:1500,unlocksRegion:'zaun_industrial'},
 {id:'q_zaun_industrial',title:'Dọc Rãnh Thải',description:'Hạ 4 Sump Dredger; tận dụng băng chuyền và vượt qua băng chuyền ngược bằng đường bậc.',regionHint:'Rãnh Thải Công Nghiệp',targetRegion:'zaun_industrial',targetEnemyKind:'zaun_sump_dredger',targetCount:4,rewardGold:2900,rewardExp:1700,unlocksRegion:'zaun_market'},
 {id:ZAUN_VENT_QUEST,title:'Không Khí Cho Chợ Đen',description:'Đóng đủ ba van hóa kỹ ở các cao độ khác nhau để mở lối xuống lò luyện.',regionHint:'Chợ Đen Chìm',targetRegion:'zaun_market',targetCount:3,rewardGold:3200,rewardExp:2100,unlocksRegion:'zaun_chemtech'},
 {id:'q_zaun_drake',title:'Hơi Thở Hóa Kỹ',description:'Đánh bại Rồng Hóa Kỹ. Né các loạt độc tỏa góc; dưới nửa máu rồng trở nên hung hãn.',regionHint:'Lò Luyện Hóa Kỹ',targetRegion:'zaun_chemtech',targetEnemyKind:'boss_chemtech_drake',targetCount:1,rewardGold:5000,rewardExp:3200},
];
