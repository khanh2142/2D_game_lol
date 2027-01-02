import {ireliaQOnHitDamage} from './ireliaQOnHit';
import {IRELIA_Q_ON_HIT_SCALE} from '../champions/ireliaSkillBalance';
import {recordDeathDanceExchange,claimDeathDanceHeal} from './deathDance';
import {damageDelayNote} from './knightsVow';
import {xinRBlocks} from '../champions/xinzhaoCombat';
import {YUNARA_HURT_DURATION} from '../champions/yunaraVisual';
import {absorbOriShield,recordOriHit,clearOriTransient} from './arcaneItemRules';
import {hextechProcDamage,armHextech,HEXTECH_SHARED_CD} from './hextechItemRules';
import {armThornReaction} from './thornReactionVisual';
import {armAdaptiveShell,playerBonusDefense} from './adaptiveShell';
import {armDespair,tickDespair,despairDamage,despairHeal,isDespairTarget,DESPAIR_RADIUS} from './unendingDespair';
import {tickImmolate,immolateDamage,inImmolateRange,inAuraRange} from './immolate';
import {triggerBlackCleaver,cleaverArmorFactor,cleaverReducedArmor} from './blackCleaver';
import {triggerPhageRage} from './phage';
import {deadMansHit,consumeDeadMansPlate} from './deadMansPlate';
import {applyGrievousWounds,healingScale,thornReflection,claimThornProc,type ThornStrike,type ThornItem} from './grievousWounds';
import {guinsooEquipped,guinsooHitDamage,guinsooLanded} from './guinsoo';
import {krakenEquipped,krakenHitDamage,krakenNextCount} from './krakenSlayer';
import {twilightPhase,twilightHit,TWILIGHT_DARK_DAMAGE} from './twilightBow';
import {slingshotHitDamage,SLINGSHOT_COOLDOWN,SLINGSHOT_SLOW_SECONDS} from './slingshot';
import {crowdControlScale,skillCooldownScale} from './bootEffects';
import {getEnemyOffense} from './encounterBalance';
import {revealIxtalBrush} from '../campaign/ixtalBrush';
import {beginShadowRescue,shadowSceneLocked} from './shadowQuest';
import {mercurialImmune,mercurialUntargetable} from './mercurialState';
import {ruinedKingBonus,recordRuinedKingBasic} from './ruinedKing';
import {recordShojinHit,shojinSkillScale} from './shojin';
import {resolveShieldbowHit,lifelineItem,sterakBonusAttack} from './shieldbow';
import {collectorExecute} from './collector';
import {energizedReady,acceptEnergizedBasic,statikkMagic,statikkChain,spawnStatikkArc} from './energized';
import {applyShieldReaver,shieldGainScale} from './shieldReaver';
import {applyLifesteal,armBloodthirster,bloodthirsterShield,absorbBloodthirster} from './bloodthirster';
import { eclipseShield,recordEclipseHit,absorbEclipse,type EclipseStrike } from './eclipse';
import {deferVowDamage,tickVowDebt} from './knightsVow';
import {botGearDefense,botGearShield,botHelmetHit,botResolvedHit,botSkillDamageScale} from './devBotGear';
import { recordHelmetHit } from './doranHelmet';
import {isYoneBotUntargetable,isYonePlayerUntargetable} from '../yone';
import { YASUO_FLOW_SHIELD_RATIO, YASUO_FLOW_SHIELD_WINDOW, yasuoArmorFactor } from './yasuoFlow';
import { bridgeCinematicLocked, bridgePhaseHpFloor } from './bridgeBossPhases';
import { shenRefugeProtects } from '../champions/shenKit';
import {infinityEdgeCritBonus} from './infinityEdge';
import {tryZaahenRevive,zaahenBonusAD} from '../champions/zaahenCombat';
import { isChampionTarget } from './targetKind';
import { recordIreliaPassiveHit,ireliaPassiveAttackBonus,type IreliaPassiveCast } from '../champions/ireliaPassive';
import { ionianImpactCue, isIonianAudioChampion, type IonianAudioChampion, type IonianImpactCue } from '../ionianGameAudio';
import { yasuoImpactCue } from '../yasuoGameAudio';
import { ATAKHAN_LEGACY_KIND } from './atakhanStory';
import { SHEN_HURT_DURATION } from './shenSprites';
import { soundFX } from '../audio';
import type { ChampionKind, DamageKind, DevDamageLogEntry, EnemyEntity, PlayerSaveData } from '../types';
import {
  CHAMPION_NAMES,
} from '../worldData';
import {bootOmnivamp,bootSkillDamageScale} from './bootEffects';
import { ioniaGearBonus, getEquippedLethality,getOmnivampHeal, DORAN_RING_RESTORE, DORAN_RING_INTERVAL, isIoniaGearEquipped, loseDarkSealStacks, getEquippedBasicHitPhysicalBonus, getNashorHitDamage, getWitsEndHitDamage, type IoniaGear } from './ioniaGear';
import { changeResource } from './combatResource';
import {combatLogChampion,combatLogAction,combatLogHpDamage,DEV_COMBAT_LOG_LIMIT} from './devCombatLog';
import {handleEnemyDeath} from './quests';
import {atakhanRendDefense} from './atakhanRend';
import {isFinalAtakhanBoss,finalAtakhanHpFloor,isFinalAtakhanActive,isFinalAtakhanScene} from './finalAtakhan';
import { resetAllyChampionState } from '../champions/ionianChampionState';
import type { GameEngineContext } from './context';
import { computeChampionStats, computePlayerDefense, computeOutgoingDamage, computeIncomingDamage, splitMixedBasicDamage, type MixedBasicMagic } from './damageMath';
export * from './damageMath';

export const Q3_KNOCKUP_SPEED = 320;
export const Q3_STUN_DURATION = 0.75;
export const DAMAGE_COLORS: Record<DamageKind, string> = {
  physical: '#ffffff',
  magic: '#5ab9ff',
  crit: '#ff643c',
  true: '#e9e3ff',
};

export function tickChampionShield(
  shield: number, shieldTimer: number, passiveCd: number, dt: number,
  yasuoCooldown: number,
  preparedYasuoMaxHp?: number
): { shield: number; shieldTimer: number; passiveCd: number } {
  if (shieldTimer > 0) {
    if (shieldTimer > dt + 1e-9) return { shield, shieldTimer: shieldTimer - dt, passiveCd };
    // An unused R shield loses only the temporary bonus, not the prepared Flow.
    if (shield > 0 && preparedYasuoMaxHp !== undefined) return { shield: Math.max(1,Math.round(preparedYasuoMaxHp*YASUO_FLOW_SHIELD_RATIO)), shieldTimer: 0, passiveCd: 0 };
    return { shield: 0, shieldTimer: 0, passiveCd: Math.max(0, yasuoCooldown - Math.max(0, dt - shieldTimer)) };
  }
  return { shield, shieldTimer, passiveCd: Math.max(0, passiveCd - dt) };
}

export function pushDevLog(ctx: GameEngineContext, entry: Omit<DevDamageLogEntry, 'id' | 'timeSec'>): void {
  if (!ctx.dev.isDevMode) return;
  const sourceChampion=entry.sourceChampion??combatLogChampion(entry.sourceName);
  ctx.dev.damageLogs.unshift({
    ...entry,
    sourceChampion,
    targetChampion:entry.targetChampion??combatLogChampion(entry.targetName),
    action:entry.action??combatLogAction(entry.sourceName,entry.hitType,sourceChampion),
    id: ctx.dev.logUid++,
    timeSec: Number(ctx.time.toFixed(1)),
  });
  if (ctx.dev.damageLogs.length > DEV_COMBAT_LOG_LIMIT) {
    ctx.dev.damageLogs.length = DEV_COMBAT_LOG_LIMIT;
  }
}

export function addShake(ctx: GameEngineContext, intensity: number, duration: number): void {
  ctx.shakeIntensity = Math.max(ctx.shakeIntensity, intensity);
  ctx.shakeTimer = Math.max(ctx.shakeTimer, duration);
}

export function spawnBurst(ctx: GameEngineContext, x: number, y: number, color: string, count: number, speed: number): void {
  const visualOffsetY=ctx.effectOffsetAt?.(x,y)??0;
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = speed * (0.35 + Math.random() * 0.65);
    const maxLife = 0.28 + Math.random() * 0.25;
    ctx.particles.push({
      x,
      y,
      visualOffsetY,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      size: 2.2 + Math.random() * 2.8,
      color,
      alpha: 0.9,
      life: maxLife,
      maxLife,
      gravity: 280,
    });
  }
}

export function spawnFloatingText(
  ctx: GameEngineContext,
  x: number,
  y: number,
  text: string,
  color: string,
  scale = 1,
  critical = false,
  category: 'damage' | 'status' | 'info' = 'info'
): void {
  ctx.floatingTexts.push({
    x,
    y,
    visualOffsetY:ctx.effectOffsetAt?.(x,y)??0,
    vy: -52,
    text,
    color,
    scale,
    critical,
    category,
    life: 0.85,
    maxLife: 0.85,
  });
}

export function spawnDamageText(
  ctx: GameEngineContext,
  x: number,
  y: number,
  amount: number,
  kind: DamageKind,
  taken = false,
  critical = kind === 'crit'
): void {
  const scale = Math.min(1.95, 0.78 + Math.sqrt(amount) * 0.065);
  spawnFloatingText(ctx, x, y, `${taken ? '-' : ''}${amount}`, DAMAGE_COLORS[kind], scale, critical, 'damage');
}

export function knockupEnemy(ctx: GameEngineContext, e: EnemyEntity, duration=Q3_STUN_DURATION): void {
  if (e.dead || e.suspendedTimer > 0 || isYoneBotUntargetable(e)||mercurialImmune(e,ctx.time)) return;

  e.knockedUpAt = ctx.time;
  e.airborneTimer = Math.max(e.airborneTimer, duration);
  e.vx = 0;
  // On its support Atakhan's smoke tail stays anchored. The knock-up
  // window still counts for interruption and Yasuo's follow-up.
  if (e.kind === ATAKHAN_LEGACY_KIND && e.onGround) e.vy = 0;
  else {
    e.vy = -Q3_KNOCKUP_SPEED;
    e.onGround = false;
  }
  e.aiState = 'patrol';
  e.aiTimer = 0;

  if (e.isDummy) {
    e.hitFlashTimer = 0.46;
  }
}

export function knockupDuelPlayer(ctx: GameEngineContext, duration=Q3_STUN_DURATION): void {
  const p = ctx.player;
  const unstoppable = ctx.getChampion() === 'yone' && (ctx.yone.action?.kind === 'r' || ctx.yone.action?.kind === 'eBack');
  if (p.hp <= 0 || unstoppable||mercurialImmune(p,ctx.time)) return;
  ctx.yone.action = null;
  p.dashingTimer = p.attackAnimTimer = p.wAnimTimer = 0;
  p.onGround = false;
  p.vx = 0;
  p.vy = -Q3_KNOCKUP_SPEED;
  ctx.duelKnockup = Math.max(ctx.duelKnockup, duration);
  spawnFloatingText(ctx, p.x + p.w / 2, p.y - 44, 'HẤT TUNG!', '#a5f3fc', 0.92, false, 'status');
}

