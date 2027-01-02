import {sterakBonusAttack} from './shieldbow';
import {resizeChampionBody} from '../champions/championBody';
import {REGION_ORDER} from '../worldData';
import {createDevBotGear,DEV_POTION_STOCK,type DevBotGearPreset} from './devBotGear';
import {isIoniaGearActive,ioniaGearBonus,IONIA_GEAR_IDS,isStackableGear,gearCount} from './ioniaGear';
import { DEV_MANA_POTION_STARTING_STOCK } from './bagItems';
import { CHAMPION_RESOURCE, newCombatResource, refillDevPlayerResource } from './combatResource';
import { createChampionBot, HARD_DEV_YASUO_BOT_POLICY, HARD_DEV_YONE_BOT_POLICY } from '../championBot';
import { soundFX } from '../audio';
import { tryCastQ } from '../champions/yasuo';
import { clearYoneCombat } from '../champions/yoneCombat';
import {
  getAllyChampionCooldowns,
  isPlayableIonianAlly,
  resetAllyChampionState,
  tryCastAllyChampionSkill,
} from '../champions/ioniaAlliesCombat';
import { createInitialSave } from '../save';
import { getDevAnimation } from './devAnimationCatalog';
import type { ChampionKind, DevUnitKind, EnemyEntity, EnemyKind, RegionId } from '../types';
import {
  DEV_CHAMPION_LEVEL, DEV_LEVEL_LIMIT,
  ENEMY_TEMPLATES,
  Q3_MIN_COOLDOWN,
  REGIONS,
  DUELIST_R_COOLDOWN,
  SWEEPING_BLADE,
  getChampionQCooldown,
  isChampionKind,
} from '../worldData';
import { YONE_COOLDOWNS } from '../yone';
import { computeChampionStats, knockupEnemy, resetPlayerCombatState } from './combat';
import type { GameEngineContext } from './context';
import { spawnEnemyFromTemplate } from './enemies';
import { travelToRegion } from './quests';
import { cancelBotPlatformRoute } from './botPlatformPursuit';
import { castZedSkill,createZedState } from '../champions/zedCombat';
import {resolvePracticeConfig,type PracticeConfig} from './practiceMode';
import {DEV_FINAL_ATAKHAN_SCENARIO,getDevBossScenario,type DevBossScenarioId} from './devBossScenarios';
import {FINAL_ATAKHAN_START_X,tryFinalAtakhanStart,beginFinalAtakhanDefeat} from './finalAtakhan';
import {BRIDGE_FIGHT_X,updateBridgeEncounter} from './bridgeEncounter';

/** The permanent map dummy is not one of the manually spawned sparring targets. */
function replaceSandboxTargets(ctx: GameEngineContext, kind?: EnemyKind): void {
  const spawns = REGIONS[ctx.save.currentRegion].spawns;
  const fixedDummy = ctx.enemies.find(enemy => enemy.kind === 'dummy' && enemy.spawnIndex >= 0 && !enemy.dead);
  ctx.enemies = [];
  ctx.respawnTimers = [];
  if (kind) spawnDevEnemyAtFront(ctx, kind);
  if (fixedDummy) {
    ctx.enemies.push(fixedDummy);
  } else {
    const index = spawns.findIndex(spawn => spawn.kind === 'dummy');
    if (index >= 0) {
      const spawn = spawns[index];
      spawnEnemyFromTemplate(ctx, index, spawn.kind, spawn.x, spawn.y, spawn.patrolMinX, spawn.patrolMaxX);
    }
  }
}

