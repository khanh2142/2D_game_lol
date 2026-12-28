import {HEXTECH_ANOMALY_COST_LABEL} from './piltoverHextech';
import type {RegionDef,RegionId,RestHubId,Platform} from '../types';
/** Each border camp sits before the next land, not inside a hostile map.
 * Reuses terrain art and shop roles; every land has its own champion NPC cast. */
export const REST_HUBS=[
 {id:'rest_noxus',previous:'ionia_border_gate',next:'noxus_bastion',name:'Trạm Biên Giới Noxus',guide:'Người dẫn đường Noxus',level:16,point:{x:39.5,y:30.5},style:'stone'},
 {id:'rest_piltover',previous:'noxus_bastion',next:'piltover_harbor',name:'Bến Nghỉ Nhật Tiến',guide:'Hướng dẫn viên Piltover',level:21,point:{x:55.2,y:44.3},style:'wood'},
 {id:'rest_zaun',previous:'piltover_council',next:'zaun_sump',name:'Trạm An Toàn Zaun',guide:'Người dẫn đường Zaun',level:43,point:{x:46.9,y:48.5},style:'iron'},
 {id:'rest_bilgewater',previous:'zaun_chemtech',next:'bilgewater_harbor',name:'Bến Tàu Tự Do',guide:'Thuyền trưởng dẫn đường',level:69,point:{x:61.7,y:56.6},style:'wood'},
 {id:'rest_isles',previous:'bilgewater_strait',next:'isles_shore',name:'Trại Canh Sương Đen',guide:'Người gác sương',level:93,point:{x:72.2,y:74.7},style:'stone'},
 {id:'rest_ixtal',previous:'isles_sanctum',next:'ixtal_mistwood',name:'Làng Ven Rừng Ixtal',guide:'Người giữ rừng',level:117,point:{x:56.2,y:63.5},style:'moss'},
 {id:'rest_void',previous:'ixtal_ixaocan',next:'void_icathia',name:'Trại Tiền Tuyến Icathia',guide:'Trinh sát Icathia',level:141,point:{x:51.0,y:82.4},style:'stone'},
 {id:'rest_shurima',previous:'void_rift',next:'shurima_ruins',name:'Ốc Đảo Shurima',guide:'Người dẫn đoàn lữ hành',level:165,point:{x:44.2,y:69.0},style:'sandstone'},
 {id:'rest_demacia',previous:'shurima_ruins',next:'demacia_fields',name:'Làng Ven Thành Demacia',guide:'Người gác đường Demacia',level:177,point:{x:18.5,y:33.8},style:'stone'},
 {id:'rest_freljord',previous:'demacia_capital',next:'freljord_tundra',name:'Trại Lửa Avarosan',guide:'Người dẫn đường Avarosan',level:201,point:{x:16.2,y:18.5},style:'wood'},
 {id:'rest_targon',previous:'freljord_fortress',next:'targon_rakkor',name:'Làng Chân Núi Targon',guide:'Người dẫn đường Rakkor',level:225,point:{x:30.5,y:71.8},style:'stone'},
] as const satisfies readonly {id:RestHubId;previous:RegionId;next:RegionId;name:string;guide:string;level:number;point:{x:number;y:number};style:Platform['style']}[];
export const REST_HUB_IDS=REST_HUBS.map(h=>h.id);
export const restHubForRegion=(id:RegionId)=>REST_HUBS.find(h=>h.id===id);
export const isRestHub=(id:unknown):id is RestHubId=>typeof id==='string'&&(REST_HUB_IDS as readonly string[]).includes(id);
export const isMerchantHub=(id:RegionId)=>id==='ionia_village'||isRestHub(id);
export const restHubLevels=Object.fromEntries(REST_HUBS.map(h=>[h.id,h.level])) as Record<RestHubId,number>;
export const restHubCombatLevels=Object.fromEntries(REST_HUBS.map(h=>[h.id,[h.level,h.level,h.level] as const])) as Record<RestHubId,readonly [number,number,number]>;
// Roles keep stable IDs; each equipment item declares its unique regional shop.
export const REST_NPC_ROSTERS={
 rest_noxus:['Draven','LeBlanc','Sion','Talon','Swain'],
 rest_piltover:['Camille','Heimerdinger','Vi','Jayce','Caitlyn'],
 rest_zaun:['Twitch','Viktor','Blitzcrank','Zeri','Ekko'],
 rest_bilgewater:['Gangplank','Twisted Fate','Illaoi','Graves','Miss Fortune'],
 rest_isles:['Maokai','Karthus','Yorick','Kalista','Gwen'],
 rest_ixtal:['Zyra','Neeko','Milio','Rengar','Nidalee'],
 rest_void:['Zilean','Kassadin','Jax','Taliyah','Kai’Sa'],
 rest_shurima:['Akshan','Amumu','Rammus','Sivir','Nasus'],
 rest_demacia:['Quinn','Lux','Poppy','Fiora','Jarvan IV'],
 rest_freljord:['Udyr','Anivia','Braum','Tryndamere','Ashe'],
 rest_targon:['Taric','Diana','Leona','Pantheon','Soraka'],
} as const satisfies Record<RestHubId,readonly [string,string,string,string,string]>;
export const REST_NPC_SLOTS=['merchant_hayun','merchant_arelia','merchant_shen','merchant_irelia','rest_guide'] as const;
export const REST_NPC_CELL_W=192;
export const REST_NPC_CELL_H=256;
export const restNpcAtlasSrc=(id:RestHubId)=>'/assets/terrain/painted/npc-'+id.slice(5)+'.webp';
export const REST_GUIDE_IMAGE='/assets/terrain/painted/rest-guide.webp';
export const REST_CAMP_IMAGE='/assets/terrain/painted/rest-camp.webp';
export const REST_HUB_WIDTH=1600;
export const REST_HUB_GROUND=720;
export const REST_HUB_GUIDE_X=1260;
export const REST_HUB_DUMMY_X=1390;
export function createRestHub(h:typeof REST_HUBS[number],next:RegionDef):RegionDef{
 const y=REST_HUB_GROUND;const names=REST_NPC_ROSTERS[h.id];
 return {id:h.id,name:h.name,subtitle:'Khu An Toàn · Trạm nghỉ',bgImage:next.bgImage,width:REST_HUB_WIDTH,height:1000,groundY:y,ambientColor:next.ambientColor,skyTop:next.skyTop,skyBottom:next.skyBottom,particleType:next.particleType,isSafeZone:true,spawnX:150,spawnY:y,
  platforms:[{x:0,y,w:REST_HUB_WIDTH,h:280,style:h.style}],
  portals:[],spawns:[{kind:'dummy',x:REST_HUB_DUMMY_X,y,patrolMinX:REST_HUB_DUMMY_X,patrolMaxX:REST_HUB_DUMMY_X,respawnSec:2}],npcs:[
    {id:'merchant_hayun',name:names[0],title:'Giày & cổ vật',x:280,y,dialog:'Ta phụ trách giày và cổ vật ở vùng này. Kho hàng địa phương có thể bổ sung sau.'},
    {id:'merchant_arelia',name:names[1],title:h.id==='rest_zaun'?'Chế tạo Arcane & bình hồi phục':h.id==='rest_piltover'?'Chế tạo Hextech & bình hồi phục':'Bình hồi phục & phép thuật',x:520,y,dialog:h.id==='rest_zaun'?`Hãy mang tới ta ${HEXTECH_ANOMALY_COST_LABEL} Lõi Hextech thu thập từ Piltover. Ta có thể chuyển hóa thành một Arcane Orb, hoặc dùng Orb chế tạo trang bị Arcane.`:h.id==='rest_piltover'?'Mang Lõi Hextech từ Piltover đến đây. Ta sẽ chế tạo trang bị Hextech; mỗi lúc chỉ đeo một món.':'Nghỉ ngơi đi. Ta có bình hồi phục cho chuyến đi; trang bị phép sẽ theo kho hàng địa phương.'},
    {id:'merchant_shen',name:names[2],title:'Trang bị phòng thủ',x:760,y,dialog:'Ta phụ trách trang bị phòng thủ của vùng này. Ngươi cũng có thể bán lại đồ cũ.'},
    {id:'merchant_irelia',name:names[3],title:'Trang bị tấn công',x:1000,y,dialog:'Ta phụ trách trang bị tấn công của vùng này. Ngươi cũng có thể bán lại đồ cũ.'},
    {id:'rest_guide',name:names[4],title:'Nhiệm vụ chính · '+h.guide,x:REST_HUB_GUIDE_X,y,dialog:'Đã tới trạm an toàn. Nhận nhiệm vụ trước khi lên đường.'}
  ].filter(n=>h.id!=='rest_zaun'||n.id==='merchant_arelia'||n.id==='rest_guide') as RegionDef['npcs']};
}
