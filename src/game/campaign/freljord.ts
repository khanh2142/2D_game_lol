// Original fan-game adaptation of established Freljord characters and followers.
import type {EnemySpawn,Platform,Portal,QuestDef,RegionDef,RegionId} from '../types';
import type {EnemyTemplate} from '../worldData';

export const FRELJORD_REGIONS=['freljord_tundra','freljord_pass','freljord_ice','freljord_fortress'] as const;
export type FreljordRegion=typeof FRELJORD_REGIONS[number];
export const isFreljordRegion=(id:RegionId):id is FreljordRegion=>(FRELJORD_REGIONS as readonly string[]).includes(id);
export const FRELJORD_START_QUEST_INDEX=37;

// Exposed ridges have strong but predictable wind. The ledges over the ridge
// are sheltered, so the player can choose a longer route instead of resisting it.
export const FRELJORD_GUSTS=[
 {left:630,right:1180,y:670,direction:-1,phase:0},
 {left:1880,right:2430,y:690,direction:1,phase:2.1},
] as const;
export const FRELJORD_FISSURES=[
 {x:980,y:795,w:132,phase:0},
 {x:2170,y:700,w:150,phase:2.4},
] as const;
export function freljordWeatherPhase(time:number,offset:number){return ((time+offset)%5+5)%5;}

export const FRELJORD_ENEMIES={
 freljord_rimefang_wolf:{name:'Rimefang Wolf · Sói Nanh Băng',isBoss:false,w:83,h:64,hp:3500,atk:290,speed:181,attackRange:98,attackType:'leap',telegraphDuration:.54,expReward:650,goldReward:435,primaryColor:'#a1b4c9',accentColor:'#7de9ff'},
 freljord_icevale_archer:{name:'Icevale Archer · Cung Thủ Băng Cốc',isBoss:false,w:55,h:90,hp:3150,atk:310,speed:123,attackRange:435,attackType:'ranged',telegraphDuration:.67,expReward:685,goldReward:450,primaryColor:'#698ea9',accentColor:'#95eaff'},
 freljord_frostguard_thrall:{name:'Frostguard Thrall · Nô Bộc Băng Vệ',isBoss:false,w:96,h:116,hp:5000,atk:395,speed:101,attackRange:115,attackType:'melee',telegraphDuration:.76,expReward:740,goldReward:490,primaryColor:'#466e9c',accentColor:'#b6f4ff'},
 freljord_draklorn_inquisitor:{name:'Draklorn Inquisitor',isBoss:false,w:68,h:105,hp:4200,atk:335,magicPower:405,speed:117,attackRange:440,attackType:'ranged',telegraphDuration:.78,expReward:780,goldReward:510,primaryColor:'#39486e',accentColor:'#98d9fc'},
 boss_freljord_lissandra:{name:'Lissandra · Mụ Phù Thủy Băng',isBoss:true,hovers:true,w:126,h:159,hp:14700,atk:445,magicPower:560,speed:125,attackRange:560,attackType:'summon',telegraphDuration:.95,expReward:3500,goldReward:4600,primaryColor:'#29416d',accentColor:'#81e9ff'},
} satisfies Record<string,EnemyTemplate>;

const base=(id:FreljordRegion,name:string,subtitle:string,width:number,groundY:number,top='#254464',bottom='#c0dce9'):RegionDef=>({
 id,name,subtitle,width,height:1080,groundY,skyTop:top,skyBottom:bottom,ambientColor:'#b4e8ff',particleType:'spirit',bgImage:'/assets/terrain/painted/'+id+'.webp',spawnX:125,spawnY:groundY,npcs:[],platforms:[],portals:[],spawns:[],
});
const solid=(x:number,y:number,w:number):Platform=>({x,y,w,h:1080-y,style:'stone'});
const ledge=(x:number,y:number,w:number):Platform=>({x,y,w,h:26,oneWay:true,style:'stone'});
const enemy=(kind:EnemySpawn['kind'],x:number,y:number,min:number,max:number,respawnSec=55):EnemySpawn=>({kind,x,y,patrolMinX:min,patrolMaxX:max,respawnSec});
const portal=(id:string,x:number,y:number,targetRegion:RegionId,targetX:number,targetY:number,label:string,requiredQuestIndex?:number):Portal=>({id,x,y,targetRegion,targetX,targetY,label,...(requiredQuestIndex===undefined?{}:{requiredQuestIndex})});

