import {TARGON_STARDUST_REQUIRED,hasTargonStarGate,cleanStardust} from '../campaign/targonStardust';
import {isTargonRegion} from '../campaign/targon';
import {RACE_QUEST,FIRST_FINISH_GOLD,FIRST_FINISH_EXP} from './kennenRaceData';
import {SHADOW_QUEST_ID,cleanShadowClues} from './shadowQuestData';
import { canonicalStarterQuestId, cleanStarterQuestIds, STARTER_QUESTS, STARTER_QUEST_EXP, STARTER_QUEST_GOLD, starterQuestInstruction } from './starterQuests';
import type { HudSnapshot, PlayerSaveData, RegionId } from '../types';
import { QUESTS, getCampaignQuestExperience,getCampaignQuestGold } from '../worldData';

export const POTION_QUEST_ID = 'q_karma_first_potions';
export const TRACE_QUEST_ID = 'q_atakhan_trace';
type CompletionState = Pick<PlayerSaveData, 'questIndex' | 'firstPotionGranted' | 'unlockedRegions' | 'bossesDefeated' | 'questCompletionOrder' | 'legacyRouteAccess' | 'legacyMainQuestDone' | 'starterQuestCompletedIds' | 'shadowQuestCompleted' | 'kennenRaceCompleted'>;

/** Reconstruct a route-ordered history for saves which predate the journal.
 * Keep the exact historical order from recorded completions whenever available.
 * The progression flags remain the authority; the journal cannot complete a quest. */
export function getQuestCompletionOrder(save: CompletionState): string[] {
  const completed = save.legacyRouteAccess?QUESTS.filter(q=>save.legacyMainQuestDone?.includes(q.id)).map(q=>q.id):QUESTS.slice(0, Math.max(0, save.questIndex)).map(q => q.id);
  if (save.firstPotionGranted) completed.splice(Math.min(1, completed.length), 0, POTION_QUEST_ID);
  if ((save.legacyRouteAccess?save.legacyMainQuestDone?.includes('q_ionia_boss'):save.questIndex > 2) && save.bossesDefeated.includes('boss_azakana') &&
      (save.unlockedRegions.includes('ionia_wind_temple') || save.unlockedRegions.includes('noxus_bastion'))) {
    const afterYone = completed.indexOf('q_ionia_boss') + 1;
    completed.splice(afterYone, 0, TRACE_QUEST_ID);
  }
  completed.push(...cleanStarterQuestIds(save.starterQuestCompletedIds));
  if(save.shadowQuestCompleted)completed.push(SHADOW_QUEST_ID);
  if(save.kennenRaceCompleted)completed.push(RACE_QUEST);
  const known = new Set(completed);
  const history = Array.isArray(save.questCompletionOrder)
    ? [...new Set(save.questCompletionOrder.map(canonicalStarterQuestId).filter(id => known.has(id)))]
    : [];
  return [...completed.filter(id => !history.includes(id)), ...history];
}

/** Call just before changing the associated progression flag. */
export function recordQuestCompletion(save: PlayerSaveData, id: string): void {
  if(save.legacyRouteAccess&&QUESTS.some(q=>q.id===id)&&!save.legacyMainQuestDone?.includes(id))(save.legacyMainQuestDone??=[]).push(id);
  const history = getQuestCompletionOrder(save);
  save.questCompletionOrder = history.includes(id) ? history : [...history, id];
}

