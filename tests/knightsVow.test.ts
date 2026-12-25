import assert from 'node:assert/strict';
import {test} from 'node:test';
import {deferVowDamage,tickVowDebt,vowDebtRemaining,type VowDebtHolder} from '../src/game/systems/knightsVow';
import {getGearCraftPlan} from '../src/game/systems/ioniaGear';
test('Knight vow independent debts tick and preserve total after unequip and rounding',()=>{
 const gear={knightsVow:true},v:VowDebtHolder={},source={name:'X'};
 assert.deepEqual(deferVowDamage(v,gear,101,source),{immediate:71,deferred:30});
 assert.equal(vowDebtRemaining(v),30);assert.deepEqual(tickVowDebt(v,.5),[]);
 assert.deepEqual(deferVowDamage(v,gear,100,source),{immediate:70,deferred:30});
 assert.equal(tickVowDebt(v,.5)[0].amount,10);assert.equal(vowDebtRemaining(v),50);
 assert.equal(deferVowDamage(v,{},100,source).deferred,0);
 const remaining=tickVowDebt(v,3);assert.equal(remaining.reduce((n,t)=>n+t.amount,0),50);assert.equal(vowDebtRemaining(v),0);
 assert.deepEqual(deferVowDamage(v,gear,99,source,false),{immediate:99,deferred:0});
 deferVowDamage(v,gear,103,source);assert.equal(tickVowDebt(v,3).reduce((n,t)=>n+t.amount,0),31);
});
test('Knight vow quote uses new ingredients and direct 5000 gold',()=>{
 assert.equal(getGearCraftPlan('knightsVow',{})?.gold,5000);
 assert.equal(getGearCraftPlan('knightsVow',{ioniaGear:{kindlegem:1,chainVest:1},ioniaGearStored:{rejuvenationBead:1}})?.gold,1800);
});
