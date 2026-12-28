import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {BAG_PAGE_SIZE,BAG_PAGE_COUNT,DEV_BAG_PAGE_COUNT,bagPageSlots,PlayerInventory,quickEquipmentAction,equipmentDropAction,outsideBagDropAction,touchDragMoved,bagPagination,MOBILE_BAG_PAGE_SIZE} from '../src/components/PlayerInventory';
import {IONIA_EQUIPMENT_CAPACITY,IONIA_GEAR_IDS,equipmentDisplaySlots,normalizeIoniaGearLoadout,equippedGearCount,equipIoniaGear,equippedGearIds,isIoniaGearEquipped,ownedGearCount} from '../src/game/systems/ioniaGear';
import type {HudSnapshot,PlayerSaveData} from '../src/game/types';

test('six equipment slots include boots and respect starter/T2 exclusivity without losing stored gear',()=>{
 const save={ioniaGear:Object.fromEntries(IONIA_GEAR_IDS.map(id=>[id,true]))} as PlayerSaveData;
 normalizeIoniaGearLoadout(save);
 assert.equal(IONIA_EQUIPMENT_CAPACITY,6);
 assert.equal(equipmentDisplaySlots(save.ioniaGear).length,6);
 assert.equal(equippedGearCount(save.ioniaGear),6);
 assert.equal(Object.values(save.ioniaGearStored??{}).filter(Boolean).length,IONIA_GEAR_IDS.length-6);
 const before=equippedGearCount(save.ioniaGear);
 equipIoniaGear(save,'bootsSilver');assert.equal(equippedGearCount(save.ioniaGear),before);
 assert.equal(save.ioniaGear?.bootsSilver,true);assert.equal(save.ioniaGearStored?.boots,true);
});

test('bag has exactly two distinct 64-slot pages with no overlap and pads empty cells',()=>{
 const input=Array.from({length:128},(_,i)=>i+1);
 assert.equal(BAG_PAGE_SIZE,64);assert.equal(BAG_PAGE_COUNT,2);
 assert.deepEqual(bagPageSlots(input,0),input.slice(0,64));
 assert.deepEqual(bagPageSlots(input,1),input.slice(64));
 assert.equal(bagPageSlots(['hp'],0).length,64);
 assert.equal(bagPageSlots(['hp'],1).filter(Boolean).length,0);
});

test('inventory markup shows six equipment squares, 64 bag squares, two page buttons and all owned types',()=>{
 const hud={gold:99,level:10,champion:'yasuo',hpPotions:99,manaPotions:99,trialCards:1,firstPotionGranted:true,hpPotionHealPercent:8,manaPotionHealPercent:10,ioniaGear:{doran:true,bootsSilver:true,scythe:true},ioniaGearStored:Object.fromEntries(IONIA_GEAR_IDS.filter(i=>!['doran','bootsSilver','scythe'].includes(i)).map(id=>[id,true]))} as unknown as HudSnapshot;
 const html=renderToStaticMarkup(createElement(PlayerInventory,{hud,left:null}));
 assert.equal((html.match(/data-equipment-slot=/g)||[]).length,6);
 assert.equal((html.match(/data-bag-slot=/g)||[]).length,64);
 assert.equal((html.match(/data-bag-page=/g)||[]).length,2);
 assert.match(html,/data-equipment-count=""[^>]*>3\/6/);
 assert.match(html,/Giày Bạc, đang trang bị/);
 assert.match(html,/Giày Bất Tử/);
 assert.match(html,/Bình máu Poro/);
});

test('bag double-click equips and equipped double-click unequips one item; consumables stay unchanged',()=>{
 assert.equal(quickEquipmentAction('oldBook',false),'equip');
 assert.equal(quickEquipmentAction('oldBook',true),'unequip');
 assert.equal(quickEquipmentAction('doran',true),'unequip');
 assert.equal(quickEquipmentAction('hp',false),undefined);
 const hud={gold:50,level:20,champion:'yasuo',hpPotions:3,manaPotions:0,hpPotionHealPercent:8,ioniaGear:{oldBook:2},ioniaGearStored:{oldBook:3}} as unknown as HudSnapshot;
 const html=renderToStaticMarkup(createElement(PlayerInventory,{hud,left:null}));
 assert.equal((html.match(/data-quick-action="unequip"/g)||[]).length,2);
 assert.equal((html.match(/data-quick-action="equip"/g)||[]).length,1);
});