/** Percentage-health skills must use the finite practice HP pool, not the dummy's immortal sentinel. */
export function combatTargetMaxHp(target: Pick<EnemyEntity,'isDummy'|'maxHp'|'dummyHealth'>): number {
  const hp = target.isDummy ? target.dummyHealth?.maxHp ?? target.maxHp : target.maxHp;
  return Number.isFinite(hp) ? Math.max(0,hp) : 0;
}

/** Only visual reaction is throttled; HP, shield damage, sound, logs and CC
 * continue to be processed for every legitimate hit. Each actor has its own clock. */
export const SOLO_HURT_ANIM_COOLDOWN=.8;
export function allowSoloHurtAnimation(actor:{hurtAnimReadyAt?:number},now:number,solo:boolean):boolean {
 if(!solo)return true;
 if((actor.hurtAnimReadyAt??-Infinity)>now+1e-8)return false;
 actor.hurtAnimReadyAt=now+SOLO_HURT_ANIM_COOLDOWN;
 return true;
}

function eclipseStrike(ctx:GameEngineContext,label:string,hitType:'basic'|'skill'|'echo',source?:EnemyEntity,token?:object):EclipseStrike{
 const champion=source?.bot?.champion??ctx.getChampion();
 let action=hitType==='basic'?'A':combatLogAction(label,'skill',champion);
 // Unknown labels remain stable for recurring ticks; named ability phases map to common Q/W/E/R.
 if(action==='?')action=(label.split(' · ')[0]||label).trim() as typeof action;
 const slot=action==='EQ'?'q':action==='Q'||action==='W'||action==='E'||action==='R'?action.toLowerCase() as 'q'|'w'|'e'|'r':undefined;
 const gear=source?.bot?.devGear?.gear??ctx.save.ioniaGear;
 const cd=slot?(source?.bot?source.bot.cooldowns[slot]:({q:ctx.player.cdQ,w:ctx.player.cdW,e:ctx.player.cdE,r:ctx.player.cdR})[slot]):0;
 const castStamp=cd>0?ctx.time+cd*skillCooldownScale(gear):undefined;
 return {action,at:ctx.time,token,castStamp};
}
export function damageEnemy(
  ctx: GameEngineContext,
  e: EnemyEntity,
  rawDamage: number,
  forceCrit: boolean,
  heavyImpact: boolean,
  skillLabel = 'Đánh',
  hitType: 'basic' | 'skill' | 'echo' = 'skill',
  kind: DamageKind = 'physical',
  onDeath?: (enemy: EnemyEntity) => void,
  bypassShield = false,
  { allowRandomCrit = true, splitPhysicalMagic = false, hitAudio = true, applyArmorPenBonus = true, ireliaPassive, mixedBasicMagic, reflected=false, aura=false, thornStrike,itemActive=false,onLanded,impactCue,ireliaQOnHit=false }:
    { allowRandomCrit?: boolean; splitPhysicalMagic?: boolean; hitAudio?: boolean; applyArmorPenBonus?: boolean; ireliaPassive?: IreliaPassiveCast | 'basic'; mixedBasicMagic?:MixedBasicMagic; reflected?:boolean; aura?:boolean; thornStrike?:ThornStrike;itemActive?:boolean;onLanded?:()=>void; impactCue?:IonianImpactCue;ireliaQOnHit?:boolean } = {}
): number {
  if(ctx.dev.practice&&(ctx.dev.practiceEnding||ctx.player.hp<=0))return 0;
  // Reject invalid damage rather than contaminating stats, health, or damage text.
  if (!Number.isFinite(rawDamage) || (hitType==='basic'&&mercurialUntargetable(e,ctx.time)) || isYoneBotUntargetable(e) || (e.bot?.champion==='zed'&&(e.bot.zed?.invulnerableUntil??0)>ctx.time)) return 0;
  if (shadowSceneLocked(ctx)||isFinalAtakhanScene(ctx)) return 0;
  if(e.bot?.champion==='zaahen'&&(e.bot.ionian?.visual.zaahen?.reviving??0)>0)return 0;
  if(!reflected&&!aura&&e.bot?.champion==='xinzhao'&&xinRBlocks(e,ctx.player,e.bot.ionian?.visual.xin?.rRemaining)){spawnFloatingText(ctx,e.x+e.w/2,e.y-24,'BÁN NGUYỆT · CHẶN','#fde68a',.65);pushDevLog(ctx,{sourceName:CHAMPION_NAMES[ctx.getChampion()]+' ('+skillLabel+')',targetName:e.name,sourceChampion:ctx.getChampion(),targetChampion:'xinzhao',direction:'outgoing',hitType:hitType==='basic'?'basic':'skill',damageKind:kind,hpDamage:0,shieldAbsorbed:0,rawDamage:Math.round(rawDamage),finalDamage:0,note:'Chặn bởi Bán Nguyệt Thương (ngoài vòng)'});return 0;}
  let bonusPhysicalDamage=hitType==='basic'&&kind!=='true'?getEquippedBasicHitPhysicalBonus(ctx.save.ioniaGear):0;
  revealIxtalBrush(ctx);
  if (e.bridgeSkirmish && (!ctx.bridgeAssist?.opened || bridgeCinematicLocked(ctx.bridgeAssist))) return 0;
  if (hitType === 'basic' && !!e.bot && ctx.enemies.some(guard => !guard.dead && guard.bot?.champion === 'shen' &&
      guard.bot.ionian && shenRefugeProtects(guard.bot.ionian.visual,e))) {
    if (!soundFX.playIonianImpact('shen', 'wHit')) soundFX.playBlockProjectile();
    spawnFloatingText(ctx, e.x + e.w / 2, e.y - 14, 'BẢO HỘ · CHẶN', '#93c5fd', .75);
    pushDevLog(ctx,{sourceName:CHAMPION_NAMES[ctx.getChampion()]+' ('+skillLabel+')',targetName:e.name,sourceChampion:ctx.getChampion(),targetChampion:e.bot?.champion,direction:'outgoing',hitType:'basic',damageKind:kind,hpDamage:0,shieldAbsorbed:0,rawDamage:Math.round(rawDamage+bonusPhysicalDamage+(mixedBasicMagic?.damage??0)),finalDamage:0,note:'Chặn hoàn toàn bởi Bảo Hộ (W)'});
    return 0;
  }
  if(rawDamage>0&&!reflected&&!e.dead&&applyShieldReaver(e,ctx.save.ioniaGear,ctx.getChampion(),ctx.time,e.bot?(scale)=>{if(e.bot){e.bot.shield*=scale;if(e.bot.devGear?.eclipse)e.bot.devGear.eclipse.shield*=scale;}if(e.arcaneOri)e.arcaneOri.shield*=scale;if(e.bloodthirster)e.bloodthirster.shield*=scale;if(e.shieldbow)e.shieldbow.shield*=scale;}:undefined))ctx.hudVitalDirty=true;
  const qOnHit=ireliaQOnHit&&ctx.getChampion()==='irelia'&&hitType==='skill'&&kind==='physical'&&!reflected&&!aura&&!itemActive&&rawDamage>0
    ?ireliaQOnHitDamage(ctx.save.ioniaGear,computeChampionStats(ctx.save.level,'irelia',ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks).magicPower,e.dummyHealth?.hp??e.hp,isChampionTarget(e)):undefined;
  bonusPhysicalDamage+=qOnHit?.physical??0;
  const ruinedKingBasic=hitType==='basic' &&kind!=='true'&&!reflected&&!aura&&!itemActive&&rawDamage>0;
  if(ruinedKingBasic||(hitType==='basic'&&itemActive&&skillLabel==='Dao Điện Statikk · Phóng Điện'))bonusPhysicalDamage+=ruinedKingBonus(ctx.save.ioniaGear,ctx.getChampion(),e.dummyHealth?.hp??e.hp,isChampionTarget(e));
  const deadMansBonus=hitType==='basic'&&kind!=='true'&&rawDamage>0?deadMansHit(ctx.player,ctx.save.ioniaGear,playerBonusDefense(ctx,'physical')):0;
  bonusPhysicalDamage+=deadMansBonus;
  const krakenAttack=hitType==='basic'&&kind!=='true'&&rawDamage>0&&krakenEquipped(ctx.save.ioniaGear);
  if(krakenAttack)bonusPhysicalDamage+=krakenHitDamage(ctx.save.ioniaGear,ctx.krakenHits,e.dummyHealth?.hp??e.hp,e.dummyHealth?.maxHp??e.maxHp,!e.isBoss&&isChampionTarget(e));
  const twilightAttack=hitType==='basic'&&kind!=='true'&&rawDamage>0?twilightPhase(ctx.save.ioniaGear,ctx.twilightBow):undefined;
  const twilightMagic=twilightAttack==='dark'?TWILIGHT_DARK_DAMAGE:0;
  const guinsooAttack=hitType==='basic'&&kind!=='true'&&rawDamage>0&&guinsooEquipped(ctx.save.ioniaGear);
  const guinsooMagic=guinsooAttack?guinsooHitDamage(ctx.save.ioniaGear,ctx.guinsoo,ctx.time):0;
  const witsMagic=hitType==='basic'&&kind!=='true'&&rawDamage>0?getWitsEndHitDamage(ctx.save.ioniaGear,computeChampionStats(ctx.save.level,ctx.getChampion(),ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks).magicPower):0;
  const nashorMagic=hitType==='basic'&&kind!=='true'&&rawDamage>0?getNashorHitDamage(ctx.save.ioniaGear,computeChampionStats(ctx.save.level,ctx.getChampion(),ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks).magicPower):0;
  const slingshotMagic=hitType==='basic'&&kind!=='true'&&rawDamage>0?slingshotHitDamage(ctx.save.ioniaGear,ctx.slingshotReadyAt,ctx.time,computeChampionStats(ctx.save.level,ctx.getChampion(),ctx.save.ioniaGear,ctx.save.darkSealStacks,ctx.save.mejaiStacks).magicPower):0;
  const revolverMagic=!reflected&&!aura&&!itemActive&&kind!=='true'&&rawDamage>0?hextechProcDamage(ctx.save.ioniaGear,ctx.player,ctx.save.level,ctx.time,hitType):0;
  const statikkBasic=hitType==='basic'&&!reflected&&!aura&&!itemActive&&kind!=='true'&&rawDamage>0;
  const statikkBonus=statikkBasic&&energizedReady(ctx.player,ctx.save.ioniaGear)?statikkMagic(e):0;
  const itemShield=eclipseShield(e.bot?.devGear?.gear,e.bot?.devGear?.eclipse,ctx.time);
  const bloodShield=bloodthirsterShield(e,e.bot?.devGear?.gear,ctx.time);
  const result = computeOutgoingDamage({
    rawDamage:hitType==='skill'&&!reflected&&!aura&&!itemActive?rawDamage*bootSkillDamageScale(ctx,e.isBoss)*(kind==='true'?1:shojinSkillScale(ctx.player,ctx.save.ioniaGear)):rawDamage,
    forceCrit,
    hitType,
    kind,
    armorPenActive: false,
    attackerLevel: ctx.save.level,
    attackerAttack: isIoniaGearEquipped(ctx.save.ioniaGear,'infinityEdge')?computeChampionStats(ctx.save.level,ctx.getChampion(),ctx.save.ioniaGear).attack+(ctx.getChampion()==='irelia'?ireliaPassiveAttackBonus(ctx.allyChampion.ireliaPassiveStacks??0):ctx.getChampion()==='zaahen'?zaahenBonusAD(ctx.allyChampion.zaahen):0):undefined,
    suppressCritItem:reflected||aura||itemActive,
    attackerGear:ctx.save.ioniaGear,
    allowRandomCrit,
    splitPhysicalMagic,
    targetResistance:splitPhysicalMagic||kind==='magic'?e.magicResist:e.armor,
    physicalArmorFactor:cleaverArmorFactor(e,ctx.time)*(applyArmorPenBonus?yasuoArmorFactor(ctx.getChampion(),ctx.player.armorPenTimer):1),
    bonusPhysicalDamage,
    allowSkillPhysicalBonus:!!qOnHit,
    bonusPhysicalResistance:e.bot?(e.armor??computePlayerDefense(e.bot.level,'physical',e.bot.champion))+botGearDefense(e,ctx.time,'physical'):e.armor,
    allowSkillMagicBonus:revolverMagic>0||!!qOnHit,
    bonusMagicDamage:(mixedBasicMagic?.damage??0)+slingshotMagic+revolverMagic+twilightMagic+nashorMagic+witsMagic+guinsooMagic+statikkBonus+(qOnHit?.magic??0),
    bonusMagicResistance:(mixedBasicMagic||slingshotMagic||revolverMagic||twilightMagic||nashorMagic||witsMagic||guinsooMagic||statikkBonus||qOnHit?.magic)&&e.bot
      ? (e.magicResist??computePlayerDefense(e.bot.level,'magic',e.bot.champion))+botGearDefense(e,ctx.time,'magic')
      : e.magicResist,
    bot: e.bot ? { ...e.bot, shield:e.bot.shield+itemShield+bloodShield,maxHp: e.maxHp,currentHp:e.hp,gearDefense:botGearDefense(e,ctx.time,splitPhysicalMagic?'magic':kind==='crit'?'physical':kind),doranShield:botGearShield(e), ireliaWHolding: e.bot.ionian?.visual.ireliaWHold !== undefined &&
      !(e.airborneTimer > 0 || e.suspendedTimer > 0 || e.stunnedUntilLanding || (e.stunTimer ?? 0) > 0) } : undefined,
    bypassShield,
  });

  if (!Number.isFinite(result.finalDamage) || !Number.isFinite(result.shieldAbsorbed)) return 0;
  let statikkTargets:EnemyEntity[]=[];
  if(ruinedKingBasic&&!e.dead&&result.finalDamage+result.shieldAbsorbed>0&&recordRuinedKingBasic(ctx.player,ctx.save.ioniaGear,e,ctx.time,crowdControlScale(e.bot?.devGear?.gear,e,ctx.time)))ctx.hudVitalDirty=true;
  if(statikkBasic&&result.finalDamage+result.shieldAbsorbed>0){if(acceptEnergizedBasic(ctx.player,ctx.save.ioniaGear))ctx.hudVitalDirty=true;if(statikkBonus>0){statikkTargets=statikkChain(e,ctx.enemies,ctx.save.level);spawnStatikkArc(ctx,ctx.player,e);}}
  const applyStatikkChain=()=>{let from=e;for(const target of statikkTargets.slice(1)){if(target.dead||target.hp<=0||ctx.player.hp<=0)continue;spawnStatikkArc(ctx,from,target);damageEnemy(ctx,target,statikkMagic(target),false,false,'Dao Điện Statikk · Phóng Điện','basic','magic',dead=>handleEnemyDeath(ctx,dead),false,{allowRandomCrit:false,applyArmorPenBonus:false,itemActive:true,hitAudio:false});from=target;}};
  let thornProc:ThornItem|undefined;
  if(result.finalDamage+result.shieldAbsorbed>0){if(!reflected&&!aura){if(!e.isDummy&&!e.dead&&e.hp>0){const shellP=armAdaptiveShell(ctx.player,ctx.save.ioniaGear,ctx.time),shellE=armAdaptiveShell(e,e.bot?.devGear?.gear,ctx.time);if(shellP||shellE)ctx.hudVitalDirty=true;}if(isDespairTarget(e)){const pDespair=armDespair(ctx.player,ctx.save.ioniaGear,ctx.time),eDespair=armDespair(e,e.bot?.devGear?.gear,ctx.time);if(pDespair||eDespair)ctx.hudVitalDirty=true;}}if(!reflected&&!aura&&!e.dead&&e.hp>0&&(thornProc=claimThornProc(e.bot?.devGear?.gear,e,thornStrike))){applyGrievousWounds(e.bot?.devGear?.gear,ctx.player,ctx.time,true);armThornReaction(e,e.bot?.devGear?.gear,ctx.time);ctx.hudVitalDirty=true;}
    mixedBasicMagic?.onResolved?.();onLanded?.();if(!reflected&&!aura&&!itemActive&&hitType!=='echo'&&!e.dead&&rawDamage>0&&recordShojinHit(ctx.player,ctx.save.ioniaGear,ctx.time,hitType==='skill'&&kind!=='true'))ctx.hudVitalDirty=true;if(!reflected&&!aura&&!e.dead&&rawDamage>0&&(kind==='physical'||kind==='crit'||splitPhysicalMagic||bonusPhysicalDamage>0||(result.critItemRawDamage??0)>0)&&triggerBlackCleaver(ctx.player,ctx.save.ioniaGear,e,ctx.time))ctx.hudVitalDirty=true;if(hitType==='basic'&&!reflected&&!aura&&!itemActive&&rawDamage>0&&!e.dead&&triggerPhageRage(ctx.player,ctx.save.ioniaGear))ctx.hudVitalDirty=true;if(revolverMagic){armHextech(ctx.player,ctx.time,ctx.dev.isDevMode&&!ctx.dev.practice&&ctx.dev.noCooldown?0:HEXTECH_SHARED_CD);ctx.hudVitalDirty=true;}if(deadMansBonus){consumeDeadMansPlate(ctx.player,ctx.time);ctx.hudVitalDirty=true;}if(guinsooAttack){ctx.guinsoo=guinsooLanded(ctx.save.ioniaGear,ctx.guinsoo,ctx.time);ctx.hudVitalDirty=true;}if(krakenAttack){ctx.krakenHits=krakenNextCount(ctx.krakenHits);ctx.hudVitalDirty=true;}if(twilightAttack){ctx.twilightBow=twilightHit(ctx.save.ioniaGear,ctx.twilightBow,ctx.time);ctx.hudVitalDirty=true;}if(slingshotMagic){ctx.slingshotReadyAt=ctx.time+SLINGSHOT_COOLDOWN;e.slingshotSlowUntil=Math.max(e.slingshotSlowUntil??0,ctx.time+SLINGSHOT_SLOW_SECONDS*crowdControlScale(e.bot?.devGear?.gear,e,ctx.time));ctx.hudVitalDirty=true;}}
  if (e.bot) {
    const champAbsorbed=absorbEclipse(e.bot.devGear?.eclipse,itemShield,absorbBloodthirster(e,e.bot.devGear?.gear,ctx.time,result.shieldAbsorbed));
    if (e.bot.champion === 'yasuo' && champAbsorbed > 0) {
      if (e.resource?.kind==='rage') e.resource.current=0;
      if (e.bot.shieldTimer <= 0) e.bot.shieldTimer = YASUO_FLOW_SHIELD_WINDOW;
    }
    e.bot.shield -= champAbsorbed;
  }
  if(!bypassShield&&e.bot&&!e.dead&&e.hp>0){
    const oldShieldUntil=e.arcaneOri?.shieldUntil;
    const absorbed=absorbOriShield(e,e.bot.devGear?.gear,ctx.time,e.maxHp,result.finalDamage,true,false,result.finalDamage+result.shieldAbsorbed);
    if(e.arcaneOri?.shieldUntil!==oldShieldUntil&&e.arcaneOri?.shieldUntil!>ctx.time){ctx.hudVitalDirty=true;spawnFloatingText(ctx,e.x+e.w/2,e.y-34,`ORI +${Math.round(e.maxHp*.08*shieldGainScale(e,ctx.time))} KHIÊN`,'#67e8f9',.85,false,'status');}
    if(absorbed>0){result.finalDamage-=absorbed;result.shieldAbsorbed+=absorbed;result.note+=' · Cầu Ori -'+absorbed;ctx.hudVitalDirty=true;if(result.damageSplit)result.damageSplit=splitMixedBasicDamage(result.finalDamage,(result.damageSplit.physical)/(Math.max(1,result.finalDamage+absorbed)));}
  }
  if(!bypassShield&&e.bot&&!e.dead&&e.hp>0){
    const lifeline=resolveShieldbowHit(e,e.bot.devGear?.gear,ctx.time,result.finalDamage,e.bot.champion);
    if(lifeline.granted>0){spawnFloatingText(ctx,e.x+e.w/2,e.y-30,`GIẢI CỨU +${lifeline.granted}`,'#fda4af',.9);ctx.hudVitalDirty=true;}
    if(lifeline.absorbed>0){const before=result.finalDamage;result.finalDamage-=lifeline.absorbed;result.shieldAbsorbed+=lifeline.absorbed;result.note+=' · '+(lifelineItem(e)==='sterak'?'Móng Vuốt Sterak':'Nỏ Tử Thủ')+' -'+lifeline.absorbed;ctx.hudVitalDirty=true;if(result.damageSplit)result.damageSplit=splitMixedBasicDamage(result.finalDamage,before>0?result.damageSplit.physical/before:1);}
  }
  const hpFloor = isFinalAtakhanBoss(ctx,e)?finalAtakhanHpFloor(e):e.bridgeSkirmish && ctx.bridgeAssist?.enemy === e ? bridgePhaseHpFloor(ctx.bridgeAssist) : 0;
  const postShieldDamage = hpFloor > 0 ? Math.min(result.finalDamage, Math.max(0,e.hp-hpFloor)) : result.finalDamage;
  const vow=deferVowDamage(e,e.bot?.devGear?.gear,postShieldDamage,{name:CHAMPION_NAMES[ctx.getChampion()]+' ('+skillLabel+')',champion:ctx.getChampion()},!(hitType==='echo'&&bypassShield)&&!e.isDummy,e.bot?.champion);
  const dmg=vow.immediate;
  if(!e.dead&&!e.isDummy&&ctx.player.hp>0&&postShieldDamage+result.shieldAbsorbed>0){recordDeathDanceExchange(ctx.player,ctx.save.ioniaGear,e.uid,ctx.time);recordDeathDanceExchange(e,e.bot?.devGear?.gear,-1,ctx.time);}
  if(e.bot&&!e.dead&&!bypassShield)recordOriHit(e,e.bot.devGear?.gear,ctx.time,Math.min(dmg,e.hp));
  if((vow.deferred>0||mixedBasicMagic||slingshotMagic||revolverMagic||twilightMagic||nashorMagic||witsMagic||guinsooMagic||statikkBonus||bonusPhysicalDamage)&&result.damageSplit&&dmg!==result.finalDamage){
    result.damageSplit=splitMixedBasicDamage(dmg,result.finalDamage>0?result.damageSplit.physical/result.finalDamage:1);
  }
  if (dmg > 0 && ireliaPassive && ctx.getChampion() === 'irelia' && ctx.allyChampion) {
    recordIreliaPassiveHit(ctx.allyChampion,ireliaPassive,e.isBoss || isChampionTarget(e));
  }
  if (!e.isDummy && !e.dead && (dmg > 0 || result.shieldAbsorbed > 0) &&
      (!ctx.dev.isDevMode || ctx.dev.enemyAiActive)) {
    if (e.isBoss) e.bossEngaged = true;
    if (e.bot) e.botEngaged = true;
  }
  // Shield absorption was applied once above.
  if (!reflected&&!aura&&ctx.getChampion() === 'zed' && e.zedMark && dmg > 0) e.zedMark.recordedDamage += e.isDummy ? dmg : Math.min(dmg, e.hp);
  if (e.isBoss && !ctx.dev.isDevMode && (dmg > 0 || result.shieldAbsorbed > 0)) e.bossEngaged = true;
  if (!e.isDummy && (dmg > 0 || result.shieldAbsorbed > 0)) ctx.hudVitalDirty = true;
  if (!reflected&&!aura&&ctx.yone.spirit) {
    const dealt = e.isDummy ? dmg : Math.min(dmg, e.hp);
    const totals = ctx.yone.spirit.damage;
    if (dealt > 0 && !totals.has(e)) soundFX.playYoneGameSfx('eMark');
    totals.set(e, (totals.get(e) ?? 0) + dealt);
  }

  if (ctx.dev.isDevMode) {
    ctx.dev.lastDamageDealt = dmg;
    ctx.dev.totalDamageDealt += dmg;
    pushDevLog(ctx, {
      sourceName: `${CHAMPION_NAMES[ctx.getChampion()]} (${skillLabel})`,
      targetName: e.name,
      sourceChampion:ctx.getChampion(),targetChampion:e.bot?.champion, direction:'outgoing',damageKind:kind,
      hpDamage:combatLogHpDamage(dmg,e.isDummy?(e.dummyHealth?.hp??Infinity):e.hp,ctx.dev.godMode&&e.bot&&!e.isDummy?1:0),shieldAbsorbed:result.shieldAbsorbed,
      hitType: hitType === 'basic' ? 'basic' : 'skill',
      rawDamage: Math.round(rawDamage+(result.critItemRawDamage??0)+bonusPhysicalDamage+(mixedBasicMagic?.damage??0)+slingshotMagic+revolverMagic+twilightMagic+nashorMagic+witsMagic+guinsooMagic+statikkBonus+(qOnHit?.magic??0)),
      finalDamage: dmg,
      ...(result.damageSplit ? { damageSplit: result.damageSplit } : {}),
      note: (result.damageSplit
        ? `${result.isCrit ? 'Chí mạng' : 'Thường'} · ${result.damageSplit.physical} vật lý + ${result.damageSplit.magic} phép` +
          (result.shieldAbsorbed > 0 ? ` · ${result.note}` : '')
        : result.note)+damageDelayNote(e.bot?.devGear?.gear,e.bot?.champion,postShieldDamage,dmg,vow.deferred),
    });
  }

  if(allowSoloHurtAnimation(e,ctx.time,ctx.dev.isDevMode&&!!e.bot&&!e.isDummy)){
   e.hitFlashTimer = e.isDummy ? 0.46 : 0.12;
   if(dmg>0&&e.bot?.champion==='xinzhao'&&e.bot.ionian)e.bot.ionian.visual.hurtAnimTimer=.36;
   if(dmg>0&&e.bot?.champion==='yunara'&&e.bot.ionian)e.bot.ionian.visual.hurtAnimTimer=YUNARA_HURT_DURATION;
   if(dmg>0&&e.bot?.champion==='zaahen'&&e.bot.ionian)e.bot.ionian.visual.hurtAnimTimer=.36;
  }
  if (hitAudio) {
    const cue = ctx.getChampion() === 'yasuo' ? yasuoImpactCue(skillLabel, hitType, result.isCrit,
      e.kind === 'sand_sentinel' ? 'stone' : e.kind === 'noxus_trooper' ? 'metal' : 'flesh') : undefined;
    const champion = ctx.getChampion();
    const impact = isIonianAudioChampion(champion) && hitType !== 'echo'
      ? impactCue??ionianImpactCue(skillLabel, hitType === 'basic') : undefined;
    if (!(impact && isIonianAudioChampion(champion) && soundFX.playIonianImpact(champion, impact)) &&
        (!cue || !soundFX.playYasuoSfx(cue))) soundFX.playHit(heavyImpact || result.isCrit);
  }

  if (dmg > 0) {
    const x = e.x + e.w / 2 + (Math.random() - 0.5) * 20;
    if (result.damageSplit) {
      const { physical, magic } = result.damageSplit;
      if(physical>0)spawnDamageText(ctx, magic > 0 ? x - 22 : x, e.y - 6, physical, hitType==='basic'&&kind!=='magic'&&result.isCrit?'crit':'physical', false, (hitType!=='basic'||kind!=='magic')&&result.isCrit);
      if (magic > 0) spawnDamageText(ctx, x + 22, e.y - 16, magic, 'magic', false, (hitType!=='basic'||kind==='magic')&&result.isCrit);
    } else {
      spawnDamageText(ctx, x, e.y - 6, dmg, result.isCrit && kind !== 'magic' ? 'crit' : kind, false, result.isCrit);
    }
  }
  spawnBurst(ctx, e.x + e.w / 2, e.y + e.h * 0.45, result.isCrit ? '#5eead4' : '#e2e8f0', result.isCrit ? 10 : 6, 150);

  let eclipseBonus=0;
  if(!reflected&&!aura&&!itemActive&&hitType!=='echo'&&isChampionTarget(e)&&!e.dead&&result.finalDamage+result.shieldAbsorbed>0&&isIoniaGearEquipped(ctx.save.ioniaGear,'eclipseReworked')){
    const bonusAD=ioniaGearBonus(ctx.save.ioniaGear).attack+sterakBonusAttack(ctx.save.ioniaGear,computeChampionStats(ctx.save.level,ctx.getChampion()).attack)+(ctx.getChampion()==='irelia'?ireliaPassiveAttackBonus(ctx.allyChampion.ireliaPassiveStacks??0):ctx.getChampion()==='zaahen'?zaahenBonusAD(ctx.allyChampion.zaahen):0);
    const hit=recordEclipseHit(ctx.save.ioniaGear,ctx.eclipse,ctx.time,e.uid,combatTargetMaxHp(e),eclipseStrike(ctx,skillLabel,hitType,undefined,thornStrike??(typeof ireliaPassive==='object'?ireliaPassive:undefined)),ctx.getChampion(),bonusAD,shieldGainScale(ctx.player,ctx.time));
    ctx.eclipse=hit.state;eclipseBonus=hit.damage;ctx.hudVitalDirty=true;
  }
  const applyEclipseBonus=()=>{if(eclipseBonus>0&&!e.dead&&(e.isDummy||e.hp>0)&&ctx.player.hp>0)damageEnemy(ctx,e,eclipseBonus,false,false,'Nguyệt Đao · Ánh Trăng Công Kích','skill','physical',onDeath,false,{allowRandomCrit:false,applyArmorPenBonus:false,itemActive:true,hitAudio:false});};
  // Omnivamp uses the full post-mitigation strike before the target's shield.
  // A training dummy, absorbed damage and overkill still count; instant executes do not.
  if (!reflected&&!aura&&!e.dead && !(hitType==='echo' && bypassShield)) {
    if (result.finalDamage+result.shieldAbsorbed>0) {
      armDoranRing(ctx);
    }
    const heal=getOmnivampHeal(dmg+result.shieldAbsorbed,ctx.player.hp,ctx.player.maxHp,(ioniaGearBonus(ctx.save.ioniaGear).omnivamp+bootOmnivamp(ctx))*healingScale(ctx.player,ctx.time));
    if (heal>0) {ctx.player.hp=Math.min(ctx.player.maxHp,ctx.player.hp+heal);ctx.hudVitalDirty=true;}
    if((hitType==='basic'||qOnHit)&&!itemActive&&applyLifesteal(ctx.player,ctx.save.ioniaGear,ctx.time,(dmg+result.shieldAbsorbed)*(qOnHit?IRELIA_Q_ON_HIT_SCALE:1),healingScale(ctx.player,ctx.time)))ctx.hudVitalDirty=true;
  }
  const reflectAfterHit=()=>{if(thornProc!=='thornmail'||e.dead||e.hp<=0||ctx.player.hp<=0||dmg+result.shieldAbsorbed<=0)return;const raw=thornReflection(e.bot?.devGear?.gear,botGearDefense(e,ctx.time,'physical'));if(raw>0)damagePlayer(ctx,raw,'skill',e.name+' · Giáp Gai','normal','magic',false,true,undefined,true,e,undefined,true);};
  const executeCollector=()=>{if(reflected||aura||hpFloor>0||isFinalAtakhanBoss(ctx,e)||e.bridgeSkirmish||ctx.shadowEncounter?.enemy===e||(ctx.dev.isDevMode&&ctx.dev.godMode&&!e.isDummy))return 0;
    const hp=e.isDummy?e.dummyHealth?.hp??0:e.hp,max=e.isDummy?e.dummyHealth?.maxHp??e.maxHp:e.maxHp;
    if(!collectorExecute(ctx.save.ioniaGear,hp,max,dmg))return 0;
    if(e.isDummy&&e.dummyHealth)e.dummyHealth.hp=0;else e.hp=0;
    if(ctx.dev.isDevMode){ctx.dev.totalDamageDealt+=hp;ctx.dev.lastDamageDealt=hp;pushDevLog(ctx,{sourceName:CHAMPION_NAMES[ctx.getChampion()]+' · Súng Hải Tặc',targetName:e.name,sourceChampion:ctx.getChampion(),targetChampion:e.bot?.champion,direction:'outgoing',hitType:'skill',damageKind:'true',rawDamage:hp,finalDamage:hp,hpDamage:hp,shieldAbsorbed:0,note:'Kết Liễu dưới 5% HP'});}
    spawnFloatingText(ctx,e.x+e.w/2,e.y-28,'KẾT LIỄU','#facc15',1.05);ctx.hudVitalDirty=true;
    return hp;
  };
  if (e.isDummy) {
    if (e.dummyHealth && dmg > 0) {
      e.dummyHealth.hp = Math.max(0, e.dummyHealth.hp - dmg);
      e.dummyHealth.recoveryTimer = 1;
      executeCollector();
    }
    applyEclipseBonus();applyStatikkChain();
    return dmg;
  }

  if (ctx.dev.isDevMode && ctx.dev.godMode && e.bot) {
    const before=e.hp;
    e.hp = Math.max(1, e.hp - dmg);
    if(dmg>0&&armBloodthirster(e,e.bot?.devGear?.gear,ctx.time))ctx.hudVitalDirty=true;
    if(!aura)botHelmetHit(e,ctx.time,before-e.hp);
    reflectAfterHit();applyEclipseBonus();applyStatikkChain();
    return dmg;
  }

  if (e.bridgeSkirmish && dmg > 0 && ctx.bridgeAssist) ctx.bridgeAssist.contributed = true;
  if(ctx.shadowEncounter?.enemy===e){
    e.hp=Math.max(1,e.hp-dmg);
    if(e.hp<=e.maxHp*.12)beginShadowRescue(ctx);else reflectAfterHit();
    return dmg;
  }
  e.hp -= dmg;
  executeCollector();
  if(armBloodthirster(e,e.bot?.devGear?.gear,ctx.time))ctx.hudVitalDirty=true;
  if(e.hp<=0&&e.bot?.champion==='zaahen'&&e.bot.ionian&&tryZaahenRevive(ctx,e.bot.ionian.visual,e))return dmg;
  if(!aura)botHelmetHit(e,ctx.time,dmg);
  if (heavyImpact) {
    ctx.hitstopTimer = Math.max(ctx.hitstopTimer, 0.042);
    addShake(ctx, 5.5, 0.15);
  }

  if ((e.hp <= 0 || (e.bridgeSkirmish && e.hp <= 100)) && onDeath) {
    onDeath(e);
  }else {reflectAfterHit();applyEclipseBonus();}
  applyStatikkChain();
  return dmg;
}

