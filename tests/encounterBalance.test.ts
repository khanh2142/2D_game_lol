import {vowDebtRemaining} from '../src/game/systems/knightsVow';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getCampaignEnemyStats, getCampaignEnemyBaseLevel, getEnemyOffense, CAMPAIGN_BOSS_MAX_EXTRA_LEVEL } from '../src/game/systems/encounterBalance';
import { ENEMY_TEMPLATES, REGIONS, REGION_MIN_LEVEL } from '../src/game/worldData';
import { YasuoGameEngine } from '../src/game/engine';
import { soundFX } from '../src/game/audio';
import { executeEnemyAttack } from '../src/game/systems/enemies';
import { updateProjectiles } from '../src/game/systems/projectiles';
import { computeChampionStats, damageAfterResistance } from '../src/game/systems/combat';
import type { PlayerSaveData, RegionId, EnemyKind } from '../src/game/types';

test('normal enemies have fixed map levels and stats, even after large player level changes', () => {
  const levels: Partial<Record<RegionId,number[]>> = {
    wasteland_prologue:[1,2], ionia_bridge:[2,3], ionia_forest:[5,6], ionia_wind_temple:[9,10],
    ionia_spirit_falls:[13,14], ionia_border_gate:[17,18], noxus_bastion:[29,31], shurima_ruins:[185,187],targon_rakkor:[245],targon_solari:[249],targon_lunari:[253,255],targon_summit:[257,259],
    ixtal_mistwood:[137,139],ixtal_elemental_valley:[141,143],ixtal_axiom_ruins:[145,147],ixtal_ixaocan:[149,151],
    piltover_harbor:[41,43],piltover_academy:[45,47],piltover_hextech:[49,51],piltover_council:[53,55],
    zaun_sump:[65,67],zaun_industrial:[69,71],zaun_market:[73,75],zaun_chemtech:[77,79],
    bilgewater_harbor:[89,91],bilgewater_alley:[93,95],bilgewater_wreck:[99],bilgewater_strait:[101,103],
    isles_shore:[113,115],isles_forest:[117,119],isles_helia:[123],isles_sanctum:[125,127],
    void_icathia:[161,163],void_chitin:[165,167],void_abyss:[169,171],void_rift:[173,175],
    demacia_fields:[197,199],demacia_petricite:[201,203],demacia_silver:[205,207],demacia_capital:[209,211],
    freljord_tundra:[221,223],freljord_pass:[225,227],freljord_ice:[229,231],freljord_fortress:[235]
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
  assert.deepEqual(getCampaignEnemyStats('ionia_bridge','wasteland_stalker',1),{level:2,hp:369,atk:44});
});

test('bosses have distinct authored floors, slow scaling with +4 cap, and preserve offense roles', () => {
  for (const [region,kind,floor] of [
    ['ionia_bridge','boss_azakana',5], ['ionia_forest','boss_yone',9],
    ['noxus_bastion','boss_darius',33], ['shurima_ruins','boss_azir',189],
  ] as [RegionId,EnemyKind,number][]) {
    const a=getCampaignEnemyStats(region,kind,1);
    assert.equal(a.level,floor);assert.deepEqual(getCampaignEnemyStats(region,kind,floor+1),a);
    const b=getCampaignEnemyStats(region,kind,floor+2);
    assert.equal(b.level,floor+1);assert.ok(b.hp>a.hp&&b.atk>a.atk);
    const max=getCampaignEnemyStats(region,kind,floor+100);
    assert.equal(max.level,floor+CAMPAIGN_BOSS_MAX_EXTRA_LEVEL);
    assert.deepEqual(getCampaignEnemyStats(region,kind,9999),max);
  }
  const mob=getCampaignEnemyStats('noxus_bastion','noxus_trooper',12);
  const elite=getCampaignEnemyStats('noxus_bastion','noxus_cannoneer',12);
  const boss=getCampaignEnemyStats('noxus_bastion','boss_darius',12);
  assert.ok(elite.atk>mob.atk&&elite.hp<mob.hp);
  assert.ok(boss.hp>mob.hp);
  // Regular enemies now carry more pressure; boss actual skills use separate multipliers.
  assert.equal(boss.atk,185);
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


test('regional regular-monster pressure increases mainly offense, not HP, while preserving tutorial and bosses',()=>{
 const rows = [
  ['wasteland_prologue','wasteland_stalker',340,46,340,46],
  ['ionia_forest','spirit_wisp',532,56,609,82],
  ['ionia_wind_temple','temple_echo',652,76,756,122],
  ['noxus_bastion','noxus_cannoneer',772,108,1721,367],
  ['shurima_ruins','sun_mage',1036,136,0,0],
  ['targon_lunari','targon_moon_wisp',1222,156,0,0],
  ['targon_summit','targon_star_construct',1760,162,0,0]
 ] as const;
 for(const [region,kind,oldHp,oldAtk,newHp,newAtk] of rows){
  const stats=getCampaignEnemyStats(region,kind,REGION_MIN_LEVEL[region]);
  if(newHp)assert.equal(stats.hp,newHp);
  if(newAtk)assert.equal(getEnemyOffense(stats,'magic'),newAtk);
  const offense=getEnemyOffense(stats,'magic');
  assert.ok(offense/oldAtk>=stats.hp/oldHp);
  if(region!=='wasteland_prologue')assert.ok(offense>=oldAtk*1.3);
  assert.equal(getCampaignEnemyStats(region,kind,1000).atk,stats.atk);
 }
});

test('actual campaign spawns and melee / projectile hits threaten equipped players without changing rewards',()=>{
 const old={window:globalThis.window,Image:globalThis.Image},muted=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop},Image:class{}});soundFX.setMuted(true);
 const eng:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 const rows: Array<{region:RegionId;kind:EnemyKind;oldOffense:number;magic:boolean;gear:PlayerSaveData['ioniaGear']}>=[
  {region:'wasteland_prologue',kind:'wasteland_stalker',oldOffense:46,magic:false,gear:{}},
  {region:'ionia_forest',kind:'spirit_wisp',oldOffense:56,magic:false,gear:{doranBlade:true,boots:true}},
  {region:'noxus_bastion',kind:'noxus_cannoneer',oldOffense:108,magic:false,gear:{doran:true,doranHelmet:true,silkArmor:1,bootsSilver:true}},
  {region:'shurima_ruins',kind:'sun_mage',oldOffense:136,magic:true,gear:{knightsVow:true,doran:true,bootsSilver:true}},
  {region:'targon_lunari',kind:'targon_moon_wisp',oldOffense:156,magic:true,gear:{knightsVow:true,doran:true,bootsSilver:true}},
  {region:'targon_summit',kind:'targon_star_construct',oldOffense:162,magic:false,gear:{knightsVow:true,doran:true,bootsSilver:true}},
 ];
 try {
  eng.startNewGame();
  const s=eng.state,p=s.player;
  for(const row of rows){
   Object.assign(s.save,{level:REGION_MIN_LEVEL[row.region],ioniaGear:row.gear});
   s.recalcPlayerStats(true);eng.loadRegion(row.region);
   const e=s.enemies.find((unit:any)=>unit.kind===row.kind);
   assert.ok(e,row.kind);const stats=getCampaignEnemyStats(row.region,row.kind,s.save.level);
   assert.equal(e.hp,stats.hp);assert.equal(e.atk,stats.atk);
   assert.equal(e.expReward,ENEMY_TEMPLATES[row.kind].expReward);
   assert.equal(e.goldReward,ENEMY_TEMPLATES[row.kind].goldReward);
   s.enemies=[e];s.yone.shield=0;s.yone.shieldTimer=0;s.doranHelmet=undefined;s.eclipse=undefined;
   p.hp=p.maxHp;p.invulnTimer=0;p.x=e.x+e.w+8;p.y=e.y+e.h/2-p.h/2;e.facing=1;s.projectiles=[];
   const player=computeChampionStats(s.save.level,'yasuo',row.gear);
   const defense=row.magic?player.magicResist:player.armor;
   const prev=damageAfterResistance(row.oldOffense,defense);
   executeEnemyAttack(s,e);
   if(e.attackType==='ranged'){
    assert.equal(s.projectiles.length,1);
    const proj=s.projectiles[0];
    assert.equal(proj.damage,getEnemyOffense(stats,row.magic?'magic':'physical'));
    Object.assign(proj,{x:p.x+p.w/2,y:p.y+p.h/2,vx:0,vy:0});
    updateProjectiles(s,1/60);
   }
   const lost=p.maxHp-p.hp;
   const actual=damageAfterResistance(getEnemyOffense(stats,row.magic?'magic':'physical'),defense);
   const owed=vowDebtRemaining(p);
   assert.ok(Math.abs(lost+owed-actual)<1e-7,row.kind);
   assert.ok(lost+owed>=prev-1e-7,row.kind);
   if(row.region!=='wasteland_prologue')assert.ok(lost+owed>=p.maxHp*.07,row.kind);
  }
 }finally{eng.destroy();soundFX.setMuted(muted);Object.assign(globalThis,old);}
});