// Automatic objectives are received on entering their area; the two NPC
// quests are only received after the actual interaction. Retain accepted
// IDs when travelling back, but never expose a future main quest.
export const autoQuestRegion:Record<string,RegionId>={
  q_tutorial_wasteland:'wasteland_prologue',
  q_ionia_spirits:'ionia_forest',
  q_ionia_boss:'ionia_forest',
  q_ionia_wind_temple:'ionia_wind_temple',q_ionia_spirit_falls:'ionia_spirit_falls',q_ionia_border_gate:'ionia_border_gate',
  q_noxus_troopers:'noxus_bastion',
  q_noxus_boss:'noxus_bastion',
  q_shurima_final:'shurima_ruins',
  q_targon_rakkor_path:'targon_rakkor',q_targon_solari_trial:'targon_solari',q_targon_moon_seals:'targon_lunari',q_targon_astral_guardian:'targon_summit',
  q_ixtal_mistwood:'ixtal_mistwood',q_ixtal_valley:'ixtal_elemental_valley',q_ixtal_axiom:'ixtal_axiom_ruins',q_ixtal_axiarch:'ixtal_ixaocan',
  q_piltover_harbor:'piltover_harbor',q_piltover_academy:'piltover_academy',q_piltover_power:'piltover_hextech',q_piltover_drake:'piltover_council',
  q_zaun_sump:'zaun_sump',q_zaun_industrial:'zaun_industrial',q_zaun_vents:'zaun_market',q_zaun_drake:'zaun_chemtech',
};
type AcceptanceState=Pick<PlayerSaveData,'questIndex'|'questKills'|'firstPotionGranted'|'questAcceptedIds'|'templeQuestAccepted'|'borderQuestAccepted'|'starterQuestCompletedIds'|'shadowQuestAccepted'|'shadowQuestCompleted'|'shadowQuestGuided'|'shadowClues'|'kennenRaceAccepted'|'kennenRaceCompleted'|'kennenRaceWon'|'kennenRaceBestMs'> & {
  currentRegion?:RegionId;regionId?:RegionId;
};
export function getQuestAcceptedIds(s:AcceptanceState):string[]{
  const region=s.currentRegion??s.regionId;
  const current=QUESTS[s.questIndex]?.id;
  const stored=Array.isArray(s.questAcceptedIds)?s.questAcceptedIds:[];
  const accepted:string[]=[];
  if(current){
    const explicit=current==='q_ionia_wind_temple'?s.templeQuestAccepted
      :current==='q_ionia_border_gate'?s.borderQuestAccepted:undefined;
    const isNpc=current==='q_ionia_wind_temple'||current==='q_ionia_border_gate';
    if(isNpc?explicit:stored.includes(current)||(QUESTS[s.questIndex]?.targetRegion??autoQuestRegion[current])===region||s.questKills>0)accepted.push(current);
  }
  // The village arrival banner automatically assigns the Poro objective.
  if(!s.firstPotionGranted&&(region==='ionia_village'||stored.includes(POTION_QUEST_ID)))accepted.push(POTION_QUEST_ID);
  const done=new Set(cleanStarterQuestIds(s.starterQuestCompletedIds));
  accepted.push(...cleanStarterQuestIds(stored).filter(id=>!done.has(id)));
  if(s.shadowQuestAccepted&&!s.shadowQuestCompleted)accepted.push(SHADOW_QUEST_ID);
  if(s.kennenRaceAccepted&&!s.kennenRaceCompleted)accepted.push(RACE_QUEST);
  return accepted;
}
export function recordQuestAcceptance(save:PlayerSaveData):void {
  save.questAcceptedIds=getQuestAcceptedIds(save);
}

type JournalState = Pick<HudSnapshot, 'questIndex' | 'questKills' | 'firstPotionGranted' | 'unlockedRegions' | 'bossesDefeated' | 'questCompletionOrder' | 'legacyRouteAccess' | 'legacyMainQuestDone' | 'atakhanTracePending' | 'stardust' | 'targonStarGateOpened'> & AcceptanceState;
export interface QuestJournalEntry {
  id: string;
  title: string;
  description: string;
  regionHint: string;
  giver?: string;
  rewardGold?: number;
  rewardExp?: number;
  rewardItem?: string;
  status: 'done' | 'active' | 'locked';
  progress?: string;
  routeOrder: number;
}

