import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {FINAL_ZAAHEN_CINEMATIC as T,FINAL_ZAAHEN_LINES,FINAL_FAREWELL_LINES,FINAL_AFTER_LINES,FINAL_ZAAHEN_CINEMATIC_ASSETS,sampleFinalZaahenCinematic,advanceFinalZaahenCinematic,drawFinalZaahenCinematic,finalZaahenCameraY,finalZaahenStagingPositions,yunaraGriefFrame} from '../src/game/systems/finalAtakhanCinematic';
import type {FinalAtakhanEncounter} from '../src/game/systems/finalAtakhan';
const points={startX:1200,startFootY:700,bossX:1850,bossFootY:700};
test('reveal starts at Xin Zhao, then actual Zaahen R frames rise, hover, fall, impact',()=>{
  const spawn=sampleFinalZaahenCinematic(0,points);assert.equal(spawn.x,1200);assert.equal(spawn.footY,700);
  assert.equal(spawn.visibility,0);assert.equal(spawn.stage,'farewell');assert.equal(spawn.dissolveFrame,0);assert.equal(FINAL_ZAAHEN_LINES.length,2);
  for(let i=0;i<8;i++)assert.equal(sampleFinalZaahenCinematic(T.farewellEnd+(T.dissolve-T.farewellEnd)*(i+.5)/8,points).dissolveFrame,i);
  assert.equal(sampleFinalZaahenCinematic(T.dissolve,points).dissolveFrame,undefined);assert.equal(sampleFinalZaahenCinematic(T.dissolve,points).visibility,0);
  for(let i=0;i<8;i++)assert.equal(sampleFinalZaahenCinematic(T.dissolve+(T.summonEnd-T.dissolve)*(i+.5)/8,points).summonFrame,i);
  assert.equal(sampleFinalZaahenCinematic(T.appear-.01,points).visibility,0);assert.equal(sampleFinalZaahenCinematic(T.summonEnd,points).visibility,1);
  for(const line of FINAL_FAREWELL_LINES){const s=sampleFinalZaahenCinematic((line.to+line.from)/2,{...points,yunaraX:1100});assert.equal(s.dialogue,line.text);assert.equal(s.speaker,line.speaker);assert.equal(s.visibility,0);assert.equal(s.dissolveFrame,0);assert.equal(s.dialogueX,line.speaker==='yunara'?1100:1200);}
  for(const line of FINAL_ZAAHEN_LINES)assert.equal(sampleFinalZaahenCinematic((line.to+line.from)/2,points).dialogue,line.text);
  const takeoff=sampleFinalZaahenCinematic(T.cast,points);
  assert.equal(takeoff.modelFrame,0);assert.equal(takeoff.vfxFrame,0);
  const apex=sampleFinalZaahenCinematic(T.apex,points);
  assert.equal(apex.stage,'hover');assert.equal(apex.lift,T.height);assert.equal(apex.modelFrame,3);
  const midHover=sampleFinalZaahenCinematic((T.apex+T.descend)/2,points);
  assert.equal(midHover.x,apex.x);assert.equal(midHover.footY,apex.footY);
  const before=sampleFinalZaahenCinematic(T.impact-.001,points);
  assert.ok(before.lift>0);assert.equal(before.modelFrame,4);assert.equal(before.vfxFrame,3);assert.equal(before.deathAge,undefined);
  const slam=sampleFinalZaahenCinematic(T.impact,points);
  assert.equal(slam.lift,0);assert.equal(slam.footY,700);assert.equal(slam.modelFrame,5);assert.equal(slam.vfxFrame,4);assert.equal(slam.deathAge,0);
  assert.ok(Math.abs(slam.x-points.bossX)<=60);assert.equal(slam.bossX,1850);
});
test('kill at impact exactly once, retain corpse and does not touch ally/player or story state',()=>{
 const f={phase:'reveal',sceneAge:T.impact-.001,allies:{xinzhao:{x:1178,w:44,y:628,h:72,hp:0},yunara:{hp:0}},enemy:{x:1812,w:76,y:604,h:96,hp:1000,dead:false,vx:10,vy:100,facing:-1,atakhanAction:{},atakhanFlightPose:'lift'}} as unknown as FinalAtakhanEncounter;
 const before=advanceFinalZaahenCinematic(f,20,T.cast);
 assert.equal(before.impact,false);assert.equal(f.enemy.hp,1000);assert.equal(f.enemy.dead,false);
 f.sceneAge=T.impact;
 const impact=advanceFinalZaahenCinematic(f,20.001,T.impact-.001);
 assert.equal(impact.impact,true);assert.equal(f.enemy.hp,0);assert.equal(f.enemy.dead,true);assert.equal(f.enemy.retreatTime,20.001);
 assert.equal(f.enemy.atakhanAction,undefined);assert.equal(f.enemy.atakhanFlightPose,undefined);
 assert.equal(f.allies.xinzhao.hp,0);assert.equal(f.allies.yunara.hp,0);
 f.sceneAge=T.fade-.1;
 const hold=advanceFinalZaahenCinematic(f,22.5,T.impact);
 assert.equal(hold.impact,false);assert.equal(hold.complete,false);assert.equal(f.enemy.retreatTime,20.001);assert.equal(hold.sample.fade,0);
 f.sceneAge=T.end;
 assert.equal(advanceFinalZaahenCinematic(f,23,T.fade).complete,true);assert.equal(f.phase,'reveal');
});
test('cinematic uses authored assets, graceful timing, reverse direction, and enough post-impact viewing time',()=>{
 for(const path of FINAL_ZAAHEN_CINEMATIC_ASSETS)assert.ok(existsSync('public'+path),path);
 assert.ok(T.end>=32&&T.end<=35);assert.ok(Math.abs(T.apex-T.cast-.30)<1e-6);assert.ok(Math.abs(T.descend-T.apex-.15)<1e-6);assert.ok(Math.abs(T.impact-T.descend-.25)<1e-6);assert.ok(Math.abs(T.impact-T.cast-.70)<1e-6);assert.ok(T.fade-T.impact>=2.5);
 const reversed=sampleFinalZaahenCinematic(T.impact,{...points,startX:2000});
 assert.equal(reversed.facing,-1);assert.equal(reversed.x,points.bossX+57);
 assert.ok(sampleFinalZaahenCinematic(T.end,points).fade>.8);
});
test('cinematic blends physical defeat into smoke, then removes Atakhan before revival',()=>{
  const prev=globalThis.Image;
  class MockImage{complete=true;naturalWidth=1152;naturalHeight=576;src='';}
  globalThis.Image=MockImage as any;
  const images:string[]=[];
  const ctx={globalAlpha:1,save(){},restore(){},scale(){},translate(){},drawImage(img:MockImage){images.push(img.src)}} as any;
  try{
   const f={phase:'reveal',sceneAge:T.impact,allies:{xinzhao:{x:1178,w:44,y:628,h:72}},enemy:{kind:'boss_azakana',x:1812,w:76,y:604,h:96,hp:0,dead:true,vx:0,vy:0,facing:-1,retreatTime:20}} as unknown as FinalAtakhanEncounter;
   drawFinalZaahenCinematic(ctx,f,20,1300,100,960,720);
   assert.deepEqual(images,['/assets/bosses/atakhan/death.webp','/assets/bosses/atakhan/dissolve.webp','/assets/zaahen/vfx/r.webp','/assets/zaahen/r.webp']);
   images.length=0;f.sceneAge=T.reviveStart-.1;
   drawFinalZaahenCinematic(ctx,f,22.5,1300,100,960,720);
   assert.deepEqual(images,['/assets/zaahen/idle.webp']);
   images.length=0;f.enemy.dead=false;f.sceneAge=T.farewellEnd+(T.dissolve-T.farewellEnd)*.6;drawFinalZaahenCinematic(ctx,f,22,1300,100,960,720);assert.deepEqual(images,['/assets/xinzhao/dissolve.webp']);
   images.length=0;f.sceneAge=T.dissolve+.5;drawFinalZaahenCinematic(ctx,f,23,1300,100,960,720);assert.deepEqual(images,['/assets/zaahen/vfx/summon.webp']);
  }finally{globalThis.Image=prev;}
});

