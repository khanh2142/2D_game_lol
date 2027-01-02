import {ZAAHEN_MAX_STACKS,ZAAHEN_Q_WINDOW,ZAAHEN_STACK_WINDOW,ZAAHEN_REVIVE_CD} from '../game/champions/zaahenCombat';
import {YUNARA_MAX_STACKS} from '../game/champions/yunaraVisual';
import {getGearDescription,getQuickItemSlots} from '../game/systems/ioniaGear';
import {activeHextech,isManualHextech,isHextechItem,type HextechItem} from '../game/systems/hextechItemRules';
import {HEXTECH_CORE_ICON,showHextechWallet} from '../game/campaign/piltoverHextech';
import {STARDUST_ICON,TARGON_STARDUST_REQUIRED} from '../game/campaign/targonStardust';
import {isTargonRegion} from '../game/campaign/targon';
import { itemPotionTier, PotionTierFrame, hasPotionTierFrame } from './PotionTierFrame';
import {itemRarity,itemBorderClass} from '../game/systems/bagItems';
import { ZED_ICONS } from '../game/champions/zedAssets';
import {buildQuestJournal} from '../game/systems/questJournal';
import { BOOT_PROC_SECONDS } from '../game/systems/bootEffects';
import { HELMET_HOLD_SECONDS, HELMET_DECAY_SECONDS } from '../game/systems/doranHelmet';
import { Q3_STUN_DURATION } from '../game/systems/combat';
import { IONIA_GEAR, equippedGearIds, isIoniaGearEquipped, type IoniaGear, sanitizeDarkSealStacks, DARK_SEAL_MAX_STACKS, sanitizeMejaiStacks, MEJAI_MAX_STACKS } from '../game/systems/ioniaGear';
import { GameVersionLabel } from './GameVersionLabel';
import { MANA_POTION_ICON_SRC, sanitizeManaPotionPercent, MANA_POTION_SECONDS } from '../game/systems/bagItems';
import { SkillResourceCost, type SkillResourceCostValue } from './SkillResourceCost';
import { championSkillCost, usesDevFreeSkillResource, RESOURCE_STYLE, resourceStyle, type ResourceMeter } from '../game/systems/combatResource';
import type { CombatSkill } from '../game/types';
import { SHEN_R_CHANNEL_SECONDS, SHEN_E_TAUNT_SECONDS } from '../game/champions/shenKit';
import { TAUNT_ICON } from '../game/systems/shenTauntVisual';
import { IRELIA_PASSIVE_SECONDS } from '../game/champions/ireliaPassive';
import { AIRBORNE_ICON, STUN_ICON } from '../game/systems/stunBirds';
import { Droplet, Link2, Map as MapIcon, Pause, ScrollText, RotateCcw } from 'lucide-react';
import React, { useRef } from 'react';
import { HudSnapshot } from '../game/types';
import {
  CHAMPION_NAMES, CHAMPION_PASSIVES, CHAMPION_PORTRAITS, KARMA_ICONS,YUNARA_ICONS,XIN_ICONS,ZAAHEN_ICONS, LAST_BREATH_ICON_SRC, PORO_POTION_ICON_SRC, IRELIA_ICONS, SHEN_ICONS,
  SWEEPING_BLADE,
} from '../game/worldData';
import { ALLY_CHAMPION_SKILLS, IRELIA_W_MAX_HOLD, SHEN_Q_EMPOWER_STACKS, isPlayableIonianAlly } from '../game/champions/ioniaAlliesCombat';
import { YONE_ASSETS, YONE_RECALL_MAX_DURATION, YONE_SPIRIT_DURATION } from '../game/yone';
import { YONE_W_SHIELD_DURATION } from '../game/champions/yoneWShield';
import { KARMA_MANTRA_MAX_STACKS } from '../game/champions/karmaPassive';
import { MobileMovePad, useShowTouchControls, WildRiftCombatCluster } from './MobileControls';

const STATUS_EFFECT_ITEMS=new Set<IoniaGear>(['sterak','mercurial','ruinedKing','shojin','shieldbow','collector','statikkShiv','eclipseReworked','bloodthirster','blackCleaver','phage','arcaneHand','arcaneOri','hextechGunblade','hextechGlp','hextechRevolver','hextechProtobelt','hextechAlternator','jaksho','unendingDespair','bamisCinder','sunfireAegis','deadMansPlate','brambleVest','thornmail','doran','doranRing','doranHelmet','scythe','darkSeal','mejai','bootsGlutton','bootsInsight','bootsImmortal','bootsSilver','recurveBow','scoutSlingshot','twilightBow','krakenSlayer','nashorsTooth','witsEnd','guinsoo']);
export const hasStatusEffect=(id:IoniaGear)=>STATUS_EFFECT_ITEMS.has(id);
/** Lower-tier copies with the same passive remain equipped but do not duplicate HUD status. */
export function statusEffectGearIds(ids:readonly IoniaGear[],vowDebtRemaining=0,deathDanceDebtRemaining=0):IoniaGear[]{
 const items=ids.filter(id=>hasStatusEffect(id)&&!(id==='scythe'&&ids.includes('collector'))&&!(id==='bamisCinder'&&ids.includes('sunfireAegis'))&&!(id==='brambleVest'&&ids.includes('thornmail')));
 // Vow is an item status, visible only while debt exists (even after unequipping).
 if(vowDebtRemaining>0)items.push('knightsVow');
 if(deathDanceDebtRemaining>0)items.push('deathDance');
 return items;
}
const NPC_PROMPT_BUTTON = "pointer-events-auto min-h-11 border border-amber-400/80 bg-[#090f1c]/95 px-4 py-2 text-center text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/20 cursor-pointer";
const YASUO_Q3_ICON = '/assets/aistudio/image_748dc827.png';
const YONE_Q3_ICON = `${YONE_ASSETS}/q3.png`;