export const FRELJORD_MAPS:Record<FreljordRegion,RegionDef>={
 freljord_tundra:{
  ...base('freljord_tundra','Đồng Tuyết Avarosan','Freljord · Đàn sói săn mồi dưới cực quang',3300,740,'#203959','#a3cadc'),
  platforms:[solid(0,740,600),solid(600,815,550),solid(1150,740,640),solid(1790,665,540),solid(2330,735,530),solid(2860,710,440),ledge(320,565,235),ledge(650,630,430),ledge(1330,545,300),ledge(1900,490,300),ledge(2520,540,235)],
  portals:[portal('freljord_pass_gate',3190,710,'freljord_pass',125,730,'Đèo Gió Băng',38)],
  spawns:[enemy('freljord_rimefang_wolf',345,740,175,545),enemy('freljord_rimefang_wolf',825,815,665,1080),enemy('freljord_icevale_archer',835,630,680,1050),enemy('freljord_rimefang_wolf',1540,740,1215,1730),enemy('freljord_rimefang_wolf',2070,665,1840,2270),enemy('freljord_icevale_archer',2640,540,2560,2710),enemy('freljord_rimefang_wolf',3050,710,2920,3150)],
 },
 freljord_pass:{
  ...base('freljord_pass','Đèo Gió Băng','Freljord · Đèo tuyết với gió thốc theo nhịp',3500,730,'#485b72','#cbdfea'),
  platforms:[solid(0,730,610),solid(610,670,590),solid(1200,615,650),solid(1850,690,600),solid(2450,780,490),solid(2940,700,560),ledge(320,545,240),ledge(690,490,400),ledge(1260,430,350),ledge(1930,515,430),ledge(2510,590,330),ledge(3110,515,260)],
  portals:[portal('freljord_pass_back',65,730,'freljord_tundra',3090,710,'Đồng Tuyết Avarosan'),portal('freljord_ice_gate',3390,700,'freljord_ice',125,740,'Hẻm Băng Trụ',39)],
  spawns:[enemy('freljord_icevale_archer',385,545,350,520),enemy('freljord_rimefang_wolf',910,670,665,1140),enemy('freljord_icevale_archer',895,490,735,1050),enemy('freljord_icevale_archer',1430,430,1300,1570),enemy('freljord_frostguard_thrall',1590,615,1260,1760),enemy('freljord_icevale_archer',2160,515,1990,2310),enemy('freljord_rimefang_wolf',2690,780,2510,2880),enemy('freljord_icevale_archer',3230,700,3000,3350)],
 },
 freljord_ice:{
  ...base('freljord_ice','Hẻm Băng Trụ','Freljord · Lối qua khe nứt băng và thạch nhũ',3400,740,'#182c56','#538bb3'),
  platforms:[solid(0,740,630),solid(630,795,630),solid(1260,690,550),solid(1810,700,660),solid(2470,620,460),solid(2930,700,470),ledge(300,565,235),ledge(710,600,390),ledge(1400,515,270),ledge(1890,505,530),ledge(2560,455,290),ledge(3030,525,245)],
  portals:[portal('freljord_ice_back',65,740,'freljord_pass',3290,700,'Đèo Gió Băng'),portal('freljord_fortress_gate',3290,700,'freljord_fortress',125,730,'Pháo Đài Frostguard',40)],
  spawns:[enemy('freljord_frostguard_thrall',330,740,180,565),enemy('freljord_frostguard_thrall',885,795,690,1200),enemy('freljord_draklorn_inquisitor',965,600,750,1060),enemy('freljord_icevale_archer',1520,515,1440,1630),enemy('freljord_frostguard_thrall',1600,690,1325,1750),enemy('freljord_draklorn_inquisitor',2200,505,1950,2360),enemy('freljord_frostguard_thrall',2690,620,2530,2870),enemy('freljord_rimefang_wolf',3130,700,3000,3250)],
 },
 freljord_fortress:{
  ...base('freljord_fortress','Pháo Đài Frostguard','Freljord · Điện Băng Đen của Lissandra',3650,730,'#161a41','#4e7195'),
  platforms:[solid(0,730,620),solid(620,650,560),solid(1180,710,650),solid(1830,635,480),solid(2310,720,1340),ledge(310,550,250),ledge(720,465,370),ledge(1370,530,320),ledge(1920,455,290),ledge(2400,540,245),ledge(3300,540,230)],
  portals:[portal('freljord_fortress_back',65,730,'freljord_ice',3190,700,'Hẻm Băng Trụ')],
  spawns:[enemy('freljord_frostguard_thrall',350,730,180,550),enemy('freljord_draklorn_inquisitor',910,465,760,1040),enemy('freljord_frostguard_thrall',1510,710,1230,1760),enemy('freljord_draklorn_inquisitor',2070,455,1960,2180),enemy('freljord_frostguard_thrall',2520,720,2360,2650),enemy('boss_freljord_lissandra',3060,720,2730,3540,200)],
 },
};
export const FRELJORD_QUESTS:QuestDef[]=[
 {id:'q_freljord_tundra',title:'Băng Qua Đồng Tuyết',description:'Đẩy lùi 5 Rimefang Wolf, mở đường đến đèo gió. Canh thời gian cú vồ của chúng.',regionHint:'Đồng Tuyết Avarosan',targetRegion:'freljord_tundra',targetEnemyKind:'freljord_rimefang_wolf',targetCount:5,rewardGold:6400,rewardExp:3900,unlocksRegion:'freljord_pass'},
 {id:'q_freljord_pass',title:'Lối Qua Bão Tuyết',description:'Vượt thử thách của 4 Icevale Archer; khi gió thốc trên đèo, hãy leo lên đường bậc tránh luồng gió.',regionHint:'Đèo Gió Băng',targetRegion:'freljord_pass',targetEnemyKind:'freljord_icevale_archer',targetCount:4,rewardGold:6700,rewardExp:4100,unlocksRegion:'freljord_ice'},
 {id:'q_freljord_ice',title:'Băng Vệ Thức Giấc',description:'Hạ 4 Frostguard Thrall trong hẻm băng. Né các khe nứt phát sáng trước khi băng phun lên.',regionHint:'Hẻm Băng Trụ',targetRegion:'freljord_ice',targetEnemyKind:'freljord_frostguard_thrall',targetCount:4,rewardGold:7100,rewardExp:4400,unlocksRegion:'freljord_fortress'},
 {id:'q_freljord_lissandra',title:'Điện Băng Đen',description:'Đối đầu Lissandra. Giữ khoảng cách với những loạt băng sắc, chuẩn bị khi mụ phù thủy xuống dưới nửa máu.',regionHint:'Pháo Đài Frostguard',targetRegion:'freljord_fortress',targetEnemyKind:'boss_freljord_lissandra',targetCount:1,rewardGold:9000,rewardExp:5600},
];
