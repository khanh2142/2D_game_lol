import type { HudSnapshot } from '../game/types';
import { potionUpgradeTier, type BagItemId } from '../game/systems/bagItems';

export function itemPotionTier(id:BagItemId,hud:Pick<HudSnapshot,'hpPotionHealPercent'|'manaPotionHealPercent'>):number {
  return id==='hp'?potionUpgradeTier(id,hud.hpPotionHealPercent):id==='mp'?potionUpgradeTier(id,hud.manaPotionHealPercent):0;
}

const frames=[
  {name:'silver',color:'#cbd5e1',shine:'#ffffff'},
  {name:'green',color:'#4ade80',shine:'#dcfce7'},
  {name:'blue',color:'#38bdf8',shine:'#e0f2fe'},
  {name:'gold',color:'#fbbf24',shine:'#fef3c7'},
] as const;

export function potionFrameStyle(tier:number){
  if(!Number.isInteger(tier)||tier<1||tier>12)return undefined;
  return frames[Math.floor((tier-1)/3)];
}

/** Thin, non-interactive SVG sweep follows the perimeter; no image/cooldown overlay or JS loop. */
export function PotionTierFrame({tier=0,round=false}:{tier?:number;round?:boolean}){
  const frame=potionFrameStyle(tier);
  if(!frame)return null;
  const rx=round?48:6;
  return <svg aria-hidden="true" data-potion-tier={tier} data-potion-frame={frame.name} className="pointer-events-none absolute inset-0 z-[5] h-full w-full overflow-hidden"
    viewBox="0 0 100 100" preserveAspectRatio="none">
    <rect x="2" y="2" width="96" height="96" rx={rx} fill="none" stroke={frame.color} strokeWidth="4" />
    <rect className="potion-tier-sweep" x="2" y="2" width="96" height="96" rx={rx} fill="none" stroke={frame.shine} strokeWidth="4.5" strokeLinecap="round" pathLength="100" strokeDasharray="16 84"/>
  </svg>;
}