interface GameHudProps {
  hud: HudSnapshot;
  onPause: () => void;
  onExitRace?:()=>void;
  onOpenMap: () => void;
  onOpenStats: () => void;
  onInspectOpponent?: (uid:number) => void;
  onOpenQuestLog: () => void;
  onOpenNearbyShop: () => void;
  onTriggerSkill: (skill: 'Q' | 'W' | 'E' | 'R' | 'HP' | 'MP' | 'INTERACT') => void;
  onCycleTarget?: () => void;
  onActivateQuickItem?:(index:number)=>void;
  onTouchKey: (code: string, down: boolean) => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  onPause,
  onExitRace,
  onOpenMap,
  onOpenStats,
  onInspectOpponent,
  onOpenQuestLog,
  onOpenNearbyShop,
  onTriggerSkill,
  onCycleTarget,
  onActivateQuickItem,
  onTouchKey,
}) => {
  const mantraStacks = hud.champion === 'karma' ? hud.allyChampion?.karmaMantraStacks ?? 0 : 0;
  const shenRRemaining = hud.champion === 'shen' ? hud.allyChampion?.shenRRemaining ?? 0 : 0;
  const ireliaWRemaining = hud.champion === 'irelia' ? hud.allyChampion?.ireliaWHoldRemaining ?? 0 : 0;
  const mantraActive = mantraStacks >= KARMA_MANTRA_MAX_STACKS;
  const isYone = hud.champion === 'yone';
  const q3Icon = isYone ? YONE_Q3_ICON : YASUO_Q3_ICON;
  const q3Seconds = (hud.champion === 'yasuo' || isYone) && hud.qStacks >= 2 && hud.qStackTimer > 0
    ? getStatusSeconds(hud.qStackTimer)
    : 0;
  const allyChamp = isPlayableIonianAlly(hud.champion) ? hud.champion : null;
  const portraitRingColor = allyChamp
    ? ALLY_CHAMPION_SKILLS[allyChamp].accent
    : isYone ? '#fb7185' : '#2dd4bf';
  const spiritActive = hud.yoneSpiritTimer !== null;
  const recallActive = hud.yoneRecallTimer !== null;
  const expPct = Math.max(0, Math.min(100, (hud.exp / Math.max(1, hud.expToNext)) * 100));
  const statusTimer = hud.yoneRecallTimer ?? hud.yoneSpiritTimer;
  const activeBoss = hud.activeBoss;
  const quickSlots=getQuickItemSlots(hud);
  const playerGear = statusEffectGearIds(equippedGearIds(hud.ioniaGear),hud.vowDebtRemaining,hud.deathDanceDebtRemaining);
  const enemyGear=statusEffectGearIds(activeBoss?.devGear??[],activeBoss?.vowDebtRemaining,activeBoss?.deathDanceDebtRemaining);
  const showTouchControls = useShowTouchControls();
  const pendingQuests=buildQuestJournal(hud).pending.length;

  const bossCard = (compact:boolean) => activeBoss && (
            <div key={activeBoss.uid} data-enemy-card={compact ? 'mobile' : 'desktop'} className={`bg-[#090f1c]/92 border border-rose-500/60 px-2 py-1.5 ${compact?'w-full':'w-48 lg:w-64'}`}>
              <div className="mb-1 flex items-center gap-1">
                {activeBoss.inspection&&<button type="button" data-opponent-avatar={activeBoss.uid} aria-label={`Xem thông tin ${activeBoss.name}`} title="Xem thông tin đối thủ" onClick={()=>onInspectOpponent?.(activeBoss.uid)} className="pointer-events-auto relative size-9 shrink-0 overflow-hidden border border-rose-400/70 bg-slate-950 focus-visible:ring-2 focus-visible:ring-teal-400"><img src={activeBoss.inspection.portrait.src} alt="" className={activeBoss.inspection.portrait.strip?'absolute left-0 top-0 h-full w-[200%] max-w-none object-fill':'h-full w-full object-contain'}/></button>}
                <div className="min-w-0 flex-1"><VitalCaption boss label={<>{activeBoss.name}{activeBoss.level !== undefined && <span className="ml-1 text-amber-300">Lv.{activeBoss.level}</span>}</>}
                value={<>{activeBoss.isDummy ? '∞/∞' : `${Math.ceil(activeBoss.hp)}/${Math.ceil(activeBoss.maxHp)}`}{activeBoss.shield+((activeBoss.eclipseShield??0)+(activeBoss.oriShield??0)+(activeBoss.bloodthirsterShield??0)+(activeBoss.shieldbowShield??0))>0 && <span className="ml-1 text-white">+{Math.ceil(activeBoss.shield+((activeBoss.eclipseShield??0)+(activeBoss.oriShield??0)+(activeBoss.bloodthirsterShield??0)+(activeBoss.shieldbowShield??0)))}</span>}</>} /></div></div>
              <HealthBar hp={activeBoss.hp} maxHp={activeBoss.maxHp} shield={activeBoss.shield} itemShield={(activeBoss.eclipseShield??0)+(activeBoss.oriShield??0)+(activeBoss.bloodthirsterShield??0)+(activeBoss.shieldbowShield??0)} executeReady={activeBoss.yoneExecuteReady} infinite={activeBoss.isDummy} />
              {activeBoss.resource && <CombatResourceBar boss champion={activeBoss.champion} resource={activeBoss.resource} />}
              <div data-status-layout="enemy" className="mt-1 flex items-start justify-between gap-1">
              {((activeBoss.shieldReaverRemaining??0)>0 || (activeBoss.cleaverShredRemaining??0)>0 || (activeBoss.grievousRemaining??0)>0 || activeBoss.isDummy || activeBoss.champion || (activeBoss.mpPotionRegen??0)>0 || activeBoss.hpPotionRegenTimer > 0 || activeBoss.shield > 0 ||
                activeBoss.dariusBloodrage || activeBoss.yoneSpiritTimer !== null || activeBoss.markedByETimer > 0 || (activeBoss.tauntRemaining??0)>0 || activeBoss.crowdControl) && (
                <div data-status-effects="enemy" className="grid min-w-0 flex-1 min-h-6 grid-cols-[repeat(auto-fill,1.5rem)] auto-rows-[1.5rem] items-start gap-1" aria-label="Trạng thái kẻ địch">
                  {(activeBoss.shieldReaverRemaining??0)>0&&<ShieldReaverStatus reduction={activeBoss.shieldReaverReduction??0} remaining={activeBoss.shieldReaverRemaining!}/>}
                  {(activeBoss.cleaverShredRemaining??0)>0&&<CleaverShredStatus stacks={activeBoss.cleaverShredStacks??0} remaining={activeBoss.cleaverShredRemaining!}/>}
                  {(activeBoss.grievousRemaining??0)>0&&<GrievousStatus source={activeBoss.grievousSource} remaining={activeBoss.grievousRemaining!}/>}
                  {activeBoss.dariusBloodrage&&<StatusTooltip label="Huyết Nộ" detail="Darius đủ 5 cộng dồn, tăng 25% công vật lý."><span className="relative block h-6 w-6 border border-red-500 text-red-400"><Droplet className="h-full w-full"/></span></StatusTooltip>}
                  {activeBoss.isDummy && (
                    <StatusTooltip label="Bù nhìn bất tử" detail="Máu vô hạn; dùng để luyện đòn đánh và kỹ năng.">
                      <span className="flex h-6 w-6 items-center justify-center border border-amber-600/70 bg-amber-950/80 text-sm font-bold text-amber-300">∞</span>
                    </StatusTooltip>
                  )}
                  {activeBoss.champion && (
                  <PassiveStatus zaahenStacks={activeBoss.zaahenStacks} zaahenStackRemaining={activeBoss.zaahenStackRemaining} xinPassive={activeBoss.xinPassive} karmaStacks={activeBoss.karmaMantraStacks} yunaraStacks={activeBoss.yunaraStacks} champion={activeBoss.champion} cd={activeBoss.passiveCd} maxCd={activeBoss.champion === 'shen' ? 10 : 0} shieldWindow={activeBoss.yoneShieldTimer} shield={activeBoss.shield} />
                  )}
                  {activeBoss.champion==='yunara'&&<YunaraESpeedStatus remaining={activeBoss.yunaraESpeedRemaining??0}/>}
                  {activeBoss.champion==='zaahen'&&<ZaahenReviveStatus remaining={activeBoss.zaahenReviveCd??0} stacks={activeBoss.zaahenStacks??0}/>}
                  {activeBoss.champion==='zaahen'&&(activeBoss.zaahenQRemaining??0)>0&&<ZaahenQStatus phase={activeBoss.zaahenQPhase} remaining={activeBoss.zaahenQRemaining!}/>}
                  {activeBoss.champion==='yasuo'&&(activeBoss.yasuoArmorPenRemaining??0)>0&&<TimedStatusIcon src={LAST_BREATH_ICON_SRC} remaining={activeBoss.yasuoArmorPenRemaining!} maxDuration={5} title="Trăn Trối · Xuyên giáp" description="20% xuyên giáp vật lý." borderClass="border-amber-400" precision={1} skillStatusId="yasuo-r-armor-pen"/>}
                  {activeBoss.champion==='xinzhao'&&(activeBoss.xinRRemaining??0)>0&&<TimedStatusIcon src={XIN_ICONS.r} remaining={activeBoss.xinRRemaining!} maxDuration={4} title="Bán Nguyệt Thương" description="Chặn sát thương từ tướng ngoài vòng." borderClass="border-amber-400"/>}
                  {(activeBoss.mpPotionRegen??0)>0&&<TimedStatusIcon src={MANA_POTION_ICON_SRC} remaining={activeBoss.mpPotionRegen!} maxDuration={6} title="Bình hồi năng lượng" description="Hồi MP trong 6 giây." borderClass="border-sky-500/70"/>}
                  {activeBoss.hpPotionRegenTimer > 0 && (
                    <TimedStatusIcon
                      src={PORO_POTION_ICON_SRC}
                      remaining={activeBoss.hpPotionRegenTimer}
                      maxDuration={activeBoss.hpPotionRegenMaxDuration}
                      title="Bình máu Poro của địch"
                      description="Hồi 8% HP tối đa trong 6 nhịp, mỗi giây một nhịp."
                      borderClass="border-emerald-700"
                    />
                  )}
                  {activeBoss.champion === 'yone' && activeBoss.shield > 0 && (
                    <TimedStatusIcon
                      src={`${YONE_ASSETS}/w.png`}
                      remaining={activeBoss.yoneShieldTimer}
                      maxDuration={2}
                      title="Khiên Yone"
                      description="Hấp thụ sát thương cho đến khi hết hiệu lực."
                      borderClass="border-rose-700"
                    />
                  )}
                  {activeBoss.yoneSpiritTimer !== null && (
                    <TimedStatusIcon
                      src={`${YONE_ASSETS}/e-start.png`}
                      remaining={activeBoss.yoneSpiritTimer}
                      maxDuration={activeBoss.yoneSpiritMaxDuration}
                      title="Yone xuất hồn"
                      description="Yone đang ở dạng linh hồn; hết thời gian sẽ trở về bóng."
                      borderClass="border-rose-700"
                    />
                  )}
                  {activeBoss.champion === 'shen' && (activeBoss.shenRRemaining ?? 0) > 0 && (
                    <TimedStatusIcon src={SHEN_ICONS.r} remaining={activeBoss.shenRRemaining!}
                      maxDuration={activeBoss.shenRMaxDuration??SHEN_R_CHANNEL_SECONDS} title="Shen địch đang vận R"
                      description="Vận sức Nhất Thống để dịch chuyển." borderClass="border-violet-300/80" precision={1} />
                  )}
                  {activeBoss.markedByETimer > 0 && (
                    <TimedStatusIcon
                      src="/assets/aistudio/image_a2c359c0.png"
                      remaining={activeBoss.markedByETimer}
                      maxDuration={SWEEPING_BLADE.markDuration}
                      title="Đang bị Yasuo đánh dấu E"
                      description="Yasuo chưa thể lướt E qua mục tiêu này lần nữa."
                      borderClass="border-amber-600"
                    />
                  )}
                  {(activeBoss.tauntRemaining??0)>0 && <TimedStatusIcon src={TAUNT_ICON} remaining={activeBoss.tauntRemaining!} maxDuration={activeBoss.tauntMaxDuration??SHEN_E_TAUNT_SECONDS} title="Khiêu khích" description="Bị buộc đánh thường vào Shen." borderClass="border-orange-500/70" precision={1} />}
                  {activeBoss.crowdControl === 'stunned' ? (
                    <StatusTooltip
                      label="Choáng"
                      detail={activeBoss.stunRemaining && activeBoss.stunRemaining > 0
                        ? `Kẻ địch không thể hành động. Còn ${getStatusTenths(activeBoss.stunRemaining)} giây.`
                        : 'Kẻ địch bị choáng đến khi chạm đất.'}
                    >
                      <span className="relative block h-6 w-6 overflow-hidden border border-violet-400/80 bg-violet-950">
                        <img src={STUN_ICON} alt="" className="h-full w-full object-contain" />
                        <CooldownClock cd={activeBoss.stunRemaining??0} maxCd={activeBoss.stunMaxDuration??activeBoss.stunRemaining??0} />
                        <StatusCountdownBadge remaining={activeBoss.stunRemaining ?? 0} precision={1} />
                      </span>
                    </StatusTooltip>
                  ) : activeBoss.crowdControl && (
                    <StatusTooltip
                      label={activeBoss.crowdControl === 'airborne' ? 'Hất tung' : 'Treo trên không'}
                      detail={activeBoss.crowdControl === 'airborne' && (activeBoss.airborneRemaining ?? 0) > 0
                        ? `Kẻ địch bị hất tung. Còn ${getStatusTenths(activeBoss.airborneRemaining ?? 0)} giây.`
                        : 'Kẻ địch đang bị khống chế và không thể tự hành động.'}
                    >
                      <span aria-hidden="true" className="relative grid h-6 w-6 place-items-center overflow-hidden border border-cyan-600/70 bg-cyan-950/80 text-cyan-200">
                        {activeBoss.crowdControl === 'airborne' ? (
                          <>
                            <img src={AIRBORNE_ICON} alt="" className="h-full w-full object-contain" />
                            <CooldownClock cd={activeBoss.airborneRemaining??0} maxCd={Q3_STUN_DURATION} />
                            <StatusCountdownBadge remaining={activeBoss.airborneRemaining ?? 0} precision={1} />
                          </>
                        ) : <><Link2 className="h-4 w-4" /><CooldownClock cd={activeBoss.suspendedRemaining??0} maxCd={activeBoss.suspendedMaxDuration??activeBoss.suspendedRemaining??0} /><StatusCountdownBadge remaining={activeBoss.suspendedRemaining??0} precision={1} /></>}
                      </span>
                    </StatusTooltip>
                  )}
                </div>
              )}
                {!!enemyGear.length && <div data-dev-bot-gear="" data-status-items="enemy" aria-label="Trang bị kẻ địch" className={`ml-auto grid shrink-0 justify-items-end gap-1 ${gearGridColumns(enemyGear.length)}`}>
                  {enemyGear.map((id,i)=>id==='arcaneHand'||id==='arcaneOri'?<ArcaneStatus key={id+i} id={id} remaining={id==='arcaneHand'?activeBoss.arcaneHandCooldown??0:(activeBoss.oriCooldown||activeBoss.oriShieldCooldown||0)} max={id==='arcaneHand'?5:activeBoss.oriCooldown?16:8}/>:isHextechItem(id)?<HextechItemStatus key={id+i} id={id} remaining={activeBoss.hextechCooldown??0} max={activeBoss.hextechCooldownMax??20}/>:id==='deathDance'?<VowDebtStatus key={id+i} id={id} debt={activeBoss.deathDanceDebtRemaining!}/>:id==='knightsVow'?<VowDebtStatus key={id+i} debt={activeBoss.vowDebtRemaining!}/>:id==='jaksho'&&activeBoss.adaptiveShellActive?<AdaptiveShellStatus key={id+i}/>:id==='jaksho'&&(activeBoss.adaptiveShellRemaining??0)>0?<TimedStatusIcon key={id+i} src={IONIA_GEAR[id].icon} remaining={activeBoss.adaptiveShellRemaining!} maxDuration={4} title={IONIA_GEAR[id].title} description={'Vỏ Bọc Hư Không · Đang tích tụ'} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>:id==='unendingDespair'&&(activeBoss.despairNext??0)>0?<TimedStatusIcon key={id+i} src={IONIA_GEAR[id].icon} remaining={activeBoss.despairNext!} maxDuration={4} title={IONIA_GEAR[id].title} description={'Đau Đớn · Thời gian đến nhịp kế'} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>:id==='guinsoo'?<GuinsooStatus key={id+i} stacks={activeBoss.guinsoo?.stacks??0} fullHits={activeBoss.guinsoo?.fullHits??0}/>:id==='mercurial'?<MercurialStatus key={id+i} remaining={activeBoss.mercurialRemaining??0} cd={activeBoss.mercurialCooldown??0}/>:id==='ruinedKing'?<RuinedKingStatus key={id+i} hits={activeBoss.ruinedKingHits??0}/>:id==='shojin'?<ShojinStatus key={id+i} remaining={activeBoss.shojinRemaining??0} stackRemaining={activeBoss.shojinDamageRemaining??0} stacks={activeBoss.shojinStacks??0}/>:id==='sterak'?<SterakStatus key={id+i} remaining={activeBoss.sterakRemaining??0} cd={activeBoss.sterakCooldown??0} shield={activeBoss.shieldbowShield??0}/>:id==='shieldbow'?<ShieldbowStatus key={id+i} remaining={activeBoss.shieldbowRemaining??0} cd={activeBoss.shieldbowCooldown??0} shield={activeBoss.shieldbowShield??0}/>:id==='statikkShiv'?<StatikkStatus key={id+i} charge={activeBoss.energizedCharge??0}/>:id==='bloodthirster'?<BloodthirsterStatus key={id+i} buff={activeBoss.bloodthirsterBuff??0} cd={activeBoss.bloodthirsterCooldown??0} shield={activeBoss.bloodthirsterShield??0}/>:id==='blackCleaver'&&(activeBoss.cleaverHasteRemaining??0)>0?<TimedStatusIcon key={id+i} src={IONIA_GEAR[id].icon} remaining={activeBoss.cleaverHasteRemaining!} maxDuration={2} title={IONIA_GEAR[id].title} description={'Hăng Hái · +15 tốc chạy (tay dài +7,5)'} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>:id==='phage'&&(activeBoss.phageRageRemaining??0)>0?<TimedStatusIcon key={id+i} src={IONIA_GEAR[id].icon} remaining={activeBoss.phageRageRemaining!} maxDuration={2} title={IONIA_GEAR[id].title} description={'Cuồng Bạo · +10 tốc chạy (tay dài +5)'} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>:id==='deadMansPlate'?<DeadMansStatus key={id+i} charge={activeBoss.deadMansCharge??0}/>:id==='krakenSlayer'?<KrakenStatus key={id+i} hits={activeBoss.krakenHits??0}/>:id==='twilightBow'&&(activeBoss.twilightRemaining??0)>0?<TimedStatusIcon key={id+i} src={IONIA_GEAR[id].icon} remaining={activeBoss.twilightRemaining!} maxDuration={3.5} title={IONIA_GEAR[id].title} description={'Ánh Sáng · +15 Giáp/Kháng phép'} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>:id==='scoutSlingshot'&&(activeBoss.slingshotCooldown??0)>0?<TimedStatusIcon key={id+i} src={IONIA_GEAR[id].icon} remaining={activeBoss.slingshotCooldown!} maxDuration={6} title={IONIA_GEAR[id].title} description={'Hồi nội tại Hồng Tâm'} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>:id==='eclipseReworked'&&(activeBoss.eclipseMarkRemaining??0)>0?<TimedStatusIcon key={id+i} src={IONIA_GEAR[id].icon} remaining={activeBoss.eclipseMarkRemaining!} maxDuration={2} title={IONIA_GEAR[id].title} description={'Ánh Trăng Công Kích · 1/2'} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>:id==='eclipseReworked'&&(activeBoss.eclipseCooldown??0)>0?<TimedStatusIcon key={id+i} src={IONIA_GEAR[id].icon} remaining={activeBoss.eclipseCooldown!} maxDuration={6} title={IONIA_GEAR[id].title} description={'Hồi Ánh Trăng Công Kích'} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>:<GearStatusIcon key={id+'-'+i} id={id}/>)}
                </div>}
              </div>
            </div>
          );

  // Bridge integrity is a second meter of the same encounter, not a separate
  // fixed-position overlay. Keep it in normal flow beneath the enemy card.
  const encounterCards = (compact:boolean) => (activeBoss || hud.bridgeEncounter) && (
    <div data-encounter-stack={compact ? 'mobile' : 'desktop'} className={`flex flex-col items-stretch gap-1 ${compact?'w-full':'w-48 lg:w-64'}`}>
      {bossCard(compact)}
      {hud.bridgeEncounter && (
        <div data-bridge-card={compact ? 'mobile' : 'desktop'} className="w-full rounded border border-amber-400/60 bg-[#0b1220]/95 px-2 py-1 text-left text-[10px] text-amber-100">
            <div className="mb-0.5 flex justify-between gap-1">
              <span>Cầu Gió · P{hud.bridgeEncounter.phase}/3</span><strong>{hud.bridgeEncounter.integrity}%</strong>
            </div>
            <div role="meter" aria-label="Độ bền Cầu Gió" aria-valuemin={0} aria-valuemax={100}
              aria-valuenow={hud.bridgeEncounter.integrity} className="h-1.5 bg-slate-800">
              <div style={{width:`${hud.bridgeEncounter.integrity}%`}} className={`h-full ${hud.bridgeEncounter.integrity<=30?'bg-red-500':'bg-amber-400'}`} />
            </div>
        </div>
      )}
    </div>
  );

  const npcPrompt = hud.nearbyPrompt ? (
    <div data-npc-prompt className="flex max-w-full self-center flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => onTriggerSkill('INTERACT')}
              className={NPC_PROMPT_BUTTON}
            >
              {hud.nearbyNpcId === 'merchant_arelia' ? '[F] Trò chuyện' : hud.nearbyPrompt}
            </button>
            {(hud.nearbyNpcId === 'merchant_hayun' || hud.nearbyNpcId === 'merchant_shen' || hud.nearbyNpcId === 'merchant_irelia' || (hud.nearbyNpcId === 'merchant_arelia' && (hud.firstPotionGranted || hud.isDevMode))) && (
              <button
                type="button"
                onClick={onOpenNearbyShop}
                className={NPC_PROMPT_BUTTON}
              >
                Cửa hàng <kbd className="ml-1 hidden opacity-75 sm:inline">[P]</kbd>
              </button>
            )}
          </div>
  ) : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {/* Top Row: Player Stats | Boss | Action Icons and Quests (independently anchored so tall quests never push bottom controls off-screen) */}
      <div className="fixed top-[max(0.5rem,env(safe-area-inset-top))] left-[max(0.5rem,env(safe-area-inset-left))] right-[max(0.5rem,env(safe-area-inset-right))] z-20 flex flex-col gap-2">
        <div data-top-hud-row className="flex items-start justify-between gap-2 sm:gap-3">
        {/* Top-Left: Champion Portrait & Meters */}
        <div className="flex shrink-0 flex-col items-stretch gap-1" data-player-hud-stack>
        <div data-compact-player className="grid grid-cols-[auto_minmax(0,1fr)] shrink-0 items-center gap-2 bg-[#090f1c]/88 border border-slate-700/80 p-2">
          <div className="flex shrink-0 flex-col items-center gap-0.5">
            <button
              type="button"
              onClick={onOpenStats}
              title={`Xem chỉ số · EXP ${Math.floor(expPct)}%`}
              aria-label={`Xem chỉ số và kỹ năng, EXP ${Math.floor(expPct)}%`}
              className="pointer-events-auto h-10 w-10 rounded-full p-[2px] transition-transform hover:scale-105 hover:brightness-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 sm:h-12 sm:w-12"
              style={{
                background: `conic-gradient(from 180deg, ${portraitRingColor} ${expPct}%, rgba(51,65,85,0.8) ${expPct}% 100%)`,
              }}
            >
              <div className="h-full w-full overflow-hidden rounded-full bg-slate-950">
                <img
                  src={CHAMPION_PORTRAITS[hud.champion]}
                  alt={CHAMPION_NAMES[hud.champion]}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </button>
            <span className="border border-amber-400/50 bg-[#070b14]/95 px-1.5 py-0.5 text-[10px] font-bold leading-none text-amber-300 font-mono-num">
              Lv.{hud.level}
            </span>
            {hud.trialRemaining !== undefined && <span data-trial-timer className="border border-amber-500/60 bg-[#14182b] px-1 text-[10px] font-mono-num text-amber-200" title="Thời gian thử tướng">
              {Math.floor(Math.ceil(hud.trialRemaining)/60)}:{String(Math.ceil(hud.trialRemaining)%60).padStart(2,'0')}
            </span>}

          </div>

          <div className="w-28 sm:w-36 md:w-40 space-y-1">
            <div className="space-y-1">
              <VitalCaption label={<>HP{hud.yoneShield+((hud.eclipseShield??0)+(hud.oriShield??0)+(hud.bloodthirsterShield??0)+(hud.shieldbowShield??0))>0 && <span className="ml-1 text-white">+{Math.ceil(hud.yoneShield+((hud.eclipseShield??0)+(hud.oriShield??0)+(hud.bloodthirsterShield??0)+(hud.shieldbowShield??0)))}</span>}</>}
                value={`${hud.hp}/${hud.maxHp}`} />
              <HealthBar hp={hud.hp} maxHp={hud.maxHp} shield={hud.yoneShield} itemShield={(hud.eclipseShield??0)+(hud.oriShield??0)+(hud.bloodthirsterShield??0)+(hud.shieldbowShield??0)} executeReady={hud.duelPlayerExecuteReady} />
            </div>
            {hud.resource && <CombatResourceBar champion={hud.champion} resource={hud.resource} />}
            {!hud.isPracticeMode&&<div className="flex flex-wrap items-center justify-between gap-1 text-[10px] text-slate-300 font-mono-num whitespace-nowrap">
              <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                <img src="/assets/icons/money_icon.svg" alt="" className="h-4 w-4" />
                {hud.gold}
              </span>
              {!hud.isDevMode&&showHextechWallet(hud.regionId)&&<span data-hextech-wallet aria-label={`Lõi Hextech: ${hud.hextechCores??0}`} title="Lõi Hextech" className="inline-flex items-center gap-0.5 text-cyan-200 font-semibold"><img src={HEXTECH_CORE_ICON} alt="" className="size-4"/>{hud.hextechCores??0}</span>}
              {!hud.isDevMode&&(isTargonRegion(hud.regionId)||(hud.stardust??0)>0)&&<span aria-label={`Bụi Sao: ${hud.stardust??0}`} title={hud.targonStarGateOpened?'Bụi Sao thiên giới':`Bụi Sao mở phong ấn: ${hud.stardust??0}/${TARGON_STARDUST_REQUIRED}`} className="inline-flex items-center gap-0.5 text-violet-200 font-semibold"><img src={STARDUST_ICON} alt="" className="size-4"/>{hud.stardust??0}</span>}
            </div>}
          </div>
          <div data-status-layout="player" className="col-span-2 flex items-start justify-between gap-1">
            <div data-status-effects="player" className="grid min-w-0 flex-1 min-h-6 grid-cols-[repeat(auto-fill,1.5rem)] auto-rows-[1.5rem] items-start gap-1" aria-label="Trạng thái">
              {(hud.shieldReaverRemaining??0)>0&&<ShieldReaverStatus reduction={hud.shieldReaverReduction??0} remaining={hud.shieldReaverRemaining!}/>}
              {(hud.cleaverShredRemaining??0)>0&&<CleaverShredStatus stacks={hud.cleaverShredStacks??0} remaining={hud.cleaverShredRemaining!}/>}
              {(hud.grievousRemaining??0)>0&&<GrievousStatus source={hud.grievousSource} remaining={hud.grievousRemaining!}/>}
              {(hud.atakhanRendStacks??0)>0&&(hud.atakhanRendRemaining??0)>0&&<StatusTooltip label="Atakhan · Giảm chống chịu" detail={`-${hud.atakhanRendStacks} giáp và kháng phép · Còn ${hud.atakhanRendRemaining!.toFixed(1)}s`}><span className="relative block h-6 w-6 overflow-hidden border border-rose-500" data-atakhan-rend={hud.atakhanRendStacks}><img src="/assets/bosses/atakhan/portrait.webp" alt="" className="h-full w-full object-cover"/><CooldownClock cd={hud.atakhanRendRemaining!} maxCd={4}/><StatusStackBadge count={hud.atakhanRendStacks!}/><StatusCountdownBadge remaining={hud.atakhanRendRemaining!} precision={1}/></span></StatusTooltip>}
              {(hud.dariusBleedStacks??0)>0&&<StatusTooltip label="Xuất Huyết" detail={`${hud.dariusBleedStacks}/5 cộng dồn · sát thương vật lý mỗi giây.`}><span data-darius-bleed-stacks={hud.dariusBleedStacks} className="relative block h-6 w-6 border border-red-500 text-red-400"><Droplet className="h-full w-full"/><span className="absolute bottom-0 right-0 bg-black text-[10px] text-white">{hud.dariusBleedStacks}</span></span></StatusTooltip>}
              <PassiveStatus zaahenStacks={hud.allyChampion?.zaahenStacks} zaahenStackRemaining={hud.allyChampion?.zaahenStackRemaining} xinPassive={hud.allyChampion?.xinPassive} karmaStacks={mantraStacks} yunaraStacks={hud.allyChampion?.yunaraStacks} champion={hud.champion} cd={hud.passiveCd} maxCd={hud.passiveMaxCd} shieldWindow={hud.yasuoShieldWindow} shield={hud.yoneShield} ireliaStacks={hud.allyChampion?.ireliaPassiveStacks} ireliaRemaining={hud.allyChampion?.ireliaPassiveRemaining} />
              {hud.champion==='zaahen'&&<ZaahenReviveStatus remaining={hud.allyChampion?.zaahenReviveCd??0} stacks={hud.allyChampion?.zaahenStacks??0}/>}
              {hud.champion==='zaahen'&&(hud.allyChampion?.zaahenQRemaining??0)>0&&<ZaahenQStatus phase={hud.allyChampion?.zaahenQPhase} remaining={hud.allyChampion!.zaahenQRemaining!}/>}
              {hud.champion==='yasuo'&&(hud.yasuoArmorPenRemaining??0)>0&&<TimedStatusIcon src={LAST_BREATH_ICON_SRC} remaining={hud.yasuoArmorPenRemaining!} maxDuration={5} title="Trăn Trối · Xuyên giáp" description="20% xuyên giáp vật lý." borderClass="border-amber-400" precision={1} skillStatusId="yasuo-r-armor-pen"/>}
              {hud.champion==='xinzhao'&&(hud.allyChampion?.xinQRemaining??0)>0&&(hud.allyChampion?.xinQStacks??0)>0&&<TimedStatusIcon src={XIN_ICONS.q} remaining={hud.allyChampion!.xinQRemaining!} maxDuration={5} title="Liên Hoàn Tam Kích" description={`Còn ${hud.allyChampion!.xinQStacks} đòn cường hóa.`} borderClass="border-amber-400"/>}
              {hud.champion==='xinzhao'&&(hud.allyChampion?.xinESpeedRemaining??0)>0&&<TimedStatusIcon src={XIN_ICONS.e} remaining={hud.allyChampion!.xinESpeedRemaining!} maxDuration={4} title="Can Trường" description="+40% tốc đánh." borderClass="border-amber-400"/>}
              {hud.champion==='xinzhao'&&(hud.allyChampion?.xinRRemaining??0)>0&&<TimedStatusIcon src={XIN_ICONS.r} remaining={hud.allyChampion!.xinRRemaining!} maxDuration={4} title="Bán Nguyệt Thương" description="Chặn sát thương từ tướng ngoài vòng." borderClass="border-amber-400"/>}
              {hud.champion==='yunara'&&<YunaraESpeedStatus remaining={hud.allyChampion?.moveBoostTimer??0}/>}
              {hud.champion==='yunara'&&(hud.allyChampion?.yunaraRRemaining??0)>0&&<TimedStatusIcon src={YUNARA_ICONS.r} remaining={hud.allyChampion!.yunaraRRemaining!} maxDuration={15} title="Siêu Phàm" description="Q cường hóa liên tục; W thành tia, E thành lướt." borderClass="border-fuchsia-400"/>}
              {hud.champion==='yunara'&&(hud.allyChampion?.yunaraQRemaining??0)>0&&<TimedStatusIcon src={YUNARA_ICONS.qReady} remaining={hud.allyChampion!.yunaraQRemaining!} maxDuration={4} title="Kết Linh Thành Châu" description="Tăng tốc đánh và lan sát thương." borderClass="border-violet-400"/>}
              {(hud.tauntRemaining??0)>0 && <TimedStatusIcon src={TAUNT_ICON} remaining={hud.tauntRemaining!} maxDuration={hud.tauntMaxDuration??SHEN_E_TAUNT_SECONDS} title="Khiêu khích" description="Bị buộc đánh thường vào Shen." borderClass="border-orange-500/70" precision={1} />}
              {q3Seconds > 0 && (
                <StatusTooltip label={`Q3 ${CHAMPION_NAMES[hud.champion]}`} detail={`Còn ${q3Seconds} giây để dùng.`}>
                  <span className={`relative block h-6 w-6 overflow-hidden border ${isYone ? 'border-rose-400' : 'border-teal-300'}`}>
                    <img src={q3Icon} alt="" className="h-full w-full object-cover" />
                    <CooldownClock cd={hud.qStackTimer} maxCd={8} />
                    <StatusCountdownBadge remaining={hud.qStackTimer} />
                  </span>
                </StatusTooltip>
              )}
              {isYone && hud.yoneShield > 0 && hud.yoneWShieldTimer > 0 && (
                <TimedStatusIcon
                  src={`${YONE_ASSETS}/w.png`}
                  remaining={hud.yoneWShieldTimer}
                  maxDuration={YONE_W_SHIELD_DURATION}
                  title="Khiên W của Yone"
                  description="Hấp thụ sát thương cho đến khi khiên bị phá hoặc hết thời gian."
                  borderClass="border-rose-700"
                />
              )}
              {ireliaWRemaining > 0 && (
                <TimedStatusIcon
                  src={IRELIA_ICONS.w}
                  remaining={ireliaWRemaining}
                  maxDuration={IRELIA_W_MAX_HOLD}
                  title="Đang gồng W Irelia"
                  description="Thả W để chém hoặc chờ hết thời gian."
                  borderClass="border-sky-300/80"
                  precision={1}
                />
              )}
              {shenRRemaining > 0 && (
                <TimedStatusIcon src={SHEN_ICONS.r} remaining={shenRRemaining}
                  maxDuration={hud.allyChampion?.shenRMaxDuration??SHEN_R_CHANNEL_SECONDS} title="Shen đang vận R"
                  description="Vận sức Nhất Thống để dịch chuyển." borderClass="border-violet-300/80" precision={1} />
              )}
              {hud.hpPotionRegenTimer > 0 && (
                <TimedStatusIcon
                  src={PORO_POTION_ICON_SRC}
                  remaining={hud.hpPotionRegenTimer}
                  maxDuration={hud.hpPotionRegenMaxDuration}
                  title="Bình máu Poro"
                  description={`Hồi ${hud.hpPotionHealPercent}% HP tối đa trong 6 nhịp, mỗi giây một nhịp.`}
                  borderClass="border-emerald-700"
                />
              )}
              {(hud.manaPotionRegen??0)>0 && (
                <TimedStatusIcon src={MANA_POTION_ICON_SRC} remaining={hud.manaPotionRegen!}
                  maxDuration={hud.manaPotionRegenMaxDuration??MANA_POTION_SECONDS}
                  title="Bình hồi năng lượng" description={`Hồi ${sanitizeManaPotionPercent(hud.manaPotionHealPercent)}% MP trong 6 nhịp, mỗi giây một nhịp.`} borderClass="border-sky-400/70" />
              )}
              {statusTimer !== null && (
                <TimedStatusIcon
                  src={`${YONE_ASSETS}/${recallActive ? 'e-back' : 'e-start'}.png`}
                  remaining={statusTimer}
                  maxDuration={recallActive ? YONE_RECALL_MAX_DURATION : YONE_SPIRIT_DURATION}
                  title={recallActive ? 'Yone nhập xác' : 'Yone xuất hồn'}
                  description={recallActive ? 'Yone đang được kéo về bóng.' : 'Yone đang ở dạng linh hồn; hết thời gian sẽ trở về bóng.'}
                  borderClass="border-rose-700"
                />
              )}
            </div>
            {playerGear.length > 0 && <div data-status-items="player" aria-label="Trang bị đang mang" className={`ml-auto grid shrink-0 justify-items-end gap-1 ${gearGridColumns(playerGear.length)}`}>
              {playerGear.map((id,i)=>{
                if(id==='arcaneHand'||id==='arcaneOri')return <ArcaneStatus key={id} id={id} remaining={id==='arcaneHand'?hud.arcaneHandCooldown??0:(hud.oriCooldown||hud.oriShieldCooldown||0)} max={id==='arcaneHand'?5:hud.oriCooldown?16:8}/>;
                if(isHextechItem(id))return <HextechItemStatus key={id} id={id} remaining={hud.hextechCooldown??0} max={hud.hextechCooldownMax??20}/>;
                if (id==='deathDance') return <VowDebtStatus key={id} id={id} debt={hud.deathDanceDebtRemaining!}/>;
                if (id==='knightsVow') return <VowDebtStatus key={id} debt={hud.vowDebtRemaining!}/>;
                if (id==='guinsoo') return <GuinsooStatus key={id} stacks={hud.guinsoo?.stacks??0} fullHits={hud.guinsoo?.fullHits??0}/>;
                if (id==='jaksho'&&hud.adaptiveShellActive)return <AdaptiveShellStatus key={id}/>;
                if (id==='jaksho'&&(hud.adaptiveShellRemaining??0)>0)return <TimedStatusIcon key={id} src={IONIA_GEAR[id].icon} remaining={hud.adaptiveShellRemaining!} maxDuration={4} title={IONIA_GEAR[id].title} description={'Vỏ Bọc Hư Không · Đang tích tụ'} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>;
                if (id==='unendingDespair'&&(hud.despairNext??0)>0)return <TimedStatusIcon key={id} src={IONIA_GEAR[id].icon} remaining={hud.despairNext!} maxDuration={4} title={IONIA_GEAR[id].title} description={'Đau Đớn · Thời gian đến nhịp kế'} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>;
                if (id==='mercurial') return <MercurialStatus key={id} remaining={hud.mercurialRemaining??0} cd={hud.mercurialCooldown??0}/>;
                if (id==='ruinedKing') return <RuinedKingStatus key={id} hits={hud.ruinedKingHits??0}/>;
                if (id==='shojin') return <ShojinStatus key={id} remaining={hud.shojinRemaining??0} stackRemaining={hud.shojinDamageRemaining??0} stacks={hud.shojinStacks??0}/>;
                if (id==='sterak') return <SterakStatus key={id} remaining={hud.sterakRemaining??0} cd={hud.sterakCooldown??0} shield={hud.shieldbowShield??0}/>;
                if (id==='shieldbow') return <ShieldbowStatus key={id} remaining={hud.shieldbowRemaining??0} cd={hud.shieldbowCooldown??0} shield={hud.shieldbowShield??0}/>;
                if (id==='statikkShiv') return <StatikkStatus key={id} charge={hud.energizedCharge??0}/>;
                if (id==='bloodthirster') return <BloodthirsterStatus key={id} buff={hud.bloodthirsterBuff??0} cd={hud.bloodthirsterCooldown??0} shield={hud.bloodthirsterShield??0}/>;
                if (id==='blackCleaver'&&(hud.cleaverHasteRemaining??0)>0) return <TimedStatusIcon key={id} src={IONIA_GEAR[id].icon} remaining={hud.cleaverHasteRemaining!} maxDuration={2} title={IONIA_GEAR[id].title} description={'Hăng Hái · +15 tốc chạy (tay dài +7,5)'} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>;
                if (id==='phage'&&(hud.phageRageRemaining??0)>0) return <TimedStatusIcon key={id} src={IONIA_GEAR[id].icon} remaining={hud.phageRageRemaining!} maxDuration={2} title={IONIA_GEAR[id].title} description={'Cuồng Bạo · +10 tốc chạy (tay dài +5)'} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>;
                if (id==='deadMansPlate') return <DeadMansStatus key={id} charge={hud.deadMansCharge??0}/>;
                if (id==='krakenSlayer') return <KrakenStatus key={id} hits={hud.krakenHits??0}/>;
                if (id==='mejai') return <MejaiStatus key={id} stacks={hud.mejaiStacks}/>;
                if (id==='darkSeal') return <DarkSealStatus key={id} stacks={hud.darkSealStacks}/>;
                if (id==='twilightBow'&&(hud.twilightRemaining??0)>0) return <TimedStatusIcon key={id} src={IONIA_GEAR[id].icon} remaining={hud.twilightRemaining!} maxDuration={3.5} title={IONIA_GEAR[id].title} description={'Ánh Sáng · +15 Giáp/Kháng phép'} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>;
                if (id==='scoutSlingshot'&&(hud.slingshotCooldown??0)>0) return <TimedStatusIcon key={id} src={IONIA_GEAR[id].icon} remaining={hud.slingshotCooldown!} maxDuration={6} title={IONIA_GEAR[id].title} description={'Hồi nội tại Hồng Tâm'} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>;
                if (id==='eclipseReworked'&&(hud.eclipseMarkRemaining??0)>0) return <TimedStatusIcon key={id} src={IONIA_GEAR[id].icon} remaining={hud.eclipseMarkRemaining!} maxDuration={2} title={IONIA_GEAR[id].title} description={'Ánh Trăng Công Kích · 1/2'} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>;
                if (id==='eclipseReworked'&&(hud.eclipseCooldown??0)>0) return <TimedStatusIcon key={id} src={IONIA_GEAR[id].icon} remaining={hud.eclipseCooldown!} maxDuration={6} title={IONIA_GEAR[id].title} description={'Hồi Ánh Trăng Công Kích'} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>;
                if (id==='doranHelmet') return <DoranHelmetStatus key={id} stacks={hud.doranHelmetStacks} remaining={hud.doranHelmetRemaining??0}/>;
                if (id==='scythe'||id==='collector') return <ScytheStatus key={id} id={id} gold={hud.scytheProcGold??0} remaining={hud.scytheProcRemaining??0} total={hud.scytheGoldEarned??0}/>;
                if (hud.bootBuff?.id===id) return <TimedStatusIcon key={id} src={IONIA_GEAR[id].icon} remaining={hud.bootBuff.remaining} maxDuration={BOOT_PROC_SECONDS}
                  title={IONIA_GEAR[id].title} description={`+${Math.round(hud.bootBuff.bonus*100)}% hiệu ứng khi kết liễu.`} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>;
                return <GearStatusIcon key={id+'-'+i} id={id}/>;
              })}
            </div>}
          </div>
        </div>

          <div className="sm:hidden portrait:max-md:block" aria-label="Máu và trạng thái kẻ địch trên điện thoại">
            {encounterCards(true)}
          </div>
        </div>

        {/* Top-Center: stacked encounter meters on desktop and wider landscape screens */}
        <div className="hidden sm:flex portrait:max-md:hidden flex-col items-center max-w-md text-center">
          {encounterCards(false)}
        </div>

        {/* Top-Right: Utility Buttons and Quest List */}
        <div data-compact-utility className="pointer-events-auto flex min-w-0 flex-col items-end gap-2">
          <div className="flex flex-wrap items-center justify-end gap-1.5 sm:flex-nowrap sm:gap-2">
          {!hud.isPracticeMode&&<button
            type="button"
            onClick={onOpenMap}
            title="Bản đồ Runeterra (M)"
            className="flex h-10 items-center gap-1.5 border border-slate-700/80 bg-[#090f1c]/90 px-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-teal-400/70 hover:text-teal-300 whitespace-nowrap shrink-0 cursor-pointer sm:h-11 sm:px-3"
          >
            <MapIcon className="h-4 w-4" />
            <span className="hidden md:inline">Bản Đồ</span>
          </button>}
          {!hud.isDevMode && <button type="button" onClick={onOpenQuestLog}
            title={`Nhiệm vụ · Còn ${pendingQuests}`} aria-label={`Nhiệm vụ, còn ${pendingQuests}`}
            className="relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-slate-700/80 bg-[#090f1c]/90 text-slate-200 hover:border-amber-400 hover:text-amber-300 sm:h-11 sm:w-11">
            <ScrollText aria-hidden="true" className="size-4" />
            {pendingQuests>0 && <span aria-hidden="true" data-quest-badge className="absolute -right-1 -top-1 min-w-4 rounded-full bg-rose-600 px-0.5 text-[10px] font-bold leading-4 text-white">{pendingQuests}</span>}
          </button>}
          <button
            type="button"
            onClick={onPause}
            aria-label="Tạm dừng (Esc)"
            className="flex h-10 w-10 items-center justify-center border border-slate-700/80 bg-[#090f1c]/90 text-slate-200 transition-colors hover:border-teal-400/70 hover:text-teal-300 shrink-0 cursor-pointer sm:h-11 sm:w-11"
          >
            <Pause className="h-4 w-4" />
          </button>
          </div>


        </div>
        </div>

        {showTouchControls && npcPrompt}

        {/* Position the transient banner below the actual height of the cards.
            For Dev, reserve the right-hand panel's width on desktop. */}
        {hud.bannerMessage && (
          <div data-hud-banner-track className={`flex min-w-0 justify-center ${hud.isDevMode&&!hud.isPracticeMode?'md:pr-[372px]':''}`}>
            <div data-hud-banner className="min-w-0 max-w-full break-words bg-[#090f1c]/90 border border-teal-500/50 px-3 py-1.5 text-center font-display text-sm font-bold tracking-wider text-teal-200 sm:px-5 sm:py-2 sm:text-base">
              {hud.bannerMessage}
            </div>
          </div>
        )}
      {hud.kennenRace && <div className="self-center z-30 bg-[#13152b]/95 border border-violet-400 rounded-lg px-4 py-2 text-center text-xs text-violet-100 shadow-xl">
        <div className="font-bold text-violet-200">ĐƯỜNG ĐUA LÔI ẢNH</div>
        <div className="font-mono text-xl font-bold">{hud.kennenRace.phase==='countdown'?Math.max(1,Math.ceil(hud.kennenRace.countdown)):hud.kennenRace.phase==='ready'?'Sẵn sàng':hud.kennenRace.elapsed.toFixed(1)+'s'}</div>
        <div>{hud.kennenRace.phase==='finished'?(hud.kennenRace.result==='win'?'🏆 Bạn thắng!':hud.kennenRace.result==='timeout'?'Hết giờ':'Kennen thắng'):'Chạy · nhảy · không dùng chiêu'}</div>
        {hud.kennenRace.opponentTime!==undefined&&<div>Kennen: {hud.kennenRace.opponentTime.toFixed(1)}s</div>}
        {hud.kennenRace.bestMs&&<div>Kỷ lục: {(hud.kennenRace.bestMs/1000).toFixed(2)}s</div>}
        {hud.kennenRace.firstFinish&&<div className="text-amber-200">Thưởng lần đầu: +150 vàng, +100 EXP</div>}
        {hud.kennenRace.firstWin&&<div className="text-amber-200">Thắng lần đầu: +100 vàng</div>}
        <button type="button" onClick={onExitRace} className="pointer-events-auto mt-1 rounded border border-violet-400 px-3 py-1 text-violet-100">Rời đường đua [P]</button>
      </div>}
      </div>
      {/* Bottom Anchored Controls & Prompts (never pushed off-screen by top HUD height) */}
      <div data-bottom-hud className="fixed bottom-[max(0.5rem,env(safe-area-inset-bottom))] left-[max(0.5rem,env(safe-area-inset-left))] right-[max(0.5rem,env(safe-area-inset-right))] z-20 flex flex-col items-center gap-2">
        {hud.openingHint && !hud.nearbyPrompt && (
          <div className="max-w-xs border border-teal-700/75 bg-[#090f1c]/92 px-3 py-1.5 text-center text-[11px] leading-snug text-slate-100 sm:max-w-md sm:py-2 sm:text-xs sm:[@media(max-height:480px)]:mb-0 sm:[@media(max-height:480px)]:pointer-events-none sm:[@media(max-height:480px)]:fixed sm:[@media(max-height:480px)]:bottom-[max(0.75rem,env(safe-area-inset-bottom))] sm:[@media(max-height:480px)]:left-1/2 sm:[@media(max-height:480px)]:-translate-x-1/2 sm:[@media(max-height:480px)]:max-w-[min(320px,calc(100vw-380px))]" aria-live="polite">
            {hud.openingHint}
          </div>
        )}
        {!showTouchControls && npcPrompt}

        {(() => {
          const allySkills = allyChamp ? ALLY_CHAMPION_SKILLS[allyChamp].skills : null;
          const baseQIcon = allySkills
            ? allySkills[0].icon
            : hud.champion === 'zed'
            ? ZED_ICONS.q
            : hud.qStacks >= 2
            ? q3Icon
            : isYone
            ? `${YONE_ASSETS}/q.png`
            : hud.qStacks === 1
            ? '/assets/aistudio/image_a8f04bfd.png'
            : '/assets/aistudio/image_aae412ae.png';
          const qLabel = allySkills
            ? allySkills[0].label
            : hud.champion === 'zed'
            ? 'Phi Tiêu Sắc Lẻm'
            : isYone ? (hud.qStacks >= 2 ? 'Tử Kiếm Q3' : 'Tử Kiếm') : (hud.qStacks >= 2 ? 'Lốc Xoáy' : 'Bão Kiếm');
          const wIcon = allySkills ? allySkills[1].icon : hud.champion === 'zed' ? ZED_ICONS.w : isYone ? `${YONE_ASSETS}/w.png` : '/assets/aistudio/image_f4f11d62.png';
          const wLabel = allySkills ? allySkills[1].label : hud.champion === 'zed' ? 'Phân Thân Bóng Tối' : isYone ? 'Trảm Hồn' : 'Tường Gió';
          const eIcon = allySkills ? allySkills[2].icon : hud.champion === 'zed' ? ZED_ICONS.e : isYone ? `${YONE_ASSETS}/${spiritActive ? 'e-back' : 'e-start'}.png` : '/assets/aistudio/image_a2c359c0.png';
          const eLabel = allySkills ? allySkills[2].label : hud.champion === 'zed' ? 'Đường Kiếm Bóng Tối' : isYone ? (recallActive ? 'Đang Về' : spiritActive ? 'Nhập Xác' : 'Xuất Hồn') : 'Quét Kiếm';
          const rIcon = allySkills ? allySkills[3].icon : hud.champion === 'zed' ? ZED_ICONS.r : isYone ? `${YONE_ASSETS}/r.png` : LAST_BREATH_ICON_SRC;
          const rLabel = allySkills ? allySkills[3].label : hud.champion === 'zed' ? 'Dấu Ấn Tử Thần' : isYone ? 'Đoạt Mệnh' : 'Trăn Trối';
          const yunara=hud.champion==='yunara',yunaraR=(hud.allyChampion?.yunaraRRemaining??0)>0,yunaraQ=(hud.allyChampion?.yunaraQRemaining??0)>0,yunaraStacks=hud.allyChampion?.yunaraStacks??0;
          const xin=hud.champion==='xinzhao',xinQ=hud.allyChampion?.xinQStacks??0,xinR=(hud.allyChampion?.xinRRemaining??0)>0;
          const zaahenRecast=hud.champion==='zaahen'&&hud.allyChampion?.zaahenQPhase===2;
          const qHighlight = zaahenRecast || (xin&&xinQ>0) || (yunara&&(yunaraR||yunaraQ||yunaraStacks>=YUNARA_MAX_STACKS)) || mantraActive || hud.qStacks >= 2 || (hud.champion === 'shen' && (hud.allyChampion?.shenEmpowerStacks ?? 0) > 0);
          const qStacks = xin?xinQ:yunara?yunaraStacks:hud.champion === 'shen' ? hud.allyChampion?.shenEmpowerStacks : hud.qStacks;
          const maxQStacks = xin?3:yunara?YUNARA_MAX_STACKS:hud.champion === 'shen' ? SHEN_Q_EMPOWER_STACKS : 2;
          const wHighlight = yunaraR||mantraActive || (hud.champion === 'shen' && (hud.allyChampion?.shenDomeTimer ?? 0) > 0);
          const eHighlight = yunaraR||mantraActive || (isYone && spiritActive) || (hud.champion === 'irelia' && (hud.allyChampion?.ireliaERecastRemaining ?? 0) > 0);
          const rHighlight = xinR||yunaraR||hud.rReadyAirborne;
          const quickButtons=quickSlots.map((id,index)=>{
            const hp=id==='hp',mp=id==='mp',potion=hp||mp,manual=id==='mercurial'||(id!=='hp'&&id!=='mp'&&isManualHextech(id??undefined));
            const title=id===null?'Ô nhanh trống':hp?'Bình máu Poro':mp?'Bình hồi năng lượng':IONIA_GEAR[id].title;
            const cd=hp?hud.hpPotionCooldown:mp?hud.manaPotionCooldown??0:id==='mercurial'?hud.mercurialCooldown??0:manual?hud.hextechCooldown??0:0;
            const maxCd=potion?hud.maxPotionCooldown:id==='mercurial'?45:manual?hud.hextechCooldownMax??(id==='hextechGunblade'?10:20):0;
            const quantity=hp?hud.hpPotions:mp?hud.manaPotions??0:undefined;
            const disabled=cd>0||(hp&&(!quantity||hud.hp>=hud.maxHp))||(mp&&(!quantity||hud.resource?.kind!=='mana'||hud.resource.current>=hud.resource.max));
            if (!potion && !manual) {
              return <QuickDisplaySlot key={index} index={index} title={title} iconSrc={id?IONIA_GEAR[id].icon:undefined}/>;
            }
            return <SkillSlot key={index} hotkey={String(index+1)} cd={cd} maxCd={maxCd} disabled={disabled} quantity={quantity}
              quickItemState={cd>0?'cooldown':disabled?'unavailable':'ready'}
              potionTier={potion?itemPotionTier(hp?'hp':'mp',hud):undefined}
              titleText={title+' ('+(index+1)+')'+(disabled&&cd<=0?' · Chưa thể sử dụng':'')}
              iconSrc={hp?PORO_POTION_ICON_SRC:mp?MANA_POTION_ICON_SRC:id?IONIA_GEAR[id].icon:undefined} onClick={()=>onActivateQuickItem?.(index)}/>;
          });
          const costBadge = (skill: CombatSkill): SkillResourceCostValue | undefined => {
            if (!hud.resource || (skill === 'W' && ireliaWRemaining > 0) || usesDevFreeSkillResource(hud.isDevMode,hud.devNoCooldown,!!hud.isPracticeMode,hud.resource.kind)) return;
            const amount = yunaraR&&skill!=='R'?0:championSkillCost(hud.champion, skill, (hud.allyChampion?.ireliaERecastRemaining ?? 0) > 0);
            return amount > 0 ? { kind: hud.resource.kind, amount } : undefined;
          };
          const qCost = zaahenRecast?undefined:costBadge('Q'), wCost = costBadge('W'), eCost = costBadge('E'), rCost = costBadge('R');
          const resourceLock = (cost?: SkillResourceCostValue) => {
            if (!cost || !hud.resource || hud.resource.current >= cost.amount) return;
            return `Không đủ ${RESOURCE_STYLE[cost.kind].label} (${hud.resource.current}/${cost.amount})`;
          };
          const qLock = xin&&xinQ>0?'Q đang cường hóa':yunara&&(yunaraR||yunaraQ||(!hud.devNoCooldown&&yunaraStacks<YUNARA_MAX_STACKS))?(yunaraR||yunaraQ?'Q đang cường hóa':`Cần ${YUNARA_MAX_STACKS} Linh Châu`):resourceLock(qCost), wLock = resourceLock(wCost), eLock = resourceLock(eCost);
          const qIcon = yunara
            ? ((yunaraQ || yunaraR || (!qLock && hud.cdQ <= 0)) ? YUNARA_ICONS.qReady : YUNARA_ICONS.q)
            : baseQIcon;
          const rLock = xin&&xinR?'R đang hoạt động':resourceLock(rCost);
          if (showTouchControls) {
            return (
              <div data-touch-control-row className="relative flex w-full items-end justify-between gap-2">
                <div data-mobile-quick-items="" className="pointer-events-auto absolute bottom-[120px] left-0 grid grid-cols-3 gap-1 rounded border border-slate-700/60 bg-slate-950/50 p-0.5">{quickButtons}</div>
                {/* Left thumb zone: joystick (drag left/right, swipe up to jump, pull down + Jump to drop) */}
                <MobileMovePad isYone={isYone} onTouchKey={onTouchKey} />

                {/* Right thumb zone: Wild Rift radial skill arc + Jump + Attack */}
                <WildRiftCombatCluster
                  isYone={isYone}
                  onTouchKey={onTouchKey}
                  onCycleTarget={onCycleTarget}
                  skills={[
                    {
                      hotkey: 'Q',
                      label: qLabel,
                      resourceCost: qCost,
                      disabled: Boolean(qLock),
                      lockReason: qLock,
                      cd: zaahenRecast?0:hud.cdQ,
                      maxCd: hud.qCooldownMax??hud.maxCdQ,
                      highlight: qHighlight,
                      stacks: qStacks,
                      maxStacks: maxQStacks,
                      iconSrc: qIcon,
                      size: 48,
                      right: 112,
                      bottom: 4,
                      onClick: () => onTriggerSkill('Q'),
                    },
                    {
                      hotkey: 'W',
                      label: wLabel,
                      resourceCost: wCost,
                      disabled: Boolean(wLock),
                      lockReason: wLock,
                      cd: hud.cdW,
                      maxCd: hud.maxCdW,
                      highlight: wHighlight,
                      iconSrc: wIcon,
                      size: 48,
                      right: 100,
                      bottom: 56,
                      onClick: () => onTriggerSkill('W'),
                      onHoldChange: hud.champion === 'irelia' ? down => onTouchKey('KeyW', down) : undefined,
                    },
                    {
                      hotkey: 'E',
                      label: eLabel,
                      resourceCost: eCost,
                      cd: hud.cdE,
                      maxCd: hud.maxCdE,
                      highlight: eHighlight,
                      disabled: Boolean(eLock) || (isYone && recallActive),
                      lockReason: eLock,
                      iconSrc: eIcon,
                      size: 48,
                      right: 62,
                      bottom: 108,
                      onClick: () => onTriggerSkill('E'),
                    },
                    {
                      hotkey: 'R',
                      label: rLabel,
                      resourceCost: rCost,
                      cd: hud.cdR,
                      maxCd: hud.maxCdR,
                      highlight: rHighlight,
                      disabled: Boolean(rLock),
                      lockReason: rLock,
                      iconSrc: rIcon,
                      size: 50,
                      right: 4,
                      bottom: 116,
                      onClick: () => onTriggerSkill('R'),
                    },
                  ]}
                />
              </div>
            );
          }

          return (
            <div className="flex w-full items-end justify-center">
              <div className="pointer-events-auto flex items-center gap-1 sm:gap-1.5 bg-[#090f1c]/90 border border-slate-700/85 p-1 sm:p-1.5 backdrop-blur-sm">
                <SkillSlot
                  hotkey="Q"
                  label={qLabel}
                  resourceCost={qCost}
                  disabled={Boolean(qLock)}
                  lockReason={qLock}
                  cd={zaahenRecast?0:hud.cdQ}
                  maxCd={hud.qCooldownMax??hud.maxCdQ}
                  highlight={qHighlight}
                  stacks={qStacks}
                  maxStacks={maxQStacks}
                  onClick={() => onTriggerSkill('Q')}
                  iconSrc={qIcon}
                  twoLineLabel={hud.champion === 'zed'}
                />
                <SkillSlot
                  hotkey="W"
                  label={wLabel}
                  resourceCost={wCost}
                  disabled={Boolean(wLock)}
                  lockReason={wLock}
                  cd={hud.cdW}
                  maxCd={hud.maxCdW}
                  highlight={wHighlight}
                  onClick={() => onTriggerSkill('W')}
                  onHoldChange={hud.champion === 'irelia' ? down => onTouchKey('KeyW', down) : undefined}
                  titleText={hud.champion === 'irelia' ? 'Giữ W hoặc giữ biểu tượng, thả để chém (tối đa 2,75 giây)' : undefined}
                  iconSrc={wIcon}
                  twoLineLabel={hud.champion === 'zed'}
                />
                <SkillSlot
                  hotkey="E"
                  label={eLabel}
                  resourceCost={eCost}
                  cd={hud.cdE}
                  maxCd={hud.maxCdE}
                  highlight={eHighlight}
                  disabled={Boolean(eLock) || (isYone && recallActive)}
                  lockReason={eLock}
                  onClick={() => onTriggerSkill('E')}
                  iconSrc={eIcon}
                  twoLineLabel={hud.champion === 'zed'}
                />
                <SkillSlot
                  hotkey="R"
                  label={rLabel}
                  resourceCost={rCost}
                  cd={hud.cdR}
                  maxCd={hud.maxCdR}
                  highlight={rHighlight}
                  disabled={Boolean(rLock)}
                  lockReason={rLock}
                  onClick={() => onTriggerSkill('R')}
                  iconSrc={rIcon}
                  twoLineLabel={hud.champion === 'zed'}
                />
                <div className="h-8 w-px bg-slate-700 sm:mx-1 sm:h-10" />
                <div data-desktop-quick-items="" className="flex items-center gap-1">{quickButtons}</div>
              </div>
            </div>
          );
        })()}
      </div>
      {!showTouchControls && <GameVersionLabel location="game" className="fixed bottom-0.5 right-1 z-20 hidden [@media(hover:hover)_and_(pointer:fine)_and_(min-width:768px)]:block" />}
    </div>
  );
};