test('camera shows airborne Zaahen and Atakhan contact together on compact and wide viewports',()=>{
 const s=sampleFinalZaahenCinematic((T.apex+T.descend)/2,points);
 for(const h of [368,480,720]){
  const y=finalZaahenCameraY(s,h,960);
  assert.ok(s.bossFootY-y<=h-18+1e-6);
  assert.ok(s.footY-120-y>=12-1e-6);
 }
});

test('cinematic stages boss separately from player and Xin and uses only Yunara source frames 5–8',()=>{
 for(const [xin,player] of [[1200,1200],[1360,1450],[1700,1900],[2140,2140],[1700,1700]]){
  const stage=finalZaahenStagingPositions(xin,player,{left:1200,right:2180},76);
  assert.ok(Math.abs(stage.bossX-xin)>=175);
  assert.ok(Math.abs(stage.bossX-player)>=175);
  assert.ok(stage.bossX>=1258&&stage.bossX<=2122);
 }
 for(let i=0;i<4;i++)assert.equal(yunaraGriefFrame(T.farewellEnd+(i+.5)*(T.dissolve-T.farewellEnd)/4),i);
 assert.equal(yunaraGriefFrame(T.summonEnd),3);
 const prev=globalThis.Image;
 class MockImage{complete=true;naturalWidth=1152;naturalHeight=288;src='';}
 globalThis.Image=MockImage as any;
 const images:{src:string;frame:number}[]=[];
 const ctx={globalAlpha:1,save(){},restore(){},scale(){},translate(){},drawImage(img:MockImage,x:number){images.push({src:img.src,frame:x});}} as any;
 try{
  const f={phase:'reveal',sceneAge:T.farewellEnd+(T.dissolve-T.farewellEnd)*.6,cinematicStage:{bossFromX:1600,bossToX:1812,yunaraX:1110},allies:{xinzhao:{x:1178,w:44,y:628,h:72}},enemy:{x:1812,w:76,y:604,h:96,hp:1000,dead:false}} as unknown as FinalAtakhanEncounter;
  drawFinalZaahenCinematic(ctx,f,20,1000,100,960,720);assert.equal(images[0].src,'/assets/yunara/grief.webp');assert.equal(images[0].frame,576);assert.equal(images[1].src,'/assets/xinzhao/dissolve.webp');
 }finally{globalThis.Image=prev;}
});