test('gear drag and drop respects reserved boots, unique groups and inventory',()=>{
 const hud={level:20,ioniaGear:{boots:true,doran:true},ioniaGearStored:{bootsSilver:true,longSword:2,doranBlade:true,eclipse:true}} as const;
 assert.equal(equipmentDropAction(hud,{id:'longSword',source:'bag'},'equip'), 'equip');
 assert.equal(equipmentDropAction(hud,{id:'longSword',source:'bag'},'equip','boots'),undefined);
 assert.equal(equipmentDropAction(hud,{id:'bootsSilver',source:'bag'},'equip','boots'),'equip');
 assert.equal(equipmentDropAction(hud,{id:'bootsSilver',source:'bag'},'equip'),undefined);
 assert.equal(equipmentDropAction(hud,{id:'doranBlade',source:'bag'},'equip','starter'),'equip');
 assert.equal(equipmentDropAction(hud,{id:'eclipse',source:'bag'},'equip','starter'),undefined);
 assert.equal(equipmentDropAction(hud,{id:'doran',source:'equip'},'bag'),'unequip');
 assert.equal(equipmentDropAction(hud,{id:'doran',source:'bag'},'equip'),undefined);
 assert.equal(equipmentDropAction({...hud,level:10},{id:'eclipse',source:'bag'},'equip'),undefined);
});

test('drop outside inventory drops one stored gear or potion, not reserved card or equipped gear',()=>{
 const hud={ioniaGearStored:{longSword:3,eclipse:true},hpPotions:2,manaPotions:0};
 assert.equal(outsideBagDropAction(hud,{id:'longSword',source:'bag'}),'drop');
 assert.equal(outsideBagDropAction(hud,{id:'hp',source:'bag'}),'drop');
 assert.equal(outsideBagDropAction(hud,{id:'eclipse',source:'equip'}),undefined);
 assert.equal(outsideBagDropAction(hud,{id:'trial',source:'bag'}),undefined);
 assert.equal(outsideBagDropAction(hud,{id:'mp',source:'bag'}),undefined);
});

test('Dev bag has 4 pages, campaign 2',()=>{
 const items=Array.from({length:256},(_,i)=>i+1);
 assert.equal(DEV_BAG_PAGE_COUNT,4);assert.deepEqual(bagPageSlots(items,3,4),items.slice(192,256));
 const hud={gold:0,level:30,champion:'yasuo',hpPotions:1,isDevMode:true} as HudSnapshot;
 const html=renderToStaticMarkup(createElement(PlayerInventory,{hud,left:null}));assert.equal((html.match(/data-bag-page=/g)||[]).length,4);assert.match(html,/1\/256/);
});

test('Inventory help is compact and does not expose a discard button',()=>{
 const hud={gold:0,level:30,champion:'yasuo',hpPotions:1,ioniaGearStored:{doran:true}} as HudSnapshot;
 const html=renderToStaticMarkup(createElement(PlayerInventory,{hud,left:null}));
 assert.match(html,/data-bag-help=""/);assert.match(html,/aria-label="Hướng dẫn sử dụng ba lô"/);assert.doesNotMatch(html,/>Vứt ra đất<\/button>/);
});