export const DEV_STACKABLE_GEAR_STOCK=6;
/** Dev sandbox only: fill the inventory, preserving the active test loadout. */
export function refillDevInventory(ctx:GameEngineContext):void {
 if(!ctx.dev.isDevMode||ctx.dev.practice)return;
 const equipped=ctx.save.ioniaGear,bag={...ctx.save.ioniaGearStored};
 for(const id of IONIA_GEAR_IDS){
   if(!isIoniaGearActive(id))continue;
   if(isStackableGear(id))bag[id]=Math.max(gearCount(bag,id),DEV_STACKABLE_GEAR_STOCK-gearCount(equipped,id));
   else bag[id]=gearCount(equipped,id)===0;
 }
 ctx.save.ioniaGearStored=bag;
}
export function startDevMode(ctx: GameEngineContext): void {
  soundFX.playUiClick();
  ctx.dev.practice = undefined;
  ctx.dev.practiceEnding=undefined;
  ctx.dev.bossScenarioId=undefined;ctx.dev.bossScenarioCompleted=undefined;ctx.dev.bossScenarioCutsceneOnly=undefined;
  ctx.dev.isDevMode = true;
  ctx.dev.panelOpen = true;
  switchDevChampion(ctx, 'yasuo');
  ctx.dev.selectedUnit = 'wasteland_stalker';
  ctx.dev.timeScale = 1;
  ctx.dev.godMode = true;
  ctx.dev.noCooldown = true;
  ctx.dev.enemyAiActive = false;
  ctx.dev.botGearPreset = 'medium';
  ctx.dev.animationOverride = 'auto';
  ctx.dev.damageLogs = [];
  ctx.dev.lastDamageDealt = 0;
  ctx.dev.totalDamageDealt = 0;
  ctx.dev.lastDamageTaken = 0;
  ctx.dev.totalDamageTaken = 0;

  ctx.save = {
    ...createInitialSave(),
    level: DEV_CHAMPION_LEVEL,
    gold: 9999,
    hpPotions: DEV_POTION_STOCK,
    manaPotions: 0,
    firstPotionGranted: true,
    currentRegion: 'ionia_village',
    unlockedRegions: [...REGION_ORDER],
    visitedRegions: ['ionia_village'],
  };
  refillDevInventory(ctx);
  ctx.recalcPlayerStats(true);
  ctx.loadRegion('ionia_village', { x: 640, y: 700 });
  replaceSandboxTargets(ctx, ctx.dev.selectedUnit);
  ctx.setGameState('PLAYING');
  ctx.showBanner('Chế Độ Dev · Chọn Unit để test Animation & Damage');
}

/** A clean PvE round: same sandbox isolation, but no Dev inventory, flags,
 * NPC interactions, dummy targets or Campaign rewards. */
export function startPracticeMode(ctx:GameEngineContext,request:PracticeConfig):void{
 const config=resolvePracticeConfig(request);
 ctx.dev.practice=config;
 ctx.dev.practiceEnding=undefined;ctx.dev.bossScenarioId=undefined;ctx.dev.bossScenarioCompleted=undefined;ctx.dev.bossScenarioCutsceneOnly=undefined;
 Object.assign(ctx.dev,{isDevMode:true,panelOpen:false,selectedUnit:`${config.opponent.champion}_bot`,timeScale:1,godMode:false,noCooldown:false,enemyAiActive:true,botGearPreset:'high',animationOverride:'auto',damageLogs:[],lastDamageDealt:0,totalDamageDealt:0,lastDamageTaken:0,totalDamageTaken:0,logUid:1});
 ctx.save={...createInitialSave(),level:config.level,gold:0,hpPotions:0,manaPotions:0,firstPotionGranted:false,currentRegion:'ionia_village',unlockedRegions:['ionia_village'],ioniaGear:{...config.player.gear},ioniaGearStored:{},mejaiStacks:config.player.gear.mejai?25:0,darkSealStacks:config.player.gear.darkSeal?60:0};
 switchDevChampion(ctx,config.player.champion);
 ctx.save.hpPotions=0;ctx.save.manaPotions=0;
 ctx.zed=createZedState();clearYoneCombat(ctx);resetAllyChampionState(ctx.allyChampion);
 resetPlayerCombatState(ctx);ctx.recalcPlayerStats(true);
 ctx.loadRegion('ionia_village',{x:520,y:REGIONS.ionia_village.groundY});
 // The map loader normally includes the village dummy; a practice duel is exactly 1 vs 1.
 ctx.enemies=[];ctx.respawnTimers=[];ctx.projectiles=[];ctx.karmaBlasts=[];ctx.windWalls=[];ctx.tornadoes=[];ctx.slashArcs=[];
 ctx.player.facing=1;ctx.player.invulnTimer=0;ctx.rangedBasicTargetUid=undefined;ctx.hitstopTimer=0;
 spawnDevEnemyAtFront(ctx,`${config.opponent.champion}_bot`);
 ctx.setGameState('PLAYING');ctx.showBanner('Luyện tập · 1 đấu 1');ctx.emitHud();
}

/** Reproduce a real boss encounter without touching Campaign persistence or
 * replaying the quests / regular mobs which lead up to it. */
