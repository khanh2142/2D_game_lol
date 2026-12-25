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
 assert.match(html,/Dao Găm · 500 vàng/);
 assert.doesNotMatch(html,/data-practice-item="eclipse"/);
 assert.doesNotMatch(renderToStaticMarkup(createElement(GearPicker,{...props,side:{...props.side,preset:'high'}})),/data-practice-group-mode/);
});
