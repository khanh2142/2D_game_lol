import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {GearPicker} from '../src/components/PracticeSetup';
import {getPracticeGearGroups} from '../src/game/systems/practiceGearGroups';
import {IONIA_GEAR,IONIA_GEAR_IDS,isIoniaGearActive} from '../src/game/systems/ioniaGear';
import {itemRarity} from '../src/game/systems/bagItems';

test('all three practice grouping modes contain each eligible item once, ordered by gold',()=>{
 const eligible=IONIA_GEAR_IDS.filter(id=>isIoniaGearActive(id)&&IONIA_GEAR[id].minLevel<=30).sort();
 for(const mode of ['type','style','price'] as const){
  const groups=getPracticeGearGroups(30,mode);
  assert.deepEqual(groups.flatMap(g=>g.items).sort(),eligible);
  groups.forEach(g=>assert.ok(g.items.every((id,i,a)=>i===0||IONIA_GEAR[a[i-1]].cost<=IONIA_GEAR[id].cost)));
  assert.ok(!groups.flatMap(g=>g.items).includes('eclipse'));
 }
 assert.ok(getPracticeGearGroups(10,'type').flatMap(g=>g.items).every(id=>IONIA_GEAR[id].minLevel<=10));
 assert.deepEqual(getPracticeGearGroups(1,'price'),[]);
 assert.ok(getPracticeGearGroups(30,'style').every(g=>g.items.every(id=>itemRarity(id)===g.id)));
 assert.ok(getPracticeGearGroups(30,'type').find(g=>g.id==='boots')?.items.every(id=>IONIA_GEAR[id].slot==='boots'));
});

test('custom practice picker exposes all 3 grouping controls, category labels and real gold; not high preset',()=>{
 const props={side:{champion:'irelia' as const,preset:'custom' as const,gear:{dagger:2,boots:true}},level:30,onChange:()=>{}};
 const html=renderToStaticMarkup(createElement(GearPicker,props));
 for(const mode of ['type','style','price'])assert.match(html,new RegExp('data-practice-group-mode="'+mode+'"'));
 assert.match(html,/data-practice-gear-list="type"/);
 assert.match(html,/data-practice-gear-group="attack"/);
 assert.match(html,/data-practice-item="dagger"/);
 assert.match(html,/data-practice-gear-group="hextech"/);
 assert.match(html,/data-practice-gear-group="arcane"/);
 for(const id of ['arcaneHand','arcaneOri','hextechGunblade','hextechGlp','hextechRevolver','hextechProtobelt','hextechAlternator'])assert.ok(html.includes('data-practice-item="'+id+'"'));
 assert.match(html,/Dao Găm · 500 vàng/);
 assert.doesNotMatch(html,/data-practice-item="eclipse"/);
 assert.doesNotMatch(renderToStaticMarkup(createElement(GearPicker,{...props,side:{...props.side,preset:'high'}})),/data-practice-group-mode/);
});

import {PRACTICE_DEFAULT_CONFIG,resolvePracticeConfig,selectPracticePreset,changePracticeGear} from '../src/game/systems/practiceMode';
test('clicking custom starts with no prior items, then selecting items keeps custom build',()=>{
 const before=resolvePracticeConfig(PRACTICE_DEFAULT_CONFIG);
 assert.ok(Object.keys(before.player.gear).length>0);
 const updated=resolvePracticeConfig({...before,player:selectPracticePreset(before.player,'custom')});
 assert.deepEqual(updated.player.gear,{});
 assert.deepEqual(updated.opponent.gear,before.opponent.gear);
 const gear=changePracticeGear(updated.player.gear,'dagger',updated.level);
 const next=resolvePracticeConfig({...updated,player:{...updated.player,gear}});
 assert.equal(next.player.gear.dagger,1);
 assert.deepEqual(selectPracticePreset(next.player,'custom').gear,{});
});
test('custom gear grid and equipped slots expose full tooltip details and recipes',()=>{
 const html=renderToStaticMarkup(createElement(GearPicker,{side:{champion:'irelia',preset:'custom',gear:{dagger:2}},level:30,onChange:()=>{}}));
 assert.match(html,/data-item-tooltip="dagger"/);
 assert.match(html,/10% Tốc độ đánh mỗi món/);
 assert.match(html,/Yêu cầu Lv10/);
 assert.match(html,/Giá mua: 500 vàng\/món/);
 assert.match(html,/data-item-tooltip="recurveBow"/);
 assert.match(html,/Công thức: 1 × Dao Găm \+ 750 vàng/);
});