function VitalCaption({ label, value, boss = false, color }: {
  label: React.ReactNode;
  value: React.ReactNode;
  boss?: boolean;
  color?: string;
}) {
  return (
    <div data-vital-caption className={`flex items-center justify-between font-mono-num ${boss
      ? 'gap-2 text-[11px] font-semibold text-rose-200'
      : 'gap-1 text-[10px] font-medium text-slate-200'}`} style={color ? { color } : undefined}>
      <span>{label}</span>
      <span className="whitespace-nowrap">{value}</span>
    </div>
  );
}

function CombatResourceBar({ resource, champion, boss = false }: { resource: ResourceMeter; champion?:HudSnapshot['champion']; boss?: boolean }) {
  const { label, color } = resourceStyle(resource.kind,champion);
  const visibleCurrent=resource.current;
  return (
    <div className={`space-y-1 ${boss ? 'mt-1' : ''}`} data-combat-resource={resource.kind}>
      <VitalCaption boss={boss} label={label} value={`${visibleCurrent}/${resource.max}`} color={color} />
      <VitalMeter value={visibleCurrent} capacity={resource.max} label={label} color={color} />
    </div>
  );
}

function HealthBar({ hp, maxHp, shield, itemShield=0, executeReady, infinite }: {
  hp: number;
  maxHp: number;
  shield: number;
  itemShield?:number;
  executeReady?: boolean;
  infinite?: boolean;
}) {
  return <VitalMeter value={hp} capacity={maxHp} shield={shield} itemShield={itemShield} executeReady={executeReady} infinite={infinite}
    label="Máu" suffix="HP" ariaValueText={infinite ? 'Máu vô hạn' : undefined} />;
}

