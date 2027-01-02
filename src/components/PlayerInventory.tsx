import {HEXTECH_CORE_ICON,HEXTECH_ANOMALY_ICON,HEXTECH_ANOMALY_COST_LABEL,showHextechWallet} from '../game/campaign/piltoverHextech';
import {STARDUST_ICON,TARGON_STARDUST_REQUIRED} from '../game/campaign/targonStardust';
import {isTargonRegion} from '../game/campaign/targon';
import { itemPotionTier, PotionTierFrame, hasPotionTierFrame } from './PotionTierFrame';
import {ItemTooltip,ItemDescription,describeItem,itemPriceLabel,itemLevelLabel} from './ItemTooltip';
import {listShopSales} from '../game/systems/shopResale';
import { TRIAL_ITEM_ICON, AVAILABLE_TRIAL_CHAMPIONS, isChampionTransformLocation, type TrialChampion } from '../game/systems/championTrial';
import { useEffect,useRef,useState,type DragEvent,type PointerEvent as ReactPointerEvent } from 'react';
import {createPortal} from 'react-dom';
import {useShowTouchControls} from './MobileControls';
import type { HudSnapshot } from '../game/types';
import { BAG_ITEM_LABELS,MANA_POTION_ICON_SRC,isGear,itemRarity,itemBorderClass,type BagAction,type BagItemId } from '../game/systems/bagItems';
import { IONIA_GEAR, isStackableGear,gearCount,canEquipIoniaGear, IONIA_GEAR_IDS, IONIA_EQUIPMENT_CAPACITY, equipmentDisplaySlots, equippedGearCount,getQuickItemSlots,QUICK_ITEM_CAPACITY, IONIA_GEAR_SLOT_LABELS, equippedGearInSlot, isIoniaGearEquipped, getIoniaGearIcon,type IoniaGear,type IoniaGearSlot } from '../game/systems/ioniaGear';
import { PORO_POTION_ICON_SRC,CHAMPION_NAMES,CHAMPION_PORTRAITS } from '../game/worldData';

export type BagItemAction = (item:BagItemId,action:BagAction,index?:number)=>{ok:boolean;message:string};
const icons:Record<BagItemId,string>={hp:PORO_POTION_ICON_SRC,mp:MANA_POTION_ICON_SRC,trial:TRIAL_ITEM_ICON,...Object.fromEntries(IONIA_GEAR_IDS.map(id=>[id,getIoniaGearIcon(id)])) as Record<import('../game/systems/ioniaGear').IoniaGear,string>};
const itemIds:BagItemId[]=['hp','mp','trial',...IONIA_GEAR_IDS];
export const BAG_PAGE_SIZE=64;
export const MOBILE_BAG_PAGE_SIZE=32;
export const BAG_PAGE_COUNT=2;
export const DEV_BAG_PAGE_COUNT=4;
export function bagPageSlots<T>(items:readonly T[],page:number,pageCount=BAG_PAGE_COUNT,pageSize=BAG_PAGE_SIZE):(T|undefined)[]{
  const normalized=Math.max(0,Math.min(pageCount-1,Math.floor(page)||0));
  return Array.from({length:pageSize},(_,i)=>items[normalized*pageSize+i]);
}
export function bagPagination(dev:boolean,mobile:boolean,offset:number){
 const capacity=BAG_PAGE_SIZE*(dev?DEV_BAG_PAGE_COUNT:BAG_PAGE_COUNT),pageSize=mobile?MOBILE_BAG_PAGE_SIZE:BAG_PAGE_SIZE,pageCount=capacity/pageSize;
 return {capacity,pageSize,pageCount,activePage:Math.max(0,Math.min(pageCount-1,Math.floor(offset/pageSize)))};
}
const SLOT_SIZE = 'block w-full aspect-square shrink-0';
const EQUIP_SLOT_SIZE='size-[min(9vw,38px)] md:size-9 shrink-0';
const button = 'min-h-9 rounded border border-slate-600 px-3 py-1 text-xs font-semibold text-slate-100 cursor-pointer hover:border-teal-400 focus-visible:ring-2 focus-visible:ring-teal-300 disabled:opacity-40 disabled:cursor-not-allowed';

export function quickEquipmentAction(id:BagItemId,equipped:boolean):BagAction|undefined{return id!=='trial'?(equipped?'unequip':'equip'):undefined;}

