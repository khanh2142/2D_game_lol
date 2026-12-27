// Fan-made continuation: inspired by Runeterra's Targon, not an adaptation
// of Riot's canonical quest events. All terrain coordinates are gameplay data.
import type { EnemySpawn, Platform, Portal, QuestDef, RegionDef, RegionId } from '../types';
import type { EnemyTemplate } from '../worldData';

export const TARGON_REGIONS = ['targon_rakkor','targon_solari','targon_lunari','targon_summit'] as const;
export type TargonRegion=typeof TARGON_REGIONS[number];
export const isTargonRegion=(id:RegionId):id is TargonRegion=>(TARGON_REGIONS as readonly string[]).includes(id);
export const TARGON_START_QUEST_INDEX=41;
export const TARGON_SIGIL_QUEST='q_targon_moon_seals';
export const TARGON_FINAL_BOSS='boss_targon_guardian' as const;
export const TARGON_SIGILS=[
  {id:'reflection',label:'Ấn Phản Chiếu',x:440,y:720},
  {id:'crescent',label:'Ấn Trăng Khuyết',x:1330,y:515},
  {id:'night',label:'Ấn Sao Đêm',x:2160,y:675},
] as const;
export type TargonSigilId=typeof TARGON_SIGILS[number]['id'];
export function cleanTargonSigils(value:unknown):TargonSigilId[]{
  return Array.isArray(value)?TARGON_SIGILS.filter(s=>value.includes(s.id)).map(s=>s.id):[];
}
export function nearbyTargonSigil(region:RegionId,px:number,py:number){
  return region==='targon_lunari'?TARGON_SIGILS.find(s=>Math.hypot(s.x-px,s.y-py)<=90):undefined;
}

// Real Runeterra units: Mountain Goat (LoR 03MT092), Solari Soldier (03MT088),
// The Serpent and The Warrior (Celestials). Existing IDs remain stable for old saves.
export const TARGON_ENEMIES={
  targon_bolor:{name:'Dê Núi Targon',isBoss:false,w:53,h:57,hp:1300,atk:135,speed:158,attackRange:92,attackType:'leap',telegraphDuration:.48,expReward:210,goldReward:148,primaryColor:'#8b6b57',accentColor:'#ffcc88'},
  targon_solar_guard:{name:'Lính Solari',isBoss:false,w:50,h:77,hp:1560,atk:147,speed:115,attackRange:82,attackType:'melee',telegraphDuration:.56,expReward:240,goldReward:162,primaryColor:'#85623d',accentColor:'#ffd98d'},
  targon_moon_wisp:{name:'Xà Tinh Thiên Giới',isBoss:false,hovers:true,w:46,h:58,hp:1190,atk:154,magicPower:154,speed:94,attackRange:390,attackType:'ranged',telegraphDuration:.60,expReward:255,goldReward:172,primaryColor:'#4e67a0',accentColor:'#9bcbff'},
  targon_star_construct:{name:'Chiến Binh Thiên Giới',isBoss:false,w:55,h:80,hp:1760,atk:162,speed:108,attackRange:88,attackType:'melee',telegraphDuration:.60,expReward:280,goldReward:185,primaryColor:'#585280',accentColor:'#d6b5ff'},
  boss_targon_guardian:{name:'Aurelion Sol',isBoss:true,hovers:true,w:96,h:132,hp:4300,atk:180,magicPower:180,speed:110,attackRange:455,attackType:'summon',telegraphDuration:.83,expReward:1300,goldReward:1350,primaryColor:'#514872',accentColor:'#ebe1ff'},
} satisfies Record<string,EnemyTemplate>;

const base=(id:TargonRegion,name:string,subtitle:string,width:number,groundY:number,skyTop:string,skyBottom:string,ambientColor:string):RegionDef=>({
 id,name,subtitle,width,height:1020,groundY,skyTop,skyBottom,ambientColor,particleType:'spirit',
 bgImage:'/assets/terrain/painted/'+id+'.webp',spawnX:120,spawnY:groundY,npcs:[],platforms:[],portals:[],spawns:[],
});
const solid=(x:number,y:number,w:number,style:Platform['style']='stone'):Platform=>({x,y,w,h:1020-y,style});
const ledge=(x:number,y:number,w:number,style:Platform['style']='stone'):Platform=>({x,y,w,h:26,oneWay:true,style});
const enemy=(kind:EnemySpawn['kind'],x:number,y:number,min:number,max:number,respawnSec=52):EnemySpawn=>({kind,x,y,patrolMinX:min,patrolMaxX:max,respawnSec});
const portal=(id:string,x:number,y:number,targetRegion:RegionId,targetX:number,targetY:number,label:string,requiredQuestIndex?:number):Portal=>({id,x,y,targetRegion,targetX,targetY,label,...(requiredQuestIndex!==undefined?{requiredQuestIndex}:{})});