function VitalMeter({ value, capacity, label, suffix = label, color, shield = 0, itemShield=0, executeReady = false,
  infinite = false, ariaValueText }: {
  value: number;
  capacity: number;
  label: string;
  suffix?: string;
  color?: string;
  shield?: number;
  itemShield?:number;
  executeReady?: boolean;
  infinite?: boolean;
  ariaValueText?: string;
}) {
  // Keep a shield segment to the right of HP without overflowing the frame.
  const visualMax = Math.max(1, capacity, value + shield+itemShield);
  const width = (amount: number) => `${Math.max(0, Math.min(100, (amount / visualMax) * 100))}%`;
  const current = Math.ceil(Math.max(0, value));
  const max = Math.ceil(capacity);
  const fillWidth = width(value);
  const shieldWidth = width(shield);
  const itemShieldWidth=width(itemShield);
  const tween = 'transition-[width,left,opacity] duration-200 ease-out motion-reduce:transition-none';
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuenow={infinite ? 1 : current}
      aria-valuemax={infinite ? 1 : max}
      aria-valuetext={ariaValueText ?? `${current}/${max} ${suffix}${shield+itemShield > 0 ? `, ${Math.ceil(shield+itemShield)} giáp ảo` : ''}`}
      className={`relative h-2.5 w-full overflow-hidden border bg-slate-950 ${
        executeReady ? 'border-rose-300 motion-safe:animate-pulse' : 'border-slate-700/80'
      }`}
    >
      <div aria-hidden="true" className={`absolute left-0 top-0 bottom-px ${executeReady ? 'bg-rose-300' : color ? '' : 'bg-red-500'} ${tween}`}
        style={{ width: fillWidth, backgroundColor: color }} />
      {shield > 0 && (
        <div aria-hidden="true" className={`absolute top-0 bottom-px bg-slate-100 ${tween}`}
          style={{ left: fillWidth, width: shieldWidth }} />
      )}
      {itemShield>0&&<div data-item-shield-segment="" aria-hidden="true" className={`absolute top-0 bottom-px bg-fuchsia-200 ${tween}`} style={{left:width(value+shield),width:itemShieldWidth}}/>}
    </div>
  );
}

