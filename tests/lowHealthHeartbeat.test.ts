import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {healthDanger,LowHealthHeartbeat} from '../src/components/LowHealthHeartbeat';

test('low health changes at 25%, 15%, 8%; no warning at full HP or upon death',()=>{
 assert.equal(healthDanger(251,1000),undefined);
 assert.equal(healthDanger(250,1000),'low');
 assert.equal(healthDanger(151,1000),'low');
 assert.equal(healthDanger(150,1000),'danger');
 assert.equal(healthDanger(81,1000),'danger');
 assert.equal(healthDanger(80,1000),'critical');
 for(const hp of [0,-1,Infinity,NaN])assert.equal(healthDanger(hp,1000),undefined);
 assert.equal(healthDanger(1,0),undefined);
});
test('heartbeat renders only during active play and disappears after healing',()=>{
 const render=(hp:number,active=true)=>renderToStaticMarkup(createElement(LowHealthHeartbeat,{hp,maxHp:1000,active}));
 assert.equal(render(200,false),'');assert.match(render(200),/data-low-health-heartbeat="low"/);
 assert.match(render(100),/data-low-health-heartbeat="danger"/);assert.match(render(10),/data-low-health-heartbeat="critical"/);
 assert.equal(render(300),'');assert.equal(render(0),'');assert.match(render(10),/aria-hidden="true"/);
});
test('CSS is transparent at center, non-interactive, double pulse, faster critical pace and reduced motion',()=>{
 const css=readFileSync('src/index.css','utf8');
 assert.match(css,/\.low-health-heartbeat \{[\s\S]*?pointer-events: none;[\s\S]*?transparent 44%/);
 assert.match(css,/--heartbeat-period: 1\.3s/);assert.match(css,/--heartbeat-period: 1\.05s/);assert.match(css,/--heartbeat-period: 0\.85s/);
 assert.match(css,/@keyframes low-health-heartbeat[\s\S]*?12%[\s\S]*?36%/);
 assert.match(css,/@media \(prefers-reduced-motion: reduce\) \{\s*\.low-health-heartbeat \{\s*animation: none/);
});