test('mobile inventory has 32 visible slots and arrow pagination for touch portrait and landscape',()=>{
 const hud={gold:0,level:30,champion:'yasuo',hpPotions:1,isDevMode:true,ioniaGearStored:{oldBook:6}} as HudSnapshot;
 const previous=globalThis.window;
 try{for(const width of [390,844]){Object.assign(globalThis,{window:{innerWidth:width,matchMedia:()=>({matches:true})}});
 const html=renderToStaticMarkup(createElement(PlayerInventory,{hud,left:null}));
 assert.match(html,/data-mobile-bag-tab="bag" aria-pressed="true"/);
 assert.match(html,/data-mobile-bag-tab="stats" aria-pressed="false"/);
 assert.match(html,/data-mobile-bag-tab="skills" aria-pressed="false"/);
 assert.match(html,/data-mobile-item-detail="" class="hidden md:hidden"/);
 assert.equal((html.match(/data-bag-slot=/g)||[]).length,32);
 assert.match(html,/data-bag-prev="" disabled=""/);assert.match(html,/data-bag-next=""/);assert.match(html,/>1\/8<\/span>/);assert.doesNotMatch(html,/data-bag-page=/);
 assert.doesNotMatch(html,/data-touch-discard/);
 assert.match(html,/touch-none/);
 const campaign=renderToStaticMarkup(createElement(PlayerInventory,{hud:{...hud,isDevMode:false},left:null}));assert.match(campaign,/>1\/4<\/span>/);assert.match(campaign,/2\/128/);
 }}finally{Object.assign(globalThis,{window:previous});}
});
test('touch drag requires a deliberate movement rather than a tap',()=>{
 assert.equal(touchDragMoved(100,100,102,104),false);
 assert.equal(touchDragMoved(100,100,106,108),true);
 assert.equal(touchDragMoved(100,100,85,100),true);
});

test('mobile pages reach every slot; rotation preserves the current item range and total capacity',()=>{
 for(const dev of [false,true]){
  const capacity=dev?256:128,items=Array.from({length:capacity},(_,i)=>i+1);
  const layout=bagPagination(dev,true,0);assert.equal(layout.pageSize,MOBILE_BAG_PAGE_SIZE);assert.equal(layout.pageCount,capacity/32);
  const all=Array.from({length:layout.pageCount},(_,i)=>bagPageSlots(items,i,layout.pageCount,layout.pageSize)).flat();
  assert.deepEqual(all,items);assert.equal(bagPagination(dev,false,96).activePage,1);assert.equal(bagPagination(dev,true,96).activePage,3);
  assert.equal(bagPagination(dev,true,999).activePage,layout.pageCount-1);
 }
});

import {changePracticeGear,legalPracticeGear} from '../src/game/systems/practiceMode';
test('one Arcane and one Hextech are independent unique groups, including old saves and practice',()=>{
 const saved={ioniaGear:{arcaneHand:true,arcaneOri:true,hextechGunblade:true,hextechGlp:true},ioniaGearStored:{}} as PlayerSaveData;
 normalizeIoniaGearLoadout(saved);
 assert.deepEqual(equippedGearIds(saved.ioniaGear),['arcaneHand','hextechGunblade']);
 for(const id of ['arcaneHand','arcaneOri','hextechGunblade','hextechGlp'] as const)assert.equal(ownedGearCount(saved,id),1);
 assert.equal(saved.ioniaGearStored?.arcaneOri,true);assert.equal(saved.ioniaGearStored?.hextechGlp,true);
 assert.equal(equipIoniaGear(saved,'arcaneOri'),'arcaneHand');assert.equal(equipIoniaGear(saved,'hextechGlp'),'hextechGunblade');
 assert.deepEqual(equippedGearIds(saved.ioniaGear),['arcaneOri','hextechGlp']);
 assert.equal(isIoniaGearEquipped(saved.ioniaGear,'arcaneHand'),false);
 let gear=legalPracticeGear({arcaneHand:true,arcaneOri:true,hextechRevolver:true,hextechAlternator:true},30);
 assert.deepEqual(equippedGearIds(gear),['arcaneHand','hextechRevolver']);
 gear=changePracticeGear(gear,'arcaneOri',30);gear=changePracticeGear(gear,'hextechAlternator',30);
 assert.deepEqual(equippedGearIds(gear),['arcaneOri','hextechAlternator']);
});