function CooldownClock({ cd, maxCd }: { cd: number; maxCd: number }) {
  if (cd <= 0 || maxCd <= 0) return null;
  const angle = Math.min(1, cd / maxCd) * 360;
  return <span aria-hidden="true" data-status-clock="" className="absolute inset-0"
    style={{ background: `conic-gradient(from 0deg, transparent 0deg ${360 - angle}deg, rgba(2,6,23,0.86) ${360 - angle}deg 360deg)` }} />;
}

function StatusTooltip({ label, detail, children }: { label: string; detail: string; children: React.ReactNode }) {
  return (
    <span data-status-tile="" className="pointer-events-auto group/status relative inline-flex shrink-0 cursor-default" tabIndex={0} role="img" aria-label={`${label}. ${detail}`}>
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute left-0 top-full z-50 mt-1 hidden w-52 border border-amber-500/50 bg-[#090f1c]/98 px-2.5 py-2 text-left text-[10px] leading-snug text-slate-200 shadow-lg group-hover/status:block group-focus/status:block"
      >
        <span className="mb-1 block font-semibold text-amber-300">{label}</span>
        <span className="block">{detail}</span>
      </span>
    </span>
  );
}

function getStatusSeconds(remaining: number): number {
  return Number.isFinite(remaining) && remaining > 0 ? Math.ceil(remaining) : 0;
}

function getStatusTenths(remaining: number): string {
  if (!Number.isFinite(remaining) || remaining <= 0) return '';
  return (Math.max(1, Math.ceil(remaining * 10 - 1e-7)) / 10).toFixed(1).replace('.', ',');
}

/** The shared status badge renders a number without a unit. */
function StatusCountdownBadge({ remaining, precision = 0 }: { remaining: number; precision?: 0 | 1 }) {
  const seconds = precision === 1 ? getStatusTenths(remaining) : getStatusSeconds(remaining);
  if (!seconds) return null;
  return (
    <span aria-hidden="true" data-status-countdown="" className="pointer-events-none absolute inset-0 grid place-items-center text-[10px] font-bold leading-none text-white drop-shadow-[0_1px_2px_#020617] font-mono-num">
      {seconds}
    </span>
  );
}

function GrievousStatus({source='brambleVest',remaining}:{source?:HudSnapshot['grievousSource'];remaining:number}) {
 const item=IONIA_GEAR[source];
 return <TimedStatusIcon src={item.icon} remaining={remaining} maxDuration={3} title="Vết Thương Sâu" description={`Giảm 40% hồi máu · Nguồn: ${item.title}.`} borderClass="border-red-500" precision={1}/>;
}

function YunaraESpeedStatus({remaining}:{remaining:number}){
  if(remaining<=0)return null;
  return <TimedStatusIcon src={YUNARA_ICONS.e} remaining={remaining} maxDuration={2} title="Tịnh Hồn Vũ Ảnh" description="+28% tốc chạy." borderClass="border-violet-400" precision={1} skillStatusId="yunara-e"/>;
}

function TimedStatusIcon({ src, remaining, maxDuration, title, description, borderClass, precision = 0,statusId,skillStatusId,zaahenQPhase }: {
  src: string;
  remaining: number;
  maxDuration: number;
  title: string;
  description: string;
  borderClass: string;
  precision?: 0 | 1;
  statusId?: string;
  skillStatusId?: string;
  zaahenQPhase?: number;
}) {
  return (
    <StatusTooltip label={title} detail={`${description} Còn ${remaining.toFixed(1)} giây.`}>
      <span className={`relative block h-6 w-6 overflow-hidden border ${borderClass}`} data-boot-buff={statusId} data-skill-buff={skillStatusId} data-zaahen-q-status={zaahenQPhase}>
        <img src={src} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
        <CooldownClock cd={remaining} maxCd={maxDuration} />
        <StatusCountdownBadge remaining={remaining} precision={precision} />
      </span>
    </StatusTooltip>
  );
}

function MercurialStatus({remaining,cd}:{remaining:number;cd:number}){
 const id='mercurial';if(remaining>0)return <TimedStatusIcon src={IONIA_GEAR[id].icon} remaining={remaining} maxDuration={1} title="Giải Thuật" description="Miễn hiệu ứng bất lợi" borderClass={itemBorderClass(id)} precision={1} statusId={id}/>;
 if(cd>0)return <TimedStatusIcon src={IONIA_GEAR[id].icon} remaining={cd} maxDuration={45} title="Giải Thuật" description="Hồi chủ động" borderClass={itemBorderClass(id)} precision={1} statusId={id}/>;
 return <GearStatusIcon id={id}/>;
}
function RuinedKingStatus({hits}:{hits:number}){
 const id='ruinedKing';return <StatusTooltip label="Hút Hồn" detail={`Đòn thường ${hits}/3 · đòn thứ 3 làm chậm 25% trong 2s`}><span data-ruined-king-hits={hits} className={`relative block h-6 w-6 overflow-hidden border ${itemBorderClass(id)}`}><img src={IONIA_GEAR[id].icon} alt="" className="h-full w-full object-cover"/><span className="absolute bottom-0 right-0 bg-slate-950/90 px-0.5 text-[8px] font-bold text-cyan-200">{hits}/3</span></span></StatusTooltip>;
}
function ShojinStatus({remaining,stackRemaining,stacks}:{remaining:number;stackRemaining:number;stacks:number}){
 const id='shojin';if(!remaining&&!stackRemaining)return <GearStatusIcon id={id}/>;
 return <StatusTooltip label="Ngọn Giáo Shojin" detail={`Nội Lực: +15 AH, còn ${remaining.toFixed(1)}s · Ngoại Lực: +${stacks*3}% sát thương kỹ năng, còn ${stackRemaining.toFixed(1)}s`}><span data-shojin-stacks={stacks} className={`relative block h-6 w-6 overflow-hidden border ${itemBorderClass(id)}`}><img src={IONIA_GEAR[id].icon} alt="" className="h-full w-full object-cover"/><CooldownClock cd={stacks?stackRemaining:remaining} maxCd={3}/><StatusCountdownBadge remaining={stacks?stackRemaining:remaining} precision={1}/><span className="absolute top-0 right-0 bg-slate-950/90 px-0.5 text-[8px] font-bold text-emerald-200">{stacks}/4</span></span></StatusTooltip>;
}
function SterakStatus({remaining,cd,shield}:{remaining:number;cd:number;shield:number}){
 const id='sterak';if(remaining>0)return <TimedStatusIcon src={IONIA_GEAR[id].icon} remaining={remaining} maxDuration={3} title="Sức Mạnh Sterak" description={`Khiên còn ${Math.ceil(shield)} · 50% kháng hiệu ứng từ Sterak`} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>;
 if(cd>0)return <TimedStatusIcon src={IONIA_GEAR[id].icon} remaining={cd} maxDuration={45} title="Sức Mạnh Sterak" description="Hồi cứu nguy chung với Nỏ Tử Thủ" borderClass={itemBorderClass(id)} precision={1} statusId={id}/>;
 return <GearStatusIcon id={id}/>;
}
function ShieldbowStatus({remaining,cd,shield}:{remaining:number;cd:number;shield:number}){
 const id='shieldbow',src=IONIA_GEAR[id].icon;
 if(remaining>0)return <TimedStatusIcon src={src} remaining={remaining} maxDuration={3} title="Bảo Hiểm Ma Pháp" description={`Khiên còn ${Math.ceil(shield)}`} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>;
 if(cd>0)return <TimedStatusIcon src={src} remaining={cd} maxDuration={45} title="Bảo Hiểm Ma Pháp" description="Hồi nội tại cứu nguy" borderClass={itemBorderClass(id)} precision={1} statusId={id}/>;
 return <GearStatusIcon id={id}/>;
}
function StatikkStatus({charge}:{charge:number}){
 return <StatusTooltip label="Tích Điện" detail={`${charge}/100 · đủ 100 đòn thường tiếp theo phóng điện.`}><span data-statikk-charge={charge} className={`relative block h-6 w-6 overflow-hidden border ${charge>=100?'border-cyan-300':itemBorderClass('statikkShiv')}`}><img src={IONIA_GEAR.statikkShiv.icon} alt="" className="h-full w-full object-cover"/><span className="absolute bottom-0 right-0 bg-slate-950/90 px-0.5 text-[8px] font-bold text-cyan-200">{charge}</span></span></StatusTooltip>;
}
function ShieldReaverStatus({reduction,remaining}:{reduction:number;remaining:number}){
 return <TimedStatusIcon src={IONIA_GEAR.serpentsFang.icon} remaining={remaining} maxDuration={3} title="Phá Khiên" description={`Giảm ${Math.round(reduction*100)}% lá chắn nhận được`} borderClass="border-rose-500" precision={1} statusId="serpentsFang"/>;
}
function BloodthirsterStatus({buff,cd,shield}:{buff:number;cd:number;shield:number}){
 const id='bloodthirster',src=IONIA_GEAR[id].icon;
 if(buff>0)return <TimedStatusIcon src={src} remaining={buff} maxDuration={2} title="Huyết Kiếm" description={`30% hút máu · Khiên ${Math.ceil(shield)}`} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>;
 if(cd>0)return <TimedStatusIcon src={src} remaining={cd} maxDuration={20} title="Huyết Kiếm" description={`Hồi nội tại · Khiên ${Math.ceil(shield)}`} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>;
 return <GearStatusIcon id={id}/>;
}
function CleaverShredStatus({stacks,remaining}:{stacks:number;remaining:number}){
 return <StatusTooltip label="Nghiền Vụn" detail={`Giảm ${stacks*6}% giáp · ${stacks}/5 cộng dồn · Còn ${remaining.toFixed(1)}s`}><span className="relative block h-6 w-6 overflow-hidden border border-rose-500" data-cleaver-shred={stacks}><img src={IONIA_GEAR.blackCleaver.icon} alt="" className="h-full w-full object-cover"/><CooldownClock cd={remaining} maxCd={6}/><StatusStackBadge count={stacks}/><StatusCountdownBadge remaining={remaining} precision={1}/></span></StatusTooltip>;
}
function gearGridColumns(count:number) {
  return count<=1?'grid-cols-1':count===2?'grid-cols-2':'grid-cols-3';
}

function GearStatusIcon({id}:{id:IoniaGear}) {
  return <img data-equipped-status-item={id} title={IONIA_GEAR[id].title} alt={IONIA_GEAR[id].title} src={IONIA_GEAR[id].icon} data-item-rarity={itemRarity(id)} className={`size-6 border object-contain ${itemBorderClass(id)}`}/>;
}

function GuinsooStatus({stacks,fullHits}:{stacks:number;fullHits:number}) {
  return <StatusTooltip label="Cuồng Đao Guinsoo" detail={`Thịnh Nộ: ${stacks}/4 cộng dồn (+${stacks*8}% tốc đánh); ${fullHits}/3 đòn sau khi đủ cộng dồn.`}>
    <span data-guinsoo-status="" className={`relative block h-6 w-6 overflow-hidden border ${itemBorderClass('guinsoo')}`}>
      <img src={IONIA_GEAR.guinsoo.icon} alt="" className="h-full w-full object-cover"/>
      <span className="absolute bottom-0 right-0 bg-slate-950/90 px-0.5 text-[8px] font-bold text-amber-200">{stacks}/4</span>
    </span>
  </StatusTooltip>;
}
function ArcaneStatus({id,remaining,max}:{id:'arcaneHand'|'arcaneOri';remaining:number;max:number}){
 return remaining>0?<TimedStatusIcon src={IONIA_GEAR[id].icon} remaining={remaining} maxDuration={max} title={IONIA_GEAR[id].title} description={getGearDescription(id)} borderClass={itemBorderClass(id)} precision={1} statusId={id}/>:<GearStatusIcon id={id}/>;
}
function HextechItemStatus({id,remaining,max}:{id:HextechItem;remaining:number;max:number}){
 const detail=id==='hextechRevolver'?'Đạn Ma Thuật · kích hoạt khi đánh thường trúng.':id==='hextechAlternator'?'Tăng Áp · kích hoạt khi gây sát thương.':'Trang bị kích hoạt · dùng ô nhanh 1–6 tương ứng.';
 return <StatusTooltip label={IONIA_GEAR[id].title} detail={detail+(remaining>0?` Hồi chung Hextech: ${Math.ceil(remaining)}s.`:' Sẵn sàng.')}>
  <span data-hextech-status={id} className={`relative block size-6 border ${itemBorderClass(id)}`}><img src={IONIA_GEAR[id].icon} alt="" className="size-full object-cover"/><CooldownClock cd={remaining} maxCd={max}/><StatusCountdownBadge remaining={remaining}/></span>
 </StatusTooltip>;
}
function VowDebtStatus({debt,id='knightsVow'}:{debt:number;id?:'knightsVow'|'deathDance'}){
 return <StatusTooltip label={id==='deathDance'?'Đối Mặt Với Cái Chết':'Hy Sinh Xứng Đáng'} detail={`Còn ${Math.ceil(debt)} sát thương đang được chuyển hoá thành các tick sát thương chuẩn.`}><span data-vow-debt-status="" className="relative grid size-6 place-items-center border border-rose-400 bg-slate-950"><img src={IONIA_GEAR[id].icon} alt="" className="absolute inset-0 size-full opacity-60"/><b className="relative bg-black/70 px-0.5 text-[9px] font-bold text-white">{Math.ceil(debt)}</b></span></StatusTooltip>;
}
function AdaptiveShellStatus(){return <StatusTooltip label="Vỏ Bọc Hư Không" detail="Đang kích hoạt: +30% giáp và kháng phép cộng thêm."><span data-adaptive-shell-active="" className="relative block size-6 overflow-hidden border border-violet-400"><img src={IONIA_GEAR.jaksho.icon} alt="" className="size-full object-cover"/><span className="absolute bottom-0 right-0 bg-slate-950/90 px-0.5 text-[8px] font-bold text-violet-200">30%</span></span></StatusTooltip>;}
function DeadMansStatus({charge}:{charge:number}){return <StatusTooltip label="Nhịp Độ Đáy Sâu" detail={`Tích tụ: ${charge}/100. Đòn thường trúng khi đầy tiêu hao toàn bộ.`}><span data-dead-mans-status="" className={`relative block h-6 w-6 overflow-hidden border ${itemBorderClass('deadMansPlate')}`}><img src={IONIA_GEAR.deadMansPlate.icon} alt="" className="size-full object-cover"/><span className="absolute bottom-0 right-0 bg-slate-950/90 px-0.5 text-[8px] font-bold text-amber-200">{charge}</span></span></StatusTooltip>;}
function KrakenStatus({hits}:{hits:number}) {
  return <StatusTooltip label="Móc Diệt Thủy Quái" detail={`Bắn Hạ: ${hits}/3 đòn thường đã trúng.`}>
    <span data-kraken-status="" className={`relative block h-6 w-6 overflow-hidden border ${itemBorderClass('krakenSlayer')}`}>
      <img src={IONIA_GEAR.krakenSlayer.icon} alt="" className="h-full w-full object-cover"/>
      <span className="absolute bottom-0 right-0 bg-slate-950/90 px-0.5 text-[8px] font-bold text-amber-200">{hits}/3</span>
    </span>
  </StatusTooltip>;
}

function ScytheStatus({id='scythe',gold,remaining,total}:{id?:'scythe'|'collector';gold:number;remaining:number;total:number}) {
  const active=gold>0&&remaining>0;
  return <StatusTooltip label={IONIA_GEAR[id].title} detail={`Vàng đã kiếm thêm: ${total.toLocaleString('vi-VN')} vàng.${active?` Vừa nhận +${gold} vàng.`:''}`}>
    <span data-scythe-status={active?"":undefined} data-equipped-status-item={active?undefined:id} data-item-rarity={itemRarity(id)} className={`relative block h-6 w-6 overflow-hidden border ${itemBorderClass(id)}`}>
      <img src={IONIA_GEAR[id].icon} alt="" className="h-full w-full object-cover" />
      {active&&<><CooldownClock cd={remaining} maxCd={1.5} />
      <StatusCountdownBadge remaining={remaining} precision={1} />
      <span data-scythe-gold="" aria-hidden="true" className="absolute top-0 right-0 z-10 bg-slate-950/90 px-0.5 text-[8px] font-bold leading-none text-amber-200 font-mono-num">+{gold}</span></>}
    </span>
  </StatusTooltip>;
}

function DoranHelmetStatus({stacks=0,remaining=0}: {stacks?:number;remaining?:number}) {
  const count=Math.max(0,Math.min(30,Math.floor(stacks)));
  return <StatusTooltip label="Mũ Doran" detail={`Đã tích ${count}/30 stack · +${(count/2).toLocaleString('vi-VN')} Giáp và Kháng phép; giảm dần sau 6 giây không chịu đòn.`}>
    <span data-doran-helmet-status="" data-item-rarity="normal" className={`relative block h-6 w-6 overflow-hidden border ${itemBorderClass('doranHelmet')}`}>
      <img src={IONIA_GEAR.doranHelmet.icon} alt="" className="h-full w-full object-cover" />
      <CooldownClock cd={remaining} maxCd={HELMET_HOLD_SECONDS+HELMET_DECAY_SECONDS} />
      <StatusCountdownBadge remaining={remaining} precision={1} />
      <span data-doran-helmet-stack="" aria-hidden="true" className="absolute top-0 right-0 z-10 bg-slate-950/90 px-0.5 text-[8px] font-bold leading-none text-amber-200 font-mono-num">{count}</span>
    </span>
  </StatusTooltip>;
}

function MejaiStatus({stacks}:{stacks?:number}){
 const count=sanitizeMejaiStacks(stacks);
 return <StatusTooltip label="Sách Chiêu Hồn Mejai" detail={`Vinh quang ${count}/${MEJAI_MAX_STACKS} · +${count*3} SMPT. Chết mất một nửa stack.`}>
  <span data-mejai-status="" data-item-rarity="vip" className={`relative block h-6 w-6 overflow-hidden border ${itemBorderClass('mejai')}`}><img src={IONIA_GEAR.mejai.icon} alt="" className="h-full w-full object-cover"/><span data-mejai-stack="" className="absolute bottom-0 right-0 bg-slate-950/90 px-0.5 text-[10px] font-bold leading-none text-amber-200 font-mono-num">{count}</span></span>
 </StatusTooltip>;
}

function DarkSealStatus({stacks}: {stacks?: number}) {
  const count=sanitizeDarkSealStacks(stacks);
  return <StatusTooltip label="Phong ấn hắc ám" detail={`Đã tích ${count}/${DARK_SEAL_MAX_STACKS} stack · +${(count/2).toLocaleString('vi-VN')} SMPT. Tử vong mất toàn bộ stack.`}>
    <span data-dark-seal-status="" data-item-rarity="normal" className={`relative block h-6 w-6 overflow-hidden border ${itemBorderClass('darkSeal')}`}>
      <img src={IONIA_GEAR.darkSeal.icon} alt="" className="h-full w-full object-cover" />
      <span data-dark-seal-stack="" aria-hidden="true" className="absolute bottom-0 right-0 bg-slate-950/90 px-0.5 text-[10px] font-bold leading-none text-amber-200 font-mono-num">{count}</span>
    </span>
  </StatusTooltip>;
}

function ZaahenQStatus({phase,remaining}:{phase?:number;remaining:number}){
  if(!phase||remaining<=0)return null;
  const label=phase===1?'Q1 đang kích hoạt':phase===2?'Q2 sẵn sàng tái kích hoạt':'Q2 đang kích hoạt';
  const detail=phase===1?'Đòn đánh kế tiếp chém hai nhịp và hồi máu.':phase===2?'Dùng Q lần nữa trước khi hết thời gian.':'Đòn đánh kế tiếp gây thêm sát thương và hất tung.';
  return <TimedStatusIcon zaahenQPhase={phase} src={ZAAHEN_ICONS.q} remaining={remaining} maxDuration={ZAAHEN_Q_WINDOW} title={label} description={detail} borderClass="border-amber-400"/>;
}
function ZaahenReviveStatus({remaining,stacks}:{remaining:number;stacks:number}){
  const ready=remaining<=0;
  const detail=ready?(stacks>=ZAAHEN_MAX_STACKS?'Sẵn sàng hồi sinh khi nhận sát thương chí tử.':'Hồi sinh đã sẵn sàng; cần đủ 8 Quyết Đoán.'):'Hồi chiêu nội tại còn '+Math.ceil(remaining)+'s.';
  return <StatusTooltip label="Hồi sinh Zaahen" detail={detail}><span data-zaahen-revive={ready?'ready':'cooldown'} className={`relative block h-6 w-6 overflow-hidden border ${ready?'border-emerald-300':'border-slate-600'}`}>
    <img src={ZAAHEN_ICONS.passive} alt="" className={`h-full w-full object-cover ${ready?'':'grayscale opacity-60'}`}/>
    <CooldownClock cd={remaining} maxCd={ZAAHEN_REVIVE_CD}/>
    <RotateCcw aria-hidden="true" className={`absolute bottom-0 right-0 size-2.5 bg-slate-950/90 ${ready?'text-emerald-200':'text-slate-300'}`}/>
    <StatusCountdownBadge remaining={remaining}/>
  </span></StatusTooltip>;
}
function StatusStackBadge({count}:{count:number}) {
  return count>0?<span data-status-stack="" className="absolute right-0 top-0 z-10 bg-slate-900 text-[8px] leading-none text-amber-200">{count}</span>:null;
}
function PassiveStatus({ zaahenStacks=0,zaahenStackRemaining=0,champion, cd, maxCd, shieldWindow = 0, shield = 0, ireliaStacks = 0, ireliaRemaining = 0,karmaStacks=0,yunaraStacks=0,xinPassive=0 }: { zaahenStacks?:number;zaahenStackRemaining?:number;xinPassive?:number;karmaStacks?:number;yunaraStacks?:number;champion: HudSnapshot['champion']; cd: number; maxCd: number; shieldWindow?: number; shield?:number; ireliaStacks?: number; ireliaRemaining?: number }) {
  const passive = CHAMPION_PASSIVES[champion];
  if(champion==='karma'){
    const ready=karmaStacks>=KARMA_MANTRA_MAX_STACKS;
    return <StatusTooltip label={ready?'Mantra sẵn sàng':'Tụ Hỏa'} detail={ready?'Q/W/E tiếp theo cường hóa.':karmaStacks+'/'+KARMA_MANTRA_MAX_STACKS+' lần tung Q/W/E thường.'}>
    <span data-karma-mantra-stacks={karmaStacks} className={'relative block h-6 w-6 border '+(ready?'border-emerald-300':'border-slate-500')}><img src={ready?KARMA_ICONS.r:KARMA_ICONS.passive} alt="Mantra" className="h-full w-full object-cover"/>{!ready&&<span className="absolute bottom-0 right-0 bg-black/80 text-[10px] text-white px-0.5">{karmaStacks}</span>}</span>
    </StatusTooltip>;
  }
  if(champion==='zaahen'){
    const ready=zaahenStacks>=ZAAHEN_MAX_STACKS;
    return <StatusTooltip label={passive.label} detail={`Quyết Đoán: ${zaahenStacks}/${ZAAHEN_MAX_STACKS} · ${zaahenStacks>0?'Còn '+zaahenStackRemaining.toFixed(1)+'s · ':''} ${ready?'Đủ Quyết Đoán':'Đánh trúng tướng để tích'}`}><span data-zaahen-stacks={zaahenStacks} className={`relative block h-6 w-6 border ${ready?'border-amber-300':'border-slate-600'}`}><img src={passive.icon} alt="" className="h-full w-full object-cover"/><CooldownClock cd={zaahenStacks>0?zaahenStackRemaining:0} maxCd={ZAAHEN_STACK_WINDOW}/><StatusStackBadge count={zaahenStacks}/><StatusCountdownBadge remaining={zaahenStacks>0?zaahenStackRemaining:0} precision={1}/></span></StatusTooltip>;
  }
  if(champion==='xinzhao'){
    return <StatusTooltip label={passive.label} detail={`Đòn đã tích: ${xinPassive}/2 · Đòn thứ ba gây thêm sát thương và hồi máu.`}><span data-xin-passive-stacks={xinPassive} className={`relative block h-6 w-6 border ${xinPassive===2?'border-amber-300':'border-slate-600'}`}><img src={passive.icon} alt="Quyết Đoán" className="h-full w-full object-cover"/><span className="absolute bottom-0 right-0 bg-black/85 px-0.5 text-[10px] text-white">{xinPassive}</span></span></StatusTooltip>;
  }
  if(champion==='yunara'){
    const stacks=Math.min(YUNARA_MAX_STACKS,Math.max(0,yunaraStacks)),ready=stacks===YUNARA_MAX_STACKS;
    return <StatusTooltip label={passive.label} detail={`Linh Châu: ${stacks}/${YUNARA_MAX_STACKS}${ready?' · Đủ Linh Châu để dùng Q.':' · Đánh trúng để tích.'}`}>
      <span data-yunara-passive-stacks={stacks} className={`relative block h-6 w-6 overflow-hidden border ${ready?'border-violet-300':'border-slate-600'}`}>
        <img src={passive.icon} alt="" className="h-full w-full object-cover"/>
        <span className="absolute bottom-0 right-0 bg-black/85 px-0.5 text-[10px] font-bold leading-none text-white">{stacks}</span>
      </span>
    </StatusTooltip>;
  }
  const inShieldWindow = champion === 'yasuo' && shieldWindow > 0;
  const isIrelia = champion === 'irelia';
  const remaining = champion === 'yasuo' ? (inShieldWindow ? shieldWindow : cd) : isIrelia ? ireliaRemaining : champion === 'shen' ? cd : 0;
  const detail = champion === 'yasuo'
    ? (inShieldWindow ? `Pha khiên còn ${remaining.toFixed(1)} giây.`
      : shield > 0 ? 'Đã có khiên nội tại. Thời lượng bắt đầu tính khi chịu đòn.'
        : 'Di chuyển để tích Nộ. Đủ 100 Nộ sẽ tự tạo khiên bằng 3% Máu tối đa.')
    : isPlayableIonianAlly(champion)
    ? ALLY_CHAMPION_SKILLS[champion].passiveDetail
    : 'Đòn đánh có tỉ lệ chí mạng tăng.';
  return (
    <StatusTooltip label={passive.label} detail={detail}>
      <span className="relative block h-6 w-6 overflow-hidden border border-slate-600">
        <img src={passive.icon} alt="" className="h-full w-full object-cover" />
        <CooldownClock cd={remaining} maxCd={isIrelia ? IRELIA_PASSIVE_SECONDS : inShieldWindow ? 1.25 : maxCd} />
        {isIrelia && <StatusStackBadge count={ireliaStacks}/>}
        <StatusCountdownBadge remaining={remaining} precision={isIrelia ? 1 : 0} />
      </span>
    </StatusTooltip>
  );
}

/** Display-only item slots retain the physical slot but cannot be activated. */
function QuickDisplaySlot({index,title,iconSrc}:{index:number;title:string;iconSrc?:string}) {
  const detail=iconSrc?'Nội tại tự động · Không cần bấm':'Ô nhanh trống';
  return <span data-quick-item-state={iconSrc?'passive':'empty'} data-quick-item-index={index+1}
    role="img" aria-label={iconSrc?title+'. '+detail:detail} title={iconSrc?title+' · '+detail:detail}
    tabIndex={iconSrc?0:undefined}
    className="group/quick relative flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 select-none items-center justify-center border border-slate-700/80 bg-slate-900 cursor-default">
    {iconSrc&&<>
      <img src={iconSrc} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover"/>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 border border-slate-950/55"/>
      <span role="tooltip" className="pointer-events-none absolute bottom-full left-0 sm:left-auto sm:right-0 z-50 mb-1 hidden w-max max-w-44 border border-slate-600 bg-[#090f1c]/98 px-2 py-1 text-left text-[10px] leading-tight text-slate-200 shadow-md group-hover/quick:block group-focus/quick:block">
        <span className="block font-semibold text-amber-200">{title}</span>
        <span>{detail}</span>
      </span>
    </>}
  </span>;
}

interface SkillSlotProps {
  hotkey: string;
  label?: string;
  cd: number;
  maxCd: number;
  highlight?: boolean;
  disabled?: boolean;
  lockReason?: string;
  stacks?: number;
  maxStacks?: number;
  quantity?: number;
  potionTier?: number;
  resourceCost?: SkillResourceCostValue;
  iconFallback?: string;
  titleText?: string;
  onClick: () => void;
  onHoldChange?: (down: boolean) => void;
  iconSrc?: string;
  twoLineLabel?: boolean;
  quickItemState?: 'ready'|'cooldown'|'unavailable';
}

const SkillSlot: React.FC<SkillSlotProps> = ({
  hotkey,
  label,
  cd,
  maxCd,
  highlight,
  disabled,
  lockReason,
  stacks,
  maxStacks,
  quantity,
  potionTier,
  resourceCost,
  iconFallback,
  titleText,
  onClick,
  onHoldChange,
  iconSrc,
  twoLineLabel,
  quickItemState,
}) => {
  const onCd = cd > 0;
  const activePointer = useRef<number | null>(null);
  const release = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (activePointer.current !== event.pointerId) return;
    activePointer.current = null;
    onHoldChange?.(false);
  };

  return (
    <button
      type="button"
      data-skill-hotkey={hotkey}
      data-quick-item-state={quickItemState}
      onPointerDown={onHoldChange ? event => {
        if (disabled || event.button !== 0 || activePointer.current !== null) return;
        event.preventDefault();
        event.stopPropagation();
        activePointer.current = event.pointerId;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        onHoldChange(true);
      } : undefined}
      onPointerUp={onHoldChange ? release : undefined}
      onPointerCancel={onHoldChange ? release : undefined}
      onLostPointerCapture={onHoldChange ? release : undefined}
      onClick={event => {
        // Pointer gestures already cast through the held-key path; retain keyboard activation.
        if (!onHoldChange || event.detail === 0) onClick();
      }}
      onContextMenu={(e) => e.preventDefault()}
      disabled={disabled}
      title={lockReason ?? titleText ?? label}
      aria-label={lockReason ?? (label ? `${label} (${hotkey})` : titleText ?? hotkey)}
      className={`relative flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 touch-manipulation select-none flex-col items-center justify-end overflow-hidden border transition-all duration-100 cursor-pointer active:scale-95 disabled:cursor-default disabled:active:scale-100 ${
        highlight
          ? 'border-teal-300 shadow-[0_0_12px_rgba(94,234,212,0.45)]'
          : quickItemState==='ready' ? 'border-teal-400/90 shadow-[0_0_5px_rgba(45,212,191,0.28)]'
          : hasPotionTierFrame(potionTier) ? 'border-transparent' : 'border-slate-700 hover:border-teal-500/70'
      }`}
    >
      {iconSrc ? (
        <img
          src={iconSrc}
          alt=""
          draggable={false}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover brightness-95 transition-transform duration-150"
        />
      ) : (
        <span className="absolute inset-0 grid place-items-center bg-slate-900 text-xs font-bold text-teal-200">{iconFallback}</span>
      )}
      <span className="absolute top-0 left-0 z-10 bg-[#070b14]/88 px-1 py-0.5 text-[10px] font-bold leading-none text-slate-100 font-mono-num">
        {hotkey}
      </span>
      {stacks !== undefined && stacks > 0 && (
        <span className="absolute top-0 right-0 z-10 bg-[#070b14]/88 px-1 py-0.5 text-[10px] font-bold leading-none text-teal-300 font-mono-num">
          {maxStacks === undefined ? stacks : `${stacks}/${maxStacks}`}
        </span>
      )}
      {quantity !== undefined && (
        <span className="absolute bottom-0 right-0 z-20 min-w-3 bg-[#070b14]/92 px-0.5 text-center text-[9px] font-bold leading-3 text-slate-100 font-mono-num">
          {quantity}
        </span>
      )}
      {label && !['Q','W','E','R'].includes(hotkey) && (
        <span className="relative z-10 w-full truncate bg-[#070b14]/82 py-0.5 text-center text-[9px] font-medium leading-none text-slate-100 sm:text-[10px]">
          {label}
        </span>
      )}

      <SkillResourceCost cost={resourceCost} />
      <CooldownClock cd={cd} maxCd={maxCd} />
      {quickItemState==='unavailable'&&<span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-slate-950/35"/>}
      <PotionTierFrame tier={potionTier}/>
      {lockReason && (
        <span aria-hidden="true" className="absolute inset-0 z-30 grid place-items-center bg-slate-950/70 text-xl font-black text-rose-300">×</span>
      )}
      {onCd && !lockReason && (
        <span className="absolute inset-0 z-20 grid place-items-center pb-0.5 text-xs font-bold text-white drop-shadow font-mono-num">
          {cd >= 10 ? Math.ceil(cd) : Math.max(0.1, cd).toFixed(1)}
        </span>
      )}
    </button>
  );
};
