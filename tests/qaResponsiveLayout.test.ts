import assert from 'node:assert/strict';
import { test } from 'node:test';
import { shouldShowTouchControls } from '../src/components/MobileControls';
import { portalLabelBounds } from '../src/game/systems/worldRenderer';

test('mobile layout is viewport-based irrespective of keyboard or fine pointer', () => {
  assert.equal(shouldShowTouchControls(390,false),true);
  assert.equal(shouldShowTouchControls(767,false),true);
  assert.equal(shouldShowTouchControls(768,false),false);
  assert.equal(shouldShowTouchControls(1280,true),true);
  assert.equal(shouldShowTouchControls(1280,false),false);
});

test('portal labels stay inside the camera viewport and preserve their original center when possible',()=>{
  assert.deepEqual(portalLabelBounds(1000,120,{left:800,width:390}),{x:1000,width:136});
  assert.deepEqual(portalLabelBounds(1175,120,{left:800,width:390}),{x:1114,width:136});
  assert.deepEqual(portalLabelBounds(795,120,{left:800,width:390}),{x:876,width:136});
  assert.deepEqual(portalLabelBounds(900,600,{left:800,width:390}),{x:995,width:374});
  assert.deepEqual(portalLabelBounds(300,120),{x:300,width:136});
});
