import {test} from 'node:test';
import assert from 'node:assert/strict';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS,getChampionMoveSpeed} from '../src/game/worldData';
import {gearCount,getGearCraftPlan,ioniaGearBonus} from '../src/game/systems/ioniaGear';
import {shopSellPrice} from '../src/game/systems/shopResale';
import {damageEnemy,damageDevBotPlayer} from '../src/game/systems/combat';
import {botMoveSpeed} from '../src/game/systems/devBotGear';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
import {phageBonusSpeed,tickPhageRage,triggerPhageRage} from '../src/game/systems/phage';
import {hasStatusEffect} from '../src/components/GameHud';

function withEngine(run:(e:any,s:any)=>void){
 const before={window:globalThis.window,Image:globalThis.Image},muted=soundFX.isMuted(),noop=()=>{};
 Object.assign(globalThis,{window:{innerWidth:1280,innerHeight:720,addEventListener:noop,removeEventListener:noop,matchMedia:()=>({matches:false})},Image:class{}});soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:1280,clientHeight:720,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{e.startDevMode();run(e,e.state);}finally{e.destroy();soundFX.setMuted(muted);Object.assign(globalThis,before);}
}
import {cleaverStacks,cleaverReducedArmor,cleaverShredRemaining} from '../src/game/systems/blackCleaver';
import {skillHaste} from '../src/game/systems/bootEffects';
import {computeOutgoingDamage,computeIncomingDamage} from '../src/game/systems/damageMath';
import {computePlayerDefense} from '../src/game/systems/combat';

test('Rìu Đen consumes Phage + Hỏa Ngọc + pickaxe atomically and costs 1100 gold in fee',()=>withEngine((e,s)=>{
 s.save.level=20;s.save.gold=1099;s.save.ioniaGear={phage:true,kindlegem:1};s.save.ioniaGearStored={pickaxe:1};s.enemies=[];s.dev.panelOpen=false;s.dev.enemyAiActive=false;
 const npc=REGIONS.ionia_village.npcs.find(n=>n.id==='merchant_irelia')!;
 Object.assign(s.player,{x:npc.x-s.player.w/2,y:npc.y-s.player.h,onGround:true});
 assert.equal(getGearCraftPlan('blackCleaver',s.save)?.gold,1100);
 assert.equal(e.buyIoniaGear('blackCleaver').ok,false);assert.equal(gearCount(s.save.ioniaGear,'phage'),1);
 s.save.gold=1100;assert.equal(e.buyIoniaGear('blackCleaver').ok,true);assert.equal(s.save.gold,0);
 for(const k of ['phage','kindlegem','pickaxe'] as const){assert.equal(gearCount(s.save.ioniaGear,k),0);assert.equal(gearCount(s.save.ioniaGearStored,k),0);}
 assert.equal(gearCount(s.save.ioniaGear,'blackCleaver'),1);assert.equal(ioniaGearBonus(s.save.ioniaGear).attack,50);assert.equal(ioniaGearBonus(s.save.ioniaGear).maxHp,450);assert.equal(skillHaste(s.save.ioniaGear),15);
 assert.equal(shopSellPrice('blackCleaver'),1666);assert.equal(getGearCraftPlan('blackCleaver',{ioniaGear:{},ioniaGearStored:{}} as any)?.gold,5000);
}));
test('real physical damage from player and bot shreds target armor; cap, expiration, magic and reset',()=>withEngine((e,s)=>{
 e.selectDevUnit('yasuo_bot');s.dev.panelOpen=false;s.dev.enemyAiActive=true;s.dev.godMode=false;s.dev.noCooldown=false;
 const p=s.player,b=s.enemies.find((x:any)=>x.bot);assert.ok(b);
 s.save.ioniaGear={blackCleaver:true};b.bot.devGear.gear={blackCleaver:true};
 p.hp=p.maxHp=10000;b.hp=b.maxHp=10000;p.invulnTimer=0;b.bot.shield=0;b.armor=100;
 const time=s.time,botBase=botMoveSpeed(b);
 const phys=()=>damageEnemy(s,b,100,false,false,'Q','skill','physical',undefined,false,{allowRandomCrit:false});
 const magic=()=>damageEnemy(s,b,100,false,false,'Q','skill','magic',undefined,false,{allowRandomCrit:false});
 const magicBefore=magic();assert.equal(cleaverStacks(b,time),0);assert.equal(phageBonusSpeed(p,s.save.ioniaGear),0);
 const first=phys();assert.equal(cleaverStacks(b,time),1);assert.equal(phageBonusSpeed(p,s.save.ioniaGear),15);
 const second=phys();assert.ok(second>first);assert.equal(cleaverStacks(b,time),2);
 for(let i=0;i<5;i++)phys();assert.equal(cleaverStacks(b,time),5);
 assert.equal(cleaverReducedArmor(100,b,time),70);assert.equal(magic(),magicBefore);
 assert.equal(buildHudSnapshot(s).activeBoss?.cleaverShredStacks,5);
 p.invulnTimer=0;damageDevBotPlayer(s,b,100,'skill','Bot Q','normal','physical',false,true);
 assert.equal(cleaverStacks(p,time),1);assert.equal(botMoveSpeed(b),botBase+15);
 const hud=buildHudSnapshot(s);assert.equal(hud.cleaverShredStacks,1);assert.ok(hud.armor<computePlayerDefense(s.save.level,'physical',s.getChampion()));
 s.time=time+5;phys();assert.equal(cleaverShredRemaining(b,s.time),6);s.time=time+11;assert.equal(cleaverStacks(b,s.time),0);assert.equal(cleaverReducedArmor(100,b,s.time),100);
 e.resetDevPlayerState();assert.equal(p.cleaverHasteRemaining,0);assert.equal(b.cleaverShred,undefined);
}));
