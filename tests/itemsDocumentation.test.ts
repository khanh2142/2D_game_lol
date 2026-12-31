import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,existsSync} from 'node:fs';
import {IONIA_GEAR,IONIA_GEAR_IDS} from '../src/game/systems/ioniaGear';
import {getPracticeGearGroups} from '../src/game/systems/practiceGearGroups';
import {normalizeItemsMarkdown} from '../scripts/normalize-items-doc.mjs';

const doc=readFileSync('ITEMS.md','utf8').replace(/\r\n/g,'\n');
const grid=doc.split('<!-- ITEMS_GRID_START -->')[1].split('<!-- ITEMS_GRID_END -->')[0];
const cardIds=(html:string)=>[...html.matchAll(/<a name="item-([^"]+)"><\/a>/g)].map(m=>m[1]);
test('ITEMS.md is idempotent and has one four-column grid with no second item list',()=>{
 assert.equal(normalizeItemsMarkdown(doc),doc);
 assert.equal(normalizeItemsMarkdown(doc.replace(/\n/g,'\r\n')),doc,'Windows CRLF normalizes to identical LF content');
 assert.doesNotMatch(doc,/^## 1\. Danh sách vật phẩm|^### T[0-3] –/m);
 assert.deepEqual(cardIds(grid).sort(),[...IONIA_GEAR_IDS,'hp','mp','trial','hextechCore','arcaneOrb','stardust'].map(id=>id.toLowerCase()).sort());
 for(const row of grid.matchAll(/<tr>(.*?)<\/tr>/g))assert.ok((row[1].match(/<td /g)||[]).length<=4);
 for(const g of getPracticeGearGroups(1000,'type')){
  const section=grid.split('### '+g.label+'\n')[1]?.split('</table>')[0];
  assert.ok(section,g.label);
  assert.deepEqual(cardIds(section),g.items.map(id=>id.toLowerCase()));
 }
});
test('each card expands in place and has hover description, price with correct currency icon and existing resources',()=>{
 const cards=[...grid.matchAll(/<details><summary title="([^"]+)">([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)];
 assert.equal(cards.length,IONIA_GEAR_IDS.length+6);
 const byId=new Map(cards.map(m=>[cardIds(m[2])[0],m]));
 for(const id of IONIA_GEAR_IDS){
  const gear=IONIA_GEAR[id],card=byId.get(id.toLowerCase())!;
  assert.ok(card[1].length>40);assert.match(card[3],/Chỉ số &amp; nội tại:/);
  const icon='hextechCost' in gear?'hextech-core.webp':'arcaneCost' in gear?'hextech-anomaly.svg':'money_icon.svg';
  if(id!=='eclipse')assert.ok(card[2].includes(icon),id);
 }
 assert.match(byId.get('arcaneori')![3],/16s/);
 assert.match(byId.get('arcaneorb')![2],/500.*hextech-core.webp/);
 assert.match(byId.get('stardust')![3],/75.*stardust.svg/);
 for(const image of grid.matchAll(/<img src="([^"]+)"/g))assert.ok(existsSync(image[1]),image[1]);
});