export function startDevBossScenario(ctx:GameEngineContext,id:DevBossScenarioId,cutsceneOnly=false):boolean{
 if(!ctx.dev.isDevMode||ctx.dev.practice)return false;
 const scenario=getDevBossScenario(id);
 if(!scenario)return false;
 const same=ctx.dev.bossScenarioId===id;
 ctx.dev.bossScenarioId=id;ctx.dev.bossScenarioCompleted=false;
 ctx.dev.bossScenarioCutsceneOnly=id===DEV_FINAL_ATAKHAN_SCENARIO&&cutsceneOnly;
 ctx.dev.selectedUnit=id===DEV_FINAL_ATAKHAN_SCENARIO?'boss_azakana':id;ctx.dev.animationOverride='auto';
 ctx.dev.panelOpen=false;ctx.dev.enemyAiActive=true;
 if(!same){
   ctx.save.level=scenario.recommendedLevel;
   ctx.dev.timeScale=1;ctx.dev.godMode=false;ctx.dev.noCooldown=false;
 }
 // The Cầu Gió cutscene and its story party are authored for Yasuo.
 if(scenario.spawnIndex===-1)switchDevChampion(ctx,'yasuo');
 resetDevPlayerState(ctx);
 const map=REGIONS[scenario.regionId],p=ctx.player;
 if(id===DEV_FINAL_ATAKHAN_SCENARIO){
  // Instantiate the actual finale party and boss, bypassing the NPC briefing.
  // Only an explicit preview request skips the fight.
  ctx.dev.timeScale=1;ctx.dev.godMode=false;ctx.dev.noCooldown=false;
  ctx.save.finalAtakhanCleared=false;ctx.save.darkinQuestStarted=false;
  ctx.loadRegion(map.id,{x:FINAL_ATAKHAN_START_X-p.w/2,y:map.groundY});
  p.onGround=true;p.jumpsLeft=2;p.facing=1;p.defeatTimer=0;
  ctx.finalAtakhanBriefings=['yunara','xinzhao'];
  if(!tryFinalAtakhanStart(ctx)||!ctx.finalAtakhan)return false;
  if(ctx.dev.bossScenarioCutsceneOnly)beginFinalAtakhanDefeat(ctx);
 }else if(scenario.spawnIndex===-1){
  ctx.loadRegion(map.id,{x:BRIDGE_FIGHT_X-p.w/2+1,y:map.groundY});
  ctx.enemies=[];ctx.respawnTimers=[];
  p.onGround=true;p.jumpsLeft=2;p.facing=1;
  // Enter through the same trigger as the Campaign, including intro,
  // real allies, phase floors and the bridge integrity clock.
  updateBridgeEncounter(ctx,0);
 }else{
  const boss=map.spawns[scenario.spawnIndex];
  const floor=map.platforms.find(plat=>!plat.oneWay&&boss.x>=plat.x&&boss.x<plat.x+plat.w&&boss.y===plat.y)
    ??map.platforms.find(plat=>boss.x>=plat.x&&boss.x<plat.x+plat.w&&boss.y===plat.y);
  const center=floor?Math.max(floor.x+p.w/2+8,Math.min(floor.x+floor.w-p.w/2-8,boss.x-260)):boss.x-260;
  ctx.loadRegion(map.id,{x:center-p.w/2,y:floor?.y??boss.y});
  ctx.enemies=ctx.enemies.filter(e=>e.spawnIndex===scenario.spawnIndex&&e.kind===id);
  ctx.respawnTimers=[];
  p.onGround=true;p.jumpsLeft=2;
  p.facing=center<=boss.x?1:-1;
 }
 ctx.setGameState('PLAYING');
 ctx.showBanner('Kịch bản Boss · '+scenario.label);
 ctx.emitHud();
 return true;
}

/** Return to the regular sandbox, never the Campaign save. */
export function leaveDevBossScenario(ctx:GameEngineContext):void{
 if(!ctx.dev.isDevMode||!ctx.dev.bossScenarioId)return;
 startDevMode(ctx);
}

export function updateDevBossScenario(ctx:GameEngineContext):void{
 const id=ctx.dev.bossScenarioId;
 if(!ctx.dev.isDevMode||!id||id==='boss_azakana'||id===DEV_FINAL_ATAKHAN_SCENARIO||ctx.dev.bossScenarioCompleted)return;
 if(ctx.enemies.some(e=>e.kind===id&&e.dead)){
  ctx.dev.bossScenarioCompleted=true;
  ctx.showBanner('Kịch bản Dev · Đã hạ '+ENEMY_TEMPLATES[id].name+'. Mở bảng Dev để đánh lại.');
  ctx.emitHud();
 }
}

