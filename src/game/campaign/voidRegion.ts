// Original fan-game adaptation of established Void creatures from LoL and LoR.
import type { EnemySpawn, Platform, Portal, QuestDef, RegionDef, RegionId } from '../types';
import type { EnemyTemplate } from '../worldData';

export const VOID_REGIONS=['void_icathia','void_chitin','void_abyss','void_rift'] as const;
export type VoidRegion=typeof VOID_REGIONS[number];
export const isVoidRegion=(id:RegionId):id is VoidRegion=>(VOID_REGIONS as readonly string[]).includes(id);
export const VOID_START_QUEST_INDEX=28;

// Ruptures in the abyss pulse on independent phases. Elevated platforms are safe.
export const VOID_RUPTURES=[
 {x:790,y:815,w:150,height:120,phase:0},
 {x:2115,y:780,w:165,height:132,phase:2.2},
] as const;
export function voidRupturePhase(time:number,phase:number) {return ((time+phase)%5+5)%5;}

export const VOID_ENEMIES={
 void_voidling:{name:'Bọ Hư Không (Voidling)',isBoss:false,w:58,h:64,hp:5000,atk:415,speed:158,attackRange:90,attackType:'leap',telegraphDuration:.50,expReward:790,goldReward:480,primaryColor:'#674385',accentColor:'#ee93fc'},
 void_xersai_hatchling:{name:"Xer’Sai Hatchling",isBoss:false,w:74,h:76,hp:5800,atk:455,speed:140,attackRange:108,attackType:'leap',telegraphDuration:.59,expReward:830,goldReward:500,primaryColor:'#8d6679',accentColor:'#d6a4f8'},
 void_blaster:{name:'Void Blaster',isBoss:false,w:78,h:95,hp:5400,atk:420,magicPower:510,speed:102,attackRange:410,attackType:'ranged',telegraphDuration:.72,expReward:870,goldReward:520,primaryColor:'#655c97',accentColor:'#b7adff'},
 void_dunebreaker:{name:"Xer’Sai Dunebreaker",isBoss:false,w:112,h:100,hp:7400,atk:530,speed:106,attackRange:105,attackType:'melee',telegraphDuration:.74,expReward:940,goldReward:590,primaryColor:'#704875',accentColor:'#ef87fb'},
 boss_void_belveth:{name:'Bel’Veth – Nữ Chúa Hư Không',isBoss:true,hovers:true,w:208,h:158,hp:18600,atk:600,magicPower:690,speed:168,attackRange:525,attackType:'summon',telegraphDuration:.90,expReward:4300,goldReward:5900,primaryColor:'#403469',accentColor:'#e2b0fb'},
} satisfies Record<string,EnemyTemplate>;

const base=(id:VoidRegion,name:string,subtitle:string,width:number,groundY:number,skyTop:string,skyBottom:string,ambientColor:string):RegionDef=>({
 id,name,subtitle,width,height:1080,groundY,skyTop,skyBottom,ambientColor,particleType:'spirit',bgImage:'/assets/terrain/painted/'+id+'.webp',spawnX:125,spawnY:groundY,npcs:[],platforms:[],portals:[],spawns:[],
});
const solid=(x:number,y:number,w:number):Platform=>({x,y,w,h:1080-y,style:'stone'});
const ledge=(x:number,y:number,w:number):Platform=>({x,y,w,h:26,oneWay:true,style:'stone'});
const enemy=(kind:EnemySpawn['kind'],x:number,y:number,min:number,max:number,respawnSec=60):EnemySpawn=>({kind,x,y,patrolMinX:min,patrolMaxX:max,respawnSec});
const portal=(id:string,x:number,y:number,targetRegion:RegionId,targetX:number,targetY:number,label:string,requiredQuestIndex?:number):Portal=>({id,x,y,targetRegion,targetX,targetY,label,...(requiredQuestIndex===undefined?{}:{requiredQuestIndex})});