/** A hit starts one non-refreshing 5s recovery interval. */
export function armDoranRing(ctx:GameEngineContext):void {
  const resource=ctx.player.resource;
  if(!isIoniaGearEquipped(ctx.save.ioniaGear,'doranRing')||ctx.player.hp<=0||!resource||
     resource.kind!=='mana'||ctx.doranRingRecovery)return;
  ctx.doranRingRecovery={remaining:DORAN_RING_INTERVAL,kind:resource.kind};
}

export function tickDoranRing(ctx:GameEngineContext,dt:number):void {
  const pending=ctx.doranRingRecovery,resource=ctx.player.resource;
  if(!pending)return;
  if(!isIoniaGearEquipped(ctx.save.ioniaGear,'doranRing')||ctx.player.hp<=0||!resource||resource.kind!==pending.kind){
    ctx.doranRingRecovery=undefined;return;
  }
  pending.remaining-=Math.max(0,dt);
  if(pending.remaining>1e-8)return;
  ctx.doranRingRecovery=undefined;
  const before=resource.current;
  changeResource(resource,DORAN_RING_RESTORE);
  if(resource.current>before)ctx.hudVitalDirty=true;
}

function healBotsOnPlayerDeath(ctx:GameEngineContext){
 if(isFinalAtakhanActive(ctx))return;
 for(const e of ctx.enemies){if(e.dead||!e.bot)continue;
  const heal=claimDeathDanceHeal(e,e.bot.devGear?.gear,-1,ctx.time,true);
  if(heal>0){spawnFloatingText(ctx,e.x+e.w/2,e.y-20,'+'+Math.round(heal)+' HP · Vũ Điệu','#4ade80',.85);ctx.hudVitalDirty=true;}
 }
}
// Debt ticks directly subtract true HP loss without rerunning damage or item procs.
export function tickPlayerVowDebt(ctx:GameEngineContext,dt:number):void{
 const p=ctx.player;if(ctx.gameState!=='PLAYING'||ctx.dev.practiceEnding||p.hp<=0)return;
 for(const tick of tickVowDebt(p,dt)){
   const lost=Math.min(tick.amount,Math.max(0,p.hp-(ctx.dev.isDevMode&&ctx.dev.godMode?1:0)));
   if(lost<=0)continue;
   p.hp-=lost;ctx.hudVitalDirty=true;
   spawnDamageText(ctx,p.x+p.w/2,p.y-14,lost,'true',true,false);
   if(ctx.dev.isDevMode){ctx.dev.lastDamageTaken=lost;ctx.dev.totalDamageTaken+=lost;}
   pushDevLog(ctx,{sourceName:tick.source.name+(tick.item==='deathDance'?' · Đối Mặt Với Cái Chết':' · Hy Sinh Xứng Đáng'),targetName:CHAMPION_NAMES[ctx.getChampion()],sourceChampion:tick.source.champion,targetChampion:ctx.getChampion(),direction:'incoming',hitType:'skill',damageKind:'true',hpDamage:lost,shieldAbsorbed:0,rawDamage:0,finalDamage:lost,note:'Sát thương đã hoãn · '+(tick.item==='deathDance'?'Vũ Điệu Tử Thần':'Lời Thề Hiệp Sĩ')});
   if(ctx.shadowEncounter?.phase==='fight'&&p.hp<=p.maxHp*.15){beginShadowRescue(ctx);break;}
   if(p.hp<=0){p.vowDebt=undefined;if(!isFinalAtakhanActive(ctx)&&ctx.getChampion()==='zaahen'&&tryZaahenRevive(ctx,ctx.allyChampion,p)){p.invulnTimer=1.25;break;}p.hp=0;healBotsOnPlayerDeath(ctx);break;}
 }
}
export function tickEnemyVowDebt(ctx:GameEngineContext,e:EnemyEntity,dt:number):void{
 if(ctx.gameState!=='PLAYING'||ctx.dev.practiceEnding||e.dead||e.hp<=0)return;
 for(const tick of tickVowDebt(e,dt)){
  const lost=Math.min(tick.amount,Math.max(0,e.hp-(ctx.dev.isDevMode&&ctx.dev.godMode&&e.bot?1:0)));
  if(lost<=0)continue;
  e.hp-=lost;ctx.hudVitalDirty=true;
  spawnDamageText(ctx,e.x+e.w/2,e.y-14,lost,'true',false,false);
  if(ctx.dev.isDevMode){ctx.dev.lastDamageDealt=lost;ctx.dev.totalDamageDealt+=lost;}
  pushDevLog(ctx,{sourceName:tick.source.name+(tick.item==='deathDance'?' · Đối Mặt Với Cái Chết':' · Hy Sinh Xứng Đáng'),targetName:e.name,sourceChampion:tick.source.champion,targetChampion:e.bot?.champion,direction:'outgoing',hitType:'skill',damageKind:'true',hpDamage:lost,shieldAbsorbed:0,rawDamage:0,finalDamage:lost,note:'Sát thương đã hoãn · '+(tick.item==='deathDance'?'Vũ Điệu Tử Thần':'Lời Thề Hiệp Sĩ')});
  if(e.hp<=0){e.vowDebt=undefined;if(e.bot?.champion==='zaahen'&&e.bot.ionian&&tryZaahenRevive(ctx,e.bot.ionian.visual,e))break;e.hp=0;handleEnemyDeath(ctx,e);break;}
 }
}
export function resetPlayerCombatState(
  ctx: GameEngineContext,
  { keepVy = false, keepDefeatTimer = false }: { keepVy?: boolean; keepDefeatTimer?: boolean } = {}
): void {
  const p = ctx.player;
  p.atakhanRend=undefined;
  p.deathDanceMarks=undefined;p.mercurial=undefined;p.ruinedKingHits=0;p.ruinedKingSlowUntil=undefined;p.shojin=undefined;p.shieldbow=undefined;p.energizedCharge=0;p.shieldReaver=undefined;p.bloodthirster=undefined;p.cleaverHasteRemaining=0;p.cleaverShred=undefined;p.phageRageRemaining=0;
  ctx.doranRingRecovery=undefined;

  ctx.eclipse=undefined;ctx.slingshotReadyAt=undefined;ctx.twilightBow=undefined;ctx.krakenHits=0;ctx.guinsoo=undefined;ctx.player.grievousUntil=undefined;ctx.player.grievousThornmailUntil=undefined;ctx.player.hpRegenTickTimer=0;ctx.player.vowDebt=undefined;ctx.player.deadMansCharge=0;ctx.player.deadMansConsumedAt=undefined;ctx.player.immolate=undefined;ctx.player.despair=undefined;ctx.player.despairPulseAt=undefined;ctx.player.adaptiveShell=undefined;ctx.slingshotSlowUntil=undefined;
  ctx.bootProc=undefined;
  clearOriTransient(p);p.arcaneHandFlight=undefined;if(!keepDefeatTimer){p.arcaneOri=undefined;p.arcaneHandReadyAt=undefined;}
  p.hextechVolley=undefined;p.hextechSlow=undefined;if(!keepDefeatTimer){p.hextechReadyAt=undefined;p.hextechCooldownMax=undefined;}
  p.vx = 0;
  if (!keepVy) p.vy = 0;
  p.dashingTimer = 0;
  p.knockbackMotion=undefined;
  p.dashVx = 0;
  p.wAnimTimer = 0;
  p.attackAnimTimer = 0;
  p.basicAttackCooldown = 0;
  p.ultTimer = 0;
  p.ultSlashStep = 0;
  p.ultTargets = [];
  p.armorPenTimer = 0;
  p.qStacks = 0;
  p.qStackTimer = 0;
  p.q3ReadyFadeTimer = 0;
  p.cdQ = 0;p.yasuoQAttackSpeedCooldown=undefined;p.yasuoQCooldownMax=undefined;
  p.cdW = 0;
  p.cdE = 0;
  p.cdR = 0;
  p.passiveCd = 0;
  p.hpPotionCooldown = 0;
  p.manaPotionRegen = 0;
  p.manaPotionCooldown=p.manaPotionRegenTickTimer=p.manaPotionRegenMaxDuration=0;
  p.hpPotionRegenTimer = 0;
  p.hpPotionRegenMaxDuration = 0;
  p.hpPotionRegenTickTimer = 0;
  p.hitFlashTimer = 0;
  p.hurtAnimReadyAt = undefined;
  p.invulnTimer = 0;
  p.dropThroughTimer = 0;
  p.afterimages = [];
  if (!keepDefeatTimer) p.defeatTimer = 0;

  ctx.yone.action = null;
  ctx.yone.spirit = null;
  ctx.yone.shield = 0;
  ctx.yone.shieldTimer = 0;
  if (p.resource?.kind==='rage') p.resource.current=0;
  ctx.yone.nextSlashRight = false;
  ctx.yone.q3Recovery = 0;
  resetAllyChampionState(ctx.allyChampion);

  ctx.duelKnockup = 0;
  ctx.dariusSlowUntil=0;
  ctx.duelStunTimer = 0;
  ctx.duelStunnedUntilLanding = false;
  ctx.coyoteTimer = 0;
  ctx.jumpBufferTimer = 0;

  if (ctx.tornadoes.length > 0) {
    ctx.tornadoes = ctx.tornadoes.filter((t) => Boolean(t.owner));
  }
  if (ctx.windWalls.length > 0) {
    ctx.windWalls = ctx.windWalls.filter((w) => Boolean(w.owner));
  }
  if (ctx.projectiles.length > 0) {
    ctx.projectiles = ctx.projectiles.filter((proj) => !proj.fromPlayer);
  }
  if (ctx.slashArcs.length > 0) {
    ctx.slashArcs = [];
  }
  if (ctx.bridgeAssist) {
    ctx.bridgeAssist.guardUntil = 0;
    ctx.bridgeAssist.guardHp = 0;
  }
}

