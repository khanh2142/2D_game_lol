import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';

test('portrait radial arc reaches the bottom and icon-only target keeps clear 44px hit area',()=>{
  const css=readFileSync('src/index.css','utf8');
  assert.match(css,/height: 216px;[\s\S]*?translateY\(48px\)/);
  assert.match(css,/right: 116px !important/);
  assert.match(css,/bottom: 4px !important/);
  assert.match(css,/right: 7px; bottom: 172px; width: 44px; height: 44px/);
  assert.match(css,/button\[aria-label="Đổi mục tiêu"\] > span \{ display: none; \}/);
  assert.match(css,/data-mobile-skill="1"\] \{ bottom: 82px/);
  assert.match(css,/data-mobile-skill="2"\] \{ bottom: 136px/);
  assert.match(css,/data-mobile-skill="3"\] \{ bottom: 190px/);
  assert.match(css,/padding: 2px; border: 0; background: transparent/);
  const circles=[
    ['Q',208-116-24,4+24,24],['W',208-100-24,60+24,24],
    ['E',208-62-24,102+24,24],['R',208-4-25,116+25,25],
    ['HP',208-164-22,34+22,22],['MP',208-164-22,88+22,22],['Item3',208-164-22,142+22,22],
    ['Attack',173,4+35,35],['Target',208-7-22,172+22,22]
  ] as const;
  for(let i=0;i<circles.length;i++){
    const [name,x,y,r]=circles[i];
    assert.ok(x-r>=0&&x+r<=208&&y-r>=0&&y+r<=216,name+' inside cluster');
    for(let j=i+1;j<circles.length;j++){
      const [other,ox,oy,otherR]=circles[j];
      assert.ok(Math.hypot(x-ox,y-oy)>=r+otherR,name+' vs '+other);
    }
  }
});
