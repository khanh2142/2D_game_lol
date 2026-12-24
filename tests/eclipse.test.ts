import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {procEclipse,eclipseShield,eclipseCooldown,absorbEclipse} from '../src/game/systems/eclipse';
import {itemRarity,itemBorderClass} from '../src/game/systems/bagItems';
import {createInitialSave} from '../src/game/save';
import {ItemDescription} from '../src/components/ItemTooltip';
import {getGearCraftPlan} from '../src/game/systems/ioniaGear';
test('Eclipse shield amount, cooldown, expiry and prioritization',()=>{
 const gear={eclipse:true};const state=procEclipse(gear,undefined,5,2000,100)!;
 assert.equal(state.shield,120);assert.equal(eclipseShield(gear,state,6),120);assert.equal(absorbEclipse(state,120,150),30);assert.equal(state.shield,0);
 assert.equal(eclipseCooldown(gear,state,7),5);assert.equal(procEclipse(gear,state,10,2000,100),state);assert.equal(eclipseShield(gear,state,7),0);
 assert.equal(procEclipse(gear,state,12,2000,100)?.shield,120);assert.equal(procEclipse({},state,12,2000,100),undefined);
});
test('Eclipse one-click recipe and item rarity',()=>{
 const s=createInitialSave();assert.equal(getGearCraftPlan('eclipse',s)?.gold,5400);
 s.ioniaGear={guardianSword:true,longSword:2};s.ioniaGearStored={longSword:1};assert.equal(getGearCraftPlan('eclipse',s)?.gold,2100);
 assert.equal(itemRarity('longSword'),'normal');assert.equal(itemRarity('chainVest'),'expensive');assert.equal(itemRarity('eclipse'),'vip');assert.equal(itemRarity('trial'),'vip');assert.equal(itemBorderClass('eclipse'),'border-purple-500');
 const html=renderToStaticMarkup(createElement(ItemDescription,{description:'+80 AD · +15 điểm hồi kỹ năng.'}));assert.match(html,/skill-haste.png/);assert.ok(!html.includes('+15 điểm hồi kỹ năng'));
});