export type GearDrag={id:BagItemId;source:'bag'|'equip';index?:number};
export function outsideBagDropAction(hud:Pick<HudSnapshot,'ioniaGearStored'|'hpPotions'|'manaPotions'>,drag:GearDrag):BagAction|undefined{
 if(drag.source!=='bag'||drag.id==='trial')return;
 const count=drag.id==='hp'?hud.hpPotions:drag.id==='mp'?hud.manaPotions??0:gearCount(hud.ioniaGearStored,drag.id);
 return count>0?'drop':undefined;
}
export function equipmentDropAction(hud:Pick<HudSnapshot,'ioniaGear'|'ioniaGearStored'|'level'|'quickSlots'>&Partial<Pick<HudSnapshot,'hpPotions'|'manaPotions'>>,drag:GearDrag,target:'bag'|'equip',slot?:IoniaGearSlot,index?:number):BagAction|undefined{
 const {id,source}=drag;
 const slots=getQuickItemSlots(hud);
 if(id==='hp'||id==='mp'){
  if(target==='bag')return source==='equip'&&slots.includes(id)?'unequip':undefined;
  if(source!=='bag'||slot==='boots'||!(id==='hp'?hud.hpPotions:hud.manaPotions))return;
  if(index!==undefined)return slots[index]===null||slots[index]===id?'equip':undefined;
  return slots.includes(id)||slots.includes(null)?'equip':undefined;
 }
 if(!isGear(id))return;
 if(target==='bag')return source==='equip'&&gearCount(hud.ioniaGear,id)>0?'unequip':undefined;
 if(source!=='bag'||gearCount(hud.ioniaGearStored,id)<=0||hud.level<IONIA_GEAR[id].minLevel||!canEquipIoniaGear(hud.ioniaGear,id,hud.quickSlots))return;
 const group=IONIA_GEAR[id].slot;
 if(group==='boots')return slot==='boots'?'equip':undefined;
 if(slot==='boots')return;
 if(index!==undefined&&slots[index]&&(!isGear(slots[index])||isStackableGear(id)||IONIA_GEAR[slots[index] as IoniaGear].slot!==group))return;
 if(slot===undefined||(!isStackableGear(id)&&slot===group))return 'equip';
}
function ItemSlot({id,count,selected,onSelect,onQuickAction,equipped=false,description,price,onDragStart,onDragEnd,onTouchDrag,potionTier=0,equipIndex}:{
  id:BagItemId;potionTier?:number;equipIndex?:number;count:number;selected:boolean;onSelect:()=>void;onQuickAction?:()=>void;equipped?:boolean;description:string;price?:string;onDragStart?:(event:DragEvent<HTMLButtonElement>,id:BagItemId)=>void;onDragEnd?:()=>void;onTouchDrag?:TouchDragHandlers;
}) {
  const pointer=useRef(''),lastTap=useRef(-Infinity),lastTouchAction=useRef(-Infinity);
  const quickAction=quickEquipmentAction(id,equipped);
  const suppressClick=useRef(false);
  return <ItemTooltip id={id} description={description} price={price} detail={quickAction?(equipped?"Đang trang bị · Nhấp đúp để gỡ":"Nhấp đúp để trang bị"):undefined}><button type="button"
    data-quick-action={quickAction} data-item-rarity={itemRarity(id)} draggable={Boolean(id!=='trial'&&onDragStart)}
    onDragStart={event=>{if(id!=='trial'&&onDragStart)onDragStart(event,id);else event.preventDefault();}} onDragEnd={onDragEnd}
    onContextMenu={e=>{if(pointer.current==='touch')e.preventDefault();}}
    onPointerDown={e=>{pointer.current=e.pointerType;suppressClick.current=false;if(e.pointerType==='touch'&&onTouchDrag&&id!=='trial')onTouchDrag.start(e,id,equipped?'equip':'bag',equipIndex);}}
    onPointerMove={e=>{if(e.pointerType==='touch'&&onTouchDrag?.move(e))suppressClick.current=true;}}
    onPointerUp={e=>{if(e.pointerType==='touch'&&onTouchDrag?.end(e))suppressClick.current=true;}}
    onPointerCancel={e=>{if(e.pointerType==='touch')onTouchDrag?.cancel(e);}} onLostPointerCapture={e=>{if(e.pointerType==='touch')onTouchDrag?.cancel(e);}}
    onClick={e=>{
      if(suppressClick.current){suppressClick.current=false;lastTap.current=-Infinity;return;}
      onSelect();
      if(onQuickAction&&pointer.current==='touch'&&e.detail>0){
        const now=performance.now();
        if(now-lastTap.current<=350){lastTap.current=-Infinity;lastTouchAction.current=now;onQuickAction();}
        else lastTap.current=now;
      }
    }}
    onDoubleClick={()=>{if(pointer.current!=='touch'&&onQuickAction&&performance.now()-lastTouchAction.current>400)onQuickAction();}}
    aria-pressed={selected}
    aria-label={BAG_ITEM_LABELS[id]+(equipped?', đang trang bị':'')}
    className={`relative ${equipped?EQUIP_SLOT_SIZE:SLOT_SIZE} touch-none select-none [-webkit-touch-callout:none] cursor-pointer rounded border p-0.5 focus-visible:ring-2 focus-visible:ring-teal-300 ${hasPotionTierFrame(potionTier)?'border-transparent':itemBorderClass(id)} ${selected?'ring-1 ring-teal-300 bg-amber-900/35':'bg-gradient-to-b from-[#202034] to-[#111726] hover:brightness-125'}`}>
    <img src={icons[id]} alt="" draggable={false} className="h-full w-full rounded-sm object-contain" />
    <PotionTierFrame tier={potionTier}/>
    {count>1 && <span className="absolute bottom-0 right-0 z-10 rounded bg-black/85 px-[2px] text-[9px] leading-none font-bold text-amber-100">{count}</span>}
    {equipped && <span aria-hidden="true" className="absolute left-0.5 top-0.5 size-1.5 rounded-full bg-teal-300" />}
  </button></ItemTooltip>;
}

