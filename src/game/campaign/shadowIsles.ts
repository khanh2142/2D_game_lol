// Fan-game adaptation of established Shadow Isles creatures and Hecarim.
import type {EnemySpawn,Platform,Portal,QuestDef,RegionDef,RegionId} from '../types';
import type {EnemyTemplate} from '../worldData';
export const ISLES_REGIONS=['isles_shore','isles_forest','isles_helia','isles_sanctum'] as const;
export type IslesRegion=typeof ISLES_REGIONS[number];
export const isIslesRegion=(id:RegionId):id is IslesRegion=>(ISLES_REGIONS as readonly string[]).includes(id);
export const ISLES_START_QUEST_INDEX=20;
export const ISLES_MIST_ZONES=[
 {left:610,right:970,y:805,phase:0},{left:1970,right:2220,y:760,phase:2.1},
] as const;
export const ISLES_RIFTS=[
 {x:760,y:790,w:144,phase:0},{x:1880,y:730,w:128,phase:1.5},
] as const;
export const islesMistPhase=(time:number,phase:number)=>((time+phase)%5+5)%5;
// Actual Legends of Runeterra units; Hecarim's boss attack is a custom fan-game adaptation.
export const ISLES_ENEMIES={
 isles_mistwraith:{name:'Mistwraith',isBoss:false,hovers:true,w:66,h:76,hp:4450,atk:355,speed:158,attackRange:95,attackType:'leap',telegraphDuration:.55,expReward:650,goldReward:395,primaryColor:'#18372f',accentColor:'#73e3c0'},
 isles_wraithcaller:{name:'Wraithcaller',isBoss:false,hovers:true,w:60,h:91,hp:4050,atk:340,magicPower:370,speed:122,attackRange:400,attackType:'ranged',telegraphDuration:.70,expReward:660,goldReward:405,primaryColor:'#183f47',accentColor:'#9de9db'},
 isles_phantom_prankster:{name:'Phantom Prankster',isBoss:false,hovers:true,w:55,h:70,hp:3800,atk:350,magicPower:385,speed:155,attackRange:380,attackType:'ranged',telegraphDuration:.60,expReward:670,goldReward:415,primaryColor:'#3c395f',accentColor:'#a3e9ed'},
 isles_undying:{name:'The Undying',isBoss:false,w:82,h:104,hp:5350,atk:405,speed:135,attackRange:108,attackType:'melee',telegraphDuration:.63,expReward:700,goldReward:440,primaryColor:'#284843',accentColor:'#a6f3b3'},
 boss_isles_hecarim:{name:'Hecarim',isBoss:true,w:188,h:155,hp:15000,atk:440,magicPower:490,speed:147,attackRange:540,attackType:'summon',telegraphDuration:1.05,expReward:3300,goldReward:4400,primaryColor:'#263b45',accentColor:'#79e8c1'},
} satisfies Record<string,EnemyTemplate>;
const base=(id:IslesRegion,name:string,subtitle:string,width:number,groundY:number,skyTop:string,skyBottom:string,ambientColor:string):RegionDef=>({
 id,name,subtitle,width,height:1080,groundY,skyTop,skyBottom,ambientColor,particleType:'spirit',bgImage:'/assets/terrain/shadow-isles/'+id+'.svg',spawnX:125,spawnY:groundY,npcs:[],platforms:[],portals:[],spawns:[],
});
const solid=(x:number,y:number,w:number,style:Platform['style']='stone'):Platform=>({x,y,w,h:1080-y,style});
const ledge=(x:number,y:number,w:number,style:Platform['style']='stone'):Platform=>({x,y,w,h:26,oneWay:true,style});
const enemy=(kind:EnemySpawn['kind'],x:number,y:number,min:number,max:number,respawnSec=57):EnemySpawn=>({kind,x,y,patrolMinX:min,patrolMaxX:max,respawnSec});
const portal=(id:string,x:number,y:number,targetRegion:RegionId,targetX:number,targetY:number,label:string,requiredQuestIndex?:number):Portal=>({id,x,y,targetRegion,targetX,targetY,label,...(requiredQuestIndex===undefined?{}:{requiredQuestIndex})});
export const ISLES_MAPS:Record<IslesRegion,RegionDef>={
 isles_shore:{
  ...base('isles_shore','Bờ Sương Đen','Quần Đảo Bóng Đêm · Đắm tàu, triều âm',3480,730,'#081c2b','#325c5c','#83d6bf'),
  // Broken pier descends under the ruined harbour, then climbs back to the cliffs.
  platforms:[solid(0,730,560,'bridge'),solid(560,805,560),solid(1120,740,580),solid(1700,670,510),solid(2210,735,530),solid(2740,685,740),ledge(350,550,210,'wood'),ledge(630,645,310,'wood'),ledge(1320,560,300,'wood'),ledge(1790,490,245),ledge(2320,550,260),ledge(2930,495,270)],
  portals:[portal('isles_shore_forest',3370,685,'isles_forest',125,740,'Rừng Linh Oán',21)],
  spawns:[enemy('isles_mistwraith',320,730,180,520),enemy('isles_mistwraith',850,805,590,1080),enemy('isles_mistwraith',1380,740,1160,1650),enemy('isles_wraithcaller',1430,560,1370,1530),enemy('isles_mistwraith',1940,670,1750,2160),enemy('isles_phantom_prankster',2440,550,2370,2500),enemy('isles_mistwraith',3060,685,2790,3320)],
 },
 isles_forest:{
  ...base('isles_forest','Rừng Linh Oán','Quần Đảo Bóng Đêm · Sương ma và rễ chết',3500,740,'#091b20','#41625b','#91d8c4'),
  platforms:[solid(0,740,590,'moss'),solid(590,805,490,'moss'),solid(1080,735,580,'moss'),solid(1660,660,290,'moss'),solid(1950,760,610,'moss'),solid(2560,690,940,'moss'),ledge(360,560,240,'wood'),ledge(620,625,300,'wood'),ledge(1410,560,225,'wood'),ledge(1700,485,220,'wood'),ledge(1990,580,280,'wood'),ledge(2820,515,280,'wood')],
  portals:[portal('isles_forest_back',65,740,'isles_shore',3280,685,'Bờ Sương Đen'),portal('isles_forest_helia',3390,690,'isles_helia',125,725,'Di Tích Helia',22)],
  spawns:[enemy('isles_wraithcaller',330,740,180,540),enemy('isles_wraithcaller',800,625,680,870),enemy('isles_mistwraith',880,805,640,1030),enemy('isles_wraithcaller',1370,735,1120,1620),enemy('isles_phantom_prankster',1820,485,1720,1890),enemy('isles_wraithcaller',2230,760,1980,2510),enemy('isles_undying',2990,690,2610,3350)],
 },
 isles_helia:{
  ...base('isles_helia','Di Tích Helia','Quần Đảo Bóng Đêm · Đài thiêng vỡ nát',3440,725,'#111b2e','#4d586b','#a6d9d0'),
  platforms:[solid(0,725,490),solid(490,790,550),solid(1040,705,590),solid(1630,730,550),solid(2180,635,500),solid(2680,710,760),ledge(220,540,240),ledge(580,600,340),ledge(1190,530,290),ledge(1690,540,360),ledge(2290,465,260),ledge(2870,540,310)],
  portals:[portal('isles_helia_back',65,725,'isles_forest',3300,690,'Rừng Linh Oán'),portal('isles_helia_sanctum',3330,710,'isles_sanctum',125,740,'Hầm Vọng Hồn',23)],
  spawns:[enemy('isles_undying',330,725,180,440),enemy('isles_phantom_prankster',750,600,630,870),enemy('isles_undying',860,790,530,1000),enemy('isles_undying',1330,705,1090,1590),enemy('isles_wraithcaller',1830,540,1730,1990),enemy('isles_undying',2450,635,2210,2640),enemy('isles_phantom_prankster',3050,540,2910,3140)],
 },
 isles_sanctum:{
  ...base('isles_sanctum','Hầm Vọng Hồn','Quần Đảo Bóng Đêm · Đạo quân bóng tối',3600,740,'#0e1725','#23463f','#7ae5bf'),
  platforms:[solid(0,740,580),solid(580,675,500),solid(1080,600,520),solid(1600,695,510),solid(2110,710,1490),ledge(310,555,210),ledge(670,490,265),ledge(1210,430,270),ledge(1690,510,325),ledge(2230,530,270),ledge(3250,525,245)],
  portals:[portal('isles_sanctum_back',65,740,'isles_helia',3240,710,'Di Tích Helia')],
  spawns:[enemy('isles_undying',360,740,180,540),enemy('isles_mistwraith',840,675,620,1040),enemy('isles_wraithcaller',1330,600,1120,1560),enemy('isles_phantom_prankster',1840,510,1740,1950),enemy('isles_undying',1920,695,1640,2060),enemy('isles_wraithcaller',2370,530,2280,2450),enemy('boss_isles_hecarim',2950,710,2520,3420,200)],
 }
};
export const ISLES_QUESTS:QuestDef[]=[
 {id:'q_isles_shore',title:'Qua Bờ Sương Đen',description:'Tàu từ Bilgewater đưa bạn tới bờ quần đảo. Hạ 4 Mistwraith để mở lối vào rừng.',regionHint:'Bờ Sương Đen',targetRegion:'isles_shore',targetEnemyKind:'isles_mistwraith',targetCount:4,rewardGold:3600,rewardExp:2000,unlocksRegion:'isles_forest'},
 {id:'q_isles_forest',title:'Những Tiếng Gọi Trong Sương',description:'Hạ 4 Wraithcaller trong rừng. Có thể nhảy lên rễ cây để tránh vùng sương đen làm chậm.',regionHint:'Rừng Linh Oán',targetRegion:'isles_forest',targetEnemyKind:'isles_wraithcaller',targetCount:4,rewardGold:4000,rewardExp:2300,unlocksRegion:'isles_helia'},
 {id:'q_isles_helia',title:'Di Tích Của Phước Lành Đã Mất',description:'Hạ 4 The Undying để mở lối xuống hầm. Khi khe linh hồn phát sáng, tránh luồng năng lượng bên dưới.',regionHint:'Di Tích Helia',targetRegion:'isles_helia',targetEnemyKind:'isles_undying',targetCount:4,rewardGold:4400,rewardExp:2600,unlocksRegion:'isles_sanctum'},
 {id:'q_isles_hecarim',title:'Bóng Ma Chiến Tranh',description:'Đối đầu Hecarim tại Hầm Vọng Hồn. Né những loạt linh hồn xông tới, nhất là khi hắn còn dưới nửa máu.',regionHint:'Hầm Vọng Hồn',targetRegion:'isles_sanctum',targetEnemyKind:'boss_isles_hecarim',targetCount:1,rewardGold:6300,rewardExp:3900},
];
