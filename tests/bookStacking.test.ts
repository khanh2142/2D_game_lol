import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {PlayerInventory} from '../src/components/PlayerInventory';
import {computeChampionStats,computeOutgoingDamage} from '../src/game/systems/combat';
import {ioniaGearResistance,gearCount,ownedGearCount,equippedGearCount,equipIoniaGear,normalizeIoniaGearLoadout,canEquipIoniaGear} from '../src/game/systems/ioniaGear';
import {skillCooldownScale} from '../src/game/systems/bootEffects';
import {listShopSales,removeShopSale} from '../src/game/systems/shopResale';
import {createInitialSave} from '../src/game/save';
import type {HudSnapshot} from '../src/game/types';
test('five demon books stack 300 AP and 25 haste, boots independently add 5 haste',()=>{
 const s=createInitialSave();s.ioniaGear={demonBook:5,bootsInsight:true};s.ioniaGearStored={oldBook:6,demonBook:2};
 normalizeIoniaGearLoadout(s);
 assert.equal(equippedGearCount(s.ioniaGear),6);assert.equal(ownedGearCount(s,'demonBook'),7);
 assert.equal(computeChampionStats(10,'karma',s.ioniaGear).magicPower,computeChampionStats(10,'karma').magicPower+300);
 assert.equal(skillCooldownScale(s.ioniaGear),100/130);
 assert.equal(skillCooldownScale({demonBook:5}),100/125);
 assert.equal(canEquipIoniaGear(s.ioniaGear,'oldBook'),false);
 const html=renderToStaticMarkup(createElement(PlayerInventory,{hud:{...s,champion:'karma'} as unknown as HudSnapshot,left:null}));
 assert.equal((html.match(/Sách Quỷ, đang trang bị/g)||[]).length,5);
 assert.equal(listShopSales(s).find(x=>x.id==='demonBook')?.count,7);
 assert.equal(removeShopSale(s,'demonBook',2),2400);
 assert.equal(gearCount(s.ioniaGear,'demonBook'),5);
 assert.equal(removeShopSale(s,'demonBook',1),1200);assert.equal(gearCount(s.ioniaGear,'demonBook'),4);
 equipIoniaGear(s,'oldBook');assert.equal(gearCount(s.ioniaGear,'oldBook'),1);
 assert.equal(gearCount(s.ioniaGearStored,'oldBook'),5);
});
test('legacy and overfilled saves preserve books but move overflow to bag',()=>{
 const s=createInitialSave();s.ioniaGear={oldBook:4,demonBook:4,doran:true,boots:true};s.ioniaGearStored={oldBook:true};
 normalizeIoniaGearLoadout(s);assert.equal(equippedGearCount(s.ioniaGear),6);
 assert.equal(gearCount(s.ioniaGear,'oldBook'),4);assert.equal(gearCount(s.ioniaGear,'demonBook'),0);
 assert.equal(ownedGearCount(s,'oldBook'),5);assert.equal(ownedGearCount(s,'demonBook'),4);
});

test('stackable silk and cloth isolate physical/magic resistance',()=>{
 const gear={silkArmor:2,clothRobe:1};
 assert.equal(ioniaGearResistance(gear,'physical'),30);assert.equal(ioniaGearResistance(gear,'magic'),15);assert.equal(ioniaGearResistance(gear,'true'),0);
 const base=computeChampionStats(10,'shen');
 assert.equal(computeChampionStats(10,'shen',gear).armor,base.armor+30);
 assert.equal(computeChampionStats(10,'shen',gear).magicResist,base.magicResist+15);
});
