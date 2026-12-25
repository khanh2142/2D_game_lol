// Bilgewater fan-game chapter; creatures and named champions are from Runeterra.
import type {EnemySpawn,Platform,Portal,QuestDef,RegionDef,RegionId} from '../types';
import type {EnemyTemplate} from '../worldData';

export const BILGEWATER_REGIONS=['bilgewater_harbor','bilgewater_alley','bilgewater_wreck','bilgewater_strait'] as const;
export type BilgewaterRegion=typeof BILGEWATER_REGIONS[number];
export const isBilgewaterRegion=(id:RegionId):id is BilgewaterRegion=>(BILGEWATER_REGIONS as readonly string[]).includes(id);
export const BILGEWATER_START_QUEST_INDEX=16;

export const BILGEWATER_ENEMIES={
 bilgewater_jagged_butcher:{name:'Jagged Butcher',isBoss:false,w:64,h:86,hp:3700,atk:320,speed:154,attackRange:99,attackType:'melee',telegraphDuration:.52,expReward:560,goldReward:360,primaryColor:'#664c3f',accentColor:'#f3a86c'},
 bilgewater_powder_monkey:{name:'Powder Monkey',isBoss:false,w:54,h:65,hp:3070,atk:290,magicPower:340,speed:145,attackRange:330,attackType:'ranged',telegraphDuration:.72,expReward:575,goldReward:345,primaryColor:'#8b6554',accentColor:'#ffba55'},
 bilgewater_fortune_croaker:{name:'Fortune Croaker',isBoss:false,w:65,h:74,hp:3550,atk:300,magicPower:365,speed:125,attackRange:370,attackType:'ranged',telegraphDuration:.76,expReward:595,goldReward:370,primaryColor:'#55766b',accentColor:'#b7f8b5'},
 bilgewater_jaull_hunter:{name:'Jaull Hunters',isBoss:false,w:78,h:96,hp:4350,atk:365,speed:130,attackRange:120,attackType:'leap',telegraphDuration:.72,expReward:650,goldReward:400,primaryColor:'#4c6870',accentColor:'#83daee'},
 boss_bilgewater_nautilus:{name:'Nautilus - Khổng Lồ Biển Sâu',isBoss:true,w:148,h:172,hp:15300,atk:420,magicPower:395,speed:112,attackRange:360,attackType:'summon',telegraphDuration:1.08,expReward:3400,goldReward:4600,primaryColor:'#374f51',accentColor:'#7fe7de'},
} satisfies Record<string,EnemyTemplate>;

const base=(id:BilgewaterRegion,name:string,subtitle:string,width:number,groundY:number,skyTop:string,skyBottom:string,ambientColor:string):RegionDef=>({
 id,name,subtitle,width,height:1080,groundY,skyTop,skyBottom,ambientColor,particleType:'spirit',bgImage:'/assets/terrain/bilgewater/'+id+'.svg',spawnX:125,spawnY:groundY,npcs:[],platforms:[],portals:[],spawns:[],
});
const solid=(x:number,y:number,w:number,style:Platform['style']='wood'):Platform=>({x,y,w,h:1080-y,style});
const ledge=(x:number,y:number,w:number,style:Platform['style']='wood'):Platform=>({x,y,w,h:26,oneWay:true,style});
const enemy=(kind:EnemySpawn['kind'],x:number,y:number,min:number,max:number,respawnSec=60):EnemySpawn=>({kind,x,y,patrolMinX:min,patrolMaxX:max,respawnSec});
const portal=(id:string,x:number,y:number,targetRegion:RegionId,targetX:number,targetY:number,label:string,requiredQuestIndex?:number):Portal=>({id,x,y,targetRegion,targetX,targetY,label,...(requiredQuestIndex===undefined?{}:{requiredQuestIndex})});

