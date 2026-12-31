import assert from 'node:assert/strict';
import {test} from 'node:test';
import {getChampionMoveSpeed,getGearMoveSpeedMultiplier} from '../src/game/worldData';
import {botMoveSpeed} from '../src/game/systems/devBotGear';
import type {EnemyEntity} from '../src/game/types';
test('Song Kiếm adds 4% movement per equipped copy including boots, not 4 flat points',()=>{
 const base=getChampionMoveSpeed('irelia',{bootsImmortal:true});
 assert.equal(getChampionMoveSpeed('irelia',{bootsImmortal:true,songSwords:1}),base*1.04);
 assert.equal(getChampionMoveSpeed('irelia',{bootsImmortal:true,songSwords:2}),base*1.08);
 assert.equal(getGearMoveSpeedMultiplier({}),1);
 assert.equal(getGearMoveSpeedMultiplier({songSwords:99}),1.24);
 const bot={kind:'irelia_bot',moveSpeed:300,bot:{devGear:{gear:{bootsImmortal:true,songSwords:2}}}} as unknown as EnemyEntity;
 assert.equal(botMoveSpeed(bot),(300+25)*1.08);
});
