import assert from 'node:assert/strict';
import {test} from 'node:test';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {ENEMY_TEMPLATES,REGIONS,REGION_MIN_LEVEL} from '../src/game/worldData';
import {CAMPAIGN_BOSS_ROLES,getCampaignBossSpawnStats,getCampaignEnemyStats,getEnemyMoveSpeed} from '../src/game/systems/encounterBalance';
import {damageEnemy,damageAfterResistance} from '../src/game/systems/combat';
import {botMoveSpeed} from '../src/game/systems/devBotGear';
import {spawnEnemyFromTemplate,executeEnemyAttack} from '../src/game/systems/enemies';
import {updateDariusBoss} from '../src/game/champions/dariusKit';

const rows=[['ionia_forest','boss_yone'],['noxus_bastion','boss_darius'],['shurima_ruins','boss_azir'],['targon_summit','boss_targon_guardian']] as const;
function fixture(run:(e:any,s:any)=>void){
  const before={window:globalThis.window,Image:globalThis.Image},noop=()=>{},muted=soundFX.isMuted();
  Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop},Image:class{}});
  soundFX.setMuted(true);
  const e=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
  try{e.startNewGame();run(e,(e as any).state);}finally{e.destroy();soundFX.setMuted(muted);Object.assign(globalThis,before);}
}
for(const [region,kind] of rows)test(`${kind} snapshots role power, real resistance and movement; ordinary mobs/Dev unaffected`,()=>fixture((engine,s)=>{
  Object.assign(s.save,{level:REGION_MIN_LEVEL[region],ioniaGear:{knightsVow:true,doran:true}});
  s.recalcPlayerStats(true);engine.loadRegion(region);
  const boss=s.enemies.find((u:any)=>u.kind===kind), mob=s.enemies.find((u:any)=>!u.isBoss&&!u.bot);
  assert.ok(boss&&mob);
  const role=CAMPAIGN_BOSS_ROLES[kind],old=getCampaignEnemyStats(region,kind,s.save.level),expected=getCampaignBossSpawnStats(region,kind,s.save.level,s.player.maxHp);
  assert.equal(boss.hp,expected.hp);assert.equal(boss.maxHp,Math.max(old.hp,Math.round(s.player.maxHp*role.health)));
  assert.equal(boss.atk,expected.atk);assert.ok(boss.atk>old.atk);assert.equal(boss.magicPower,expected.magicPower);
  assert.equal(boss.armor,expected.armor);assert.equal(boss.magicResist,expected.magicResist);
  assert.equal(getEnemyMoveSpeed(boss),ENEMY_TEMPLATES[kind].speed*role.speed);assert.equal(botMoveSpeed(boss),getEnemyMoveSpeed(boss));
  assert.equal(boss.telegraphDuration,ENEMY_TEMPLATES[kind].telegraphDuration);
  const opts={allowRandomCrit:false,hitAudio:false};
  for(const type of ['physical','magic','true'] as const){
    const hp=boss.hp;if(boss.bot)boss.bot.shield=0;
    const dealt=damageEnemy(s,boss,100,false,false,'test','skill',type,undefined,true,opts);
    assert.equal(dealt,type==='true'?100:damageAfterResistance(100,type==='magic'?boss.magicResist:boss.armor));assert.equal(hp-boss.hp,dealt);
  }
  const hp= boss.maxHp, attack=boss.atk, speed=boss.moveSpeed;
  s.save.level+=100;s.recalcPlayerStats(true);
  assert.equal(boss.maxHp,hp);assert.equal(boss.atk,attack);assert.equal(boss.moveSpeed,speed);
  assert.equal(mob.hp,getCampaignEnemyStats(region,mob.kind,s.save.level).hp);assert.equal(mob.armor,undefined);
  const mobHealth=mob.hp;assert.equal(damageEnemy(s,mob,100,false,false,'test','skill','physical',undefined,true,opts),100);assert.equal(mob.hp,mobHealth-100);
  s.dev.isDevMode=true;engine.loadRegion(region);
  const devBoss=s.enemies.find((u:any)=>u.kind===kind);
  assert.equal(devBoss.maxHp,ENEMY_TEMPLATES[kind].hp);assert.equal(devBoss.armor,undefined);assert.equal(devBoss.magicResist,undefined);
  assert.equal(getEnemyMoveSpeed(devBoss),ENEMY_TEMPLATES[kind].speed);
}));
test('Atakhan bridge snapshot includes original floor once; Zed story bot unaffected',()=>fixture((engine,s)=>{
 s.save.level=3;s.recalcPlayerStats(true);engine.loadRegion('ionia_bridge');
 const old=getCampaignEnemyStats('ionia_bridge','boss_azakana',s.save.level);
 spawnEnemyFromTemplate(s,-1,'boss_azakana',1700,700,1000,2000);
 const e=s.enemies.at(-1);
 assert.equal(e.maxHp,Math.max(Math.round(old.hp*1.25),s.player.maxHp*3));
 assert.equal(e.armor,29);assert.equal(e.moveSpeed,ENEMY_TEMPLATES.boss_azakana.speed*1.05);
 engine.loadRegion('shadow_order_ruins');spawnEnemyFromTemplate(s,-1,'zed_bot',900,700,80,1420);
 const z=s.enemies.at(-1);assert.equal(z.armor,undefined);assert.equal(z.maxHp,ENEMY_TEMPLATES.zed_bot.hp);
}));
test('Darius chase directly uses the snapshotted move speed',()=>fixture((engine,s)=>{
 s.save.level=REGION_MIN_LEVEL.noxus_bastion;s.recalcPlayerStats(true);engine.loadRegion('noxus_bastion');
 const e=s.enemies.find((m:any)=>m.kind==='boss_darius'),p=s.player,region=REGIONS.noxus_bastion;
 e.x=2550-e.w/2;e.y=region.groundY-e.h;e.onGround=true;e.facing=-1;p.x=2200-p.w/2;p.y=region.groundY-p.h;
 for(const k of Object.keys(e.darius.cooldowns))e.darius.cooldowns[k]=99;
 updateDariusBoss(s,e,1/60);assert.equal(e.vx,-e.moveSpeed);
}));

test('Azir and Guardian real volleys use the new magic offense, not the physical fallback',()=>fixture((engine,s)=>{
  for(const [region,kind] of [['shurima_ruins','boss_azir'],['targon_summit','boss_targon_guardian']] as const){
    s.save.level=REGION_MIN_LEVEL[region];s.recalcPlayerStats(true);engine.loadRegion(region);
    const boss=s.enemies.find((u:any)=>u.kind===kind);s.projectiles=[];
    executeEnemyAttack(s,boss);
    assert.equal(s.projectiles.length,3);
    for(const p of s.projectiles)assert.equal(p.damage,boss.magicPower);
    assert.ok(boss.magicPower>getCampaignEnemyStats(region,kind,s.save.level).atk);
  }
}));
