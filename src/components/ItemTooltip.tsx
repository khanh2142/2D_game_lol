import { itemPotionTier } from './PotionTierFrame';
import {cloneElement,useEffect,useId,useRef,useState,type ReactElement} from 'react';
import {createPortal} from 'react-dom';
import type {HudSnapshot} from '../game/types';
import {BAG_ITEM_LABELS,sanitizeManaPotionPercent,MANA_POTION_SECONDS,type BagItemId,isGear,itemRarity,itemBorderClass} from '../game/systems/bagItems';
import {IONIA_GEAR,getGearDescription,sanitizeDarkSealStacks,sanitizeMejaiStacks,GEAR_RECIPES,BOOTS_UPGRADE_COST,isUpgradedBoots,type IoniaGear} from '../game/systems/ioniaGear';

export function describeItem(id:BagItemId,hud:HudSnapshot):string {
  if(id==='hp')return `Hồi ${hud.hpPotionHealPercent}% HP tối đa trong 6 giây. Cường hóa +${itemPotionTier(id,hud)}.`;
  if(id==='mp')return `Hồi ${sanitizeManaPotionPercent(hud.manaPotionHealPercent)}% MP tối đa trong ${MANA_POTION_SECONDS} giây. Chỉ tướng có Mana mới dùng được. Cường hóa +${itemPotionTier(id,hud)}.`;
  if(id==='trial')return 'Đổi sang bất kỳ champion nào đang chơi được, vĩnh viễn cho đến lần đổi tiếp. Thẻ dùng vô hạn, chỉ 1 thẻ từ Atakhan; chỉ sử dụng tại Làng Ionia hoặc trạm nghỉ an toàn. Sau lần đầu bỏ ưu đãi giảm 10% EXP. Không bán hoặc thả.';
  return getGearDescription(id)+((id==='scythe'||id==='collector')? ` · Vàng đã kiếm thêm: ${(hud.scytheGoldEarned??0).toLocaleString('vi-VN')} vàng.`:'')+(id==='mejai'? ` · Vinh quang: ${sanitizeMejaiStacks(hud.mejaiStacks)}/25 (+${3*sanitizeMejaiStacks(hud.mejaiStacks)} SMPT)`:'')+(id==='doranHelmet'? ` · Chống chịu đang tích +${((hud.doranHelmetStacks??0)/2).toLocaleString('vi-VN')}/15 mỗi loại`:'')+(id==='darkSeal'? ` · Đã tích +${(sanitizeDarkSealStacks(hud.darkSealStacks)/2).toLocaleString('vi-VN')}/30 SMPT`:'');
}

/** Keep the accessibility text, but display the stat as a compact inline icon. */
export function ItemDescription({description}:{description:string}){
  const parts=description.split(/(\+\d+ điểm hồi kỹ năng(?: \(AH\))?)/g);
  return <>{parts.map((part,i)=>{
    const amount=/^\+(\d+) điểm hồi kỹ năng/.exec(part);
    return amount?<span key={i} className="inline-flex items-center gap-0.5 align-middle whitespace-nowrap">+{amount[1]}<img src="/assets/stat-icons/skill-haste.png" alt="Điểm hồi kỹ năng" className="size-3.5 object-contain"/></span>:part;
  })}</>;
}
export type ItemRecipe={materials:readonly {id:IoniaGear;count:number}[];gold:number;only:boolean};
export function getItemRecipe(id:BagItemId):ItemRecipe|undefined{
  const recipe=isGear(id)?GEAR_RECIPES[id]:undefined;
  if(recipe)return {...recipe,only:false};
  if(isGear(id)&&isUpgradedBoots(id))return {materials:[{id:'boots',count:1}],gold:BOOTS_UPGRADE_COST,only:false};
}
export function ItemRecipeDetails({recipe}:{recipe:ItemRecipe}){
  return <div data-item-recipe="" className="mt-2 space-y-1 border-t border-slate-700 pt-1.5 text-[11px] text-teal-100">
    <div className="font-semibold text-teal-300">Công thức nâng cấp</div>
    {recipe.materials.map(({id,count})=><div key={id} data-recipe-item={id} className="flex items-center gap-1.5">
      <img src={IONIA_GEAR[id].icon} alt="" data-item-rarity={itemRarity(id)} className={`size-6 shrink-0 rounded-sm border object-contain ${itemBorderClass(id)}`}/>
      <span>{count} × {IONIA_GEAR[id].title}</span>
    </div>)}
    {recipe.gold>0&&<div data-recipe-gold="" className="flex items-center gap-1 font-semibold text-amber-300">{recipe.gold.toLocaleString('vi-VN')}<img src="/assets/icons/money_icon.svg" alt=" vàng" className="size-3"/></div>}
  </div>;
}

