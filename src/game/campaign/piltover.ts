// Piltover chapter, fan-game adaptation of established Runeterra units.
import type {EnemySpawn,Platform,Portal,QuestDef,RegionDef,RegionId} from '../types';
import type {EnemyTemplate} from '../worldData';
export const PILTOVER_REGIONS=['piltover_harbor','piltover_academy','piltover_hextech','piltover_council'] as const;
export type PiltoverRegion=typeof PILTOVER_REGIONS[number];
export const isPiltoverRegion=(id:RegionId):id is PiltoverRegion=>(PILTOVER_REGIONS as readonly string[]).includes(id);
export const PILTOVER_START_QUEST_INDEX=8;
export const PILTOVER_POWER_QUEST='q_piltover_power';
export const PILTOVER_LIFT={x:1240,lowY:750,topY:445};
export const PILTOVER_NODES=[
 {id:'coil',label:'Cuộn dây',x:440,y:735},
 {id:'capacitor',label:'Tụ Hextech',x:1380,y:525},
 {id:'circuit',label:'Mạch điều khiển',x:2390,y:665},
] as const;
export function cleanPiltoverNodes(v:unknown):string[]{return Array.isArray(v)?[...new Set(v.filter((id):id is string=>typeof id==='string'&&PILTOVER_NODES.some(n=>n.id===id)))]:[];}
export function nearbyPiltoverNode(region:RegionId,x:number,y:number){return region==='piltover_hextech'?PILTOVER_NODES.find(n=>Math.hypot(n.x-x,n.y-y)<=90):undefined;}
export const PILTOVER_ENEMIES={
 piltover_patrol_warden:{name:'Cảnh Binh Tuần Tra',isBoss:false,w:58,h:85,hp:3100,atk:260,speed:148,attackRange:96,attackType:'melee',telegraphDuration:.53,expReward:450,goldReward:300,primaryColor:'#2f506b',accentColor:'#e8cf8f'},
 piltover_assembly_bot:{name:'Robot Lắp Ráp',isBoss:false,w:60,h:70,hp:2850,atk:255,speed:132,attackRange:90,attackType:'leap',telegraphDuration:.55,expReward:465,goldReward:310,primaryColor:'#9f7b4b',accentColor:'#8ce8ff'},
 piltover_evolution_turret:{name:'Ụ Súng H-28G',isBoss:false,w:53,h:61,hp:2450,atk:245,magicPower:285,speed:0,attackRange:410,attackType:'ranged',telegraphDuration:.62,expReward:490,goldReward:320,primaryColor:'#86643d',accentColor:'#68dafa'},
 piltover_plaza_guardian:{name:'Vệ Binh Quảng Trường',isBoss:false,w:83,h:105,hp:3900,atk:300,speed:122,attackRange:110,attackType:'melee',telegraphDuration:.65,expReward:540,goldReward:355,primaryColor:'#c0a16b',accentColor:'#71d9fc'},
 boss_hextech_drake:{name:'Rồng Công Nghệ',isBoss:true,hovers:true,w:190,h:140,hp:11000,atk:345,magicPower:410,speed:125,attackRange:530,attackType:'summon',telegraphDuration:.90,expReward:2300,goldReward:3200,primaryColor:'#254b64',accentColor:'#78eafa'},
} satisfies Record<string,EnemyTemplate>;
const base=(id:PiltoverRegion,name:string,subtitle:string,width:number,groundY:number,skyTop:string,skyBottom:string,ambientColor:string):RegionDef=>({
 id,name,subtitle,width,height:1080,groundY,skyTop,skyBottom,ambientColor,particleType:'spirit',bgImage:'/assets/terrain/painted/'+id+'.webp',spawnX:125,spawnY:groundY,npcs:[],platforms:[],portals:[],spawns:[],
});
const solid=(x:number,y:number,w:number,style:Platform['style']='stone'):Platform=>({x,y,w,h:1080-y,style});
const ledge=(x:number,y:number,w:number,style:Platform['style']='stone'):Platform=>({x,y,w,h:26,oneWay:true,style});
const enemy=(kind:EnemySpawn['kind'],x:number,y:number,min:number,max:number,respawnSec=55):EnemySpawn=>({kind,x,y,patrolMinX:min,patrolMaxX:max,respawnSec});
const portal=(id:string,x:number,y:number,targetRegion:RegionId,targetX:number,targetY:number,label:string,requiredQuestIndex?:number):Portal=>({id,x,y,targetRegion,targetX,targetY,label,...(requiredQuestIndex===undefined?{}:{requiredQuestIndex})});
export const PILTOVER_MAPS:Record<PiltoverRegion,RegionDef>={
 piltover_harbor:{
  ...base('piltover_harbor','Cảng Nhật Tiến','Piltover · Cầu tàu và kho vận',3300,715,'#315d83','#d6c8a4','#b4e7ec'),
  platforms:[solid(0,715,530,'wood'),solid(530,780,640,'wood'),solid(1170,700,620,'stone'),solid(1790,620,420,'stone'),solid(2210,710,1090,'stone'),ledge(210,565,245,'wood'),ledge(720,635,250,'wood'),ledge(1440,545,260,'wood'),ledge(2460,530,240,'wood')],
  portals:[portal('pilt_back',65,715,'ixtal_ixaocan',3060,720,'Ixaocan'),portal('pilt_academy',3190,710,'piltover_academy',125,710,'Đại Lộ Học Viện',18)],
  spawns:[enemy('piltover_patrol_warden',350,715,180,480),enemy('piltover_patrol_warden',750,780,570,1100),enemy('piltover_assembly_bot',1510,700,1200,1720),enemy('piltover_patrol_warden',1900,620,1840,2160),enemy('piltover_evolution_turret',2520,530,2520,2520),enemy('piltover_patrol_warden',2750,710,2260,3080),enemy('piltover_assembly_bot',3070,710,2860,3160)],
 },
 piltover_academy:{
  ...base('piltover_academy','Đại Lộ Học Viện','Piltover · Thang nâng và mái nhà',3420,710,'#496c8d','#f4d7a2','#c2edff'),
  platforms:[solid(0,710,570),solid(570,640,490),solid(1060,750,640),solid(1700,690,550),solid(2250,610,520),solid(2770,705,650),ledge(300,530,245),ledge(1100,445,520),ledge(1620,520,410),ledge(2040,480,225),ledge(2570,440,235)],
  portals:[portal('academy_back',65,710,'piltover_harbor',3100,710,'Cảng Nhật Tiến'),portal('academy_workshop',3310,705,'piltover_hextech',125,735,'Xưởng Hextech',19)],
  spawns:[enemy('piltover_assembly_bot',410,710,200,540),enemy('piltover_assembly_bot',840,640,600,1010),enemy('piltover_evolution_turret',1500,445,1500,1500),enemy('piltover_assembly_bot',1890,690,1760,2180),enemy('piltover_plaza_guardian',2470,610,2290,2730),enemy('piltover_assembly_bot',3040,705,2830,3280),enemy('piltover_assembly_bot',1400,750,1110,1650)],
 },
 piltover_hextech:{
  ...base('piltover_hextech','Xưởng Hextech','Piltover · Khôi phục lưới điện',3200,735,'#1c3148','#8198b1','#8be9fe'),
  platforms:[solid(0,735,650),solid(650,805,430),solid(1080,735,680),solid(1760,665,750),solid(2510,740,690),ledge(1120,625,190),ledge(1260,525,310),ledge(1780,490,250),ledge(2630,570,280)],
  portals:[portal('workshop_back',65,735,'piltover_academy',3220,705,'Đại Lộ Học Viện'),portal('workshop_council',3090,740,'piltover_council',125,720,'Tháp Hội Đồng',20)],
  spawns:[enemy('piltover_evolution_turret',280,735,280,280),enemy('piltover_assembly_bot',830,805,680,1040),enemy('piltover_plaza_guardian',1450,735,1090,1720),enemy('piltover_evolution_turret',1510,525,1510,1510),enemy('piltover_assembly_bot',1950,665,1800,2200),enemy('piltover_plaza_guardian',2320,665,2220,2480),enemy('piltover_evolution_turret',2830,570,2830,2830)],
 },
 piltover_council:{
  ...base('piltover_council','Tháp Hội Đồng','Piltover · Sân thượng Rồng Công Nghệ',3500,720,'#213d64','#a8c8d7','#a2edff'),
  platforms:[solid(0,720,580),solid(580,640,520),solid(1100,560,520),solid(1620,650,500),solid(2120,720,1380),ledge(220,545,250),ledge(870,485,150),ledge(1770,485,250),ledge(2280,540,240),ledge(3140,530,240)],
  portals:[portal('council_back',65,720,'piltover_hextech',3000,740,'Xưởng Hextech'),portal('council_zaun',3390,720,'zaun_sump',125,730,'Hầm Cống Sương Độc',21)],
  spawns:[enemy('piltover_patrol_warden',350,720,180,550),enemy('piltover_plaza_guardian',850,640,610,1070),enemy('piltover_evolution_turret',1340,560,1340,1340),enemy('piltover_plaza_guardian',1820,650,1650,2080),enemy('piltover_evolution_turret',2350,540,2350,2350),enemy('boss_hextech_drake',2930,720,2480,3290,200)],
 },
};
export const PILTOVER_QUESTS:QuestDef[]=[
 {id:'q_piltover_harbor',title:'Cửa Ngõ Thành Tiến Bộ',description:'Theo con đường thương mại từ Noxus tới bến cảng, dẹp 4 Cảnh Binh Tuần Tra đang chắn đường.',regionHint:'Cảng Nhật Tiến',targetRegion:'piltover_harbor',targetEnemyKind:'piltover_patrol_warden',targetCount:4,rewardGold:1900,rewardExp:1250,unlocksRegion:'piltover_academy'},
 {id:'q_piltover_academy',title:'Đại Lộ Bất Ổn',description:'Các Robot Lắp Ráp bị quá tải; hạ 4 robot. Dùng thang nâng để lên mái học viện hoặc đi vòng bên dưới.',regionHint:'Đại Lộ Học Viện',targetRegion:'piltover_academy',targetEnemyKind:'piltover_assembly_bot',targetCount:4,rewardGold:2300,rewardExp:1450,unlocksRegion:'piltover_hextech'},
 {id:PILTOVER_POWER_QUEST,title:'Khôi Phục Lưới Điện',description:'Bật ba bộ phận của hệ thống Hextech tại các tầng khác nhau, theo bất kỳ thứ tự nào. Mỗi bộ phận chỉ tính một lần.',regionHint:'Xưởng Hextech',targetRegion:'piltover_hextech',targetCount:3,rewardGold:2600,rewardExp:1900,unlocksRegion:'piltover_council'},
 {id:'q_piltover_drake',title:'Sấm Sét Trên Thành Phố',description:'Đối đầu Rồng Công Nghệ trên sân thượng: né nhịp phóng điện, chú ý khi rồng xuống nửa máu.',regionHint:'Tháp Hội Đồng',targetRegion:'piltover_council',targetEnemyKind:'boss_hextech_drake',targetCount:1,rewardGold:4200,rewardExp:2700,unlocksRegion:'zaun_sump'},
];
