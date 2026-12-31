// Named input API for new champion kits. Legacy resolution remains identical,
// so item procs, shields, the death pipeline and both combat directions stay intact.
import type { ChampionBotState } from '../championBot';
import type { DamageKind, EnemyEntity } from '../types';
import type { GameEngineContext } from './context';
import { damageEnemy, damagePlayer, getChampionCritChance, CRITICAL_DAMAGE_MULTIPLIER } from './combat';
import { handleEnemyDeath } from './quests';

type HitDetails = {
  raw: number;
  label: string;
  type?: 'basic' | 'skill';
  kind?: 'physical' | 'magic' | 'true';
  onLanded?: () => void;
};
export type ChampionHitRequest = HitDetails & (
  | { target: EnemyEntity; source?: never; attacker?: never; sameStrike?: never }
  | { target?: never; source: EnemyEntity; attacker: ChampionBotState; sameStrike?: boolean }
);

/** Returns true for a resolved hit (including a fully absorbed hit), not a miss. */
export function dealChampionHit(ctx: GameEngineContext, hit: ChampionHitRequest): boolean {
  const type = hit.type ?? 'skill';
  const kind = hit.kind ?? 'physical';
  let landed = false;
  const onLanded = () => { landed = true; hit.onLanded?.(); };
  if (hit.target) {
    damageEnemy(ctx, hit.target, hit.raw, false, false, hit.label, type, kind,
      enemy => handleEnemyDeath(ctx, enemy), false, { allowRandomCrit: type === 'basic', onLanded });
  } else {
    const source = hit.source;
    const critical = type === 'basic' && Math.random() < getChampionCritChance(hit.attacker.level, hit.attacker.devGear?.gear);
    const damageKind: DamageKind = critical ? 'crit' : kind;
    damagePlayer(ctx, hit.raw * (critical ? CRITICAL_DAMAGE_MULTIPLIER : 1), type,
      source.name + ' · ' + hit.label, 'normal', damageKind, critical, hit.sameStrike ?? false,
      undefined, false, source, undefined, false, false, undefined, false, onLanded);
  }
  return landed;
}