export const TARGON_MAPS:Record<TargonRegion,RegionDef>={
 targon_rakkor:{
  ...base('targon_rakkor','Chân Núi Rakkor','Targon · Cấp 22+',2520,725,'#9a7185','#efd0ac','#ffd9a0'),
  platforms:[solid(0,725,600,'sandstone'),solid(600,655,560,'sandstone'),solid(1160,725,440,'sandstone'),solid(1600,675,920,'sandstone'),ledge(285,585,200,'wood'),ledge(780,510,240),ledge(1815,535,250)],
  portals:[portal('rakkor_back',65,725,'shurima_ruins',3030,700,'Phế Tích Shurima'),portal('rakkor_solari',2425,675,'targon_solari',120,720,'Thánh Điện Solari',10)],
  spawns:[enemy('targon_bolor',370,725,240,520),enemy('targon_bolor',800,655,660,1080),enemy('targon_solar_guard',920,510,810,990,60),enemy('targon_bolor',1360,725,1225,1540),enemy('targon_star_construct',1750,675,1640,1880,60),enemy('targon_bolor',2180,675,2010,2320)],
 },
 targon_solari:{
  ...base('targon_solari','Thánh Điện Solari','Targon · Cấp 23+',2660,720,'#b78f6f','#f9deb4','#ffdb82'),
  platforms:[solid(0,720,570,'sandstone'),solid(570,650,540,'sandstone'),solid(1110,580,540,'sandstone'),solid(1650,650,460,'sandstone'),solid(2110,720,550,'sandstone'),ledge(770,505,220,'sandstone'),ledge(1310,445,220,'sandstone')],
  portals:[portal('solari_back',65,720,'targon_rakkor',2320,675,'Chân Núi Rakkor'),portal('solari_lunari',2565,720,'targon_lunari',120,720,'Hẻm Trăng Lunari',11)],
  spawns:[enemy('targon_solar_guard',375,720,240,510),enemy('targon_solar_guard',780,650,650,1040),enemy('targon_star_construct',875,505,800,960,60),enemy('targon_solar_guard',1350,580,1190,1570),enemy('targon_star_construct',1840,650,1710,2040,60),enemy('targon_solar_guard',2360,720,2200,2480)],
 },
 targon_lunari:{
  ...base('targon_lunari','Hẻm Trăng Lunari','Targon · Cấp 24+',2580,720,'#18223d','#384b70','#a9caff'),
  platforms:[solid(0,720,590),solid(590,660,500),solid(1090,600,590),solid(1680,675,900),ledge(730,520,220),ledge(1210,515,260),ledge(1840,535,180)],
  portals:[portal('lunari_back',65,720,'targon_solari',2450,720,'Thánh Điện Solari'),portal('lunari_summit',2490,675,'targon_summit',120,720,'Đỉnh Targon',12)],
  spawns:[enemy('targon_moon_wisp',790,660,680,990,58),enemy('targon_moon_wisp',815,520,750,930,58),enemy('targon_star_construct',1470,600,1160,1610),enemy('targon_moon_wisp',1920,535,1860,2000),enemy('targon_star_construct',2320,675,2210,2400)],
 },
 targon_summit:{
  ...base('targon_summit','Đỉnh Targon','Targon · Cấp 25+',2920,720,'#090e2a','#4d4274','#d7bdff'),
  platforms:[solid(0,720,570),solid(570,650,500),solid(1070,570,540),solid(1610,650,1310),ledge(780,500,220),ledge(1240,430,240),ledge(1880,505,210)],
  portals:[portal('summit_back',65,720,'targon_lunari',2380,675,'Hẻm Trăng Lunari'),portal('summit_ixtal',2805,650,'ixtal_mistwood',125,700,'Rừng Màn Sương',13)],
  spawns:[enemy('targon_star_construct',400,720,260,510),enemy('targon_moon_wisp',880,650,650,1010),enemy('targon_star_construct',1320,570,1160,1530),enemy('targon_moon_wisp',1980,505,1900,2060),enemy('boss_targon_guardian',2500,650,2140,2800,180)],
 },
};

export const TARGON_QUESTS:QuestDef[]=[
 {id:'q_targon_rakkor_path',title:'Con Đường Hành Hương',description:'Rời Freljord, lên hành trình tới Targon. Hạ 4 Dê Núi Targon để mở lối qua núi Rakkor.',regionHint:'Chân Núi Rakkor',targetRegion:'targon_rakkor',targetEnemyKind:'targon_bolor',targetCount:4,rewardGold:850,rewardExp:400,unlocksRegion:'targon_solari'},
 {id:'q_targon_solari_trial',title:'Thử Thách Nhật Luân',description:'Vượt qua 4 Lính Solari đang chặn đường. Tìm dấu vết dẫn tới hẻm Lunari.',regionHint:'Thánh Điện Solari',targetRegion:'targon_solari',targetEnemyKind:'targon_solar_guard',targetCount:4,rewardGold:1000,rewardExp:500,unlocksRegion:'targon_lunari'},
 {id:TARGON_SIGIL_QUEST,title:'Ba Ấn Lunari',description:'Tìm và đánh thức 3 ấn ánh trăng ở các độ cao khác nhau. Thứ tự tùy ý, mỗi ấn chỉ tính một lần. Thu thập Bụi Sao để mở cổng lên Đỉnh Targon.',regionHint:'Hẻm Trăng Lunari',targetRegion:'targon_lunari',targetCount:3,rewardGold:1200,rewardExp:850,unlocksRegion:'targon_summit'},
 {id:'q_targon_astral_guardian',title:'Dưới Vòm Sao Thiên Giới',description:'Vượt qua thử thách của Aurelion Sol ở đỉnh Targon: né các đợt sao và hạ Ác Long trong lần chạm trán. Hoàn tất hành trình Runeterra.',regionHint:'Đỉnh Targon',targetRegion:'targon_summit',targetEnemyKind:TARGON_FINAL_BOSS,targetCount:1,rewardGold:1800,rewardExp:1600},
];
