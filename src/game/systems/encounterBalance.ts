import type { DamageKind, EnemyEntity, EnemyKind, RegionId } from '../types';
import { CHAMPION_BASE_STATS, ENEMY_TEMPLATES, REGION_MIN_LEVEL } from '../worldData';

/** Campaign levels are authored per map, not tied to player progression.
 * Tuple: melee / ranged or elite / boss base. */
const REFERENCE_LEVELS: Record<RegionId, readonly [number,number,number]> = {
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
  ixtal_mistwood:[30,32,34],ixtal_elemental_valley:[34,36,38],ixtal_axiom_ruins:[38,40,42],ixtal_ixaocan:[42,44,46],
  piltover_harbor:[48,50,52],piltover_academy:[52,54,56],piltover_hextech:[56,58,60],piltover_council:[60,62,64],
};
/** Mainline: +4 between combat maps in the same land, +12 between lands.
 * Opening tutorial / bridge / village and optional areas retain their levels. */
export const CAMPAIGN_LEVELS: Record<RegionId, readonly [number,number,number]> = {
  ...REFERENCE_LEVELS,
  ionia_forest:[5,6,9],ionia_wind_temple:[9,10,12],ionia_spirit_falls:[13,14,16],
  ionia_border_gate:[17,18,20],noxus_bastion:[29,31,33],shurima_ruins:[41,43,45],
  targon_rakkor:[53,55,57],targon_solari:[57,59,61],targon_lunari:[61,63,65],targon_summit:[65,67,69],
  ixtal_mistwood:[77,79,81],ixtal_elemental_valley:[81,83,85],ixtal_axiom_ruins:[85,87,89],ixtal_ixaocan:[89,91,93],
  piltover_harbor:[101,103,105],piltover_academy:[105,107,109],piltover_hextech:[109,111,113],piltover_council:[113,115,117],
};
const REFERENCE_GATES: Record<RegionId,number> = {
  shadow_order_ruins:10,ionia_kennen_race:10,wasteland_prologue:1,ionia_bridge:2,
  ionia_village:3,ionia_forest:3,ionia_wind_temple:8,ionia_spirit_falls:9,ionia_border_gate:10,
  noxus_bastion:10,shurima_ruins:20,targon_rakkor:22,targon_solari:23,targon_lunari:24,targon_summit:25,
  ixtal_mistwood:30,ixtal_elemental_valley:34,ixtal_axiom_ruins:38,ixtal_ixaocan:42,
  piltover_harbor:48,piltover_academy:52,piltover_hextech:56,piltover_council:60,
};
export const CAMPAIGN_BOSS_MAX_EXTRA_LEVEL = 4;
const ELITES: ReadonlySet<EnemyKind> = new Set(['noxus_cannoneer', 'sun_mage','ixtal_axiom_sentinel','piltover_plaza_guardian']);

/** Fixed regional combat pressure for ordinary campaign spawns. Keep early
 * teaching encounters unchanged; offensive growth is intentionally much
 * larger than HP growth to reward dodging instead of extending every fight.
 * These factors use the authored regional stats, never the player's level. */
export const CAMPAIGN_MONSTER_POWER: Partial<Record<RegionId,{hp:number;offense:number}>> = {
  ionia_bridge:{hp:1.03,offense:1.20},
  ionia_forest:{hp:1.05,offense:1.35},
  ionia_wind_temple:{hp:1.08,offense:1.50},
  ionia_spirit_falls:{hp:1.08,offense:1.55},
  ionia_border_gate:{hp:1.10,offense:1.65},
  noxus_bastion:{hp:1.12,offense:1.90},
  shurima_ruins:{hp:1.12,offense:2.00},
  targon_rakkor:{hp:1.12,offense:2.05},
  targon_solari:{hp:1.14,offense:2.10},
  targon_lunari:{hp:1.14,offense:2.15},
  targon_summit:{hp:1.15,offense:2.20},
  ixtal_mistwood:{hp:1.17,offense:2.25},ixtal_elemental_valley:{hp:1.18,offense:2.30},ixtal_axiom_ruins:{hp:1.19,offense:2.35},ixtal_ixaocan:{hp:1.20,offense:2.40},
  piltover_harbor:{hp:1.22,offense:2.50},piltover_academy:{hp:1.24,offense:2.55},piltover_hextech:{hp:1.26,offense:2.60},piltover_council:{hp:1.28,offense:2.70},
};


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

  const tier = base.attackType==='ranged'||isElite?1:0;
  const referenceLevel=REFERENCE_LEVELS[region][tier];
  const extra = referenceLevel - (opening?1:REFERENCE_GATES[region]);
  const progression=Math.max(0,level-referenceLevel);
  const tutorial = region === 'wasteland_prologue';
  const atk = tutorial && kind === 'wasteland_stalker' ? 46 : tutorial && kind === 'shadow_archer' ? 52 : base.atk;
  const power=CAMPAIGN_MONSTER_POWER[region]??{hp:1,offense:1};
  const hp=(tutorial && kind === 'shadow_archer' ? 300 : base.hp) + extra * (opening ? 18 : isElite ? 38 : 32) + progression * (isElite?45:48);
  const offenseGain=extra * (opening ? 1 : isElite ? 3 : 2) + progression * 5;
  return {
    level,
    hp: Math.round(hp*power.hp),
    atk: Math.round((atk+offenseGain)*power.offense),
    ...(base.magicPower !== undefined ? { magicPower: Math.round((base.magicPower+offenseGain)*power.offense) } : {}),
  };
}

