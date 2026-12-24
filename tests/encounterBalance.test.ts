import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getCampaignEnemyStats, getCampaignEnemyBaseLevel, getEnemyOffense, CAMPAIGN_BOSS_MAX_EXTRA_LEVEL } from '../src/game/systems/encounterBalance';
import { ENEMY_TEMPLATES, REGIONS } from '../src/game/worldData';
import type { RegionId, EnemyKind } from '../src/game/types';

test('normal enemies have fixed map levels and stats, even after large player level changes', () => {
  const levels: Partial<Record<RegionId,number[]>> = {
    wasteland_prologue:[1,2], ionia_bridge:[2,3], ionia_forest:[4,5], ionia_wind_temple:[8,9],
    ionia_spirit_falls:[9,10], ionia_border_gate:[10,11], noxus_bastion:[12,14], shurima_ruins:[20,22],targon_rakkor:[22],targon_solari:[23],targon_lunari:[24,25],targon_summit:[25,26]
  };
  for(const [id,r] of Object.entries(REGIONS)){
    const actual=new Set<number>();
    for(const {kind} of r.spawns){
      const tmpl=ENEMY_TEMPLATES[kind];
      if(tmpl.isBoss||tmpl.isDummy||tmpl.botChampion)continue;
      const a=getCampaignEnemyStats(id as RegionId,kind,1);
      assert.equal(a.level,getCampaignEnemyBaseLevel(id as RegionId,kind));
      assert.deepEqual(getCampaignEnemyStats(id as RegionId,kind,100),a);
      assert.deepEqual(getCampaignEnemyStats(id as RegionId,kind,10),a);
      actual.add(a.level!);
    }
    assert.deepEqual([...actual].sort((a,b)=>a-b),levels[id as RegionId]??[]);
  }
  assert.deepEqual(getCampaignEnemyStats('wasteland_prologue','wasteland_stalker',1),{level:1,hp:340,atk:46});
  assert.deepEqual(getCampaignEnemyStats('ionia_bridge','wasteland_stalker',1),{level:2,hp:358,atk:37});
});

test('bosses have distinct authored floors, slow scaling with +4 cap, and preserve offense roles', () => {
  for (const [region,kind,floor] of [
    ['ionia_bridge','boss_azakana',5], ['ionia_forest','boss_yone',8],
    ['noxus_bastion','boss_darius',16], ['shurima_ruins','boss_azir',24],
  ] as [RegionId,EnemyKind,number][]) {
    const a=getCampaignEnemyStats(region,kind,1);
    assert.equal(a.level,floor);assert.deepEqual(getCampaignEnemyStats(region,kind,floor+1),a);
    const b=getCampaignEnemyStats(region,kind,floor+2);
    assert.equal(b.level,floor+1);assert.ok(b.hp>a.hp&&b.atk>a.atk);
    const max=getCampaignEnemyStats(region,kind,100);
    assert.equal(max.level,floor+CAMPAIGN_BOSS_MAX_EXTRA_LEVEL);
    assert.deepEqual(getCampaignEnemyStats(region,kind,9999),max);
  }
  const mob=getCampaignEnemyStats('noxus_bastion','noxus_trooper',12);
  const elite=getCampaignEnemyStats('noxus_bastion','noxus_cannoneer',12);
  const boss=getCampaignEnemyStats('noxus_bastion','boss_darius',12);
  assert.ok(elite.atk>mob.atk&&elite.hp<mob.hp);
  assert.ok(boss.hp>mob.hp&&boss.atk>elite.atk);
});

test('dummy and champion bot templates do not use campaign scaling', () => {
  for (const kind of ['dummy','yasuo_bot','yone_bot'] as const) {
    const base=ENEMY_TEMPLATES[kind];
    assert.deepEqual(getCampaignEnemyStats('shurima_ruins',kind,30),{hp:base.hp,atk:base.atk,level:undefined});
  }
});

test('magic enemies retain fixed magical offense, only magical bosses scale',()=>{
  const azir=getCampaignEnemyStats('shurima_ruins','boss_azir',20);
  const mage=getCampaignEnemyStats('shurima_ruins','sun_mage',30);
  assert.ok('magicPower' in azir && typeof azir.magicPower==='number');
  assert.ok('magicPower' in mage && typeof mage.magicPower==='number'&&mage.magicPower>130);
  assert.deepEqual(getCampaignEnemyStats('shurima_ruins','sun_mage',100),mage);
  assert.equal(getEnemyOffense({atk:60,magicPower:88},'physical'),60);
  assert.equal(getEnemyOffense({atk:60,magicPower:88},'magic'),88);
});
