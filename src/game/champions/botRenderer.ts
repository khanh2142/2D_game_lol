import { drawKarmaEShield, isKarmaEShieldReady } from '../systems/karmaEShieldVisual';
import { isBotEQ, type ChampionBotState } from '../championBot';
import type { RenderPlayerState } from '../renderer';
import type { EnemyEntity } from '../types';
import { isPlayableIonianAlly, createInitialAllyChampionState } from './ioniaAlliesCombat';
import { drawPlayableIonianChampion } from '../systems/ioniaAlliesRenderer';
import { drawYasuo } from './yasuoRenderer';
import { drawYone, yoneBotPose } from './yoneRenderer';
import { drawZed } from './zedRenderer';
import { createZedState } from './zedCombat';

export function drawChampionBot(
  ctx: CanvasRenderingContext2D,
  e: EnemyEntity,
  bot: ChampionBotState,
  time: number,
  effectDeckProjection?: (x:number,y:number)=>number,
  defeatAge=0,
): void {
  const showKarmaShield = !e.dead && e.hp > 0 && bot.karmaEShieldVisual;
  const drawShield = (size: number) => {
    if (showKarmaShield) drawKarmaEShield(ctx, showKarmaShield, bot.shield, time, e.x + e.w / 2, e.y + e.h, size);
  };
  if (isPlayableIonianAlly(bot.champion)) {
    drawPlayableIonianChampion(ctx, bot.champion, { ...e, defeatTimer: defeatAge },
      bot.ionian?.visual ?? createInitialAllyChampionState(),
      defeatAge||showKarmaShield && time < showKarmaShield.expiresAt && isKarmaEShieldReady() ? 0 : bot.shield, time,[],undefined,false,effectDeckProjection);
    drawShield(bot.champion === 'karma' ? 91 : bot.champion === 'shen' ? 90 : 88);
    return;
  }
  const move = bot.action?.move;
  const remaining = bot.action ? 1 - bot.action.elapsed / bot.action.spec.duration : 0;
  const attackAnimKind = isBotEQ(move) ? 'eq' : move === 'q1' || move === 'q2' || move === 'q3' ? move : 'basic';
  const striking = move === 'basic' || isBotEQ(move) || move === 'q1' || move === 'q2' || move === 'q3';
  const pose: RenderPlayerState = {
    ...e,
    defeatTimer: defeatAge,
    scaleX: 1,
    scaleY: 1,
    invulnTimer: 0,
    dashingTimer: move === 'e' ? remaining * 0.24 : 0,
    wAnimTimer: move === 'w' ? remaining * 0.28 : 0,
    ultTimer: move === 'r' ? remaining * 0.96 : 0,
    armorPenTimer:bot.armorPenTimer,
    attackAnimKind,
    basicAttackVariant: bot.basicAttackVariant,
    attackAnimTimer: striking ? remaining * (isBotEQ(move) ? 0.36 : 0.30) : 0,
    qStacks: bot.qStacks,
    qStackTimer: bot.qTimer,
    q3ReadyFadeTimer: bot.q3ReadyFadeTimer,
    hpPotionRegenTimer: bot.hpPotionRegenTimer,
    scarfPoints: [],
    afterimages: [],
  };
  if (bot.champion === 'yone') {
    drawYone(ctx, pose, { action: defeatAge?null:yoneBotPose(bot), spirit: defeatAge?null:bot.spirit, shield: defeatAge?0:bot.shield, wShieldRemaining: defeatAge?0:bot.yoneWShieldRemaining }, time, effectDeckProjection);
  } else if (bot.champion === 'zed') {
    const animation=bot.zed?.animation;
    drawZed(ctx, animation?{...pose,attackAnimKind:animation.move,attackAnimTimer:animation.remaining}:pose, bot.zed??createZedState(), time);
  } else {
    drawYasuo(ctx, pose, time);
  }
  drawShield(88);
}
