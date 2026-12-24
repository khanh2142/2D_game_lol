import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {DevCombatLogRow,DevCombatLog} from '../src/components/DevCombatLog';
import {combatLogAction,combatLogHpDamage,combatLogChampion,summarizeCombatLog,DEV_COMBAT_LOG_LIMIT} from '../src/game/systems/devCombatLog';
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
