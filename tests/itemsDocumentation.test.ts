import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {IONIA_GEAR,IONIA_GEAR_IDS} from '../src/game/systems/ioniaGear';
import {normalizeItemsMarkdown,documentationTier} from '../scripts/normalize-items-doc.mjs';

test('ITEMS.md includes all gear once in the correct tier and ascending code price',()=>{
 const doc=readFileSync('ITEMS.md','utf8');
 assert.equal(normalizeItemsMarkdown(doc),doc);
 const heads=[['t1','### T1 – Cơ bản'],['t2','### T2 – Nâng cao'],['t3','### T3 – Cao cấp'],['inactive','### Tạm khóa'],['end','### Đặc biệt']];
 for(let i=0;i<heads.length-1;i++){
  const [tier,heading]=heads[i],section=doc.slice(doc.indexOf(heading),doc.indexOf(heads[i+1][1]));
  const icons=[...section.matchAll(/^\| <img src="public([^"]+)"/gm)].map(m=>m[1]);
  const ids=icons.map(path=>IONIA_GEAR_IDS.find(id=>IONIA_GEAR[id].icon===path)!);
  assert.ok(ids.every(id=>id&&documentationTier(id)===tier));
  assert.equal(new Set(ids).size,ids.length);
  assert.equal(ids.length,IONIA_GEAR_IDS.filter(id=>documentationTier(id)===tier).length);
  assert.ok(ids.every((id,j)=>j===0||IONIA_GEAR[ids[j-1]].cost<=IONIA_GEAR[id].cost));
 }
});