export function damageDevBotPlayer(ctx:GameEngineContext,source:EnemyEntity,...args: [
 rawAtk:number,hitType?:'basic'|'skill',sourceName?:string,mode?:'normal'|'echo'|'execute',kind?:DamageKind,
 critical?:boolean,sameStrike?:boolean,ionianAudio?:{champion:IonianAudioChampion;impact:IonianImpactCue},periodic?:boolean,mixedBasicMagic?:MixedBasicMagic,thornStrike?:ThornStrike,ireliaQOnHit?:boolean
]):number|null{
 return damagePlayer(ctx,args[0],args[1],args[2],args[3],args[4],args[5],args[6],args[7],args[8],source,args[9],false,false,args[10],false,undefined,args[11]);
}
export function damagePlayer(
  ctx: GameEngineContext,
  rawAtk: number,
  hitType: 'basic' | 'skill' = 'basic',
  sourceName = 'Kẻ địch',
  mode: 'normal' | 'echo' | 'execute' = 'normal',
  kind: DamageKind = 'physical',
  critical = kind === 'crit',
  sameStrike = false,
  ionianAudio?: { champion: IonianAudioChampion; impact: IonianImpactCue },
  periodic = false,
  source?:EnemyEntity,
  mixedBasicMagic?:MixedBasicMagic,
  reflected=false,
  aura=false,
  thornStrike?:ThornStrike,
  itemActive=false,
  onLanded?:()=>void,
  ireliaQOnHit=false,
): number | null {
  const p = ctx.player;
  const champ = ctx.getChampion();
  if (shadowSceneLocked(ctx)||bridgeCinematicLocked(ctx.bridgeAssist)||isFinalAtakhanScene(ctx)) return null;
  if((hitType==='basic'&&mercurialUntargetable(p,ctx.time))||isYonePlayerUntargetable(champ,ctx.yone.action)) return null;
  if(champ==='xinzhao'&&source?.bot&&mode!=='execute'&&!reflected&&!aura&&xinRBlocks(p,source,ctx.allyChampion.xin?.rRemaining)){spawnFloatingText(ctx,p.x+p.w/2,p.y-24,'BÁN NGUYỆT · CHẶN','#fde68a',.65);pushDevLog(ctx,{sourceName,targetName:CHAMPION_NAMES[champ],sourceChampion:source.bot.champion,targetChampion:champ,direction:'incoming',hitType,damageKind:kind,hpDamage:0,shieldAbsorbed:0,rawDamage:Math.round(rawAtk),finalDamage:0,note:'Chặn bởi Bán Nguyệt Thương (ngoài vòng)'});return null;}
  const unstoppable = champ === 'yone' && (ctx.yone.action?.kind === 'r' || ctx.yone.action?.kind === 'eBack');
  if (ctx.getChampion()==='zaahen'&&(ctx.allyChampion.zaahen?.reviving??0)>0)return null;
  if (ctx.dev.practiceEnding || p.hp <= 0 || (p.invulnTimer > 0 && !unstoppable && !sameStrike) || ctx.gameState !== 'PLAYING') return null;

  let bonusPhysicalDamage=hitType==='basic'&&mode==='normal'&&kind!=='true'?getEquippedBasicHitPhysicalBonus(source?.bot?.devGear?.gear):0;
  const assist = ctx.bridgeAssist;
  const shenAlly=assist?.opened?assist.allies?.shen:undefined;
  if (((champ === 'shen' && shenRefugeProtects(ctx.allyChampion,p)) || (shenAlly&&!shenAlly.defeated&&shenAlly.brain&&shenRefugeProtects(shenAlly.brain.visual,p))) && hitType === 'basic' && mode === 'normal') {
    if (!soundFX.playIonianImpact('shen', 'wHit')) soundFX.playBlockProjectile();
    spawnFloatingText(ctx, p.x + p.w / 2, p.y - 22, 'BẢO HỘ · CHẶN', '#93c5fd', 0.85);
    pushDevLog(ctx,{sourceName,targetName:CHAMPION_NAMES[champ],sourceChampion:source?.bot?.champion??ionianAudio?.champion,targetChampion:champ,direction:'incoming',hitType:'basic',damageKind:kind,hpDamage:0,shieldAbsorbed:0,rawDamage:Math.round(rawAtk+bonusPhysicalDamage+(mixedBasicMagic?.damage??0)),finalDamage:0,note:'Chặn hoàn toàn bởi Bảo Hộ (W)'});
    return 0;
  }
  if(rawAtk>0&&source&&!reflected&&mode!=='execute'&&applyShieldReaver(p,source.bot?.devGear?.gear,source.bot?.champion,ctx.time,(scale)=>{ctx.yone.shield*=scale;if(ctx.eclipse)ctx.eclipse.shield*=scale;if(p.arcaneOri)p.arcaneOri.shield*=scale;if(p.bloodthirster)p.bloodthirster.shield*=scale;if(p.shieldbow)p.shieldbow.shield*=scale;if(assist&&ctx.time<assist.guardUntil)assist.guardHp*=scale;}))ctx.hudVitalDirty=true;
  const doranShield = isIoniaGearEquipped(ctx.save.ioniaGear,'doran') && ctx.save.level >= 3;
  const guarded = assist && !assist.enemy.dead && sourceName===assist.enemy.name && ctx.time<assist.guardUntil && assist.guardHp>0;
  // Preserve legacy guard behavior for players without Doran; with it, resolve
  // the structural guard after the passive reduction just like the champion shield.
  if (guarded && (!doranShield || mode==='execute')) {
    const blocked = Math.min(rawAtk, assist.guardHp);
    assist.guardHp -= blocked;
    rawAtk -= blocked;
    spawnFloatingText(ctx, p.x + p.w / 2, p.y - 22, (assist.guardSource==='karma'?'KARMA':'SHEN')+' · CHẶN ĐÒN', '#93c5fd', .7);
    if (rawAtk <= 0) return 0;
  }
  if(!reflected&&!aura&&!itemActive&&hitType==='skill'&&mode==='normal')rawAtk*=botSkillDamageScale(source)*(kind==='true'?1:shojinSkillScale(source,source?.bot?.devGear?.gear));
  const qOnHit=ireliaQOnHit&&source?.bot?.champion==='irelia'&&hitType==='skill'&&kind==='physical'&&mode==='normal'&&!reflected&&!aura&&!itemActive&&rawAtk>0
    ?ireliaQOnHitDamage(source.bot.devGear?.gear,getEnemyOffense(source,'magic'),p.hp,true):undefined;
  bonusPhysicalDamage+=qOnHit?.physical??0;
  const ruinedKingBotBasic=hitType==='basic' &&mode==='normal'&&kind!=='true'&&!reflected&&!aura&&!itemActive&&rawAtk>0&&source&&!source.dead;
  if(ruinedKingBotBasic)bonusPhysicalDamage+=ruinedKingBonus(source.bot?.devGear?.gear,source.bot?.champion,p.hp,true);
  const resistanceKind = kind === 'crit' ? 'physical' : kind;
  const guardingIrelia=champ === 'irelia' && ctx.allyChampion?.ireliaWHold !== undefined &&
    !(ctx.duelKnockup > 0 || ctx.duelStunnedUntilLanding || (ctx.duelStunTimer ?? 0) > 0 || (ctx.duelRoot ?? 0) > 0);
  const slingshotState=source?.bot?.devGear;
  const deadMansBonus=hitType==='basic'&&mode==='normal'&&kind!=='true'&&rawAtk>0&&source?deadMansHit(source,slingshotState?.gear,botGearDefense(source,ctx.time,'physical')):0;
  bonusPhysicalDamage+=deadMansBonus;
  const krakenAttack=hitType==='basic'&&mode==='normal'&&kind!=='true'&&rawAtk>0&&krakenEquipped(slingshotState?.gear);
  if(krakenAttack)bonusPhysicalDamage+=krakenHitDamage(slingshotState?.gear,slingshotState?.krakenHits,p.hp,p.maxHp,true);
  const twilightAttack=hitType==='basic'&&mode==='normal'&&kind!=='true'&&rawAtk>0?twilightPhase(slingshotState?.gear,slingshotState?.twilightBow):undefined;
  const twilightMagic=twilightAttack==='dark'?TWILIGHT_DARK_DAMAGE:0;
  const guinsooAttack=hitType==='basic'&&mode==='normal'&&kind!=='true'&&rawAtk>0&&guinsooEquipped(slingshotState?.gear);
  const guinsooMagic=guinsooAttack?guinsooHitDamage(slingshotState?.gear,slingshotState?.guinsoo,ctx.time):0;
  const witsMagic=hitType==='basic'&&mode==='normal'&&kind!=='true'&&rawAtk>0&&source?getWitsEndHitDamage(slingshotState?.gear,getEnemyOffense(source,'magic')):0;
  const nashorMagic=hitType==='basic'&&mode==='normal'&&kind!=='true'&&rawAtk>0&&source?getNashorHitDamage(slingshotState?.gear,getEnemyOffense(source,'magic')):0;
  const slingshotMagic=hitType==='basic'&&mode==='normal'&&kind!=='true'&&rawAtk>0&&source?slingshotHitDamage(slingshotState?.gear,slingshotState?.slingshotReadyAt,ctx.time,getEnemyOffense(source,'magic')):0;
  const revolverMagic=!reflected&&!aura&&!itemActive&&mode==='normal'&&kind!=='true'&&rawAtk>0&&source?hextechProcDamage(slingshotState?.gear,source,source.bot?.level??1,ctx.time,hitType):0;
  const ieBonus=source&&critical&&kind!=='true'&&mode==='normal'&&!reflected&&!aura&&!itemActive&&rawAtk>0?infinityEdgeCritBonus(source.bot?.devGear?.gear,source.atk+(source.bot?.champion==='irelia'?ireliaPassiveAttackBonus(source.bot.ionian?.visual.ireliaPassiveStacks??0):source.bot?.champion==='zaahen'?zaahenBonusAD(source.bot.ionian?.visual.zaahen):0)):0;
  const statikkBasic=!!source&&hitType==='basic'&&mode==='normal'&&!reflected&&!aura&&!itemActive&&kind!=='true'&&rawAtk>0;
  const statikkBonus=statikkBasic&&source&&energizedReady(source,source.bot?.devGear?.gear)?60:0;
  const playerItemShield=eclipseShield(ctx.save.ioniaGear,ctx.eclipse,ctx.time);
  const playerBloodShield=bloodthirsterShield(p,ctx.save.ioniaGear,ctx.time);
  const result = computeIncomingDamage({
    rawAtk,
    hitType,
    mode,
    kind,
    defense: atakhanRendDefense(computePlayerDefense(ctx.save.level, resistanceKind, champ) + playerBonusDefense(ctx,resistanceKind),p,ctx.time)*(resistanceKind==='physical'?cleaverArmorFactor(p,ctx.time)*yasuoArmorFactor(source?.bot?.champion,source?.bot?.armorPenTimer):1),
    champion: champ,
    passiveCd: p.passiveCd,
    yoneShield: ctx.yone.shield+playerItemShield+playerBloodShield,
    shieldTimer: ctx.yone.shieldTimer,
    maxHp: p.maxHp,
    ireliaWHolding: guardingIrelia,
    doranShield,currentHp:p.hp,
    bridgeShield: guarded && doranShield && mode !== 'execute' ? assist.guardHp : undefined,
    bonusPhysicalDamage,
    allowSkillPhysicalBonus:!!qOnHit,
    criticalPhysicalDamage:ieBonus,
    lethality:getEquippedLethality(source?.bot?.devGear?.gear),
    bonusPhysicalDefense:cleaverReducedArmor(atakhanRendDefense(computePlayerDefense(ctx.save.level,'physical',champ)+playerBonusDefense(ctx,'physical'),p,ctx.time),p,ctx.time)*yasuoArmorFactor(source?.bot?.champion,source?.bot?.armorPenTimer),
    allowSkillMagicBonus:revolverMagic>0||!!qOnHit,
    bonusMagicDamage:(mixedBasicMagic?.damage??0)+slingshotMagic+revolverMagic+twilightMagic+nashorMagic+witsMagic+guinsooMagic+statikkBonus+(qOnHit?.magic??0),
    bonusMagicDefense:atakhanRendDefense(computePlayerDefense(ctx.save.level,'magic',champ)+playerBonusDefense(ctx,'magic'),p,ctx.time),
  });
  if (assist && (result.bridgeShieldAbsorbed ?? 0)>0) {
    assist.guardHp -= result.bridgeShieldAbsorbed!;
    spawnFloatingText(ctx, p.x + p.w / 2, p.y - 22, (assist.guardSource==='karma'?'KARMA':'SHEN')+' · CHẶN ĐÒN', '#93c5fd', .7);
  }

  if (result.shieldAbsorbed > 0) {
    const champAbsorbed=absorbEclipse(ctx.eclipse,playerItemShield,absorbBloodthirster(p,ctx.save.ioniaGear,ctx.time,result.shieldAbsorbed));
    if (champ === 'yasuo' && champAbsorbed>0) {
      if (p.resource?.kind==='rage') p.resource.current=0;
      if (ctx.yone.shieldTimer <= 0) ctx.yone.shieldTimer = YASUO_FLOW_SHIELD_WINDOW;
    }
    ctx.yone.shield -= champAbsorbed;
    ctx.hudVitalDirty = true;
  }

  if(mode!=='execute'){
    const oldShieldUntil=p.arcaneOri?.shieldUntil;
    const absorbed=absorbOriShield(p,ctx.save.ioniaGear,ctx.time,p.maxHp,result.finalDamage,true,ctx.dev.isDevMode&&!ctx.dev.practice&&ctx.dev.noCooldown,result.finalDamage+result.shieldAbsorbed);
    if(p.arcaneOri?.shieldUntil!==oldShieldUntil&&p.arcaneOri?.shieldUntil!>ctx.time){ctx.hudVitalDirty=true;spawnFloatingText(ctx,p.x+p.w/2,p.y-34,`ORI +${Math.round(p.maxHp*.08*shieldGainScale(p,ctx.time))} KHIÊN`,'#67e8f9',.85,false,'status');}
    if(absorbed>0){result.finalDamage-=absorbed;result.shieldAbsorbed+=absorbed;result.note+=' · Cầu Ori -'+absorbed;ctx.hudVitalDirty=true;if(result.damageSplit)result.damageSplit=splitMixedBasicDamage(result.finalDamage,result.damageSplit.physical/Math.max(1,result.finalDamage+absorbed));}
  }
  if(mode!=='execute'){
    const lifeline=resolveShieldbowHit(p,ctx.save.ioniaGear,ctx.time,result.finalDamage,champ);
    if(lifeline.granted>0){spawnFloatingText(ctx,p.x+p.w/2,p.y-30,`GIẢI CỨU +${lifeline.granted}`,'#fda4af',.9);ctx.hudVitalDirty=true;}
    if(lifeline.absorbed>0){const before=result.finalDamage;result.finalDamage-=lifeline.absorbed;result.shieldAbsorbed+=lifeline.absorbed;result.note+=' · '+(lifelineItem(p)==='sterak'?'Móng Vuốt Sterak':'Nỏ Tử Thủ')+' -'+lifeline.absorbed;ctx.hudVitalDirty=true;if(result.damageSplit)result.damageSplit=splitMixedBasicDamage(result.finalDamage,before>0?result.damageSplit.physical/before:1);}
  }
  const vow=deferVowDamage(p,ctx.save.ioniaGear,result.finalDamage,{name:sourceName,champion:source?.bot?.champion??ionianAudio?.champion},mode!=='execute',champ);
  const remaining=vow.immediate;
  if(source&&!source.dead&&!source.isDummy&&remaining+result.shieldAbsorbed+(result.bridgeShieldAbsorbed??0)>0){recordDeathDanceExchange(p,ctx.save.ioniaGear,source.uid,ctx.time);recordDeathDanceExchange(source,source.bot?.devGear?.gear,-1,ctx.time);}
  if(ruinedKingBotBasic&&source&&remaining+result.shieldAbsorbed>0&&recordRuinedKingBasic(source,source.bot?.devGear?.gear,p,ctx.time,crowdControlScale(ctx.save.ioniaGear,ctx.player,ctx.time)))ctx.hudVitalDirty=true;
  if(statikkBasic&&source&&remaining+result.shieldAbsorbed>0){if(acceptEnergizedBasic(source,source.bot?.devGear?.gear))ctx.hudVitalDirty=true;if(statikkBonus>0)spawnStatikkArc(ctx,source,p);}
  if(mode!=='execute')recordOriHit(p,ctx.save.ioniaGear,ctx.time,Math.min(remaining,p.hp));
  let thornProc:ThornItem|undefined;
  if(vow.deferred>0&&result.damageSplit)result.damageSplit=splitMixedBasicDamage(remaining,result.finalDamage>0?result.damageSplit.physical/result.finalDamage:1);
  if(remaining+result.shieldAbsorbed+(result.bridgeShieldAbsorbed??0)>0){if(!reflected&&!aura){if(source&&!source.isDummy&&!source.dead&&source.hp>0){const shellP=armAdaptiveShell(p,ctx.save.ioniaGear,ctx.time),shellE=armAdaptiveShell(source,source.bot?.devGear?.gear,ctx.time);if(shellP||shellE)ctx.hudVitalDirty=true;}if(isDespairTarget(source)){const pDespair=armDespair(p,ctx.save.ioniaGear,ctx.time),eDespair=armDespair(source,source.bot?.devGear?.gear,ctx.time);if(pDespair||eDespair)ctx.hudVitalDirty=true;}}if(!reflected&&!aura&&source&&!source.dead&&source.hp>0&&remaining+result.shieldAbsorbed>0){if((thornProc=claimThornProc(ctx.save.ioniaGear,p,thornStrike))){applyGrievousWounds(ctx.save.ioniaGear,source,ctx.time,source.isBoss||Boolean(source.bot));armThornReaction(p,ctx.save.ioniaGear,ctx.time);ctx.hudVitalDirty=true;}}mixedBasicMagic?.onResolved?.();onLanded?.();if(source&&!source.dead&&!reflected&&!aura&&!itemActive&&mode==='normal'&&rawAtk>0&&recordShojinHit(source,source.bot?.devGear?.gear,ctx.time,hitType==='skill'&&kind!=='true'))ctx.hudVitalDirty=true;if(source&&!source.dead&&!reflected&&!aura&&mode==='normal'&&rawAtk>0&&(kind==='physical'||kind==='crit'||bonusPhysicalDamage>0||ieBonus>0)&&triggerBlackCleaver(source,source.bot?.devGear?.gear,p,ctx.time))ctx.hudVitalDirty=true;if(hitType==='basic'&&mode==='normal'&&!reflected&&!aura&&!itemActive&&rawAtk>0&&source&&!source.dead&&triggerPhageRage(source,source.bot?.devGear?.gear))ctx.hudVitalDirty=true;if(revolverMagic&&source){armHextech(source,ctx.time,HEXTECH_SHARED_CD);ctx.hudVitalDirty=true;}if(deadMansBonus&&source){consumeDeadMansPlate(source,ctx.time);ctx.hudVitalDirty=true;}if(guinsooAttack&&slingshotState){slingshotState.guinsoo=guinsooLanded(slingshotState.gear,slingshotState.guinsoo,ctx.time);ctx.hudVitalDirty=true;}if(krakenAttack&&slingshotState){slingshotState.krakenHits=krakenNextCount(slingshotState.krakenHits);ctx.hudVitalDirty=true;}if(twilightAttack&&slingshotState){slingshotState.twilightBow=twilightHit(slingshotState.gear,slingshotState.twilightBow,ctx.time);ctx.hudVitalDirty=true;}if(slingshotMagic&&slingshotState){slingshotState.slingshotReadyAt=ctx.time+SLINGSHOT_COOLDOWN;ctx.slingshotSlowUntil=Math.max(ctx.slingshotSlowUntil??0,ctx.time+SLINGSHOT_SLOW_SECONDS*crowdControlScale(ctx.save.ioniaGear,ctx.player,ctx.time));ctx.hudVitalDirty=true;}}
  let eclipseBonus=0;
  if(source?.bot?.devGear&&!source.dead&&!reflected&&!aura&&!itemActive&&mode==='normal'&&remaining+result.shieldAbsorbed>0&&isIoniaGearEquipped(source.bot.devGear.gear,'eclipseReworked')){
    const bonusAD=ioniaGearBonus(source.bot.devGear.gear).attack+sterakBonusAttack(source.bot.devGear.gear,computeChampionStats(source.bot.level,source.bot.champion).attack)+(source.bot.champion==='irelia'?ireliaPassiveAttackBonus(source.bot.ionian?.visual.ireliaPassiveStacks??0):source.bot.champion==='zaahen'?zaahenBonusAD(source.bot.ionian?.visual.zaahen):0);
    const hit=recordEclipseHit(source.bot.devGear.gear,source.bot.devGear.eclipse,ctx.time,-1,p.maxHp,eclipseStrike(ctx,sourceName,hitType,source,thornStrike),source.bot.champion,bonusAD,shieldGainScale(source,ctx.time));
    source.bot.devGear.eclipse=hit.state;eclipseBonus=hit.damage;ctx.hudVitalDirty=true;
  }
  const applyEclipseBonus=()=>{if(eclipseBonus>0&&source&&!source.dead&&p.hp>0)damagePlayer(ctx,eclipseBonus,'skill',source.name+' · Nguyệt Đao · Ánh Trăng Công Kích','normal','physical',false,true,undefined,true,source,undefined,false,false,undefined,true);};
  // Death Mark records actual HP damage dealt by this Zed, not shield absorption or overkill.
  if(!reflected&&!aura&&source?.bot?.champion==='zed'&&source.bot.zed?.mark&&remaining>0&&mode!=='execute')source.bot.zed.mark.recordedDamage+=Math.min(remaining,p.hp);
  if(!reflected&&!aura)botResolvedHit(source,remaining+result.shieldAbsorbed,mode==='execute',ctx.time,mode==='normal'&&(kind==='physical'||kind==='crit'||bonusPhysicalDamage>0),hitType==='basic'&&mode==='normal'&&!itemActive,qOnHit?IRELIA_Q_ON_HIT_SCALE:0);
  if(source?.bot?.devGear)ctx.hudVitalDirty=true;
  if (ctx.dev.isDevMode) {
    ctx.dev.lastDamageTaken = remaining;
    ctx.dev.totalDamageTaken += remaining;
    pushDevLog(ctx, {
      sourceName,
      targetName: CHAMPION_NAMES[champ],
      sourceChampion: source?.bot?.champion??ionianAudio?.champion,targetChampion:champ,direction:'incoming',damageKind:mode==='echo'||mode==='execute'?'true':kind,
      hpDamage:combatLogHpDamage(remaining,p.hp,ctx.dev.godMode?1:0),shieldAbsorbed:result.shieldAbsorbed,
      hitType,
      rawDamage: Math.round(rawAtk+ieBonus+bonusPhysicalDamage+(mixedBasicMagic?.damage??0)+slingshotMagic+revolverMagic+twilightMagic+nashorMagic+witsMagic+guinsooMagic+statikkBonus+(qOnHit?.magic??0)),
      finalDamage: remaining,
      ...(result.damageSplit?{damageSplit:result.damageSplit}:{}),
      note: `${critical && kind === 'magic' ? 'Chí mạng phép · ' : ''}${result.note} (Sau ${kind === 'magic' ? 'kháng phép' : 'giáp'}: ${result.mitigated})${damageDelayNote(ctx.save.ioniaGear,champ,result.finalDamage,remaining,vow.deferred)}`,
    });
  }

  if (remaining > 0) {
    p.hp -= remaining;
    if(source?.bot&&!source.dead&&!reflected&&!aura&&mode!=='execute'&&!ctx.dev.godMode&&!ctx.shadowEncounter&&collectorExecute(source.bot.devGear?.gear,p.hp,p.maxHp,remaining)){
      const hp=p.hp;p.hp=0;
      if(ctx.dev.isDevMode){ctx.dev.totalDamageTaken+=hp;ctx.dev.lastDamageTaken=hp;pushDevLog(ctx,{sourceName:source.name+' · Súng Hải Tặc',targetName:CHAMPION_NAMES[champ],sourceChampion:source.bot.champion,targetChampion:champ,direction:'incoming',hitType:'skill',damageKind:'true',rawDamage:hp,finalDamage:hp,hpDamage:hp,shieldAbsorbed:0,note:'Kết Liễu dưới 5% HP'});}
      spawnFloatingText(ctx,p.x+p.w/2,p.y-28,'KẾT LIỄU','#facc15',1.05);ctx.hudVitalDirty=true;
    }
    if(armBloodthirster(p,ctx.save.ioniaGear,ctx.time))ctx.hudVitalDirty=true;
    if(ctx.shadowEncounter?.phase==="fight"&&p.hp<=p.maxHp*.15){beginShadowRescue(ctx);return remaining;}
    if(p.hp>0&&!aura)recordHelmetHit(ctx,remaining);
    ctx.hudVitalDirty = true;
    if(allowSoloHurtAnimation(p,ctx.time,ctx.dev.isDevMode&&(!!ctx.dev.practice||ctx.enemies.some(e=>!!e.bot&&!e.dead)))){
      p.hitFlashTimer = 0.16;
      if(champ==='yunara')ctx.allyChampion.hurtAnimTimer=YUNARA_HURT_DURATION;
      if(champ==='xinzhao')ctx.allyChampion.hurtAnimTimer=.36;
      if (champ === 'zaahen') ctx.allyChampion.hurtAnimTimer=.36;
      if (champ === 'karma') ctx.allyChampion.hurtAnimTimer = 0.48;
      if (champ === 'shen') ctx.allyChampion.hurtAnimTimer = SHEN_HURT_DURATION;
    }
    if (!periodic) {
      if (!unstoppable) p.invulnTimer = 0.55;
      if (!ionianAudio || !soundFX.playIonianImpact(ionianAudio.champion, ionianAudio.impact)) soundFX.playHurt();
      addShake(ctx, guardingIrelia?1.5:6, guardingIrelia?.08:.18);
    }
    if(result.damageSplit){
      const {physical,magic}=result.damageSplit;
      if(physical>0)spawnDamageText(ctx,p.x+p.w/2-10,p.y-10,physical,critical&&(hitType!=='basic'||kind!=='magic')?'crit':'physical',true,critical&&(hitType!=='basic'||kind!=='magic'));
      if(magic>0)spawnDamageText(ctx,p.x+p.w/2+14,p.y-22,magic,'magic',true,hitType==='basic'&&critical&&kind==='magic');
    }else spawnDamageText(ctx, p.x + p.w / 2, p.y - 10, remaining, kind, true, critical);
    spawnBurst(ctx, p.x + p.w / 2, p.y + p.h / 2, guardingIrelia?'#a5b4fc':'#ef4444', guardingIrelia?3:8,130);
  }

  const reflectAfterHit=()=>{if(thornProc!=='thornmail'||!source||source.dead||source.hp<=0||p.hp<=0||remaining+result.shieldAbsorbed<=0)return;const raw=thornReflection(ctx.save.ioniaGear,playerBonusDefense(ctx,'physical'));if(raw>0)damageEnemy(ctx,source,raw,false,false,'Giáp Gai','skill','magic',dead=>handleEnemyDeath(ctx,dead),false,{allowRandomCrit:false,hitAudio:false,applyArmorPenBonus:false,reflected:true});};
  if (ctx.dev.isDevMode && ctx.dev.godMode && p.hp <= 0) {
    p.hp = 1;
    if(armBloodthirster(p,ctx.save.ioniaGear,ctx.time))ctx.hudVitalDirty=true;
    reflectAfterHit();
    ctx.emitHud();
    return remaining;
  }

  if (p.hp <= 0 && !isFinalAtakhanActive(ctx) && ctx.getChampion()==='zaahen' && tryZaahenRevive(ctx,ctx.allyChampion,p)){p.invulnTimer=1.25;ctx.emitHud();return remaining;}
  if (p.hp <= 0) {
    p.hp = 0;healBotsOnPlayerDeath(ctx);
    ctx.doranHelmet=undefined;
    if(!isFinalAtakhanActive(ctx)&&loseDarkSealStacks(ctx.save))ctx.persistSave();
    resetPlayerCombatState(ctx, { keepVy: true });
    ctx.emitHud();
  }else {reflectAfterHit();applyEclipseBonus();}
  return remaining;
}


