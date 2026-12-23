import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getExpToNext,migrateExperience } from '../src/game/systems/experienceCurve';
test('EXP curve reduces the old rounded requirement by exactly 10% per level without compounding',()=>{
 let previous=100;
 for(let level=1;level<=60;level++){
   assert.equal(getExpToNext(level),Math.round(previous*.90));
   previous=Math.round(previous*1.38+40);
 }
 assert.equal(getExpToNext(1),90);
 assert.equal(getExpToNext(10),3262);
 assert.equal(getExpToNext(20),83983);
 assert.ok(Number.isSafeInteger(getExpToNext(9999)));
});
test('old saves retain EXP and level, overflow rolls over once without losing EXP',()=>{
 const save:{level:number;exp:number;expToNext:number;expCurveVersion?:1}={level:1,exp:95,expToNext:100};
 migrateExperience(save);assert.deepEqual(save,{level:2,exp:5,expToNext:160,expCurveVersion:1});
 migrateExperience(save,1);assert.deepEqual(save,{level:2,exp:5,expToNext:160,expCurveVersion:1});
 const existing={level:10,exp:1000,expToNext:3624};
 migrateExperience(existing);assert.equal(existing.level,10);assert.equal(existing.exp,1000);assert.equal(existing.expToNext,3262);
});
