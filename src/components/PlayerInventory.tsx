import {ItemTooltip,describeItem,itemPriceLabel} from './ItemTooltip';
import {listShopSales} from '../game/systems/shopResale';
import { TRIAL_ITEM_ICON, TRIAL_CHAMPIONS, type TrialChampion } from '../game/systems/championTrial';
import { useEffect,useRef,useState,type DragEvent } from 'react';
import type { HudSnapshot } from '../game/types';
import { BAG_ITEM_LABELS,MANA_POTION_ICON_SRC,isGear,itemRarity,itemBorderClass,type BagAction,type BagItemId } from '../game/systems/bagItems';
import { IONIA_GEAR, isStackableGear,gearCount,canEquipIoniaGear, IONIA_GEAR_IDS, IONIA_EQUIPMENT_CAPACITY, equipmentDisplaySlots, equippedGearCount, IONIA_GEAR_SLOT_LABELS, equippedGearInSlot, isIoniaGearEquipped, getIoniaGearIcon,type IoniaGear,type IoniaGearSlot } from '../game/systems/ioniaGear';
import { PORO_POTION_ICON_SRC,CHAMPION_NAMES,CHAMPION_PORTRAITS } from '../game/worldData';

export type BagItemAction = (item:BagItemId,action:BagAction)=>{ok:boolean;message:string};
const icons:Record<BagItemId,string>={hp:PORO_POTION_ICON_SRC,mp:MANA_POTION_ICON_SRC,trial:TRIAL_ITEM_ICON,...Object.fromEntries(IONIA_GEAR_IDS.map(id=>[id,getIoniaGearIcon(id)])) as Record<import('../game/systems/ioniaGear').IoniaGear,string>};
const itemIds:BagItemId[]=['hp','mp','trial',...IONIA_GEAR_IDS];
export const BAG_PAGE_SIZE=64;
export const BAG_PAGE_COUNT=2;
export const DEV_BAG_PAGE_COUNT=4;
export function bagPageSlots<T>(items:readonly T[],page:number,pageCount=BAG_PAGE_COUNT):(T|undefined)[]{
  const normalized=Math.max(0,Math.min(pageCount-1,Math.floor(page)||0));
  return Array.from({length:BAG_PAGE_SIZE},(_,i)=>items[normalized*BAG_PAGE_SIZE+i]);
}
const SLOT_SIZE = 'block w-full aspect-square shrink-0';
const EQUIP_SLOT_SIZE='size-8 sm:size-9 shrink-0';
const button = 'min-h-9 rounded border border-slate-600 px-3 py-1 text-xs font-semibold text-slate-100 cursor-pointer hover:border-teal-400 focus-visible:ring-2 focus-visible:ring-teal-300 disabled:opacity-40 disabled:cursor-not-allowed';

export function quickEquipmentAction(id:BagItemId,equipped:boolean):BagAction|undefined{return isGear(id)?(equipped?'unequip':'equip'):undefined;}