export function selectDevUnit(ctx: GameEngineContext, unit: DevUnitKind): void {
  if (!ctx.dev.isDevMode || ctx.dev.practice || ctx.dev.bossScenarioId) return;
  ctx.dev.selectedUnit = unit;
  ctx.projectiles = [];
  ctx.karmaBlasts = [];
  if (isChampionKind(unit)) {
    switchDevChampion(ctx, unit);
    if (ctx.enemies.filter((e) => !e.dead).length === 0) {
      spawnDevEnemyAtFront(ctx, 'dummy');
    }
  } else if (ENEMY_TEMPLATES[unit].botChampion) {
    startDevDuel(ctx, unit);
  } else {
    ctx.dev.animationOverride = 'auto';
    ctx.tornadoes = ctx.tornadoes.filter((tor) => !tor.owner);
    ctx.windWalls = ctx.windWalls.filter((wall) => !wall.owner);
    replaceSandboxTargets(ctx, unit);
  }
  ctx.emitHud();
}

export function switchDevChampion(ctx: GameEngineContext, champion: ChampionKind): void {
  ctx.dev.animationOverride = 'auto';
  if (ctx.dev.champion === champion) return;
  soundFX.preloadChampionGameAudio(champion);
  ctx.dev.champion = champion;
  ctx.dev.animationOverride = 'auto';
  clearYoneCombat(ctx);
  resetAllyChampionState(ctx.allyChampion);
  ctx.windWalls = [];
  ctx.tornadoes = [];
  ctx.slashArcs = [];

  const p = ctx.player;
  resizeChampionBody(p,champion);
  p.resource = newCombatResource(CHAMPION_RESOURCE[champion], ctx.save.level,ctx.save.ioniaGear?.hextechGlp?600:0);
  if (ctx.dev.isDevMode) {ctx.save.shopPurchased={...ctx.save.shopPurchased,mp:0};ctx.save.shopPurchasedPrices={...ctx.save.shopPurchasedPrices,mp:{}};ctx.save.manaPotions=p.resource?.kind==='mana'?DEV_MANA_POTION_STARTING_STOCK:0;p.manaPotionRegen=p.manaPotionCooldown=p.manaPotionRegenTickTimer=p.manaPotionRegenMaxDuration=0;}
  const cooldowns = champion === 'yone'
    ? { ...YONE_COOLDOWNS, Q: getChampionQCooldown(champion, ctx.save.level) }
    : champion === 'zed'
    ? { Q: 4.2, W: 9, E: 5.5, R: 16 }
    : isPlayableIonianAlly(champion)
    ? getAllyChampionCooldowns(champion, ctx.save.level)
    : { Q: getChampionQCooldown(champion, ctx.save.level), W: 8.5, E: SWEEPING_BLADE.missCooldown, R: DUELIST_R_COOLDOWN };
  p.maxCdQ = champion==='yasuo'?getChampionQCooldown(champion,ctx.save.level,ctx.save.ioniaGear):isPlayableIonianAlly(champion)?cooldowns.Q:Math.max(cooldowns.Q,Q3_MIN_COOLDOWN);
  p.maxCdW = cooldowns.W;
  p.maxCdE = cooldowns.E;
  p.maxCdR = cooldowns.R;
  p.cdQ = p.cdW = p.cdE = p.cdR = 0;p.yasuoQAttackSpeedCooldown=undefined;p.yasuoQCooldownMax=undefined;
  p.qStacks = p.qStackTimer = 0;
  p.deathDanceMarks=undefined;p.mercurial=undefined;p.ruinedKingHits=0;p.ruinedKingSlowUntil=undefined;p.shojin=undefined;p.shieldbow=undefined;p.energizedCharge=0;p.shieldReaver=undefined;p.bloodthirster=undefined;p.cleaverHasteRemaining=0;p.cleaverShred=undefined;p.phageRageRemaining=0;p.hurtAnimReadyAt=undefined;p.hitFlashTimer=0;
  p.q3ReadyFadeTimer = 0;
  p.attackAnimTimer = p.wAnimTimer = p.dashingTimer = p.ultTimer = p.armorPenTimer = 0;
  p.basicAttackCooldown = 0;
  p.ultTargets = [];
  p.afterimages = [];
  if (champion === 'zed') { ctx.zed.shadows = []; ctx.zed.rShadow = null; ctx.zed.passiveCooldowns.clear(); }
}

