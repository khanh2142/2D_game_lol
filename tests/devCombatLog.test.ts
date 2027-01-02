import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {DevCombatLogRow,DevCombatLog} from '../src/components/DevCombatLog';
import {combatLogAction,combatLogHpDamage,combatLogChampion,summarizeCombatLog,buildCombatTimeline,combatTimelineTotals,DEV_COMBAT_LOG_LIMIT} from '../src/game/systems/devCombatLog';
import {pushDevLog} from '../src/game/systems/combat';
import {IRELIA_ICONS} from '../src/game/worldData';
import type {DevDamageLogEntry} from '../src/game/types';

const row:DevDamageLogEntry={id:1,sourceName:'Bot Irelia · Q',targetName:'Shen',hitType:'skill',direction:'incoming',sourceChampion:'irelia',targetChampion:'shen',action:'Q',rawDamage:200,finalDamage:110,hpDamage:95,shieldAbsorbed:30,timeSec:3.2,note:'Khiên chặn 30',damageKind:'physical'};
test('Combat log shows exact champion skill icon, target, actual HP loss, shield and raw damage',()=>{
 const html=renderToStaticMarkup(createElement(DevCombatLogRow,{log:row}));
 assert.match(html,/data-dev-log-action="Q"/);assert.ok(html.includes(IRELIA_ICONS.q));
 for(const label of ['Irelia','Shen','95 HP','Gốc 200','Sau giảm 140','Khiên 30'])assert.ok(html.includes(label),label);
 assert.match(renderToStaticMarkup(createElement(DevCombatLog,{logs:[row]})),/Xem cả trận/);
 assert.deepEqual(summarizeCombatLog([row]),{hp:95,shield:30,raw:200});
});
test('Skill attribution distinguishes basic attacks, Q3 and EQ, Zed and true unknowns',()=>{
 assert.equal(combatLogChampion('Bot Irelia · Q'),'irelia');
 assert.equal(combatLogAction('Shen (Q Kiếm Hồn)','skill'),'Q');
 assert.equal(combatLogAction('Q3 Lốc','skill'),'Q');
 assert.equal(combatLogAction('EQ3 Lốc','skill'),'EQ');
 assert.equal(combatLogAction('Đường Kiếm Bóng Tối','skill','zed'),'E');
 assert.equal(combatLogAction('Dấu Ấn Tử Thần','skill','zed'),'R');
 assert.equal(combatLogAction('Kỹ năng','skill'),'?');
 assert.equal(combatLogAction('Q cường hóa','basic'),'A');
 assert.equal(combatLogHpDamage(100,50),50);
 assert.equal(combatLogHpDamage(100,50,1),49);
});
test('Dev keeps up to 2000 events, latest first, and Campaign does not collect combat logs',()=>{
 const ctx:any={time:0,dev:{isDevMode:true,damageLogs:[],logUid:1}};
 const {id,timeSec,...entry}=row;
 for(let i=0;i<DEV_COMBAT_LOG_LIMIT+3;i++){ctx.time=i;pushDevLog(ctx,entry);}
 assert.equal(ctx.dev.damageLogs.length,DEV_COMBAT_LOG_LIMIT);
 assert.equal(ctx.dev.damageLogs[0].id,DEV_COMBAT_LOG_LIMIT+3);
 assert.equal(ctx.dev.damageLogs.at(-1).id,4);
 ctx.dev.isDevMode=false;pushDevLog(ctx,entry);assert.equal(ctx.dev.damageLogs[0].id,DEV_COMBAT_LOG_LIMIT+3);
});

