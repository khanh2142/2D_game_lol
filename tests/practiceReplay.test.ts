import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {PracticeReplay} from '../src/components/PracticeReplay';
import {PracticeReplayBuffer,replayFrameAt,PRACTICE_REPLAY_MAX_FRAMES,PRACTICE_REPLAY_SECONDS} from '../src/game/systems/practiceReplay';

const mockCanvas=()=>{const c={width:0,height:0,draws:0,getContext:()=>({drawImage:()=>{c.draws++;}})};return c as unknown as HTMLCanvasElement & {draws:number};};
test('replay captures real rendered surfaces at bounded cadence, retains only final eight seconds and reuses surfaces',()=>{
 let created=0;const buffer=new PracticeReplayBuffer(()=>{created++;return mockCanvas();});
 const source=mockCanvas();source.width=1920;source.height=1080;
 for(let i=0;i<60*30;i++){buffer.advance(1/60);buffer.capture(source);}
 const frames=buffer.snapshot();
 assert.ok(frames.length>=110&&frames.length<=PRACTICE_REPLAY_MAX_FRAMES);
 assert.ok(frames.at(-1)!.time-frames[0].time<=PRACTICE_REPLAY_SECONDS+1e-6);
 assert.ok(frames[0].time>21.8);
 assert.ok(created<=PRACTICE_REPLAY_MAX_FRAMES);
 assert.equal(frames[0].canvas.width,384);assert.equal(frames[0].canvas.height,216);
 assert.equal(replayFrameAt(frames,0),frames[0]);assert.equal(replayFrameAt(frames,Infinity),frames.at(-1));
 assert.ok(replayFrameAt(frames,3)!.time<=frames[0].time+3);
 // No clock advance during pause; no duplicate or hidden paused frames.
 const previous=buffer.snapshot().length;buffer.capture(source);assert.equal(buffer.snapshot().length,previous);
 buffer.advance(0.001);buffer.capture(source,true);assert.ok(buffer.snapshot().at(-1)!.time>frames.at(-1)!.time);
 const released=buffer.snapshot();buffer.reset();assert.equal(buffer.snapshot().length,0);assert.ok(released.every(f=>f.canvas.width===0));
});
test('recording works after viewport rotation, and a missing canvas never throws into gameplay',()=>{
 const buffer=new PracticeReplayBuffer(mockCanvas),source=mockCanvas();
 source.width=400;source.height=800;buffer.capture(source);
 assert.equal(buffer.snapshot()[0].canvas.width,108);assert.equal(buffer.snapshot()[0].canvas.height,216);
 const bad=new PracticeReplayBuffer(()=>{throw new Error('unavailable');});
 assert.doesNotThrow(()=>bad.capture(source));assert.equal(bad.snapshot().length,0);
});
test('replay UI offers slow motion, scrubbing, pause and return independently of combat',()=>{
 const frames=[{time:10,canvas:mockCanvas()},{time:18,canvas:mockCanvas()}];
 const html=renderToStaticMarkup(createElement(PracticeReplay,{frames,onClose:()=>{}}));
 for(const label of ['data-practice-replay','0.5×','Vị trí phát lại','Tạm dừng','Về kết quả','REPLAY'])assert.ok(html.includes(label),label);
 const empty=renderToStaticMarkup(createElement(PracticeReplay,{frames:[],onClose:()=>{}}));assert.match(empty,/Không có khung hình/);assert.doesNotMatch(empty,/type="range"/);
});