export function startDevDuel(ctx: GameEngineContext, kind: EnemyKind): void {
  const region = REGIONS[ctx.save.currentRegion];
  const alreadyDueling = ctx.enemies.some(enemy => enemy.bot);
  ctx.dev.selectedUnit = kind;
  ctx.dev.panelOpen = true;
  if (!alreadyDueling) {
    ctx.dev.enemyAiActive = true;
    ctx.dev.godMode = false;
    ctx.dev.noCooldown = false;
  }
  ctx.dev.animationOverride = 'auto';
  ctx.player.facing = 1;
  ctx.player.qStacks = ctx.player.qStackTimer = ctx.player.armorPenTimer = ctx.player.hitFlashTimer = 0;
  ctx.loadRegion(region.id, { x: 520, y: region.groundY });
  ctx.enemies = [];
  ctx.respawnTimers = [];
  resetDevPlayerState(ctx);
  spawnDevEnemyAtFront(ctx, kind);
  ctx.setGameState('PLAYING');
}

function applyDevEnemyEquipment(ctx:GameEngineContext,enemy:EnemyEntity):void{
 const bot=enemy.bot;if(!bot)return;
 const level=ctx.save.level;
 bot.level=level;enemy.level=level;enemy.deathDanceMarks=undefined;enemy.mercurial=undefined;enemy.ruinedKingHits=0;enemy.ruinedKingSlowUntil=undefined;enemy.shojin=undefined;enemy.shieldbow=undefined;enemy.energizedCharge=0;enemy.shieldReaver=undefined;enemy.bloodthirster=undefined;enemy.cleaverHasteRemaining=0;enemy.cleaverShred=undefined;enemy.phageRageRemaining=0;enemy.deadMansCharge=0;enemy.deadMansConsumedAt=undefined;enemy.immolate=undefined;enemy.despair=undefined;enemy.despairPulseAt=undefined;enemy.adaptiveShell=undefined;bot.devGear=createDevBotGear(bot.champion,level,ctx.dev.practice?'none':ctx.dev.botGearPreset);
 if(ctx.dev.practice)bot.devGear.gear={...ctx.dev.practice.opponent.gear};
 const base=computeChampionStats(level,bot.champion),gear=ioniaGearBonus(bot.devGear.gear,ctx.dev.practice?60:0,ctx.dev.practice?25:0);
 enemy.hp=enemy.maxHp=base.maxHp+gear.maxHp;
 enemy.atk=Math.round(base.attack*.84)+gear.attack+sterakBonusAttack(bot.devGear.gear,base.attack);
 enemy.magicPower=base.magicPower+gear.magicPower;
 enemy.resource=newCombatResource(CHAMPION_RESOURCE[bot.champion],level,bot.devGear.gear.hextechGlp?600:0);
 bot.hpPotions=ctx.dev.practice||ctx.dev.botGearPreset==='none'?0:DEV_POTION_STOCK;bot.hpPotionCooldown=bot.hpPotionRegenTimer=bot.hpPotionRegenTickTimer=bot.hpPotionRegenMaxDuration=0;
 bot.shield=bot.shieldTimer=0;
}
export function spawnDevEnemyAtFront(ctx: GameEngineContext, kind: EnemyKind): void {
  const region = REGIONS[ctx.save.currentRegion];
  const tmpl = ENEMY_TEMPLATES[kind];
  const px = ctx.player.x + ctx.player.w / 2;
  const champ = ctx.getChampion();
  const distance = tmpl.botChampion ? 360 :
    tmpl.isDummy && champ === 'yone' ? 84 :
    tmpl.attackType === 'ranged' || tmpl.attackType === 'summon' ? 240 : 180;
  const spawnX = Math.max(80, Math.min(region.width - 80, px + ctx.player.facing * distance));
  const groundY = region.groundY;
  spawnEnemyFromTemplate(ctx, -1, kind, spawnX, groundY, Math.max(40, spawnX - 180), Math.min(region.width - 40, spawnX + 180));
  const spawned = ctx.enemies[ctx.enemies.length - 1];
  if (spawned) {
    spawned.facing = px >= spawnX ? 1 : -1;
    spawned.attackCooldown = 0;
    if (spawned.bot) {
      if (ctx.dev.isDevMode) {
        if (spawned.bot.champion === 'yasuo') spawned.bot.yasuoPolicy = HARD_DEV_YASUO_BOT_POLICY;
        if (spawned.bot.champion === 'yone') spawned.bot.yonePolicy = HARD_DEV_YONE_BOT_POLICY;
      }
      if(ctx.dev.isDevMode)applyDevEnemyEquipment(ctx,spawned);
      else {
        spawned.hp=spawned.maxHp=ctx.player.maxHp;
        const stats=computeChampionStats(ctx.save.level,spawned.bot.champion);
        spawned.atk=Math.round(stats.attack*.84);spawned.magicPower=stats.magicPower;
      }
    }
  }
}