// Immolate is an independent magic damage event: preserve mitigation/shields/deaths,
// but never trigger offensive procs, marks or reflect.
export function tickPlayerImmolate(ctx:GameEngineContext,dt:number):void {
 const p=ctx.player,gear=ctx.save.ioniaGear,old=p.immolate?.item;
 if(ctx.gameState!=='PLAYING'||ctx.dev.practiceEnding||p.hp<=0)return;
 const ticks=tickImmolate(p,gear,dt,ctx.time);
 if(old!==p.immolate?.item)ctx.hudVitalDirty=true;
 for(let i=0;i<ticks&&p.hp>0&&!ctx.dev.practiceEnding;i++){
  for(const enemy of [...ctx.enemies]) {
   if(enemy.dead||enemy.hp<=0||!inImmolateRange(p,enemy,p.immolate?.item)||ctx.dev.practiceEnding||p.hp<=0)continue;
   damageEnemy(ctx,enemy,immolateDamage(gear),false,false,'Hiến Tế','skill','magic',dead=>handleEnemyDeath(ctx,dead),false,{allowRandomCrit:false,hitAudio:false,applyArmorPenBonus:false,aura:true});
  }
 }
}
export function tickEnemyImmolate(ctx:GameEngineContext,e:EnemyEntity,dt:number):void {
 if(ctx.gameState!=='PLAYING'||ctx.dev.practiceEnding||e.dead||e.hp<=0)return;
 const gear=e.bot?.devGear?.gear,old=e.immolate?.item,ticks=tickImmolate(e,gear,dt,ctx.time);
 if(old!==e.immolate?.item)ctx.hudVitalDirty=true;
 for(let i=0;i<ticks&&ctx.player.hp>0&&e.hp>0&&!ctx.dev.practiceEnding;i++){
  if(inImmolateRange(e,ctx.player,e.immolate?.item))damagePlayer(ctx,immolateDamage(gear),'skill',e.name+' · Hiến Tế','normal','magic',false,true,undefined,true,e,undefined,false,true);
 }
}

