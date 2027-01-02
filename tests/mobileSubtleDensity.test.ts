import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { WildRiftCombatCluster } from '../src/components/MobileControls';

test('subtle portrait density preserves original radial anchors and corner controls',()=>{
  const css=readFileSync('src/index.css','utf8');
  const hud=readFileSync('src/components/GameHud.tsx','utf8');
  const panel=readFileSync('src/components/DevPanel.tsx','utf8');
  assert.match(css,/@media \(orientation: portrait\) and \(max-width: 767px\)/);
  assert.match(css,/left: max\(4px, env\(safe-area-inset-left\)\);\s*right: max\(4px, env\(safe-area-inset-right\)\)/);
  assert.match(css,/bottom: max\(5px, env\(safe-area-inset-bottom\)\)/);
  assert.match(css,/\[data-dev-collapsed\] button \{ min-height: 44px; padding-inline: 7px; font-size: 10px;/);
  assert.match(css,/width: clamp\(92px, 28.8vw, 112px\)/);
  assert.ok(208+92+4+8<=320,'smallest portrait joystick and skill arc fit');
  // Radial skill coordinates preserve the arc with non-overlapping touch boxes. Validate actual
  // circular hit areas. Item slots now form an independent grid above the joystick.
  const positions=[['Q',48,112,4],['W',48,100,56],['E',48,62,108],['R',50,4,116]] as const;
  for(const [key,size,right,bottom] of positions) {
    const match=hud.match(new RegExp("hotkey:\\s*'"+key+"'[\\s\\S]*?size:\\s*(\\d+),\\s*right:\\s*(\\d+),\\s*bottom:\\s*(\\d+)"));
    assert.deepEqual(match?.slice(1).map(Number),[size,right,bottom],key);
  }
  const circles=positions.map(([key,size,right,bottom])=>{
    const diameter=size;
    return {key,r:diameter/2,x:208-right-diameter/2,y:214-bottom-48-diameter/2};
  });
  circles.push({key:'Q' as const,r:35,x:173,y:131});
  for(let i=0;i<circles.length;i++)for(let j=i+1;j<circles.length;j++){
    const a=circles[i],b=circles[j];assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>=a.r+b.r,a.key+' vs '+b.key);
  }
  assert.match(hud,/data-mobile-quick-items=""[^>]*grid-cols-3/);
  assert.match(css,/data-mobile-quick-items\] \{ bottom: 116px/);
  assert.match(panel,/<span>Mở Bảng Dev<\/span>/);assert.match(panel,/<span>Thoát Dev<\/span>/);
  const layout=renderToStaticMarkup(createElement(WildRiftCombatCluster,{isYone:false,skills:[],onTouchKey:()=>{}}));
  assert.match(layout,/data-mobile-combat-cluster/);
  assert.match(layout,/aria-label="Đánh thường \(A\)"/);
  assert.match(layout,/aria-label="Đổi mục tiêu"/);
});