export function buildQuestJournal(hud: JournalState): { pending: QuestJournalEntry[]; completed: QuestJournalEntry[] } {
  const history = getQuestCompletionOrder(hud);
  const accepted=new Set(getQuestAcceptedIds(hud));
  const entries: QuestJournalEntry[] = QUESTS.map((q, idx) => ({
    ...q, rewardGold:getCampaignQuestGold(q,q.targetRegion??autoQuestRegion[q.id]), rewardExp:getCampaignQuestExperience(q,q.targetRegion??autoQuestRegion[q.id]), title: `${idx + 1}. ${q.title}`, routeOrder: idx * 10,
    status: (hud.legacyRouteAccess?hud.legacyMainQuestDone?.includes(q.id):idx<hud.questIndex) ? 'done' : idx === hud.questIndex ? 'active' : 'locked',
    progress: idx === hud.questIndex ? `${Math.min(hud.questKills, q.targetCount)}/${q.targetCount}` : undefined,
  })).filter(q=>q.status==='done'||accepted.has(q.id)) as QuestJournalEntry[];
  const finalTargonIndex=QUESTS.findIndex(q=>q.id==='q_targon_astral_guardian');
  const onTargonRoute=(hud.regionId!==undefined&&isTargonRegion(hud.regionId))||finalTargonIndex===hud.questIndex;
  if(!hasTargonStarGate(hud)&&onTargonRoute&&finalTargonIndex>=0){
   entries.push({id:'q_targon_stardust_gate',title:'Phong Ấn Thiên Giới',description:`Nhặt Bụi Sao rơi ngẫu nhiên từ quái và boss Targon. Dâng ${TARGON_STARDUST_REQUIRED} ở cổng Hẻm Trăng Lunari để mở đường lên Đỉnh Targon vĩnh viễn.`,regionHint:'Targon · Hẻm Trăng Lunari',routeOrder:finalTargonIndex*10-1,status:'active',progress:`${Math.min(cleanStardust(hud.stardust),TARGON_STARDUST_REQUIRED)}/${TARGON_STARDUST_REQUIRED}`});
  }
  if(hud.firstPotionGranted||accepted.has(POTION_QUEST_ID)) entries.push({
    id: POTION_QUEST_ID, title: 'Nhiệm vụ phụ · Gặp Karma nhận 2 Bình máu Poro',
    description:'Nói chuyện với Karma tại Làng Cổ Ionia để nhận 2 Bình máu Poro miễn phí.',
    regionHint: 'Làng Cổ Ionia', rewardItem: '+2 Bình máu Poro', routeOrder: 5,
    status: hud.firstPotionGranted ? 'done' : 'active',
  });
  const starterDone=new Set(cleanStarterQuestIds(hud.starterQuestCompletedIds));
  for(const [index,q] of STARTER_QUESTS.entries())if(starterDone.has(q.id)||accepted.has(q.id)){
    entries.push({id:q.id,title:'Nhiệm vụ phụ · '+q.title,description:starterQuestInstruction(q),
      regionHint:'Làng Cổ Ionia',giver:q.giver,rewardGold:STARTER_QUEST_GOLD,rewardExp:STARTER_QUEST_EXP,
      routeOrder:6+index,status:starterDone.has(q.id)?'done':'active',progress:starterDone.has(q.id)?undefined:'0/1'});
  }
  if(hud.kennenRaceAccepted||hud.kennenRaceCompleted) entries.push({id:RACE_QUEST,title:"Nhiệm vụ phụ · Đường Đua Lôi Ảnh",giver:"Kennen",regionHint:"Làng Cổ Ionia",description:"Hoàn thành một lượt đua với Kennen; thắng nhận thưởng riêng một lần, có thể thử lại miễn phí.",rewardGold:FIRST_FINISH_GOLD,rewardExp:FIRST_FINISH_EXP,routeOrder:66,status:hud.kennenRaceCompleted?"done":"active",progress:hud.kennenRaceCompleted?undefined:"0/1"});
  if(hud.shadowQuestAccepted||hud.shadowQuestCompleted){
    const n=cleanShadowClues(hud.shadowClues).length;
    entries.push({id:SHADOW_QUEST_ID,title:'Nhiệm vụ phụ · Dấu Vết Hội Bóng Tối',giver:'Shen',regionHint:n<10?'Ionia → đầu Noxus':'Phế Tích Hội Bóng Tối',
      description:hud.shadowQuestCompleted?'Shen đã cứu ngươi khỏi Zed.':n<10?'Tìm đủ mười phi tiêu lạ trên đường từ làng Ionia tới Noxus.':hud.shadowQuestGuided?'Tìm cửa kín đầu Pháo Đài Noxus, điều tra phế tích.':'Trở lại gặp Shen để tìm lối vào phế tích.',
      progress:hud.shadowQuestCompleted?undefined:`${n}/10`,routeOrder:65,status:hud.shadowQuestCompleted?'done':'active'});
  }
  if (hud.atakhanTracePending || history.includes(TRACE_QUEST_ID)) entries.push({
    id: TRACE_QUEST_ID, title: 'Dấu vết của Atakhan',
    description:'Theo dấu về phía đông Rừng Linh Hồn.', regionHint:'Rừng Linh Hồn Ionia',
    routeOrder: 25, status: hud.atakhanTracePending ? 'active' : 'done',
  });
  // Current objectives (including prerequisite side quests) precede future ones.
  const pending = entries.filter(q => q.status === 'active').sort((a,b)=>
    Number(a.status !== 'active') - Number(b.status !== 'active') || a.routeOrder - b.routeOrder);
  const completed = entries.filter(q => q.status === 'done').sort((a,b)=>
    history.indexOf(b.id) - history.indexOf(a.id) || b.routeOrder - a.routeOrder);
  return { pending, completed };
}