export function spawnDevPracticeLine(ctx: GameEngineContext, count: 10 | 15): void {
  if (!ctx.dev.isDevMode || ctx.dev.practice || ctx.dev.bossScenarioId) return;
  const amount = count === 15 ? 15 : 10;
  const village = REGIONS.ionia_village;
  const mid = Math.floor(village.width / 2);
  const first = mid + 170;
  const spacing = 72;
  ctx.loadRegion(village.id, { x: mid + 66, y: village.groundY });
  replaceSandboxTargets(ctx);
  resetDevPlayerState(ctx);
  ctx.player.facing = 1;
  ctx.player.onGround = true;
  ctx.player.jumpsLeft = 2;
  // Exercise real reset rules instead of Dev's general 'no cooldown' switch.
  ctx.dev.noCooldown = false;
  for (let i = 0; i < amount; i++) {
    const x = first + spacing * i;
    spawnEnemyFromTemplate(ctx, -1, 'wasteland_stalker', x, village.groundY, x, x);
    const minion = ctx.enemies[ctx.enemies.length - 1];
    minion.name = 'Lính tập';
    minion.hp = minion.maxHp = 1;
    minion.atk = minion.expReward = minion.goldReward = 0;
    minion.devPracticeMinion = true;
  }
  ctx.showBanner(`Bài tập Dev · ${amount} lính đứng yên, 1 máu mỗi con`);
  ctx.emitHud();
}

export function spawnDevSelectedEnemy(ctx: GameEngineContext): void {
  if (!ctx.dev.isDevMode || ctx.dev.practice || ctx.dev.bossScenarioId) return;
  const selected = ctx.dev.selectedUnit;
  const kind: EnemyKind = isChampionKind(selected) ? 'dummy' : selected;
  spawnDevEnemyAtFront(ctx, kind);
  ctx.emitHud();
}

export function clearDevEnemies(ctx: GameEngineContext): void {
  if (!ctx.dev.isDevMode || ctx.dev.practice || ctx.dev.bossScenarioId) return;
  replaceSandboxTargets(ctx);
  ctx.projectiles = [];
  ctx.karmaBlasts = [];
  ctx.tornadoes = ctx.tornadoes.filter((tor) => !tor.owner);
  ctx.windWalls = ctx.windWalls.filter((wall) => !wall.owner);
  ctx.emitHud();
}

