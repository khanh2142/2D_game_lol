import assert from 'node:assert/strict';
import {test} from 'node:test';
import {ITEM_VFX,itemVfxEnabled} from '../src/game/systems/itemVfx';
import {enabledItemVfxAssets} from '../src/game/systems/itemVfxAssets';
import {regionImageSources} from '../src/game/systems/regionImageCache';
import {getEntryVisuals} from '../src/game/systems/entryAssets';
import {JUMP_DUST_SRC} from '../src/game/systems/jumpDust';
import {YASUO_FLOW_SHIELD_SRC} from '../src/game/systems/yasuoFlowShieldVisual';

test('the eight requested defense VFX are disabled, shared assets excluded and champion assets retained',()=>{
 assert.deepEqual(Object.keys(ITEM_VFX).sort(),['bamisCinder','sunfireAegis','brambleVest','thornmail','deadMansPlate','unendingDespair','knightsVow','jaksho'].sort());
 assert.ok(Object.values(ITEM_VFX).every(v=>!v));
 assert.deepEqual(enabledItemVfxAssets(),[]);
 const r=regionImageSources('ionia_village');
 assert.ok(r.has(JUMP_DUST_SRC));assert.ok(r.has(YASUO_FLOW_SHIELD_SRC));
});
test('each VFX flag can independently restore the existing asset for both entry and region cache',()=>{
 const cases = {
  bamisCinder:['immolate-fire'], sunfireAegis:['immolate-fire'],
  brambleVest:['thorn-reaction'], thornmail:['thorn-reaction'],
  deadMansPlate:['deadmans-dust','deadmans-back-smoke'],
  unendingDespair:['despair-pulse'], knightsVow:['knights-vow-rain'], jaksho:['adaptive-shell'],
 } as const;
 const baseline=getEntryVisuals('ionia_village',false).length;
 for(const key of Object.keys(cases) as (keyof typeof cases)[]){
  try {
   ITEM_VFX[key]=true;
   assert.equal(itemVfxEnabled(key),true);
   const assets=cases[key].map(name=>'/assets/effects/'+name+'.webp');
   assert.deepEqual(enabledItemVfxAssets(),assets);
   assert.ok(assets.every(src=>regionImageSources('ionia_village').has(src)));
   assert.equal(getEntryVisuals('ionia_village',false).length,baseline+assets.length);
  } finally {ITEM_VFX[key]=false;}
 }
});
