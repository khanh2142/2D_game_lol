import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {TitleScreen} from '../src/components/TitleScreen';
function webpSize(data:Buffer){
 assert.equal(data.subarray(0,4).toString(),'RIFF');assert.equal(data.subarray(8,12).toString(),'WEBP');
 assert.equal(data.subarray(12,16).toString(),'VP8 ');
 assert.deepEqual([...data.subarray(23,26)],[0x9d,1,0x2a]);
 return {width:data.readUInt16LE(26)&0x3fff,height:data.readUInt16LE(28)&0x3fff};
}

test('title selects exact new landscape/portrait assets and no obsolete video hides them',()=>{
 const desktop=webpSize(readFileSync('public/assets/title/kham-pha-runeterra.webp'));
 const mobile=webpSize(readFileSync('public/assets/title/kham-pha-runeterra-mobile.webp'));
 assert.deepEqual([desktop.width,desktop.height],[1672,941]);
 assert.deepEqual([mobile.width,mobile.height],[948,1659]);
 const noop=()=>{};
 const html=renderToStaticMarkup(createElement(TitleScreen,{existingSave:null,muted:false,onOpenAudio:noop,onStartContinue:noop,onNewGame:noop,onStartDevMode:noop,onOpenPractice:noop}));
 assert.match(html,/<source media="\(orientation: portrait\)" srcSet="\/assets\/title\/kham-pha-runeterra-mobile.webp"/);
 assert.match(html,/<img src="\/assets\/title\/kham-pha-runeterra.webp"/);
 assert.doesNotMatch(html,/data-title-loop|data-title-glint|\.mp4|\.webm/);
 assert.match(html,/Khám phá Runeterra/);
 assert.match(html,/Bắt Đầu Hành Trình/);
});
