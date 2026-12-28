import assert from 'node:assert/strict';
import {test} from 'node:test';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {hideDevCombatNpcs,getNearbyInteraction,tryInteract} from '../src/game/systems/quests';
import {REGIONS} from '../src/game/worldData';

test('all map NPCs disappear in a live Dev bot duel, including panel pauses, then reappear',()=>{
  const oldWindow=globalThis.window,oldImage=globalThis.Image,muted=soundFX.isMuted(),noop=()=>{};
  Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop},Image:class{}});
  soundFX.setMuted(true);
  const labels:string[]=[];
  const canvasCtx=new Proxy({} as Record<string,unknown>,{
    get(t,prop:string){
      if(prop in t)return t[prop];
      if(prop==='measureText')return ()=>({width:70});
      if(prop==='fillText')return (t:string)=>labels.push(t);
      if(prop==='createLinearGradient'||prop==='createRadialGradient')return ()=>({addColorStop:noop});
      if(prop==='globalAlpha')return 1;
      return noop;
    },
    set(t,prop:string,value){t[prop]=value;return true;}
  });
  let opened=0;
  const engine:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>canvasCtx} as any,
    {onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:()=>opened++,onToggleMap:noop,onToggleBag:noop});
  try {
    engine.startDevMode();
    const s=engine.state,p=s.player;
    const map=REGIONS.ionia_village,npcs=map.npcs.slice(),names=npcs.map(n=>n.name);
    const nearKennen=()=>Object.assign(p,{x:npcs[0].x-p.w/2,y:npcs[0].y-p.h,onGround:true});
    const drawn=()=>{labels.length=0;const x=s.cameraX;try{for(const camera of [0,Math.max(0,map.width-s.getViewportSize().viewW)]){s.cameraX=camera;engine.render();}}finally{s.cameraX=x;}return names.filter(name=>labels.includes(name));};
    nearKennen();
    assert.deepEqual(drawn(),names);
    assert.equal(hideDevCombatNpcs(s),false);
    assert.equal(getNearbyInteraction(s).npcId,npcs[0].id);
    engine.selectDevUnit('irelia_bot');nearKennen();
    const bot=s.enemies.find((x:any)=>x.bot);
    assert.ok(bot);
    assert.equal(s.dev.enemyAiActive,true);
    assert.equal(hideDevCombatNpcs(s),true);
    assert.deepEqual(drawn(),[]);
    assert.equal(getNearbyInteraction(s).npcId,null);
    assert.equal(engine.canOpenHayunShop(),false);
    assert.equal(engine.getNpcDialogue(npcs[0].id,true),null);
    tryInteract(s);assert.equal(opened,0);
    s.dev.panelOpen=false;
    assert.deepEqual(drawn(),[]);
    s.dev.panelOpen=true;
    assert.deepEqual(drawn(),[]);
    s.dev.enemyAiActive=false;
    assert.deepEqual(drawn(),names);
    assert.equal(engine.canOpenHayunShop(),true);
    s.dev.enemyAiActive=true;
    assert.deepEqual(drawn(),[]);
    bot.hp=0;bot.dead=true;
    assert.deepEqual(drawn(),names);
    assert.equal(engine.canOpenHayunShop(),true);
    assert.equal(getNearbyInteraction(s).npcId,npcs[0].id);
    assert.ok(engine.getNpcDialogue(npcs[0].id,true));
    tryInteract(s);assert.equal(opened,1);
    bot.hp=bot.maxHp;bot.dead=false;
    p.hp=0;
    assert.deepEqual(drawn(),names);
    p.hp=p.maxHp;
    s.dev.isDevMode=false;
    assert.deepEqual(drawn(),names);
    assert.deepEqual(map.npcs,npcs,'never modify the actual map NPCs');
  }finally{engine.destroy();soundFX.setMuted(muted);Object.assign(globalThis,{window:oldWindow,Image:oldImage});}
});
