import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {GameModals} from '../src/components/GameModals';
import {REST_HUBS,REST_NPC_SLOTS} from '../src/game/campaign/restHubs';
import {YasuoGameEngine} from '../src/game/engine';
import {soundFX} from '../src/game/audio';
import {REGIONS} from '../src/game/worldData';
import {IONIA_GEAR,IONIA_GEAR_IDS,isIoniaGearActive,ownedGearCount,type IoniaGear} from '../src/game/systems/ioniaGear';
import {regionalShopGear,isGearSoldAt,gearShopRegion} from '../src/game/systems/regionalShopStock';
import {buyIoniaGear,buyPotion,sellShopItem} from '../src/game/systems/quests';
import {buildHudSnapshot} from '../src/game/systems/hudSnapshot';
import {getExpToNext} from '../src/game/systems/experienceCurve';
import type {RegionId,NpcId} from '../src/game/types';

const roles=REST_NPC_SLOTS.slice(0,4);
const modals=['NPC_HAYUN','NPC_MERCHANT','NPC_SHEN','NPC_IRELIA'] as const;
const allHubs=['ionia_village',...REST_HUBS.map(h=>h.id)] as const;
test('every active equipment item has exactly one regional vendor and all existing equipment stays in Ionia',()=>{
 const stock=allHubs.flatMap(region=>roles.flatMap(npc=>regionalShopGear(region,npc).map(id=>({region,npc,id}))));
 const active=IONIA_GEAR_IDS.filter(isIoniaGearActive);
 assert.deepEqual(stock.map(s=>s.id).sort(),active.slice().sort());
 assert.equal(new Set(stock.map(s=>s.id)).size,stock.length);
 for(const {region,npc,id} of stock){
  assert.equal(region,id.startsWith('hextech')?'rest_piltover':id.startsWith('arcane')?'rest_zaun':id==='ruinedKing'?'rest_isles':'ionia_village');assert.equal(gearShopRegion(id),region);assert.equal(npc,IONIA_GEAR[id].merchant);
  assert.equal(isGearSoldAt(region,npc,id),true);
  assert.equal(isGearSoldAt('ionia_forest',npc,id),false);
  for(const hub of REST_HUBS)assert.equal(isGearSoldAt(hub.id,npc,id),hub.id===region);
 }
 assert.equal(isGearSoldAt('ionia_village','merchant_irelia','eclipse'),false);
});
test('real shop UI has only local gear, regional potion merchants retain HP/MP, empty shops show buy and resale tabs',()=>{
 const hud={gold:9999,level:250,champion:'karma',hpPotions:3,manaPotions:2,firstPotionGranted:true,hpPotionHealPercent:8,resource:{kind:'mana',current:100,max:100},ioniaGear:{oldBook:1},ioniaGearStored:{}};
 for(const region of allHubs)for(const [i,modal] of modals.entries()){
  if(!REGIONS[region].npcs.some(n=>n.id===roles[i]))continue;
  const actual=renderToStaticMarkup(createElement(GameModals,{hud:{...hud,regionId:region},gameState:'PLAYING',activeModal:modal} as any));
  const ids=[...actual.matchAll(/data-shop-item="([^"]+)"/g)].map(m=>m[1]);
  const stock=regionalShopGear(region,roles[i]),special=stock.filter(id=>id.startsWith('hextech')||id.startsWith('arcane'));
  const expected=[...special,...(i===1?['hp','mp']:[]),...stock.filter(id=>!special.includes(id))];
  assert.deepEqual(ids,expected,region+' '+modal);
  for(const id of special)assert.match(actual,new RegExp('data-shop-item="'+id+'"[^>]*data-shop-currency="'+(id.startsWith('hextech')?'Lõi Hextech':'Arcane Orb')+'"'));
  assert.match(actual,/Bán \(/);
  if(!ids.length)assert.match(actual,/Hiện không có vật phẩm đang bán/);
  const npc=REGIONS[region].npcs.find(n=>n.id===roles[i])!;
  assert.ok(actual.includes(npc.name),region+' correct local NPC');
 }
});
test('engine refuses all former Ionia item purchases in regional camps without charging or consuming owned components; potions and resale still work',()=>{
 const oldWin=globalThis.window,oldImage=globalThis.Image,oldStorage=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),mute=soundFX.isMuted(),noop=()=>{};
 const data=new Map<string,string>();
 Object.assign(globalThis,{window:{innerWidth:844,innerHeight:390,addEventListener:noop,removeEventListener:noop},Image:class{}});
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v),removeItem:(k:string)=>data.delete(k)}});
 soundFX.setMuted(true);
 const e:any=new YasuoGameEngine({clientWidth:844,clientHeight:390,getContext:()=>({setTransform:noop})} as any,{onHudUpdate:noop,onGameStateChange:noop,onOpenNpc:noop,onToggleMap:noop,onToggleBag:noop});
 try{
  e.startNewGame();const s=e.state;
  Object.assign(s.save,{level:250,expToNext:getExpToNext(250),gold:100000,firstPotionGranted:true,campaignChampion:'karma'});
  s.recalcPlayerStats(true);
  const move=(region:RegionId,npc:NpcId)=>{
   if(s.save.currentRegion!==region)e.loadRegion(region);
   const n=REGIONS[region].npcs.find(n=>n.id===npc)!;
   Object.assign(s.player,{x:n.x-s.player.w/2,y:n.y-s.player.h,vx:0,vy:0,onGround:true});
  };
  move('ionia_village','merchant_arelia');assert.equal(buyIoniaGear(s,'oldBook').ok,true);
  move('ionia_village','merchant_irelia');assert.equal(buyIoniaGear(s,'dagger').ok,true);
  const ownedBefore=JSON.stringify([s.save.ioniaGear,s.save.ioniaGearStored]);
  const goldBefore=s.save.gold;
  for(const hub of REST_HUBS){
   for(const [npc,gear] of [['merchant_hayun','boots'],['merchant_arelia','demonBook'],['merchant_shen','thornmail'],['merchant_irelia','recurveBow']] as const){
    if(!REGIONS[hub.id].npcs.some(n=>n.id===npc))continue;
    move(hub.id,npc);
    const result=buyIoniaGear(s,gear);assert.equal(result.ok,false);assert.match(result.message,/Làng Cổ Ionia/);
    assert.equal(s.save.gold,goldBefore);
    assert.equal(JSON.stringify([s.save.ioniaGear,s.save.ioniaGearStored]),ownedBefore);
   }
  }
  move('rest_noxus','merchant_arelia');
  assert.equal(buyPotion(s,'hp').ok,true);
  assert.equal(buyPotion(s,'mp').ok,true);
  assert.equal(sellShopItem(s,'oldBook',1).ok,true);
  assert.equal(ownedGearCount(s.save,'oldBook'),0);assert.equal(ownedGearCount(s.save,'dagger'),1);
  assert.equal(buildHudSnapshot(s).regionId,'rest_noxus');
  move('ionia_village','merchant_irelia');
  assert.equal(buyIoniaGear(s,'recurveBow').ok,true,'return to Ionia and craft using existing dagger');
  assert.equal(ownedGearCount(s.save,'dagger'),0);assert.equal(ownedGearCount(s.save,'recurveBow'),1);
 }finally{
  e.destroy();soundFX.setMuted(mute);Object.assign(globalThis,{window:oldWin,Image:oldImage});
  if(oldStorage)Object.defineProperty(globalThis,'localStorage',oldStorage);else delete (globalThis as any).localStorage;
 }
});
