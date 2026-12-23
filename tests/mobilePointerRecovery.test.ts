import assert from 'node:assert/strict';
import {test} from 'node:test';
import {bindMobilePointerRecovery} from '../src/components/MobileControls';
const event=(type:string,props:Record<string,unknown>)=>Object.assign(new Event(type),props);
test('global pointer recovery releases only the joystick finger and cleans up',()=>{
 const target=new EventTarget(); let current:number|null=11;let calls=0;
 const stop=bindMobilePointerRecovery(target,()=>current,()=>{calls++;current=null});
 target.dispatchEvent(event('pointerup',{pointerId:12}));assert.equal(calls,0);
 target.dispatchEvent(event('pointerup',{pointerId:11}));assert.equal(calls,1);
 current=11;target.dispatchEvent(event('pointercancel',{pointerId:11}));assert.equal(calls,2);
 current=11;target.dispatchEvent(event('touchend',{touches:[{}]}));assert.equal(calls,2);
 target.dispatchEvent(event('touchend',{touches:[]}));assert.equal(calls,3);
 current=11;target.dispatchEvent(event('pointermove',{pointerId:11,pointerType:'mouse',buttons:0}));assert.equal(calls,4);
 current=11;target.dispatchEvent(new Event('pagehide'));assert.equal(calls,5);
 current=11;stop();target.dispatchEvent(event('pointerup',{pointerId:11}));assert.equal(calls,5);
});
