import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CHAMPION_NAMES} from '../src/game/worldData';
import {CHAMPION_COUNTER_PROFILES,getChampionCounterProfile,observeCounterThreat} from '../src/game/systems/championCounterProfiles';
import {getIonianBotPolicy,IRELIA_VS_YONE_POLICY} from '../src/game/champions/ionianBot';
test('every champion has a distinct opponent profile with danger, counter response and punish window',()=>{
 assert.deepEqual(Object.keys(CHAMPION_COUNTER_PROFILES).sort(),Object.keys(CHAMPION_NAMES).sort());
 for(const id of Object.keys(CHAMPION_NAMES)){const p=getChampionCounterProfile(id);assert.ok(p.danger&&p.response&&p.punishWindow&&p.signals.length);}
 assert.equal(getChampionCounterProfile('unknown').signals.length,0);
 assert.equal(getChampionCounterProfile('yone').lineDodgeWindup,.1);
 assert.equal(getChampionCounterProfile('yasuo').readyTornadoSpacing,true);
 assert.equal(getIonianBotPolicy('irelia','yone',true),IRELIA_VS_YONE_POLICY);
});
test('counter sensor reads only chosen opponent visible cues; ready tornado is spacing not instant hit',()=>{
 let champion='irelia';
 const ctx:any={getChampion:()=>champion,player:{dashingTimer:0},allyChampion:{ireliaECut:{},actionTimer:.5,actionKind:'q'},yone:{action:{kind:'r'}},projectiles:[]};
 assert.equal(observeCounterThreat(ctx),true);ctx.allyChampion.ireliaECut=undefined;assert.equal(observeCounterThreat(ctx),false,'other champion state is ignored');
 champion='yone';assert.equal(observeCounterThreat(ctx),true);ctx.yone.action=null;assert.equal(observeCounterThreat(ctx),false);
 champion='karma';assert.equal(observeCounterThreat(ctx),true);champion='shen';assert.equal(observeCounterThreat(ctx),false);ctx.player.dashingTimer=.1;assert.equal(observeCounterThreat(ctx),true);
 champion='yasuo';assert.equal(observeCounterThreat(ctx),false);
 champion='zed';assert.equal(observeCounterThreat(ctx),false);ctx.projectiles=[{fromPlayer:true,isSkill:true,life:1}];assert.equal(observeCounterThreat(ctx),true);
});

test('COUNTERS.md documents every playable champion exactly once, including Zaahen',()=>{
 const markdown=readFileSync('COUNTERS.md','utf8');
 const names=[...markdown.matchAll(/^\| ([^|]+) \|/gm)].map(m=>m[1].trim()).filter(name=>name!=='Đối thủ'&&name!==':---');
 assert.deepEqual(names.sort(),Object.values(CHAMPION_NAMES).sort());
 assert.match(markdown,/Zaahen[^\n]*8 cộng dồn[^\n]*5s/);
});
test('Zaahen counter observes actual W/E/R windups rather than a Yone action',()=>{
 const ctx:any={getChampion:()=> 'zaahen',allyChampion:{zaahen:{stacks:8}},yone:{action:{kind:'r'}}};
 assert.equal(observeCounterThreat(ctx),false);
 for(const kind of ['w','e','r']){ctx.allyChampion.zaahen.pending={kind,remaining:.4};assert.equal(observeCounterThreat(ctx),true);}
 ctx.allyChampion.zaahen.pending=undefined;assert.equal(observeCounterThreat(ctx),false);
});
