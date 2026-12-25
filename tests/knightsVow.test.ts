import assert from 'node:assert/strict';
import {test} from 'node:test';
import {armKnightsVow,tickKnightsVow} from '../src/game/systems/knightsVow';
import {getGearCraftPlan} from '../src/game/systems/ioniaGear';
test('Knight vow refresh and expire with high/low rates and no stacking',()=>{
 const gear={knightsVow:true},v={hp:500,maxHp:1000};
 let remaining=armKnightsVow(gear,30,v.hp);
 assert.equal(remaining,5);
 let t=tickKnightsVow(v,gear,remaining,2,3);
 assert.equal(t.healed,6);assert.equal(t.remaining,3);
 remaining=armKnightsVow(gear,20,v.hp,t.remaining);assert.equal(remaining,5);
 t=tickKnightsVow(v,gear,remaining,10,3);assert.equal(t.healed,9);assert.equal(t.remaining,undefined);
 v.hp=200;t=tickKnightsVow(v,gear,5,5,3);assert.equal(t.healed,24);
 assert.equal(tickKnightsVow(v,gear,5,1).healed,0,'no recent attack means no regen');
 t=tickKnightsVow(v,gear,5,2,3);assert.equal(t.healed,16);assert.equal(t.attackRemaining,1);
 t=tickKnightsVow(v,gear,t.remaining,2,t.attackRemaining);assert.equal(t.healed,8);assert.equal(t.attackRemaining,undefined);
 assert.equal(armKnightsVow(gear,0,v.hp),undefined);assert.equal(armKnightsVow({},20,v.hp),undefined);
 assert.equal(tickKnightsVow(v,{},5,1).healed,0);
 v.hp=0;assert.equal(tickKnightsVow(v,gear,5,1).healed,0);
});
test('Knight vow quote uses missing gold only and nested recipe',()=>{
 assert.equal(getGearCraftPlan('knightsVow',{})?.gold,6950);
 assert.equal(getGearCraftPlan('knightsVow',{ioniaGear:{doranHelmet:true,silkArmor:2},ioniaGearStored:{silverCloak:1}})?.gold,4300);
});