export function itemPriceLabel(mode:'buy'|'sell',price:number,max=price):string {
  return (mode==='buy'?'Giá mua: ':'Giá bán: ')+price.toLocaleString('vi-VN')+(max>price?'–'+max.toLocaleString('vi-VN'):'')+' vàng/món';
}

export function itemLevelLabel(id:BagItemId):string|undefined {
  return isGear(id)?`Yêu cầu Lv${IONIA_GEAR[id].minLevel}`:undefined;
}

export function itemTooltipPosition(rect:Pick<DOMRect,'left'|'right'|'top'|'bottom'>,viewportWidth:number,viewportHeight:number,tipWidth:number,tipHeight:number){
  const gap=8;
  const left=Math.max(gap,Math.min(viewportWidth-tipWidth-gap,(rect.left+rect.right-tipWidth)/2));
  const above=rect.top-tipHeight-gap;
  const top=Math.max(gap,Math.min(viewportHeight-tipHeight-gap,above>=gap?above:rect.bottom+gap));
  return {left,top};
}

/** Shared shop/inventory tooltip, independent of scroll-clipping modal containers. */
export function ItemTooltip({id,description,price,detail,recipe,touchReveal=false,children}:{id:BagItemId;description:string;price?:string;detail?:string;recipe?:ItemRecipe;touchReveal?:boolean;children:ReactElement<{'aria-describedby'?:string}>}){
  const uid=useId(),anchor=useRef<HTMLSpanElement>(null),tip=useRef<HTMLDivElement>(null);
  const [open,setOpen]=useState(false);
  const [position,setPosition]=useState<{left:number;top:number}>();
  const dismiss=()=>{setOpen(false);setPosition(undefined);};
  const reveal=()=>{setPosition(undefined);setOpen(true);};
  const level=itemLevelLabel(id);
  useEffect(()=>{
    if(!open||!anchor.current||!tip.current)return;
    const rect=anchor.current.getBoundingClientRect(),size=tip.current.getBoundingClientRect();
    setPosition(itemTooltipPosition(rect,window.innerWidth,window.innerHeight,size.width,size.height));
    window.addEventListener('scroll',dismiss,true);window.addEventListener('resize',dismiss);
    const outside=(e:PointerEvent)=>{if(!anchor.current?.contains(e.target as Node))dismiss();};
    if(touchReveal)document.addEventListener('pointerdown',outside);
    return ()=>{window.removeEventListener('scroll',dismiss,true);window.removeEventListener('resize',dismiss);if(touchReveal)document.removeEventListener('pointerdown',outside);};
  },[open,description,price,detail,touchReveal]);
  return <span ref={anchor} data-item-tooltip={id} className="inline-flex min-w-0 justify-center"
    onPointerEnter={e=>{if(e.pointerType==='mouse'||e.pointerType==='pen')reveal();}} onPointerLeave={e=>{if(!touchReveal||e.pointerType!=='touch')dismiss();}}
    onFocus={e=>{if((e.target as HTMLElement).matches(':focus-visible'))reveal();}} onBlur={dismiss}
    onPointerDown={e=>{if(e.pointerType==='touch'){if(touchReveal)reveal();else dismiss();}}} onKeyDown={e=>{if(e.key==='Escape')dismiss();}}>
    {cloneElement(children,{'aria-describedby':uid})}
    <span id={uid} className="sr-only">{BAG_ITEM_LABELS[id]} · {description}{level?' · '+level:''}{price?' · '+price:''}{detail?' · '+detail:''}{recipe?' · Công thức: '+recipe.materials.map(m=>m.count+' × '+IONIA_GEAR[m.id].title).join(', ')+(recipe.gold?' + '+recipe.gold.toLocaleString('vi-VN')+' vàng':''):''}</span>
    {open&&typeof document!=='undefined'&&createPortal(<div ref={tip} role="tooltip" aria-hidden="true" data-item-tooltip-popup={id}
      data-item-rarity={itemRarity(id)} className={`pointer-events-none fixed z-[1000] w-60 max-w-[calc(100vw-16px)] rounded border ${itemBorderClass(id)} bg-[#090f1c]/98 p-2.5 text-left text-[11px] leading-snug text-slate-200 shadow-xl`}
      style={{left:position?.left??0,top:position?.top??0,visibility:position?'visible':'hidden'}}>
      <div className="mb-1 text-xs font-bold text-amber-200">{BAG_ITEM_LABELS[id]}</div>
      <p><ItemDescription description={description}/></p>
      {recipe&&<ItemRecipeDetails recipe={recipe}/>}
      {level&&<p className="mt-1 text-slate-400">{level}</p>}
      {detail&&<p className="mt-1 text-teal-200">{detail}</p>}
      {price&&<p className="mt-1 flex items-center gap-1 font-semibold text-amber-300">{price}<img src="/assets/icons/money_icon.svg" alt="" className="size-3"/></p>}
    </div>,document.body)}
  </span>;
}