test('farewell shows both kneeling actors and alternating speaker labels before any dissolve',()=>{
 const prev=globalThis.Image;
 class MockImage{complete=true;naturalWidth=1152;naturalHeight=576;src='';}
 globalThis.Image=MockImage as any;
 const images:string[]=[],labels:string[]=[];
 const ctx={globalAlpha:1,save(){},restore(){},scale(){},translate(){},drawImage(img:MockImage){images.push(img.src)},measureText(s:string){return{width:s.length*7}},beginPath(){},roundRect(){},fill(){},stroke(){},fillText(s:string){labels.push(s)}} as any;
 try{
  const f={phase:'reveal',sceneAge:1,cinematicStage:{bossFromX:1600,bossToX:1812,yunaraX:1110},allies:{xinzhao:{x:1178,w:44,y:628,h:72}},enemy:{x:1812,w:76,y:604,h:96,hp:1000,dead:false}} as unknown as FinalAtakhanEncounter;
  for(const l of FINAL_FAREWELL_LINES){
   f.sceneAge=(l.from+l.to)/2;images.length=labels.length=0;
   drawFinalZaahenCinematic(ctx,f,1,1000,100,390,720);
   assert.deepEqual(images,['/assets/yunara/grief.webp','/assets/xinzhao/dissolve.webp']);
   assert.equal(labels[0],l.speaker==='yunara'?'YUNARA':'XIN ZHAO');
   assert.equal(labels.slice(1).join(' '),l.text);
  }
 }finally{globalThis.Image=prev;}
});

