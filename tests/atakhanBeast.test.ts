import assert from 'node:assert/strict';
import {test} from 'node:test';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {beginAtakhanAttack,updateAtakhanCombat,chooseAtakhanMove,ATAKHAN_ENERGY,ATAKHAN_RINGS,atakhanRingRadius,atakhanRingZones,atakhanBeastBase} from '../src/game/systems/atakhanCombat';
import {applyAtakhanRend,atakhanRendStacks,atakhanRendRemaining,atakhanRendDefense} from '../src/game/systems/atakhanRend';
import {updateProjectiles} from '../src/game/systems/projectiles';
import {damagePlayer} from '../src/game/systems/combat';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
const noop=()=>{};
function withBeast(run:(e:any,s:any,b:any)=>void){
 const old={window:globalThis.window,Image:globalThis.Image,localStorage:globalThis.localStorage},muted=soundFX.isMuted(),storage=new Map<string,string>();
 Object.assign(globalThis,{window:{innerWidth:844,innerHeight:390,addEventListener:noop,removeEventListener:noop},Image:class{},localStorage:{getItem:(k:string)=>storage.get(k)??null,setItem:(k:string,v:string)=>storage.set(k,v),removeItem:(k:string)=>storage.delete(k)}});
 soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:844,clientHeight:390,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{
  e.startDevMode();e.selectDevUnit('boss_azakana');e.setDevPanelOpen(false);e.setDevConfig({enemyAiActive:true,godMode:false,level:16});
  const s=e.state,b=s.enemies.find((x:any)=>x.kind==='boss_azakana');assert.ok(b);
  b.x=620-b.w/2;b.y=700-b.h;b.vx=0;b.onGround=true;b.attackCooldown=0;b.bossEngaged=true;
  s.enemies=[b];s.player.hp=s.player.maxHp=4000;s.player.passiveCd=99;s.player.invulnTimer=0;
  position(s,800);run(e,s,b);
 }finally{e.destroy();soundFX.setMuted(muted);Object.assign(globalThis,old);}
}
function position(s:any,x:number,y=700){Object.assign(s.player,{x:x-s.player.w/2,y:y-s.player.h,vx:0,vy:0,onGround:true});}
function advance(e:any,seconds:number){for(let i=0;i<Math.ceil(seconds*60);i++)e.update(1/60);}
test('Dev beast AI uses energy then the new ring, four fixed-direction shots at .4375s intervals, no homing or duplicate pulse',()=>withBeast((_e,s,b)=>{
 const target={kind:'player' as const,x:940,y:s.player.y+s.player.h/2,bottomY:700,dist:320};
 assert.equal(chooseAtakhanMove(s,b,target),'energy');
 beginAtakhanAttack(s,b,'energy',target);const a=b.atakhanAction;
 assert.equal(a.beast,true);assert.equal(a.windup,.5);assert.equal(a.channelDuration,1.75);
 updateAtakhanCombat(s,b,.49);assert.equal(s.projectiles.length,0);
 updateAtakhanCombat(s,b,.011);assert.equal(s.projectiles.length,1);
 for(let i=1;i<4;i++){
  updateAtakhanCombat(s,b,.4375);assert.equal(s.projectiles.length,i+1);assert.equal(a.pulseIndex,i+1);
 }
 assert.deepEqual(s.projectiles.map((p:any)=>p.atakhanEnergyIndex),[0,1,2,3]);
 for(const p of s.projectiles){assert.equal(p.atakhanEnergyShot,true);assert.equal(p.homing,undefined);assert.ok(Math.abs(Math.hypot(p.vx,p.vy)*p.life-ATAKHAN_ENERGY.range)<1e-6);assert.ok(Math.abs(Math.atan2(p.vy,p.vx)-a.angle)<1e-6);}
 updateAtakhanCombat(s,b,.2);assert.equal(s.projectiles.length,4);
 assert.equal(chooseAtakhanMove(s,b,target),'rings');
}));
test('actual energy projectile collision adds +5 and current-HP magic damage; Wind Wall prevents both',()=>withBeast((e,s,b)=>{
 position(s,880);const hp=s.player.hp;
 beginAtakhanAttack(s,b,'energy');advance(e,.95);
 assert.ok(s.player.hp<hp);assert.equal(atakhanRendStacks(s.player,s.time),5);
 // reset local attack state and shield the ballistic path
 b.atakhanAction=undefined;s.projectiles=[];s.player.atakhanRend=undefined;s.player.hp=hp;s.player.invulnTimer=0;
 beginAtakhanAttack(s,b,'energy');s.windWalls=[{x:735,y:530,w:40,h:210,life:3,maxLife:3,facing:1}];
 updateAtakhanCombat(s,b,.501);assert.equal(s.projectiles.length,1);
 for(let i=0;i<35;i++)updateProjectiles(s,1/60);
 assert.equal(s.projectiles.length,0);assert.equal(s.player.hp,hp);assert.equal(atakhanRendStacks(s.player,s.time),0);
}));
test('eight annulus edge pulses 420→105, clear center/jump, one actual hit and +5 per distinct ring, independent cooldown',()=>withBeast((_e,s,b)=>{
 assert.equal(atakhanRingRadius(0),420);assert.equal(atakhanRingRadius(7),105);assert.equal(atakhanRingZones(620,700,0)[1].w,70);
 position(s,620);beginAtakhanAttack(s,b,'rings');let a=b.atakhanAction;
 assert.equal(a.nextPulseAt,.5);assert.equal(a.ringRadius,420);assert.equal(b.atakhanRingsReadyAt,s.time+7.5);
 const hp=s.player.hp;
 updateAtakhanCombat(s,b,.51);assert.equal(s.player.hp,hp,'safe inner circle');
 position(s,620+atakhanRingRadius(1),550);updateAtakhanCombat(s,b,.34375);assert.equal(s.player.hp,hp,'airborne above locked ground band');
 // New complete cast; stand exactly on every current band, no repeated-hit
 // duplication from left/right or high-dt update.
 s.player.hp=s.player.maxHp=100000;s.player.invulnTimer=0;beginAtakhanAttack(s,b,'rings');a=b.atakhanAction;
 for(let i=0;i<8;i++){
   position(s,a.originX+atakhanRingRadius(i));const before=s.player.hp;
   updateAtakhanCombat(s,b,i===0?.501:.34375);
   assert.ok(s.player.hp<before,'pulse '+i);assert.equal(a.pulseIndex,i+1);
   assert.equal(atakhanRendStacks(s.player,s.time),(i+1)*5);
 }
 const end=s.player.hp;updateAtakhanCombat(s,b,.1);assert.equal(s.player.hp,end);
 assert.equal(a.resolved,true);
 assert.notEqual(chooseAtakhanMove(s,b,{kind:'player',x:950,y:650,bottomY:700,dist:330}),'rings','7.5s cooldown');
}));
test('claw current HP damage, aura +1 every 2s, max50 and 4s refresh; HUD shows true resistance shred and damage uses it',()=>withBeast((e,s,b)=>{
 position(s,700);const hp=s.player.hp;
 beginAtakhanAttack(s,b,'cleave');updateAtakhanCombat(s,b,.71);
 assert.ok(s.player.hp<hp);assert.equal(atakhanRendStacks(s.player,s.time),1);
 s.player.atakhanRend=undefined;b.atakhanAction=undefined;b.atakhanAuraTicks=undefined;b.attackCooldown=999;
 advance(e,2.1);assert.equal(atakhanRendStacks(s.player,s.time),1);
 advance(e,2);assert.equal(atakhanRendStacks(s.player,s.time),2);
 const initial=buildHudSnapshot(s);applyAtakhanRend(s.player,s.time,100);assert.equal(atakhanRendStacks(s.player,s.time),50);assert.equal(atakhanRendRemaining(s.player,s.time),4);
 const hud=buildHudSnapshot(s);assert.equal(hud.atakhanRendStacks,50);assert.equal(hud.armor,Math.max(0,initial.armor-48));assert.equal(hud.magicResist,Math.max(0,initial.magicResist-48));
 s.player.invulnTimer=0;const hurt=damagePlayer(s,200,'skill','test','normal','physical',false,false,undefined,true);
 s.player.atakhanRend=undefined;s.player.invulnTimer=0;const normal=damagePlayer(s,200,'skill','test','normal','physical',false,false,undefined,true);
 assert.ok(hurt!>normal!);
 applyAtakhanRend(s.player,s.time,10);position(s,2200);advance(e,4.2);assert.equal(atakhanRendStacks(s.player,s.time),0);
 assert.equal(atakhanRendDefense(20,s.player,s.time),20);
 assert.equal(atakhanBeastBase(1,'energy'),25.5);assert.equal(atakhanBeastBase(18,'energy'),68);
 assert.equal(atakhanBeastBase(1,'rings'),60);assert.equal(atakhanBeastBase(18,'rings'),160);
}));
