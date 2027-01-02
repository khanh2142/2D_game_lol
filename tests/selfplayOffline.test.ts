import assert from 'node:assert/strict';
import {test} from 'node:test';
import {existsSync,readFileSync} from 'node:fs';
import {duel,baseline,STYLES,CHAMPS,probeTerrain,variants} from '../scripts/selfplay-arena';
test('offline self-play is deterministic and records real game combat without player telemetry',()=>{
 const a=duel('karma','yasuo',STYLES[2],baseline('yasuo'),733),b=duel('karma','yasuo',STYLES[2],baseline('yasuo'),733);
 assert.deepEqual(a,b);
 assert.ok(a.frames.length>2);
 assert.ok(a.events.some(e=>e.side==='challenger'&&e.accepted===true));
 assert.ok(a.events.some(e=>e.side==='defender'));
 for(const r of ['api/bot-replays.ts','src/game/training/replayTransport.ts','src/server/replayGuard.ts','scripts/setup-training-drive.mjs'])assert.equal(existsSync(r),false);
 assert.doesNotMatch(readFileSync('src/game/engine.ts','utf8'),/BehaviorRecorder|queueTrainingReplay/);
});
for(const c of CHAMPS)test('offline terrain report for '+c,()=>{
 const results=probeTerrain(c,baseline(c)); assert.equal(results.length,4);
 assert.ok(results.every(r=>r.pass),JSON.stringify(results));
});

test('Zed vs Karma selfplay completes when defeat clears player projectiles during projectile update',{skip:!CHAMPS.includes('zed')},()=>{
 const r=duel('zed','karma',STYLES[1],baseline('karma'),1966439025);
 assert.ok(['challenger','defender','draw','timeout'].includes(r.winner));
 assert.ok(r.frames.length>2);
});

test('Zaahen self-play drives real Q recasts, W/E/R, and defender moves with visible Determination',()=>{
 assert.ok(CHAMPS.includes('zaahen'));
 const base=baseline('zaahen'),options=variants('zaahen',base);
 assert.equal(options.length,3);
 const mirror=duel('zaahen','zaahen',STYLES[3],base,733);
 assert.ok(mirror.damage.dealt>0&&mirror.damage.taken>0);
 for(const key of ['KeyQ','KeyW','KeyE','KeyR','KeyA'])
  assert.ok(mirror.events.some(e=>e.side==='challenger'&&e.accepted===true&&e.action===key),key);
 assert.ok(mirror.damage.hits.some(h=>h.sourceName==='Zaahen (Q2 Đại Đao Darkin)'),'actual player Q2 recast landed');
 assert.ok(mirror.frames.some(f=>Number(f[14])>0)&&mirror.frames.some(f=>Number(f[28])>0),'both real passive counters sampled');
 const againstRanged=duel('karma','zaahen',STYLES[2],base,733);
 for(const move of ['Q','W','E','R','BASIC'])
  assert.ok(againstRanged.events.some(e=>e.side==='defender'&&e.action===move),move);
});

test('Zed temporarily excluded on either side and from terrain training',()=>{
 assert.equal(CHAMPS.length,8);assert.ok(!CHAMPS.includes('zed'));
 assert.throws(()=>duel('zed','yasuo',STYLES[0],baseline('yasuo'),1),/Inactive champion/);
 assert.throws(()=>duel('yasuo','zed',STYLES[0],baseline('zed'),1),/Inactive champion/);
 assert.throws(()=>probeTerrain('zed',baseline('zed')),/Inactive champion/);
});
