import type { GameEngineContext } from '../systems/context';
import type { CombatSkill, EnemyEntity } from '../types';
import type { ChampionBotState } from '../championBot';
import type { PlayableIonianAlly } from './ionianChampionCatalog';
import { fireKarmaPlayerBasic, castKarmaPlayerSkill, tickKarmaPlayer } from './karmaPlayerCombat';
import { fireShenPlayerBasic, castShenPlayerSkill, tickShenPlayer } from './shenPlayerCombat';
import { fireIreliaPlayerBasic, castIreliaPlayerSkill, tickIreliaPlayer, tickIreliaWAction } from './ireliaPlayerCombat';
import {fireZaahenBasic,castZaahenSkill,tickZaahenPlayer,updateZaahenBot} from './zaahenCombat';
import { fireXinBasic, castXinSkill, tickXinPlayer, updateXinBot } from './xinzhaoCombat';
import { fireYunaraBasic, castYunaraSkill, tickYunara, updateYunaraBot } from './yunaraCombat';

/** Gameplay entry points. AI can choose actions independently; simulation owns timing. */
export interface ChampionCombatKit {
  basic(ctx: GameEngineContext, directional: boolean): void;
  cast(ctx: GameEngineContext, skill: CombatSkill, held: boolean): void;
  beforeTimers?(ctx: GameEngineContext, dt: number): void;
  handleActionTimer?(ctx: GameEngineContext, dt: number, held: boolean): boolean;
  afterTimers?(ctx: GameEngineContext, dt: number): void;
  bot?(ctx: GameEngineContext, enemy: EnemyEntity, bot: ChampionBotState, dt: number): boolean;
}

/** New kit modules are registered here, rather than adding branches to every caller. */
export const IONIAN_COMBAT_KITS: Readonly<Record<PlayableIonianAlly, ChampionCombatKit>> = {
  karma: { basic: fireKarmaPlayerBasic, cast: castKarmaPlayerSkill, afterTimers: tickKarmaPlayer },
  shen: { basic: fireShenPlayerBasic, cast: castShenPlayerSkill, afterTimers: tickShenPlayer },
  irelia: { basic: fireIreliaPlayerBasic, cast: castIreliaPlayerSkill, beforeTimers: tickIreliaPlayer, handleActionTimer: tickIreliaWAction },
  yunara: { basic: fireYunaraBasic, cast: castYunaraSkill, beforeTimers: tickYunara, bot: updateYunaraBot },
  zaahen:{basic:fireZaahenBasic,cast:castZaahenSkill,beforeTimers:tickZaahenPlayer,bot:updateZaahenBot},
  xinzhao: { basic: fireXinBasic, cast: castXinSkill, beforeTimers: tickXinPlayer, bot: updateXinBot },
};

export function isPlayableIonianAlly(champion: string): champion is PlayableIonianAlly {
  return Object.prototype.hasOwnProperty.call(IONIAN_COMBAT_KITS, champion);
}
export function getIonianCombatKit(champion: string): ChampionCombatKit | undefined {
  return isPlayableIonianAlly(champion) ? IONIAN_COMBAT_KITS[champion] : undefined;
}