type TouchDragHandlers={start:(e:ReactPointerEvent<HTMLButtonElement>,id:BagItemId,source:GearDrag['source'],index?:number)=>void;move:(e:ReactPointerEvent<HTMLButtonElement>)=>boolean;end:(e:ReactPointerEvent<HTMLButtonElement>)=>boolean;cancel:(e:ReactPointerEvent<HTMLButtonElement>)=>void};
type TouchDragState=GearDrag&{pointerId:number;startX:number;startY:number;moving:boolean};
export function touchDragMoved(startX:number,startY:number,x:number,y:number){return Math.hypot(x-startX,y-startY)>=10;}

export function PlayerInventory({hud,onAction,onTrial,left,onInfoTabChange}:{
  hud:HudSnapshot;onAction?:BagItemAction;onTrial?:(champion:TrialChampion)=>{ok:boolean;message:string};left:React.ReactNode;onInfoTabChange?:(tab:'stats'|'skills')=>void;
}) {
  const [selection,setSelection]=useState<GearDrag>();
  const [mobileView,setMobileView]=useState<'bag'|'stats'|'skills'>('bag');
  const touchRef=useRef<TouchDragState|undefined>(undefined);
  const [touchGhost,setTouchGhost]=useState<{id:BagItemId;x:number;y:number}>();
  const [helpOpen,setHelpOpen]=useState(false);
  const [bagOffset,setBagOffset]=useState(0);
  const mobile=useShowTouchControls();
  const [feedback,setFeedback]=useState('');
  useEffect(()=>{if(!feedback)return;const timer=setTimeout(()=>setFeedback(''),2200);return ()=>clearTimeout(timer);},[feedback]);
  const [trialPicker,setTrialPicker]=useState(false);
  const inventoryRef=useRef<HTMLDivElement>(null);
  const dragRef=useRef<GearDrag|undefined>(undefined);
  const [dragged,setDragged]=useState<GearDrag>();
  const quickSlots=getQuickItemSlots(hud);
  const equipped=(id:BagItemId)=>isGear(id)?isIoniaGearEquipped(hud.ioniaGear,id):quickSlots.includes(id as 'hp'|'mp');
  const present=(id:BagItemId)=>id==='hp'?hud.hpPotions:id==='mp'?(hud.manaPotions??0):id==='trial'?(hud.trialCards??0):gearCount(hud.ioniaGearStored,id);
  const items=itemIds.filter(id=>present(id)>0);
  const {capacity,pageSize,pageCount,activePage}=bagPagination(Boolean(hud.isDevMode),mobile,bagOffset);
  const pageItems=bagPageSlots(items,activePage,pageCount,pageSize);
  const changeBagPage=(page:number)=>{setBagOffset(Math.max(0,Math.min(pageCount-1,page))*pageSize);setSelection(undefined);setTrialPicker(false);setFeedback('');};
  const selected=selection&&(selection.source==='equip'?equipped(selection.id):present(selection.id)>0)?selection.id:undefined;
  const choose=(id:BagItemId,source:GearDrag['source']='bag',index?:number)=>{setTrialPicker(false);setFeedback('');setSelection({id,source,index});setMobileView('bag');};
  const perform=(id:BagItemId,action:BagAction,index?:number)=>{
    const result=onAction?.(id,action,index);
    
    if(result) setFeedback(result.message);
  };
  const beginDrag=(event:DragEvent<HTMLButtonElement>,id:BagItemId,source:GearDrag['source'],index?:number)=>{
    const next={id,source,index};dragRef.current=next;setDragged(next);event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',id);
  };
  const endDrag=()=>{dragRef.current=undefined;setDragged(undefined);};
  const dragOver=(event:DragEvent<HTMLElement>,target:'bag'|'equip',slot?:IoniaGearSlot,index?:number)=>{
    if(dragRef.current&&equipmentDropAction(hud,dragRef.current,target,slot,index)){event.preventDefault();event.dataTransfer.dropEffect='move';}
  };
  const dropGear=(event:DragEvent<HTMLElement>,target:'bag'|'equip',slot?:IoniaGearSlot,index?:number)=>{
    event.preventDefault();event.stopPropagation();const drag=dragRef.current;
    if(drag){const action=equipmentDropAction(hud,drag,target,slot,index);if(action){choose(drag.id,action==='equip'?'equip':'bag',index);perform(drag.id,action,action==='equip'?index:drag.index);}else setFeedback('Ô trang bị không phù hợp hoặc chưa đủ điều kiện.');}
    endDrag();
  };
  useEffect(()=>{
    const outside=(event:globalThis.DragEvent)=>{
      const root=inventoryRef.current;
      if(!root||!(event.target instanceof Node))return false;
      const panel=root.closest('[data-player-inventory-panel]')??root;
      return !panel.contains(event.target);
    };
    const allowDrop=(event:globalThis.DragEvent)=>{
      if(dragRef.current&&outside(event)&&outsideBagDropAction(hud,dragRef.current)){
        event.preventDefault();if(event.dataTransfer)event.dataTransfer.dropEffect='move';
      }
    };
    const dropOutside=(event:globalThis.DragEvent)=>{
      const drag=dragRef.current;
      if(!drag||!outside(event)||!outsideBagDropAction(hud,drag))return;
      event.preventDefault();event.stopPropagation();
      dragRef.current=undefined;setDragged(undefined);choose(drag.id);perform(drag.id,'drop');
    };
    document.addEventListener('dragover',allowDrop,true);document.addEventListener('drop',dropOutside,true);
    return ()=>{document.removeEventListener('dragover',allowDrop,true);document.removeEventListener('drop',dropOutside,true);};
  },[hud,onAction]);
  const clearTouch=()=>{touchRef.current=undefined;setTouchGhost(undefined);setDragged(undefined);};
  const touchDrag:TouchDragHandlers={
    start(e,id,source,index){if(touchRef.current||dragRef.current)return;touchRef.current={id,source,index,pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,moving:false};e.currentTarget.setPointerCapture(e.pointerId);},
    move(e){const t=touchRef.current;if(!t||t.pointerId!==e.pointerId)return false;if(!t.moving&&!touchDragMoved(t.startX,t.startY,e.clientX,e.clientY))return false;if(!t.moving){t.moving=true;setDragged({id:t.id,source:t.source});setMobileView('bag');}setTouchGhost({id:t.id,x:e.clientX,y:e.clientY});return true;},
    end(e){const t=touchRef.current;if(!t||t.pointerId!==e.pointerId)return false;const moving=t.moving;clearTouch();if(!moving)return false;
      const hit=document.elementFromPoint(e.clientX,e.clientY);const panel=inventoryRef.current?.closest('[data-player-inventory-panel]')??inventoryRef.current;
      const target=hit?.closest<HTMLElement>('[data-gear-drop-target]');
      const action=target&&panel?.contains(target)?equipmentDropAction(hud,t,target.dataset.gearDropTarget as 'bag'|'equip',target.dataset.equipmentSlot==='empty'?undefined:target.dataset.equipmentSlot as IoniaGearSlot|undefined,target.dataset.quickIndex===undefined?undefined:Number(target.dataset.quickIndex)):(!hit||!panel?.contains(hit)||hit.closest('[data-touch-discard]'))?outsideBagDropAction(hud,t):undefined;
      if(action){const index=action==='equip'&&target?.dataset.quickIndex!==undefined?Number(target.dataset.quickIndex):t.index;choose(t.id,action==='equip'?'equip':'bag',index);perform(t.id,action,index);}else setFeedback('Ô không phù hợp hoặc không thể thả món này.');return true;
    },
    cancel(e){if(touchRef.current?.pointerId===e.pointerId)clearTouch();}
  };
  const description=(id:BagItemId)=>describeItem(id,hud);
  const sales=listShopSales(hud);
  const sellPrice=(id:BagItemId)=>{
    const entry=sales.find(e=>e.id===id);
    return entry?itemPriceLabel('sell',entry.price,entry.maxPrice):'Không có giá bán lại';
  };
  return <div ref={inventoryRef} data-mobile-inventory="" className="grid items-start gap-1.5 md:gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,382px)]">
    <div className="min-w-0">
      <section aria-label="Trang bị đang mang" className="mb-1.5 rounded border border-slate-700 bg-[#111829] p-1.5 md:mb-2 md:p-2">
        <div className="mb-1 flex items-center justify-between gap-2 md:mb-2"><h3 className="text-xs font-bold text-teal-200">Trang bị đang mang</h3><span data-equipment-count="" className="text-[10px] font-mono-num text-slate-300">{quickSlots.filter(Boolean).length+Number(Boolean(equippedGearInSlot(hud.ioniaGear,'boots')))}/{IONIA_EQUIPMENT_CAPACITY}</span></div>
        <div data-equipment-grid="" className="grid w-full grid-cols-7 justify-items-center gap-1 md:grid-cols-4 lg:grid-cols-7">
          {[...quickSlots,equippedGearInSlot(hud.ioniaGear,'boots')??null].map((id,index)=>{
            const boots=index===QUICK_ITEM_CAPACITY,slot=boots?'boots':id&&isGear(id)?IONIA_GEAR[id].slot:undefined;
            return <div key={index} data-equipment-slot={slot??"empty"} data-quick-index={boots?undefined:index} data-gear-drop-target="equip" onDragOver={event=>dragOver(event,'equip',slot,boots?undefined:index)} onDrop={event=>dropGear(event,'equip',slot,boots?undefined:index)} className={`flex flex-col items-center gap-0.5 rounded ${dragged&&equipmentDropAction(hud,dragged,'equip',slot,boots?undefined:index)?'ring-2 ring-teal-400 bg-teal-950/40':''}`}>
              {id?<ItemSlot id={id} description={description(id)} price={sellPrice(id)} count={id==='hp'||id==='mp'?present(id):1} potionTier={itemPotionTier(id,hud)} equipIndex={index} onSelect={()=>choose(id,'equip',index)} onQuickAction={()=>perform(id,'unequip',index)} onTouchDrag={touchDrag} onDragStart={(event,gear)=>beginDrag(event,gear,'equip',index)} onDragEnd={endDrag} selected={selected===id&&selection?.source==='equip'&&selection.index===index} equipped />
               :<div aria-label={boots?'Ô Giày trống':`Ô trang bị ${index+1} trống`} className={`${EQUIP_SLOT_SIZE} rounded border border-dashed border-slate-600 bg-slate-950/50`}/>}
              <span className="text-[10px] text-slate-400">{boots?'Giày':String(index+1)}</span>
            </div>;
          })}
        </div>
      </section>
      <nav aria-label="Thông tin và ba lô" className="grid grid-cols-3 gap-1 md:hidden">{(['bag','stats','skills'] as const).map(tab=><button key={tab} type="button" data-mobile-bag-tab={tab} aria-pressed={mobileView===tab} className={`min-h-8 rounded border text-[11px] font-semibold ${mobileView===tab?'border-teal-400 bg-teal-950/60 text-teal-200':'border-slate-700 text-slate-300'}`} onClick={()=>{setMobileView(tab);if(tab!=='bag')onInfoTabChange?.(tab);}}>{tab==='bag'?'Ba lô':tab==='stats'?'Chỉ số':'Kỹ năng'}</button>)}</nav>
      <div className={`mt-1.5 md:mt-0 ${mobileView==='bag'?'hidden md:block':'block'}`}>{left}</div>
    </div>
    <section aria-label="Ba lô" className={`w-full min-w-0 md:max-w-[382px] justify-self-center rounded border border-amber-800/70 bg-[#141b2c] p-1.5 md:p-2 ${mobileView!=='bag'?'hidden md:block':'block'}`}>
      <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-bold md:mb-2 md:text-sm">
        <div className="flex min-w-0 items-center gap-1.5"><h3 className="text-amber-200">Ba lô <span className="text-[10px] font-normal text-slate-400">{items.length}/{capacity}</span></h3>
          <div className="group relative">
            <button type="button" aria-label="Hướng dẫn sử dụng ba lô" aria-describedby="bag-help-tip" aria-expanded={helpOpen} onClick={()=>setHelpOpen(v=>!v)} onBlur={()=>setHelpOpen(false)} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();setHelpOpen(false);e.currentTarget.blur();}}} className="flex size-6 md:size-5 shrink-0 items-center justify-center rounded-full border border-slate-500 text-[11px] font-bold text-slate-300 hover:border-teal-300 hover:text-teal-200">?</button>
            <div id="bag-help-tip" role="tooltip" data-bag-help="" className={`pointer-events-none absolute left-0 top-full z-30 mt-1 w-56 max-w-[70vw] rounded border border-teal-600 bg-[#090f1c] p-2 text-left text-[11px] font-normal leading-snug text-slate-200 shadow-xl ${helpOpen?'block':'hidden group-hover:block group-focus-within:block'}`}>
              <p className="mb-1 font-semibold text-teal-200">Hướng dẫn ba lô</p>
              <p>• Nhấp đúp đồ để trang bị hoặc gỡ.</p>
              <p>• Kéo vào ô phù hợp để trang bị; kéo về ba lô để gỡ.</p>
              <p>• Kéo món trong ba lô ra ngoài khung để thả xuống đất.</p>
              <p>• Chọn bình/thẻ rồi bấm Sử dụng.</p>
              <p>• Hover hoặc chạm item để xem chỉ số.</p>
              <p>• Điện thoại: kéo đồ bằng ngón tay; vùng vứt đồ chỉ hiện khi đang kéo.</p>
            </div>
          </div>
        </div><span aria-label="Vàng" className="inline-flex shrink-0 items-center gap-1 font-mono-num text-sm font-semibold text-amber-300"><img src="/assets/icons/money_icon.svg" alt="" className="h-4 w-4" />{hud.gold.toLocaleString('vi-VN')}</span>
      </div>
      {!hud.isDevMode&&showHextechWallet(hud.regionId,hud.hextechCores)&&<div data-hextech-wallet className="mb-1.5 flex items-center gap-1.5 rounded border border-cyan-700/60 bg-cyan-950/30 px-2 py-1 text-[11px] text-cyan-200"><img src={HEXTECH_CORE_ICON} alt="" className="size-5"/><span className="font-semibold">Lõi Hextech: {hud.hextechCores??0}</span><span className="text-slate-400">Tài nguyên Piltover</span></div>}
      {!hud.isDevMode&&((hud.hextechAnomalies??0)>0||hud.regionId==='rest_zaun')&&<div data-hextech-anomaly-wallet className="mb-1.5 flex items-center gap-1.5 rounded border border-violet-700/60 bg-violet-950/30 px-2 py-1 text-[11px] text-violet-200"><img src={HEXTECH_ANOMALY_ICON} alt="" className="size-5"/><span className="font-semibold">Arcane Orb: {hud.hextechAnomalies??0}</span><span className="text-slate-400">Viktor · {HEXTECH_ANOMALY_COST_LABEL} Lõi / 1 Arcane Orb</span></div>}
      {!hud.isDevMode&&(isTargonRegion(hud.regionId)||(hud.stardust??0)>0)&&<div data-stardust-wallet className="mb-1.5 flex items-center gap-1.5 rounded border border-violet-700/60 bg-violet-950/30 px-2 py-1 text-[11px] text-violet-200"><img src={STARDUST_ICON} alt="" className="size-5"/><span className="font-semibold">Bụi Sao: {hud.stardust??0}</span><span className="text-slate-400">{hud.targonStarGateOpened||hud.bossesDefeated?.includes('boss_targon_guardian')?'Đã mở đường thiên giới':`${TARGON_STARDUST_REQUIRED} để mở Đỉnh Targon`}</span></div>}
      <div data-mobile-bag-scroll="" className="w-full" key={activePage*pageSize}>
        <div data-bag-grid data-gear-drop-target="bag" onDragOver={event=>dragOver(event,'bag')} onDrop={event=>dropGear(event,'bag')} className={`grid w-full grid-cols-8 gap-1 ${dragged&&equipmentDropAction(hud,dragged,'bag')?'ring-2 ring-teal-400':''}`}>
          {pageItems.map((id,i)=><div data-bag-slot={activePage*pageSize+i+1} key={id??i} className="min-w-0 aspect-square [&>span]:flex [&>span]:w-full">
            {id ? <ItemSlot id={id} potionTier={itemPotionTier(id,hud)} description={description(id)} price={sellPrice(id)} count={present(id)} selected={selected===id&&selection?.source==='bag'} onSelect={()=>choose(id)} onTouchDrag={touchDrag} onQuickAction={id!=='trial'?()=>perform(id,'equip'):undefined} onDragStart={(event,gear)=>beginDrag(event,gear,'bag')} onDragEnd={endDrag} />
              : <div aria-hidden="true" className={`${SLOT_SIZE} rounded border border-amber-800/35 bg-slate-950/60`}/>}
          </div>)}
        </div>
      </div>

      <div data-mobile-item-detail="" className={`${selected?'mt-1.5 flex h-[68px] items-stretch gap-2 rounded border border-slate-700 bg-[#0d1524] p-1.5':'hidden'} md:hidden`}>
        {selected?<><div className="min-w-0 flex-1 overflow-y-auto overscroll-contain text-[10px] leading-snug text-slate-300"><p className="font-semibold text-[11px] text-amber-200">{BAG_ITEM_LABELS[selected]} {selection?.source==='equip'&&<span className="text-teal-300">· Đang mang</span>}</p><ItemDescription description={description(selected)}/>{itemLevelLabel(selected)&&<p className="text-slate-400">{itemLevelLabel(selected)}</p>}<p className="text-amber-300">{sellPrice(selected)}</p></div><button type="button" data-mobile-item-action="" className="self-center min-h-10 shrink-0 rounded border border-teal-500 bg-teal-950/60 px-2 text-[11px] font-semibold text-teal-200 disabled:opacity-40" disabled={(selected==='mp'&&hud.resource?.kind!=='mana')||(selected==='trial'&&(hud.isDevMode||!isChampionTransformLocation(hud.regionId)))} title={selected==='trial'&&!isChampionTransformLocation(hud.regionId)?'Chỉ sử dụng tại làng hoặc trạm nghỉ an toàn':undefined} onClick={()=>isGear(selected)?perform(selected,selection?.source==='equip'?'unequip':'equip',selection?.index):selected==='trial'?setTrialPicker(true):perform(selected,'use')}>{isGear(selected)?selection?.source==='equip'?'Gỡ':'Trang bị':'Sử dụng'}</button>{(selected==='hp'||selected==='mp')&&<button type="button" className="self-center min-h-10 rounded border border-amber-500 px-1 text-[10px] text-amber-200" onClick={()=>perform(selected,equipped(selected)?'unequip':'equip',selection?.index)}>{equipped(selected)?'Gỡ ô':'Gắn ô'}</button>}</>:null}
      </div>
      <div className="relative mt-1.5 flex h-9 items-center justify-between gap-1 text-xs md:mt-2 md:h-8" role="group" aria-label="Trang ba lô">
        {selected&&!isGear(selected)?<button type="button" className="hidden md:block h-8 shrink-0 rounded border border-teal-600 px-2 text-[11px] font-semibold text-teal-200" disabled={(selected==='mp'&&hud.resource?.kind!=='mana')||(selected==='trial'&&(hud.isDevMode||!isChampionTransformLocation(hud.regionId)))} title={selected==='trial'&&!isChampionTransformLocation(hud.regionId)?'Chỉ sử dụng tại làng hoặc trạm nghỉ an toàn':undefined} onClick={()=>selected==='trial'?setTrialPicker(true):perform(selected,'use')}>Sử dụng</button>:<span className="text-slate-400">{pageSize} ô / trang</span>}
        {(selected==='hp'||selected==='mp')&&<button type="button" className="hidden md:block h-8 shrink-0 rounded border border-amber-500 px-2 text-[11px] text-amber-200" onClick={()=>perform(selected,equipped(selected)?'unequip':'equip',selection?.index)}>{equipped(selected)?'Gỡ ô':'Gắn ô'}</button>}
        {feedback&&<p role="status" data-bag-feedback="" className="pointer-events-none absolute bottom-full left-0 z-10 mb-1 max-w-full rounded bg-slate-950/95 px-2 py-1 text-[11px] text-teal-200 shadow-md">{feedback}</p>}
        {mobile?<div className="flex items-center gap-2" data-mobile-bag-pagination="">
          <button type="button" aria-label="Trang trước" data-bag-prev="" disabled={activePage===0} className="min-h-9 min-w-10 rounded border border-slate-600 text-lg text-slate-200 disabled:opacity-35" onClick={()=>changeBagPage(activePage-1)}>‹</button>
          <span aria-live="polite" className="min-w-[3ch] text-center font-mono-num text-amber-100">{activePage+1}/{pageCount}</span>
          <button type="button" aria-label="Trang sau" data-bag-next="" disabled={activePage===pageCount-1} className="min-h-9 min-w-10 rounded border border-slate-600 text-lg text-slate-200 disabled:opacity-35" onClick={()=>changeBagPage(activePage+1)}>›</button>
        </div>:<div className="flex gap-1">
          {Array.from({length:pageCount},(_,i)=><button type="button" key={i} data-bag-page={i+1} aria-label={`Trang ${i+1}`} aria-pressed={activePage===i}
            className={`min-h-9 min-w-9 md:min-h-8 md:min-w-8 rounded border px-2 text-xs ${activePage===i?'border-amber-400 bg-amber-900/40 text-amber-100':'border-slate-600 text-slate-300'}`} onClick={()=>changeBagPage(i)}>{i+1}</button>)}
        </div>}
      </div>
        {trialPicker && selected==='trial' && <TrialChampionDialog hud={hud} onCancel={()=>setTrialPicker(false)}
          onConfirm={champion=>{
            const result=onTrial?.(champion)??{ok:false,message:'Chưa sẵn sàng.'};
            if(result.ok){setFeedback(result.message);setTrialPicker(false);}
            return result;
          }} />}

    </section>
    {touchGhost&&typeof document!=='undefined'&&createPortal(<><img src={icons[touchGhost.id]} alt="" style={{left:touchGhost.x,top:touchGhost.y}} className="pointer-events-none fixed z-[1002] size-12 -translate-x-1/2 -translate-y-1/2 rounded border border-teal-300 opacity-85 shadow-2xl"/>{dragged&&outsideBagDropAction(hud,dragged)&&<div data-touch-discard="" className="fixed bottom-[max(8px,env(safe-area-inset-bottom))] left-1/2 z-[1001] flex h-12 w-[min(280px,90vw)] -translate-x-1/2 items-center justify-center rounded border border-rose-400 bg-rose-950/95 text-xs font-semibold text-rose-100 shadow-lg">Thả vào đây để vứt xuống đất</div>}</>,document.body)}
  </div>;
}