/** Tide washes the low deck of the wreck and shallow reef; jump onto dry planks. */
export const BILGEWATER_SURGES=[
 {region:'bilgewater_wreck',left:680,right:1230,y:815,phase:0},
 {region:'bilgewater_wreck',left:2140,right:2660,y:760,phase:2.2},
 {region:'bilgewater_strait',left:800,right:1300,y:810,phase:.9},
] as const;
export const BILGEWATER_SURGE_CYCLE=5;
export function bilgewaterSurgePhase(time:number,phase:number){return ((time+phase)%BILGEWATER_SURGE_CYCLE+BILGEWATER_SURGE_CYCLE)%BILGEWATER_SURGE_CYCLE;}

export const BILGEWATER_MAPS:Record<BilgewaterRegion,RegionDef>={
 bilgewater_harbor:{
  ...base('bilgewater_harbor','Cảng Thợ Săn','Bilgewater · Bến cảng săn thủy quái',3500,730,'#192b42','#aa7e67','#ffc489'),
  platforms:[solid(0,730,530),solid(530,800,610,'bridge'),solid(1140,725,545),solid(1685,650,470,'stone'),solid(2155,715,510),solid(2665,640,390),solid(3055,730,445),ledge(580,620,470),ledge(1330,565,275),ledge(1800,475,270),ledge(2270,535,330),ledge(3090,545,270)],
  portals:[portal('bilgewater_harbor_alley',3390,730,'bilgewater_alley',125,740,'Hẻm Rượu Rum',17)],
  spawns:[enemy('bilgewater_jagged_butcher',315,730,170,485),enemy('bilgewater_jagged_butcher',830,800,570,1100),enemy('bilgewater_powder_monkey',865,620,615,990),enemy('bilgewater_jagged_butcher',1400,725,1180,1640),enemy('bilgewater_fortune_croaker',1940,650,1720,2110),enemy('bilgewater_jagged_butcher',2420,715,2200,2620),enemy('bilgewater_jaull_hunter',2840,640,2700,3000),enemy('bilgewater_jagged_butcher',3240,730,3080,3360)],
 },
 bilgewater_alley:{
  ...base('bilgewater_alley','Hẻm Rượu Rum','Bilgewater · Hẻm ván xiêu, mái quán rượu',3600,740,'#151f37','#7c5863','#e6b576'),
  platforms:[solid(0,740,620,'stone'),solid(620,660,390,'wood'),solid(1010,720,540,'wood'),solid(1550,620,450,'stone'),solid(2000,700,570,'wood'),solid(2570,800,510,'wood'),solid(3080,730,520,'stone'),ledge(260,555,300),ledge(665,490,250),ledge(1150,530,280),ledge(1650,445,225),ledge(2160,525,310),ledge(2670,600,325),ledge(3140,550,310)],
  portals:[portal('bilgewater_alley_back',65,740,'bilgewater_harbor',3310,730,'Cảng Thợ Săn'),portal('bilgewater_alley_wreck',3490,730,'bilgewater_wreck',125,715,'Mộ Tàu Đắm',18)],
  spawns:[enemy('bilgewater_powder_monkey',355,740,175,570),enemy('bilgewater_powder_monkey',785,490,705,860),enemy('bilgewater_jagged_butcher',1270,720,1050,1505),enemy('bilgewater_powder_monkey',1760,620,1600,1960),enemy('bilgewater_fortune_croaker',2280,525,2200,2420),enemy('bilgewater_powder_monkey',2730,800,2610,3020),enemy('bilgewater_jaull_hunter',3220,730,3120,3440)],
 },
 bilgewater_wreck:{
  ...base('bilgewater_wreck','Mộ Tàu Đắm','Bilgewater · Khoang tàu thủng và thủy triều',3700,715,'#142c3f','#527687','#86e0df'),
  platforms:[solid(0,715,680,'wood'),solid(680,815,550,'wood'),solid(1230,725,460,'wood'),solid(1690,650,450,'wood'),solid(2140,760,520,'wood'),solid(2660,680,530,'wood'),solid(3190,730,510,'bridge'),ledge(700,620,510),ledge(1280,530,300),ledge(1750,475,355),ledge(2175,565,425),ledge(2790,500,270),ledge(3280,550,280)],
  portals:[portal('bilgewater_wreck_back',65,715,'bilgewater_alley',3410,730,'Hẻm Rượu Rum'),portal('bilgewater_wreck_strait',3590,730,'bilgewater_strait',125,710,'Eo Biển Thủy Quái',19)],
  spawns:[enemy('bilgewater_jaull_hunter',370,715,190,630),enemy('bilgewater_fortune_croaker',910,620,735,1150),enemy('bilgewater_jaull_hunter',1030,815,710,1190),enemy('bilgewater_jaull_hunter',1450,725,1280,1650),enemy('bilgewater_powder_monkey',1910,475,1790,2050),enemy('bilgewater_jaull_hunter',2390,760,2180,2605),enemy('bilgewater_fortune_croaker',2860,680,2700,3135),enemy('bilgewater_jaull_hunter',3380,730,3235,3520)],
 },
 bilgewater_strait:{
  ...base('bilgewater_strait','Eo Biển Thủy Quái','Bilgewater · Triều dữ và Khổng Lồ Biển Sâu',3900,710,'#101b35','#355768','#70d2d7'),
  platforms:[solid(0,710,800,'stone'),solid(800,810,500,'bridge'),solid(1300,730,520,'stone'),solid(1820,650,480,'stone'),solid(2300,720,1600,'stone'),ledge(480,530,230,'bridge'),ledge(815,620,460,'bridge'),ledge(1375,555,300,'wood'),ledge(1890,480,330,'wood')],
  portals:[portal('bilgewater_strait_back',65,710,'bilgewater_wreck',3510,730,'Mộ Tàu Đắm')],
  spawns:[enemy('bilgewater_jagged_butcher',385,710,205,740),enemy('bilgewater_jaull_hunter',1030,810,840,1240),enemy('bilgewater_fortune_croaker',1500,730,1340,1780),enemy('bilgewater_powder_monkey',2040,480,1920,2160),enemy('boss_bilgewater_nautilus',3150,720,2510,3680,200)],
 },
};
export const BILGEWATER_QUESTS:QuestDef[]=[
 {id:'q_bilgewater_harbor',title:'Bến Cảng Vô Luật',description:'Đến bến cảng và hạ 5 Jagged Butcher đang chiếm cầu tàu. Tìm đường qua các mái kho hàng.',regionHint:'Cảng Thợ Săn',targetRegion:'bilgewater_harbor',targetEnemyKind:'bilgewater_jagged_butcher',targetCount:5,rewardGold:3400,rewardExp:2300,unlocksRegion:'bilgewater_alley'},
 {id:'q_bilgewater_alley',title:'Bột Súng Trong Hẻm',description:'Hạ 4 Powder Monkey ở các ngõ và mái quán rượu. Né đạn tầm xa rồi áp sát.',regionHint:'Hẻm Rượu Rum',targetRegion:'bilgewater_alley',targetEnemyKind:'bilgewater_powder_monkey',targetCount:4,rewardGold:3800,rewardExp:2600,unlocksRegion:'bilgewater_wreck'},
 {id:'q_bilgewater_wreck',title:'Mộ Tàu Đắm',description:'Hạ 5 Jaull Hunters. Chú ý luồng nước dâng ở boong thấp; bậc cao là nơi trú an toàn.',regionHint:'Mộ Tàu Đắm',targetRegion:'bilgewater_wreck',targetEnemyKind:'bilgewater_jaull_hunter',targetCount:5,rewardGold:4300,rewardExp:3000,unlocksRegion:'bilgewater_strait'},
 {id:'q_bilgewater_nautilus',title:'Món Nợ Với Biển Sâu',description:'Đánh bại Nautilus – Khổng Lồ Biển Sâu tại eo biển. Né các đòn hải lưu rồi phản công khi hắn lấy đà.',regionHint:'Eo Biển Thủy Quái',targetRegion:'bilgewater_strait',targetEnemyKind:'boss_bilgewater_nautilus',targetCount:1,rewardGold:6500,rewardExp:4500},
];
