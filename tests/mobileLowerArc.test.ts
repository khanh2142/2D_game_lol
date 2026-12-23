import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';

test('portrait radial arc reaches the bottom and icon-only target keeps clear 44px hit area',()=>{
  const css=readFileSync('src/index.css','utf8');
  assert.match(css,/height: 166px;[\s\S]*?translateY\(48px\)/);
  assert.match(css,/right: 116px !important/);
  assert.match(css,/bottom: 4px !important/);
  assert.match(css,/right: 71px; width: 44px; height: 44px/);
  assert.match(css,/button\[aria-label="Đổi mục tiêu"\] > span \{ display: none; \}/);
  const circles=[
    ['Q',208-116-24,4+24,24],['W',208-100-24,60+24,24],
    ['E',208-62-24,102+24,24],['R',208-4-25,116+25,25],
    ['HP',208-164-22,26+22,22],['MP',208-151-22,75+22,22],
    ['Attack',173,4+35,35],['Target',208-71-22,22,22]
  ] as const;
  for(let i=0;i<circles.length;i++){
    const [name,x,y,r]=circles[i];
    assert.ok(x-r>=0&&x+r<=208&&y-r>=0&&y+r<=166,name+' inside cluster');
    for(let j=i+1;j<circles.length;j++){
      const [other,ox,oy,otherR]=circles[j];
      assert.ok(Math.hypot(x-ox,y-oy)>=r+otherR,name+' vs '+other);
    }
  }
});