export const VOID_MAPS:Record<VoidRegion,RegionDef>={
 void_icathia:{
  ...base('void_icathia','Tàn Tích Icathia','Hư Không · Cánh đồng thành phố đã mất',3360,740,'#251739','#69516c','#d5a6ea'),
  platforms:[solid(0,740,540),solid(540,800,580),solid(1120,725,590),solid(1710,635,590),solid(2300,730,510),solid(2810,780,550),ledge(390,555,290),ledge(750,620,315),ledge(1260,535,280),ledge(1750,465,330),ledge(2425,540,315),ledge(2900,590,260)],
  portals:[portal('void_icathia_chitin',3250,780,'void_chitin',125,735,'Mê Cung Giáp Xác',29)],
  spawns:[enemy('void_voidling',335,740,185,505),enemy('void_voidling',800,800,560,1080),enemy('void_xersai_hatchling',1340,725,1160,1650),enemy('void_voidling',1520,725,1180,1670),enemy('void_blaster',1870,465,1775,2045),enemy('void_voidling',2540,730,2330,2760),enemy('void_xersai_hatchling',3040,780,2850,3220)],
 },
 void_chitin:{
  ...base('void_chitin','Mê Cung Giáp Xác','Hư Không · Đường hầm của Xer’Sai',3520,735,'#160f2b','#624874','#eb97ea'),
  platforms:[solid(0,735,640),solid(640,825,620),solid(1260,755,530),solid(1790,670,520),solid(2310,745,560),solid(2870,690,650),ledge(330,550,250),ledge(660,625,465),ledge(1435,565,300),ledge(1870,470,280),ledge(2430,550,340),ledge(3000,470,290)],
  portals:[portal('void_chitin_icathia',65,735,'void_icathia',3160,780,'Tàn Tích Icathia'),portal('void_chitin_abyss',3410,690,'void_abyss',125,720,'Vực Nứt Tím',30)],
  spawns:[enemy('void_xersai_hatchling',350,735,190,590),enemy('void_xersai_hatchling',885,825,675,1200),enemy('void_blaster',840,625,695,1075),enemy('void_xersai_hatchling',1480,755,1300,1740),enemy('void_dunebreaker',2000,670,1820,2250),enemy('void_xersai_hatchling',2560,745,2340,2810),enemy('void_blaster',3140,470,3020,3250),enemy('void_dunebreaker',3190,690,2910,3360)],
 },
 void_abyss:{
  ...base('void_abyss','Vực Nứt Tím','Hư Không · Xung năng lượng từ khe nứt',3690,720,'#1a1639','#575c9b','#bda5ff'),
  platforms:[solid(0,720,580),solid(580,815,570),solid(1150,730,650),solid(1800,780,620),solid(2420,685,530),solid(2950,755,740),ledge(655,595,430),ledge(1260,545,330),ledge(1820,540,380),ledge(2460,485,290),ledge(3060,565,420)],
  portals:[portal('void_abyss_chitin',65,720,'void_chitin',3320,690,'Mê Cung Giáp Xác'),portal('void_abyss_rift',3580,755,'void_rift',125,720,'Biển Oải Hương',31)],
  spawns:[enemy('void_blaster',330,720,145,520),enemy('void_voidling',1000,815,850,1110),enemy('void_blaster',850,595,670,1035),enemy('void_dunebreaker',1520,730,1190,1720),enemy('void_blaster',1950,540,1850,2150),enemy('void_xersai_hatchling',2200,780,1920,2370),enemy('void_dunebreaker',2700,685,2460,2890),enemy('void_blaster',3330,565,3090,3430)],
 },
 void_rift:{
  ...base('void_rift','Biển Oải Hương','Hư Không · Cung điện của Bel’Veth',3650,720,'#21154b','#a58dc6','#f4cfec'),
  platforms:[solid(0,720,580),solid(580,790,590),solid(1170,700,660),solid(1830,620,470),solid(2300,720,1350),ledge(320,535,245),ledge(780,595,325),ledge(1330,520,350),ledge(1890,435,300),ledge(2370,530,230),ledge(3220,525,310)],
  portals:[portal('void_rift_abyss',65,720,'void_abyss',3490,755,'Vực Nứt Tím')],
  spawns:[enemy('void_dunebreaker',340,720,190,520),enemy('void_blaster',865,595,800,1065),enemy('void_voidling',1010,790,620,1110),enemy('void_dunebreaker',1480,700,1200,1780),enemy('void_blaster',2040,435,1910,2150),enemy('void_xersai_hatchling',2090,620,1855,2250),enemy('boss_void_belveth',3010,720,2560,3530,220)],
 },
};
export const VOID_QUESTS:QuestDef[]=[
 {id:'q_void_icathia',title:'Di Tích Bị Nuốt Chửng',description:'Dẹp 4 Voidling tại tàn tích Icathia để mở lối xuống địa tầng Hư Không.',regionHint:'Tàn Tích Icathia',targetRegion:'void_icathia',targetEnemyKind:'void_voidling',targetCount:4,rewardGold:4800,rewardExp:2700,unlocksRegion:'void_chitin'},
 {id:'q_void_chitin',title:'Bầy Con Xer’Sai',description:'Hạ 4 Xer’Sai Hatchling; giữ khoảng cách với Dunebreaker khi chúng lao đến.',regionHint:'Mê Cung Giáp Xác',targetRegion:'void_chitin',targetEnemyKind:'void_xersai_hatchling',targetCount:4,rewardGold:5100,rewardExp:3000,unlocksRegion:'void_abyss'},
 {id:'q_void_abyss',title:'Qua Khe Nứt',description:'Hạ 4 Void Blaster. Khe nứt phát sáng trước mỗi xung năng lượng, hãy tránh vùng sáng hoặc nhảy lên bậc cao.',regionHint:'Vực Nứt Tím',targetRegion:'void_abyss',targetEnemyKind:'void_blaster',targetCount:4,rewardGold:5600,rewardExp:3500,unlocksRegion:'void_rift'},
 {id:'q_void_belveth',title:'Nữ Chúa Biển Oải Hương',description:'Đánh bại Bel’Veth để ngăn Hư Không bành trướng; né 3 tia năng lượng xòe quạt; dưới nửa máu nữ chúa phóng 7 tia mỗi lượt.',regionHint:'Biển Oải Hương',targetRegion:'void_rift',targetEnemyKind:'boss_void_belveth',targetCount:1,rewardGold:7800,rewardExp:5200},
];
