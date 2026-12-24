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
