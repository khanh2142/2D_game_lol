import {test} from 'node:test';
import assert from 'node:assert/strict';
import {WORLD_MAP_POINTS} from '../src/components/GameModals';
import {REGION_ORDER} from '../src/game/worldData';

test('every location pin is on its regional land area in the overview asset',()=>{
 assert.deepEqual(Object.keys(WORLD_MAP_POINTS),REGION_ORDER);
 for(const [id,p] of Object.entries(WORLD_MAP_POINTS)){
  assert.ok(p.x>0&&p.x<100&&p.y>0&&p.y<100,id);
  if(id.startsWith('ionia_')||id==='wasteland_prologue'){
   assert.ok(p.x>=57&&p.x<=69&&p.y>=11&&p.y<=32,id);
  }else if(id.startsWith('targon_')){
   assert.ok(p.x>=31&&p.x<=37&&p.y>=74&&p.y<=88,id);
  }else if(id.startsWith('ixtal_')){
   assert.ok(p.x>=54&&p.x<=59&&p.y>=65&&p.y<=81,id);
  }else if(id.startsWith('piltover_')){
   assert.ok(p.x>=48&&p.x<=55&&p.y>=39&&p.y<=48,id);
  }
 }
 for(const [i,id] of REGION_ORDER.entries())for(const other of REGION_ORDER.slice(i+1)){
  const a=WORLD_MAP_POINTS[id],b=WORLD_MAP_POINTS[other];
  assert.ok(Math.hypot((a.x-b.x)*1365/100,(a.y-b.y)*652/100)>20,id+' '+other);
 }
});