// Đau Đớn uses actual HP loss (not raw, absorbed shield, overkill or deferred debt).
// Each pulse is a genuine mitigated magic hit, independent of champion hit effects.
export function tickPlayerDespair(ctx:GameEngineContext,dt:number):void{
 const p=ctx.player,gear=ctx.save.ioniaGear,old=p.despair?.next??0;
 if(ctx.gameState!=='PLAYING'||ctx.dev.practiceEnding||p.hp<=0)return;
 const pulses=tickDespair(p,gear,dt,ctx.time);
 if(old!==(p.despair?.next??0))ctx.hudVitalDirty=true;
 for(let i=0;i<pulses&&p.hp>0&&!ctx.dev.practiceEnding;i++){
  let total=0;
  for(const e of [...ctx.enemies]){
   if(!isDespairTarget(e)||!inAuraRange(p,e,DESPAIR_RADIUS)||p.hp<=0||ctx.dev.practiceEnding)continue;
   const before=e.hp;
   damageEnemy(ctx,e,despairDamage(gear),false,false,'Đau Đớn','skill','magic',dead=>handleEnemyDeath(ctx,dead),false,{allowRandomCrit:false,hitAudio:false,applyArmorPenBonus:false,aura:true});
   total+=despairHeal(before,e.hp);
  }
  if(p.hp>0&&total>0){const heal=Math.min(p.maxHp-p.hp,total*healingScale(p,ctx.time));if(heal>0){p.hp+=heal;ctx.hudVitalDirty=true;spawnFloatingText(ctx,p.x+p.w/2,p.y-22,`+${Math.round(heal)} HP · Đau Đớn`,'#4ade80',.8);}}
 }
}
export function tickEnemyDespair(ctx:GameEngineContext,e:EnemyEntity,dt:number):void{
 if(ctx.gameState!=='PLAYING'||ctx.dev.practiceEnding||!isDespairTarget(e)||!e.bot)return;
 const gear=e.bot?.devGear?.gear,old=e.despair?.next??0,pulses=tickDespair(e,gear,dt,ctx.time);
 if(old!==(e.despair?.next??0))ctx.hudVitalDirty=true;
 for(let i=0;i<pulses&&ctx.player.hp>0&&e.hp>0&&!ctx.dev.practiceEnding;i++){
  if(!inAuraRange(e,ctx.player,DESPAIR_RADIUS))continue;
  const before=ctx.player.hp;
  damagePlayer(ctx,despairDamage(gear),'skill',e.name+' · Đau Đớn','normal','magic',false,true,undefined,true,e,undefined,false,true);
  const heal=Math.min(e.maxHp-e.hp,despairHeal(before,ctx.player.hp)*healingScale(e,ctx.time));
  if(e.hp>0&&heal>0){e.hp+=heal;ctx.hudVitalDirty=true;spawnFloatingText(ctx,e.x+e.w/2,e.y-22,`+${Math.round(heal)} HP · Đau Đớn`,'#4ade80',.8);}
 }
}