export function triggerDevUnitAttack(ctx: GameEngineContext): void {
  if (!ctx.dev.isDevMode || ctx.dev.bossScenarioId || ctx.dev.selectedUnit === 'yone') return;
  if (isPlayableIonianAlly(ctx.dev.selectedUnit)) {
    tryCastAllyChampionSkill(ctx, 'Q');
    ctx.emitHud();
    return;
  }
  if (ctx.dev.selectedUnit === 'yasuo') {
    ctx.dev.animationOverride = 'auto';
    tryCastQ(ctx);
    ctx.emitHud();
    return;
  }
  if (ctx.dev.selectedUnit === 'zed') {
    castZedSkill(ctx, 'Q');
    ctx.emitHud();
    return;
  }

  if (ENEMY_TEMPLATES[ctx.dev.selectedUnit].botChampion) {
    startDevDuel(ctx, ctx.dev.selectedUnit);
    ctx.emitHud();
    return;
  }

  let targets = ctx.enemies.filter((e) => !e.dead && !e.isDummy && !e.devPracticeMinion && e.kind === ctx.dev.selectedUnit);
  if (targets.length === 0) {
    spawnDevEnemyAtFront(ctx, ctx.dev.selectedUnit);
    targets = ctx.enemies.filter((e) => !e.dead && !e.isDummy && !e.devPracticeMinion && e.kind === ctx.dev.selectedUnit);
  }

  const px = ctx.player.x + ctx.player.w / 2;
  for (const e of targets) {
    const ex = e.x + e.w / 2;
    e.facing = px >= ex ? 1 : -1;
    if (e.suspendedTimer > 0 || e.stunnedUntilLanding) continue;
    e.airborneTimer = 0;
    e.attackCooldown = 0;
    const strikeReach = e.isBoss ? 105 : 74;
    if ((e.attackType === 'melee' || e.attackType === 'leap') && Math.abs(px - ex) > strikeReach) {
      const dirToEnemy = ex >= px ? 1 : -1;
      e.x = px + dirToEnemy * (strikeReach - 14) - e.w / 2;
      e.facing = px >= e.x + e.w / 2 ? 1 : -1;
    }
    e.aiState = 'windup';
    e.aiTimer = Math.max(0.22, e.telegraphDuration);
  }
  ctx.emitHud();
}

export function triggerDevUnitAirborne(ctx: GameEngineContext): void {
  if (!ctx.dev.isDevMode || ctx.dev.practice || ctx.dev.bossScenarioId) return;
  for (const e of ctx.enemies) {
    knockupEnemy(ctx, e);
  }
  ctx.emitHud();
}

export function setDevAnimation(ctx: GameEngineContext, anim: string): void {
  if (!ctx.dev.isDevMode || ctx.dev.bossScenarioId || (anim !== 'auto' && !getDevAnimation(ctx.getChampion(),anim))) return;
  ctx.dev.animationOverride = anim;
  ctx.emitHud();
}

export function setDevConfig(
  ctx: GameEngineContext,
  opts: {
    level?: number;
    timeScale?: number;
    godMode?: boolean;
    noCooldown?: boolean;
    enemyAiActive?: boolean;
    botGearPreset?: DevBotGearPreset;
    regionId?: RegionId;
  }
): void {
  if (!ctx.dev.isDevMode || ctx.dev.practice) return;
  const presetChanged=(opts.botGearPreset==='none'||opts.botGearPreset==='medium'||opts.botGearPreset==='high')&&opts.botGearPreset!==ctx.dev.botGearPreset;
  if(presetChanged)ctx.dev.botGearPreset=opts.botGearPreset!;
  if (typeof opts.level === 'number' && Number.isFinite(opts.level)) {
    ctx.save.level = Math.max(1, Math.min(DEV_LEVEL_LIMIT, Math.floor(opts.level)));
    ctx.recalcPlayerStats(true);
    for(const enemy of ctx.enemies){
      if(enemy.bot && enemy.spawnIndex<0 && !enemy.dead){
        applyDevEnemyEquipment(ctx,enemy);
      }
      if(enemy.isDummy && enemy.dummyHealth){enemy.dummyHealth.hp=enemy.dummyHealth.maxHp=Math.max(500,ctx.player.maxHp);}
    }
  }
  if(presetChanged&&!(typeof opts.level==='number'&&Number.isFinite(opts.level))){
    for(const enemy of ctx.enemies)if(enemy.bot&&enemy.spawnIndex<0&&!enemy.dead)applyDevEnemyEquipment(ctx,enemy);
  }
  if (typeof opts.timeScale === 'number') {
    ctx.dev.timeScale = opts.timeScale;
  }
  if (typeof opts.godMode === 'boolean') {
    ctx.dev.godMode = opts.godMode;
  }
  if (typeof opts.noCooldown === 'boolean') {
    ctx.dev.noCooldown = opts.noCooldown;
    if (ctx.dev.noCooldown) {
      refillDevPlayerResource(ctx);
      ctx.player.cdQ = 0;
      ctx.player.cdW = 0;
      ctx.player.cdE = 0;
      ctx.player.cdR = 0;
      ctx.player.hextechReadyAt = ctx.time;
      ctx.player.arcaneHandReadyAt = ctx.time;
      if (ctx.player.arcaneOri) {
        ctx.player.arcaneOri.readyAt = ctx.time;
        ctx.player.arcaneOri.shieldReadyAt = ctx.time;
      }
    }
  }
  if (typeof opts.enemyAiActive === 'boolean') {
    ctx.dev.enemyAiActive = opts.enemyAiActive;
  }
  if(!ctx.dev.bossScenarioId&&opts.regionId&&opts.regionId!==ctx.save.currentRegion&&travelToRegion(ctx,opts.regionId)){
    if(opts.regionId!=='ionia_atakhan_camp')replaceSandboxTargets(ctx,isChampionKind(ctx.dev.selectedUnit)?undefined:ctx.dev.selectedUnit);
  }
  ctx.emitHud();
}