export type GearDrag={id:BagItemId;source:'bag'|'equip'};
export function outsideBagDropAction(hud:Pick<HudSnapshot,'ioniaGearStored'|'hpPotions'|'manaPotions'>,drag:GearDrag):BagAction|undefined{
 if(drag.source!=='bag'||drag.id==='trial')return;
 const count=drag.id==='hp'?hud.hpPotions:drag.id==='mp'?hud.manaPotions??0:gearCount(hud.ioniaGearStored,drag.id);
 return count>0?'drop':undefined;
}
export function equipmentDropAction(hud:Pick<HudSnapshot,'ioniaGear'|'ioniaGearStored'|'level'>,drag:GearDrag,target:'bag'|'equip',slot?:IoniaGearSlot):BagAction|undefined{
 const {id,source}=drag;
 if(!isGear(id))return;
 if(target==='bag')return source==='equip'&&gearCount(hud.ioniaGear,id)>0?'unequip':undefined;
 if(source!=='bag'||gearCount(hud.ioniaGearStored,id)<=0||hud.level<IONIA_GEAR[id].minLevel||!canEquipIoniaGear(hud.ioniaGear,id))return;
 const group=IONIA_GEAR[id].slot;
 if(group==='boots')return slot==='boots'?'equip':undefined;
 if(slot==='boots')return;
 if(slot===undefined||(!isStackableGear(id)&&slot===group))return 'equip';
}
function ItemSlot({id,count,selected,onSelect,onQuickAction,equipped=false,description,price,onDragStart,onDragEnd}:{
  id:BagItemId;count:number;selected:boolean;onSelect:()=>void;onQuickAction?:()=>void;equipped?:boolean;description:string;price?:string;onDragStart?:(event:DragEvent<HTMLButtonElement>,id:BagItemId)=>void;onDragEnd?:()=>void;
}) {
  const pointer=useRef(''),lastTap=useRef(-Infinity),lastTouchAction=useRef(-Infinity);
  const quickAction=quickEquipmentAction(id,equipped);
  return <ItemTooltip id={id} description={description} price={price} detail={quickAction?(equipped?"Đang trang bị · Nhấp đúp để gỡ":"Nhấp đúp để trang bị"):undefined}><button type="button"
    data-quick-action={quickAction} data-item-rarity={itemRarity(id)} draggable={Boolean(id!=='trial'&&onDragStart)}
    onDragStart={event=>{if(id!=='trial'&&onDragStart)onDragStart(event,id);else event.preventDefault();}} onDragEnd={onDragEnd}
    onPointerDown={e=>{pointer.current=e.pointerType;}}
    onClick={e=>{
      onSelect();
      if(onQuickAction&&pointer.current==='touch'&&e.detail>0){
        const now=performance.now();
        if(now-lastTap.current<=350){lastTap.current=-Infinity;lastTouchAction.current=now;onQuickAction();}
        else lastTap.current=now;
      }
    }}
    onDoubleClick={()=>{if(onQuickAction&&performance.now()-lastTouchAction.current>400)onQuickAction();}}
    aria-pressed={selected}
    aria-label={BAG_ITEM_LABELS[id]+(equipped?', đang trang bị':'')}
    className={`relative ${equipped?EQUIP_SLOT_SIZE:SLOT_SIZE} touch-manipulation cursor-pointer rounded border p-0.5 focus-visible:ring-2 focus-visible:ring-teal-300 ${itemBorderClass(id)} ${selected?'ring-1 ring-teal-300 bg-amber-900/35':'bg-gradient-to-b from-[#202034] to-[#111726] hover:brightness-125'}`}>
    <img src={icons[id]} alt="" draggable={false} className="h-full w-full rounded-sm object-contain" />
    {count>1 && <span className="absolute bottom-0 right-0 rounded bg-black/85 px-[2px] text-[9px] leading-none font-bold text-amber-100">{count}</span>}
    {equipped && <span aria-hidden="true" className="absolute left-0.5 top-0.5 size-1.5 rounded-full bg-teal-300" />}
  </button></ItemTooltip>;
}

