import type { NpcId, PlayerSaveData } from '../types';
import { IONIA_GEAR, UPGRADED_BOOTS, type IoniaGear } from './ioniaGear';

export const STARTER_QUEST_GOLD = 100;
export const STARTER_QUEST_EXP = 100;
export const DORAN_STARTER_QUEST_ID = 'q_starter_doran';
export const DORAN_STARTER_ITEMS = ['doranBlade','doranRing','doran'] as const satisfies readonly IoniaGear[];
const LEGACY_DORAN_IDS = new Set(['q_starter_karma','q_starter_shen','q_starter_irelia']);

interface StarterQuestDef {
  id:string;
  npcs:readonly NpcId[];
  giver:string;
  items:readonly IoniaGear[];
  title:string;
  guide:string;
}
export const STARTER_QUESTS = [
  { id: 'q_starter_hayun', npcs: ['merchant_hayun'], giver: 'Kennen', items: ['boots'], title: 'Bước chân tân thủ', guide: 'Giày thường giúp ngươi di chuyển nhanh hơn; chỉ dùng một ô Giày.' },
  { id: DORAN_STARTER_QUEST_ID, npcs: ['merchant_arelia','merchant_shen','merchant_irelia'], giver: 'Karma / Shen / Irelia', items: DORAN_STARTER_ITEMS, title: 'Trang bị khởi hành', guide: 'Chọn một món Starter phù hợp với tướng của ngươi.' },
] as const satisfies readonly StarterQuestDef[];

export type StarterQuest = typeof STARTER_QUESTS[number];
export type StarterQuestId = StarterQuest['id'];
/** Legacy Doran quests were separate; any one previously earned reward completes
 * the new shared objective. Convert both pending and completed IDs, never repay. */
export function canonicalStarterQuestId(value:string):string{
  return LEGACY_DORAN_IDS.has(value)?DORAN_STARTER_QUEST_ID:value;
}
export function cleanStarterQuestIds(value: unknown): StarterQuestId[] {
  if(!Array.isArray(value)) return [];
  const ids=new Set(value.filter((id):id is string=>typeof id==='string').map(canonicalStarterQuestId));
  return STARTER_QUESTS.map(q=>q.id).filter(id=>ids.has(id));
}
export const starterQuestForNpc=(npc: NpcId)=>STARTER_QUESTS.find(q=>(q.npcs as readonly NpcId[]).includes(npc));
export const starterQuestForItem=(item:IoniaGear)=>STARTER_QUESTS.find(q=>(q.items as readonly IoniaGear[]).includes(item))
  ?? (UPGRADED_BOOTS.includes(item as typeof UPGRADED_BOOTS[number])?STARTER_QUESTS[0]:undefined);
type State=Pick<PlayerSaveData,'questAcceptedIds'|'starterQuestCompletedIds'|'ioniaGear'|'ioniaGearStored'>;
export function starterQuestDone(s:Pick<State,'starterQuestCompletedIds'>,q:StarterQuest):boolean {
  return cleanStarterQuestIds(s.starterQuestCompletedIds).includes(q.id);
}
export function ownsStarterQuestItem(s:State,q:StarterQuest):boolean {
  const owns=(id:IoniaGear)=>s.ioniaGear?.[id]===true||s.ioniaGearStored?.[id]===true;
  // Existing players with upgraded footwear already know how to use the shoe slot.
  return q.items.some(owns)||(q.id==='q_starter_hayun'&&UPGRADED_BOOTS.some(owns));
}
export function starterQuestInstruction(q:StarterQuest):string {
  if(q.id===DORAN_STARTER_QUEST_ID)return `${q.guide} Mở cửa hàng và mua 1 trong 3: Kiếm Doran tại Irelia (công kích/hút máu), Nhẫn Doran tại Karma (sức mạnh phép/hồi Mana), hoặc Khiên Doran tại Shen (phòng thủ). Mỗi món 450 vàng, cấp 3+. Không cần mua hai món còn lại. Thưởng một lần: ${STARTER_QUEST_GOLD} vàng + ${STARTER_QUEST_EXP} EXP.`;
  const gear=IONIA_GEAR.boots;
  return `${q.guide} Mở cửa hàng và mua ${gear.title} (${gear.cost} vàng, cấp ${gear.minLevel}+). Thưởng: ${STARTER_QUEST_GOLD} vàng + ${STARTER_QUEST_EXP} EXP.`;
}
export function starterQuestDialogue(s:State,npc:NpcId):string|undefined {
  const q=starterQuestForNpc(npc);
  if(!q)return;
  if(starterQuestDone(s,q))return `Ngươi đã hoàn thành nhiệm vụ ${q.title}. Hãy mở cửa hàng nếu cần thêm trang bị.`;
  if(cleanStarterQuestIds(s.questAcceptedIds).includes(q.id))return starterQuestInstruction(q);
}