export function setDevPanelOpen(ctx: GameEngineContext, open: boolean): void {
  if (!ctx.dev.isDevMode || ctx.dev.practice) return;
  ctx.dev.panelOpen = open;
  if (open && !ctx.dev.bossScenarioId) {
    ctx.duelStunnedUntilLanding = false;
    ctx.tornadoes = ctx.tornadoes.filter((tornado) => !tornado.owner);
    for (const enemy of ctx.enemies) {
      if (!enemy.bot) continue;
      enemy.bot.action = null;
      enemy.vx = 0;
    }
  }
}

export function resetDevPlayerState(ctx: GameEngineContext): void {
  ctx.rangedBasicTargetUid = undefined;
  if (!ctx.dev.isDevMode || ctx.dev.practice) return;
  ctx.dev.animationOverride = 'auto';
  ctx.recalcPlayerStats(true);
  resetPlayerCombatState(ctx);
  refillDevInventory(ctx);
  ctx.save.hpPotions=DEV_POTION_STOCK;
  ctx.save.manaPotions=ctx.player.resource?.kind==='mana'?DEV_POTION_STOCK:0;
  ctx.save.shopPurchased={...ctx.save.shopPurchased,hp:0,mp:0};
  ctx.save.shopPurchasedPrices={...ctx.save.shopPurchasedPrices,hp:{},mp:{}};
  ctx.projectiles = [];
  ctx.tornadoes = [];
  ctx.windWalls = [];
  ctx.karmaBlasts = [];
  ctx.hitstopTimer = 0;
  for (const enemy of ctx.enemies) {
    if ((enemy.spawnIndex ?? 0) >= 0 || !enemy.bot || enemy.dead) continue;
    const { champion, level, yasuoPolicy, yonePolicy } = enemy.bot;
    enemy.bot = { ...createChampionBot(champion, level), yasuoPolicy, yonePolicy };
    applyDevEnemyEquipment(ctx,enemy);
    enemy.airborneTimer = enemy.suspendedTimer = enemy.stunTimer = 0;
    enemy.knockbackMotion=undefined;
    enemy.stunnedUntilLanding = false;
    enemy.knockedUpAt = -Infinity;
    enemy.devDrop = undefined;
    cancelBotPlatformRoute(enemy);
    enemy.vx = enemy.vy = 0;
    enemy.ireliaMarkTimer = enemy.markedByETimer = enemy.hitFlashTimer = 0;enemy.deathDanceMarks=undefined;enemy.mercurial=undefined;enemy.ruinedKingHits=0;enemy.ruinedKingSlowUntil=undefined;enemy.shojin=undefined;enemy.shieldbow=undefined;enemy.energizedCharge=0;enemy.shieldReaver=undefined;enemy.bloodthirster=undefined;enemy.cleaverHasteRemaining=0;enemy.cleaverShred=undefined;enemy.phageRageRemaining=0;enemy.hurtAnimReadyAt=undefined;
    enemy.shenTauntedUntil=enemy.shenTauntMaxDuration=undefined;
    enemy.attackCooldown = enemy.aiTimer = 0;
    enemy.aiState = 'patrol';
    enemy.botEngaged = enemy.bossEngaged = false;
  }
  ctx.dev.damageLogs = [];
  ctx.dev.lastDamageDealt = 0;
  ctx.dev.totalDamageDealt = 0;
  ctx.dev.lastDamageTaken = 0;
  ctx.dev.totalDamageTaken = 0;
  ctx.emitHud();
}

export function clearDevLogs(ctx: GameEngineContext): void {
  if(ctx.dev.practice)return;
  ctx.dev.damageLogs = [];
  ctx.dev.lastDamageDealt = 0;
  ctx.dev.totalDamageDealt = 0;
  ctx.dev.lastDamageTaken = 0;
  ctx.dev.totalDamageTaken = 0;
  ctx.emitHud();
}
