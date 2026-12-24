import type { DamageKind, EnemyEntity, EnemyKind, RegionId } from '../types';
import { CHAMPION_BASE_STATS, ENEMY_TEMPLATES, REGION_MIN_LEVEL } from '../worldData';

/** Campaign levels are authored per map, not tied to player progression.
 * Tuple: melee / ranged or elite / boss base. */
export const CAMPAIGN_LEVELS: Record<RegionId, readonly [number,number,number]> = {
  shadow_order_ruins:[10,10,22],ionia_kennen_race:[10,10,10],
  wasteland_prologue:[1,2,3],
  ionia_bridge:[2,3,5],
  ionia_village:[3,3,5],
  ionia_forest:[4,5,8],
  ionia_wind_temple:[8,9,10],
  ionia_spirit_falls:[9,10,11],
  ionia_border_gate:[10,11,12],
  noxus_bastion:[12,14,16],
  shurima_ruins:[20,22,24],
  targon_rakkor:[22,23,24],targon_solari:[23,24,25],targon_lunari:[24,25,26],targon_summit:[25,26,27],
};
export const CAMPAIGN_BOSS_MAX_EXTRA_LEVEL = 4;
const ELITES: ReadonlySet<EnemyKind> = new Set(['noxus_cannoneer', 'sun_mage']);

export function getCampaignEnemyBaseLevel(region:RegionId,kind:EnemyKind):number{
  const base=ENEMY_TEMPLATES[kind], levels=CAMPAIGN_LEVELS[region];
  return base.isBoss?levels[2]:base.attackType==='ranged'||ELITES.has(kind)?levels[1]:levels[0];
}
export function getEnemyOffense(enemy: Pick<EnemyEntity, 'atk' | 'magicPower'>, kind: DamageKind): number {
  return kind === 'magic' ? enemy.magicPower ?? enemy.atk : enemy.atk;
}

export function getCampaignEnemyStats(region: RegionId, kind: EnemyKind, playerLevel: number) {
  const base = ENEMY_TEMPLATES[kind];
  if (base.isDummy || (base.botChampion && !base.isBoss)) return { hp: base.hp, atk: base.atk, level: undefined };

  const regionLevel = REGION_MIN_LEVEL[region];
  const isElite = ELITES.has(kind);
  const baseLevel = getCampaignEnemyBaseLevel(region,kind);
  // Two levels above the boss's authored level add one boss level, at most +4.
  // Snapshot when spawning; no mid-fight changes.
  const extraBoss = base.isBoss && Number.isFinite(playerLevel)
    ? Math.min(CAMPAIGN_BOSS_MAX_EXTRA_LEVEL,Math.max(0,Math.floor((playerLevel-baseLevel)/2))) : 0;
  const level = baseLevel + extraBoss;
  const opening = region === 'wasteland_prologue' || region === 'ionia_bridge';
  const anchorLevel = opening ? 1 : regionLevel;
  if (base.isBoss) {
    // Yone's duel kit previously bypassed map scaling; retain template HP/ATK
    // at the authored level and apply only the small bounded adaptive bonus.
    if (base.botChampion) return {level,hp:base.hp+extraBoss*60,atk:base.atk+extraBoss*3};
    // Boss templates had modest ATK; give them a damage floor without changing attack timing.
    const anchorDelta = anchorLevel + 1; // (region level + 2 boss levels) - 1
    const baselineHp = CHAMPION_BASE_STATS.hp + CHAMPION_BASE_STATS.hpPerLevel * anchorDelta;
    const baselineAtk = CHAMPION_BASE_STATS.attack + CHAMPION_BASE_STATS.attackPerLevel * anchorDelta;
    const extra = level - (anchorLevel + 2);
    return {
      level,
      hp: Math.max(base.hp, Math.round(baselineHp * 1.6)) + extra * 90,
      atk: Math.max(base.atk, Math.round(baselineAtk * 1.15)) + extra * 4,
      ...(base.magicPower !== undefined ? {
        magicPower: Math.max(base.magicPower, Math.round(
          (CHAMPION_BASE_STATS.magicPower + CHAMPION_BASE_STATS.magicPowerPerLevel * anchorDelta) * 1.15,
        )) + extra * 4,
      } : {}),
    };
  }

  const extra = level - anchorLevel;
  const tutorial = region === 'wasteland_prologue';
  const atk = tutorial && kind === 'wasteland_stalker' ? 46 : tutorial && kind === 'shadow_archer' ? 52 : base.atk;
  return {
    level,
    hp: (tutorial && kind === 'shadow_archer' ? 300 : base.hp) + extra * (opening ? 18 : isElite ? 38 : 32),
    atk: atk + extra * (opening ? 1 : isElite ? 3 : 2),
    ...(base.magicPower !== undefined ? { magicPower: base.magicPower + extra * (opening ? 1 : isElite ? 3 : 2) } : {}),
  };
}