export function PlayerInventory({hud,onAction,onTrial,left}:{
  hud:HudSnapshot;onAction?:BagItemAction;onTrial?:(champion:TrialChampion)=>{ok:boolean;message:string};left:React.ReactNode;
}) {
  const [selection,setSelection]=useState<BagItemId>();
  const [helpOpen,setHelpOpen]=useState(false);
  const [bagPage,setBagPage]=useState(0);
  const [feedback,setFeedback]=useState('');
  useEffect(()=>{if(!feedback)return;const timer=setTimeout(()=>setFeedback(''),2200);return ()=>clearTimeout(timer);},[feedback]);
  const [trialPicker,setTrialPicker]=useState(false);
  const inventoryRef=useRef<HTMLDivElement>(null);
  const dragRef=useRef<GearDrag|undefined>(undefined);
  const [dragged,setDragged]=useState<GearDrag>();
  const equipped=(id:BagItemId)=>isGear(id)&&isIoniaGearEquipped(hud.ioniaGear,id);
  const present=(id:BagItemId)=>id==='hp'?hud.hpPotions:id==='mp'?(hud.manaPotions??0):id==='trial'?(hud.trialCards??0):gearCount(hud.ioniaGearStored,id);
  const items=itemIds.filter(id=>present(id)>0);
  const pageCount=hud.isDevMode?DEV_BAG_PAGE_COUNT:BAG_PAGE_COUNT;
  const activePage=Math.min(bagPage,pageCount-1);
  const pageItems=bagPageSlots(items,activePage,pageCount);
  const changeBagPage=(page:number)=>{setBagPage(page);setSelection(undefined);setTrialPicker(false);setFeedback('');};
  const selected=selection&&(equipped(selection)||present(selection)>0)?selection:undefined;
  const choose=(id:BagItemId)=>{setTrialPicker(false);setFeedback('');setSelection(id);};
  const perform=(id:BagItemId,action:BagAction)=>{
    const result=onAction?.(id,action);
    
    if(result) setFeedback(result.message);
  };
  const beginDrag=(event:DragEvent<HTMLButtonElement>,id:BagItemId,source:GearDrag['source'])=>{
    const next={id,source};dragRef.current=next;setDragged(next);event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',id);
  };
  const endDrag=()=>{dragRef.current=undefined;setDragged(undefined);};
  const dragOver=(event:DragEvent<HTMLElement>,target:'bag'|'equip',slot?:IoniaGearSlot)=>{
    if(dragRef.current&&equipmentDropAction(hud,dragRef.current,target,slot)){event.preventDefault();event.dataTransfer.dropEffect='move';}
  };
  const dropGear=(event:DragEvent<HTMLElement>,target:'bag'|'equip',slot?:IoniaGearSlot)=>{
    event.preventDefault();event.stopPropagation();const drag=dragRef.current;
    if(drag){const action=equipmentDropAction(hud,drag,target,slot);if(action){choose(drag.id);perform(drag.id,action);}else setFeedback('Ô trang bị không phù hợp hoặc chưa đủ điều kiện.');}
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
  const description=(id:BagItemId)=>describeItem(id,hud);
  const sales=listShopSales(hud);
  const sellPrice=(id:BagItemId)=>{
    const entry=sales.find(e=>e.id===id);
    return entry?itemPriceLabel('sell',entry.price,entry.maxPrice):'Không có giá bán lại';
  };
  return <div ref={inventoryRef} className="grid items-start gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,382px)]">
    <div className="min-w-0">
      <section aria-label="Trang bị đang mang" className="mb-2 rounded border border-slate-700 bg-[#111829] p-2">
        <div className="mb-2 flex items-center justify-between gap-2"><h3 className="text-xs font-bold text-teal-200">Trang bị đang mang</h3><span data-equipment-count="" className="text-[10px] font-mono-num text-slate-300">{equippedGearCount(hud.ioniaGear)}/{IONIA_EQUIPMENT_CAPACITY}</span></div>
        <div data-equipment-grid="" className="grid w-full grid-cols-6 justify-items-center gap-1 md:grid-cols-3 lg:grid-cols-6">
          {equipmentDisplaySlots(hud.ioniaGear).map((slot,index)=>{
            const id=slot?equippedGearInSlot(hud.ioniaGear,slot):undefined;
            return <div key={index} data-equipment-slot={slot??"empty"} data-gear-drop-target="equip" onDragOver={event=>dragOver(event,'equip',slot)} onDrop={event=>dropGear(event,'equip',slot)} className={`flex flex-col items-center gap-0.5 rounded ${dragged&&equipmentDropAction(hud,dragged,'equip',slot)?'ring-2 ring-teal-400 bg-teal-950/40':''}`}>
              {id?<ItemSlot id={id} description={description(id)} price={sellPrice(id)} count={1} onSelect={()=>choose(id)} onQuickAction={()=>perform(id,'unequip')} onDragStart={(event,gear)=>beginDrag(event,gear,'equip')} onDragEnd={endDrag} selected={selected===id} equipped />
               :<div aria-label={slot==='boots'?'Ô Giày trống':`Ô trang bị ${index+1} trống`} className={`${EQUIP_SLOT_SIZE} rounded border border-dashed border-slate-600 bg-slate-950/50`}/>}
              <span className="text-[10px] text-slate-400">{slot==='boots'?'Giày':String(index+1)}</span>
            </div>;
          })}
        </div>
      </section>
      {left}
    </div>
    <section aria-label="Ba lô" className="w-full min-w-0 max-w-[382px] justify-self-center rounded border border-amber-800/70 bg-[#141b2c] p-2">
      <div className="mb-2 flex items-center justify-between gap-2 text-sm font-bold">
        <div className="flex min-w-0 items-center gap-1.5"><h3 className="text-amber-200">Ba lô <span className="text-[10px] font-normal text-slate-400">{items.length}/{BAG_PAGE_SIZE*pageCount}</span></h3>
          <div className="group relative">
            <button type="button" aria-label="Hướng dẫn sử dụng ba lô" aria-describedby="bag-help-tip" aria-expanded={helpOpen} onClick={()=>setHelpOpen(v=>!v)} onBlur={()=>setHelpOpen(false)} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();setHelpOpen(false);e.currentTarget.blur();}}} className="flex size-5 shrink-0 items-center justify-center rounded-full border border-slate-500 text-[11px] font-bold text-slate-300 hover:border-teal-300 hover:text-teal-200">?</button>
            <div id="bag-help-tip" role="tooltip" data-bag-help="" className={`pointer-events-none absolute left-0 top-full z-30 mt-1 w-56 max-w-[70vw] rounded border border-teal-600 bg-[#090f1c] p-2 text-left text-[11px] font-normal leading-snug text-slate-200 shadow-xl ${helpOpen?'block':'hidden group-hover:block group-focus-within:block'}`}>
              <p className="mb-1 font-semibold text-teal-200">Hướng dẫn ba lô</p>
              <p>• Nhấp đúp đồ để trang bị hoặc gỡ.</p>
              <p>• Kéo vào ô phù hợp để trang bị; kéo về ba lô để gỡ.</p>
              <p>• Kéo món trong ba lô ra ngoài khung để thả xuống đất.</p>
              <p>• Chọn bình/thẻ rồi bấm Sử dụng ở hàng trang.</p>
              <p>• Hover item để xem chỉ số và công thức.</p>
            </div>
          </div>
        </div><span aria-label="Vàng" className="inline-flex shrink-0 items-center gap-1 font-mono-num text-sm font-semibold text-amber-300"><img src="/assets/icons/money_icon.svg" alt="" className="h-4 w-4" />{hud.gold.toLocaleString('vi-VN')}</span>
      </div>
      <div className="w-full" key={bagPage}>
        <div data-bag-grid data-gear-drop-target="bag" onDragOver={event=>dragOver(event,'bag')} onDrop={event=>dropGear(event,'bag')} className={`grid w-full grid-cols-8 gap-1 ${dragged&&equipmentDropAction(hud,dragged,'bag')?'ring-2 ring-teal-400':''}`}>
          {pageItems.map((id,i)=><div data-bag-slot={activePage*BAG_PAGE_SIZE+i+1} key={id??i} className="min-w-0 aspect-square [&>span]:flex [&>span]:w-full">
            {id ? <ItemSlot id={id} description={description(id)} price={sellPrice(id)} count={present(id)} selected={selected===id} onSelect={()=>choose(id)} onQuickAction={isGear(id)?()=>perform(id,'equip'):undefined} onDragStart={(event,gear)=>beginDrag(event,gear,'bag')} onDragEnd={endDrag} />
              : <div aria-hidden="true" className={`${SLOT_SIZE} rounded border border-amber-800/35 bg-slate-950/60`}/>}
          </div>)}
        </div>
      </div>
      <div className="relative mt-2 flex h-8 items-center justify-between gap-1 text-xs" role="group" aria-label="Trang ba lô">
        {selected&&!isGear(selected)?<button type="button" className="h-8 shrink-0 rounded border border-teal-600 px-2 text-[11px] font-semibold text-teal-200" disabled={selected==='mp'&&hud.resource?.kind!=='mana'} onClick={()=>selected==='trial'?setTrialPicker(true):perform(selected,'use')}>Sử dụng</button>:<span className="text-slate-400">64 ô / trang</span>}
        {feedback&&<p role="status" data-bag-feedback="" className="pointer-events-none absolute bottom-full left-0 z-10 mb-1 max-w-full rounded bg-slate-950/95 px-2 py-1 text-[11px] text-teal-200 shadow-md">{feedback}</p>}
        <div className="flex gap-1">
          {Array.from({length:pageCount},(_,i)=><button type="button" key={i} data-bag-page={i+1} aria-label={`Trang ${i+1}`} aria-pressed={activePage===i}
            className={`min-h-8 min-w-8 rounded border px-2 text-xs ${activePage===i?'border-amber-400 bg-amber-900/40 text-amber-100':'border-slate-600 text-slate-300'}`} onClick={()=>changeBagPage(i)}>{i+1}</button>)}
        </div>
      </div>
        {trialPicker && selected==='trial' && <TrialChampionDialog hud={hud} onCancel={()=>setTrialPicker(false)}
          onConfirm={champion=>{
            const result=onTrial?.(champion)??{ok:false,message:'Chưa sẵn sàng.'};
            if(result.ok){setFeedback(result.message);setTrialPicker(false);}
            return result;
          }} />}

    </section>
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
  const champions=TRIAL_CHAMPIONS;
  return <dialog ref={ref} aria-modal="true" aria-label="Chọn champion biến đổi" onCancel={e=>{e.preventDefault();onCancel();}}
    onKeyDown={e=>e.stopPropagation()}
    className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[22rem] overflow-y-auto rounded-lg border border-amber-400/70 bg-[#101827] p-4 text-slate-100 shadow-2xl backdrop:bg-black/75">
    <div className="mb-3 flex items-center justify-between border-b border-slate-700 pb-2">
      <h3 className="font-display text-base font-bold text-amber-200">Chọn champion vĩnh viễn</h3>
      <button type="button" className={button} onClick={onCancel} aria-label="Đóng chọn tướng">×</button>
    </div>
    <p className="mb-2 text-xs text-slate-300">Đổi tướng một lần, vĩnh viễn. EXP cần lên cấp trở lại mức gốc (cao hơn 11,1% so với Yasuo). Chỉ trừ thẻ khi xác nhận.</p>
    {<div className="grid grid-cols-3 gap-2">
      {champions.map(champion=><button type="button" key={champion} onClick={()=>setChoice(champion)}
        aria-pressed={choice===champion} className={button+(choice===champion?' border-amber-300 bg-amber-950':'')}>
        <img src={CHAMPION_PORTRAITS[champion]} alt="" className="mx-auto mb-1 size-10 rounded object-cover"/>{CHAMPION_NAMES[champion]}
      </button>)}
    </div>}
    {feedback&&<p role="status" className="mt-2 text-xs text-rose-200">{feedback}</p>}
    <div className="mt-4 flex justify-end gap-2">
      <button type="button" className={button} onClick={onCancel}>Hủy</button>
      <button type="button" className={button+' border-amber-300 bg-amber-900/60'} disabled={!choice||!champions.includes(choice)||!(hud.trialCards??0)||hud.isDevMode}
        onClick={()=>{if(choice){const result=onConfirm(choice);if(!result.ok)setFeedback(result.message);}}}>Xác nhận biến đổi</button>
    </div>
  </dialog>;
}