/** Snapshot additional campaign boss strength at a real authored encounter.
 * Roles use the authored stat floor, then a proportional floor based on
 * the player's equipped max HP. The bridge's previous 1.25x assist-fight
 * bonus is included here exactly once. */
export const CAMPAIGN_BOSS_ROLES = {
  boss_azakana:{health:3,armor:1.20,magicResist:1.20,ad:1.05,ap:0,adHp:.075,apHp:0,speed:1.05},
  boss_yone:{health:3,armor:1.20,magicResist:1.20,ad:1.25,ap:1.15,adHp:.09,apHp:.075,speed:1.07},
  boss_darius:{health:3.5,armor:1.30,magicResist:1.20,ad:1.20,ap:0,adHp:.09,apHp:0,speed:1.05},
  boss_azir:{health:3.5,armor:1.20,magicResist:1.30,ad:1.05,ap:1.25,adHp:.06,apHp:.10,speed:1.08},
  boss_targon_guardian:{health:4,armor:1.30,magicResist:1.30,ad:1.18,ap:1.18,adHp:.085,apHp:.085,speed:1.05},
  boss_ixtal_axiarch:{health:4,armor:1.25,magicResist:1.30,ad:1.15,ap:1.25,adHp:.08,apHp:.09,speed:1.07},
  boss_hextech_drake:{health:4,armor:1.30,magicResist:1.30,ad:1.17,ap:1.30,adHp:.085,apHp:.105,speed:1.08},
} as const;
type CampaignBossKind=keyof typeof CAMPAIGN_BOSS_ROLES;
export function getCampaignBossSpawnStats(region:RegionId,kind:CampaignBossKind,playerLevel:number,playerMaxHp:number){
  const old=getCampaignEnemyStats(region,kind,playerLevel), role=CAMPAIGN_BOSS_ROLES[kind], level=old.level!;
  const hp=Number.isFinite(playerMaxHp)?Math.max(0,playerMaxHp):0;
  const bridge=kind==='boss_azakana'&&region==='ionia_bridge';
  const oldHp=bridge?Math.round(old.hp*1.25):old.hp;
  const oldAd=bridge?Math.max(old.atk,92):old.atk;
  const oldAp=('magicPower' in old?old.magicPower:undefined)??(kind==='boss_yone'?CHAMPION_BASE_STATS.magicPower+(level-1)*CHAMPION_BASE_STATS.magicPowerPerLevel:undefined);
  return {
    level,hp:Math.max(oldHp,Math.round(hp*role.health)),
    atk:Math.round(Math.max(oldAd*role.ad,hp*role.adHp)),
    magicPower:role.ap>0?Math.round(Math.max((oldAp??old.atk)*role.ap,hp*role.apHp)):oldAp,
    armor:Math.round((CHAMPION_BASE_STATS.armor+(level-1)*CHAMPION_BASE_STATS.armorPerLevel)*role.armor),
    magicResist:Math.round((CHAMPION_BASE_STATS.magicResist+(level-1)*CHAMPION_BASE_STATS.magicResistPerLevel)*role.magicResist),
    moveSpeed:ENEMY_TEMPLATES[kind].speed*role.speed,
  };
}
export function isCampaignBossKind(kind:EnemyKind):kind is CampaignBossKind{
  return Object.hasOwn(CAMPAIGN_BOSS_ROLES,kind);
}
export function getEnemyMoveSpeed(e:Pick<EnemyEntity,'kind'|'moveSpeed'>):number{
  return e.moveSpeed??ENEMY_TEMPLATES[e.kind].speed;
}