test('shared revival VFX plays all eight frames and the three living actors stand apart for dialogue',async()=>{
 const {reviveVfxFrame,drawReviveVfx,REVIVE_VFX_SRC,REVIVE_VFX_SECONDS}=await import('../src/game/systems/reviveVisual');
 for(let i=0;i<8;i++)assert.equal(reviveVfxFrame((i+.5)*REVIVE_VFX_SECONDS/8),i);
 assert.equal(reviveVfxFrame(-.001),undefined);assert.equal(reviveVfxFrame(REVIVE_VFX_SECONDS),undefined);
 const p={...points,playerX:1570,yunaraX:1100};
 assert.equal(sampleFinalZaahenCinematic(T.impact,p).reviveElapsed,undefined);
 assert.equal(sampleFinalZaahenCinematic(T.reviveStart,p).reviveElapsed,0);
 const peak=sampleFinalZaahenCinematic(T.revivePeak,p);
 assert.equal(peak.stage,'revive');assert.equal(peak.postPlayerX,1570);assert.equal(peak.focusX,1570);
 for(const line of FINAL_AFTER_LINES){
  const s=sampleFinalZaahenCinematic((line.to+line.from)/2,p);
  assert.equal(s.stage,'postTalk');assert.equal(s.dialogue,line.text);assert.equal(s.speaker,line.speaker);
  assert.ok(Math.abs(s.x-s.postPlayerX!)>=70);assert.ok(Math.abs(s.postYunaraX!-s.postPlayerX!)>=70);
  assert.ok(Math.abs(s.x-s.postYunaraX!)>=140);assert.equal(s.reviveElapsed,undefined);
 }
 const prev=globalThis.Image;
 class MockImage{complete=true;naturalWidth=1280;naturalHeight=640;src='';}
 globalThis.Image=MockImage as any;
 const frames:number[][]=[];
 const ctx={save(){},restore(){},translate(x:number,y:number){assert.equal(x,1570);assert.equal(y,700)},drawImage(img:MockImage,x:number,y:number,w:number,h:number){assert.equal(img.src,REVIVE_VFX_SRC);frames.push([x,y,w,h]);}} as any;
 try{for(let i=0;i<8;i++)drawReviveVfx(ctx,1570,700,(i+.5)*REVIVE_VFX_SECONDS/8);
  assert.deepEqual(frames,Array.from({length:8},(_,i)=>[i%4*320,Math.floor(i/4)*320,320,320]));
 }finally{globalThis.Image=prev;}
});

test('Yunara leaves the grief pose at summon and mobile subtitle labels the actual player champion',()=>{
 const prev=globalThis.Image;
 class MockImage{complete=true;naturalWidth=1152;naturalHeight=576;src='';}
 globalThis.Image=MockImage as any;
 const images:string[]=[],labels:string[]=[],bounds:number[][]=[];
 const ctx={globalAlpha:1,save(){},restore(){},scale(){},translate(){},drawImage(img:MockImage){images.push(img.src)},measureText(s:string){return{width:s.length*7}},beginPath(){},roundRect(...args:number[]){bounds.push(args)},fill(){},stroke(){},fillText(s:string){labels.push(s)}} as any;
 try{
  const f={phase:'reveal',sceneAge:T.dissolve+.1,cinematicStage:{bossFromX:1600,bossToX:1812,yunaraX:1110,playerX:1520},allies:{xinzhao:{x:1178,w:44,y:628,h:72}},enemy:{x:1812,w:76,y:604,h:96,hp:1000,dead:false}} as unknown as FinalAtakhanEncounter;
  drawFinalZaahenCinematic(ctx,f,20,1000,100,390,844,'irelia');assert.equal(images[0],'/assets/yunara/idle.webp');assert.ok(!images.includes('/assets/yunara/grief.webp'));
  f.sceneAge=(FINAL_AFTER_LINES[0].from+FINAL_AFTER_LINES[0].to)/2;
  drawFinalZaahenCinematic(ctx,f,20,1000,100,390,844,'irelia');
  assert.equal(labels[0],'IRELIA');assert.ok(bounds.at(-1)![1]>100+844*.65);
 }finally{globalThis.Image=prev;}
});
