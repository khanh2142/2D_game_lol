import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {procEclipse,eclipseShield,eclipseCooldown,absorbEclipse} from '../src/game/systems/eclipse';
import {itemRarity,itemBorderClass} from '../src/game/systems/bagItems';
import {createInitialSave} from '../src/game/save';
import {ItemDescription} from '../src/components/ItemTooltip';
import {getGearCraftPlan,normalizeIoniaGearLoadout,canEquipIoniaGear,equippedGearIds} from '../src/game/systems/ioniaGear';
test('Inactive Eclipse cannot proc, even with stale gear and shield state',()=>{
 const gear={eclipse:true};const state={shield:120,expiresAt:7,readyAt:12};
 assert.equal(eclipseShield(gear,state,6),0);assert.equal(eclipseCooldown(gear,state,7),0);
 assert.equal(procEclipse(gear,state,10,2000,100),undefined);assert.equal(absorbEclipse(state,0,150),150);
});
test('Eclipse one-click recipe and item rarity',()=>{
 const s=createInitialSave();assert.equal(getGearCraftPlan('eclipse',s)?.gold,5400);
 s.ioniaGear={guardianSword:true,longSword:2};s.ioniaGearStored={longSword:1};assert.equal(getGearCraftPlan('eclipse',s)?.gold,2100);
 assert.equal(itemRarity('longSword'),'normal');assert.equal(itemRarity('chainVest'),'normal');assert.equal(itemRarity('eclipse'),'vip');assert.equal(itemRarity('trial'),'vip');assert.equal(itemBorderClass('eclipse'),'border-purple-500');
 const html=renderToStaticMarkup(createElement(ItemDescription,{description:'+80 AD · +15 điểm hồi kỹ năng.'}));assert.match(html,/skill-haste.png/);assert.ok(!html.includes('+15 điểm hồi kỹ năng'));
});

test('Old Eclipse survives save migration as stored equipment; no slot occupied',()=>{const s=createInitialSave();s.ioniaGear={eclipse:true};normalizeIoniaGearLoadout(s);assert.equal(s.ioniaGear?.eclipse,false);assert.equal(s.ioniaGearStored?.eclipse,true);assert.equal(canEquipIoniaGear(s.ioniaGear,'eclipse'),false);assert.deepEqual(equippedGearIds(s.ioniaGear),[]);});