test('Timeline groups a second, preserves order of equal timestamps, and totals actual HP per direction',()=>{
 const blocked={...row,id:4,timeSec:3.8,hpDamage:0,finalDamage:0,shieldAbsorbed:0,note:'Chặn hoàn toàn bởi Bảo Hộ (W)'};
 const outgoing={...row,id:2,direction:'outgoing' as const,timeSec:3.2,hpDamage:41,finalDamage:200,shieldAbsorbed:5,sourceName:'Shen (Q Kiếm Hồn)',targetName:'Bot Irelia'};
 const later={...row,id:5,timeSec:4.1,hpDamage:25};
 const events=[later,blocked,outgoing,row];
 const old=buildCombatTimeline(events,'all','oldest');
 assert.deepEqual(old.events.map(x=>x.id),[1,2,4,5]);
 assert.deepEqual(old.groups.get(3)?.totals,{outgoing:41,incoming:95,unknown:0,shield:35});
 assert.deepEqual(old.groups.get(4)?.totals,{outgoing:0,incoming:25,unknown:0,shield:30});
 assert.deepEqual(buildCombatTimeline(events,'all','newest').events.map(x=>x.id),[5,4,2,1]);
 assert.deepEqual(buildCombatTimeline(events,'outgoing','oldest').events.map(x=>x.id),[2]);
 assert.deepEqual(buildCombatTimeline(events,'incoming','oldest').events.map(x=>x.id),[1,4,5]);
 assert.deepEqual(combatTimelineTotals(events),{outgoing:41,incoming:120,unknown:0,shield:65});
 assert.deepEqual(events.map(x=>x.id),[5,4,2,1]);
 const html=renderToStaticMarkup(createElement(DevCombatLog,{logs:events,fullByDefault:true}));
 for(const label of ['data-dev-combat-timeline','<table','Tình huống','Gây · HP thực mất','Nhận · HP thực mất','Shen (Q Kiếm Hồn)','Bot Irelia','Chặn hoàn toàn bởi Bảo Hộ (W)','data-dev-log-second="3"','3 đòn','Cũ → mới','Chi tiết ▾'])assert.ok(html.includes(label),label);
 assert.ok(html.indexOf('data-dev-log-id="1"')<html.indexOf('data-dev-log-id="2"'));
 assert.ok(html.indexOf('data-dev-log-id="4"')<html.indexOf('data-dev-log-id="5"'));
 const compact=renderToStaticMarkup(createElement(DevCombatLog,{logs:events}));
 assert.ok(compact.indexOf('data-dev-log-id="5"')<compact.indexOf('data-dev-log-id="4"'));
});
test('Long timeline keeps the most recent eight events in compact view and reports retained log totals',()=>{
 const events=Array.from({length:55},(_,i)=>({...row,id:i+1,timeSec:Math.floor(i/3),hpDamage:1})).reverse();
 const compact=renderToStaticMarkup(createElement(DevCombatLog,{logs:events}));
 assert.equal((compact.match(/data-dev-log-id=/g)||[]).length,8);
 assert.ok(compact.includes('data-dev-log-id="55"'));
 assert.ok(!compact.includes('data-dev-log-id="1"'));
 assert.ok(compact.includes('1/7'));
 const full=renderToStaticMarkup(createElement(DevCombatLog,{logs:events,fullByDefault:true}));
 assert.equal((full.match(/data-dev-log-id=/g)||[]).length,50);
 assert.ok(full.includes('data-dev-log-id="1"'));
 assert.ok(!full.includes('data-dev-log-id="55"'));
 assert.ok(full.includes('1/2'));
});

import {buildCombatRecap} from '../src/game/systems/devCombatLog';
import {CombatRecap} from '../src/components/CombatRecap';
test('Recap uses actual HP damage, allocates mixed hits proportionally, keeps shields separate and groups crit as physical',()=>{
 const logs:DevDamageLogEntry[]=[
  {...row,direction:'incoming',hpDamage:30,finalDamage:100,damageSplit:{physical:40,magic:60}},
  {...row,id:2,direction:'outgoing',damageKind:'crit',hpDamage:40,shieldAbsorbed:0},
  {...row,id:3,direction:'outgoing',damageKind:'true',hpDamage:10,shieldAbsorbed:0},
  {...row,id:4,direction:'outgoing',damageKind:'magic',hpDamage:50,shieldAbsorbed:0},
  {...row,id:5,direction:'incoming',hpDamage:0,shieldAbsorbed:20},
  {...row,id:6,direction:'incoming',damageKind:undefined,hpDamage:10,shieldAbsorbed:0},
  {...row,id:7,direction:undefined,hpDamage:20,shieldAbsorbed:0},
 ];
 const r=buildCombatRecap(logs);
 assert.deepEqual(r.incoming.damage,{physical:12,magic:18,true:0,unknown:10});
 assert.equal(r.incoming.total,40);assert.equal(r.incoming.shield,50);
 assert.deepEqual(r.outgoing.damage,{physical:40,magic:50,true:10,unknown:0});
 assert.equal(r.outgoing.total,100);assert.equal(r.unknown,20);
 const html=renderToStaticMarkup(createElement(CombatRecap,{logs}));
 for(const label of ['Tóm tắt giao tranh','Sát thương gây','Sát thương nhận','conic-gradient','Khiên hấp thụ','Nguồn lớn nhất','40%','50%','10%'])assert.ok(html.includes(label),label);
 const empty=renderToStaticMarkup(createElement(CombatRecap,{logs:[]}));
 assert.doesNotMatch(empty,/NaN|Infinity|conic-gradient/);
});