/** Native modal popup sits in the browser top layer, above the bag and mobile scroll area. */
export function TrialChampionDialog({hud,onCancel,onConfirm}:{hud:HudSnapshot;onCancel:()=>void;onConfirm:(champion:TrialChampion)=>{ok:boolean;message:string}}) {
  const ref=useRef<HTMLDialogElement>(null);
  const [choice,setChoice]=useState<TrialChampion>();
  const [feedback,setFeedback]=useState('');
  useEffect(()=>{
    const dialog=ref.current;
    if(dialog&&!dialog.open)dialog.showModal();
    return ()=>{if(dialog?.open)dialog.close();};
  },[]);
  const champions=AVAILABLE_TRIAL_CHAMPIONS;
  return <dialog ref={ref} aria-modal="true" aria-label="Chọn champion biến đổi" onCancel={e=>{e.preventDefault();onCancel();}}
    onKeyDown={e=>e.stopPropagation()}
    className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[22rem] overflow-y-auto rounded-lg border border-amber-400/70 bg-[#101827] p-4 text-slate-100 shadow-2xl backdrop:bg-black/75">
    <div className="mb-3 flex items-center justify-between border-b border-slate-700 pb-2">
      <h3 className="font-display text-base font-bold text-amber-200">Chọn champion vĩnh viễn</h3>
      <button type="button" className={button} onClick={onCancel} aria-label="Đóng chọn tướng">×</button>
    </div>
    <p className="mb-2 text-xs text-slate-300">Đổi tướng vĩnh viễn, thẻ không bị tiêu hao. Chỉ đổi được tại Làng Ionia hoặc trạm nghỉ an toàn, khi không giao chiến. Sau lần đổi đầu, EXP cần lên cấp theo mức gốc (cao hơn 11,1% so với Yasuo ban đầu).</p>
    {<div className="grid grid-cols-3 gap-2">
      {champions.map(champion=><button type="button" key={champion} onClick={()=>setChoice(champion)}
        disabled={champion===hud.champion} aria-pressed={choice===champion} className={button+(choice===champion?' border-amber-300 bg-amber-950':'')}>
        <img src={CHAMPION_PORTRAITS[champion]} alt="" className="mx-auto mb-1 size-10 rounded object-cover"/>{CHAMPION_NAMES[champion]}{champion===hud.champion&&<span className="block text-[10px] text-teal-300">Đang chơi</span>}
      </button>)}
    </div>}
    {feedback&&<p role="status" className="mt-2 text-xs text-rose-200">{feedback}</p>}
    <div className="mt-4 flex justify-end gap-2">
      <button type="button" className={button} onClick={onCancel}>Hủy</button>
      <button type="button" className={button+' border-amber-300 bg-amber-900/60'} disabled={!choice||choice===hud.champion||!champions.includes(choice)||!(hud.trialCards??0)||hud.isDevMode||!isChampionTransformLocation(hud.regionId)}
        onClick={()=>{if(choice){const result=onConfirm(choice);if(!result.ok)setFeedback(result.message);}}}>Xác nhận biến đổi</button>
    </div>
  </dialog>;
}
