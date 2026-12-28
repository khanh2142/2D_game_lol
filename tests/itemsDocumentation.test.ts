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

test('ITEMS.md presents a compact four-column type grid with item-specific hover details and valid anchors',()=>{
 const doc=readFileSync('ITEMS.md','utf8'),grid=doc.split('<!-- ITEMS_GRID_START -->')[1].split('<!-- ITEMS_GRID_END -->')[0];
 const links=[...grid.matchAll(/<a href="#(item-[^"]+)" title="([^"]+)">/g)];
 const expected=[...IONIA_GEAR_IDS,'hp','mp','trial','hextechCore','arcaneOrb','stardust'].map(id=>'item-'+id.toLowerCase());
 assert.deepEqual(links.map(m=>m[1]).sort(),expected.sort());
 for(const [,anchor,detail] of links){assert.ok(detail.length>40);assert.equal(doc.split('<a name="'+anchor+'"></a>').length,2,anchor);}
 for(const row of grid.matchAll(/<tr>(.*?)<\/tr>/g))assert.ok((row[1].match(/<td /g)||[]).length<=4);
 const hex=grid.split('### Hextech')[1].split('### Arcane')[0],arcane=grid.split('### Arcane')[1].split('### Khởi đầu')[0];
 assert.equal((hex.match(/<a href="#item-/g)||[]).length,5);
 assert.equal((arcane.match(/<a href="#item-/g)||[]).length,2);
 assert.match(arcane,/16s/);
});
