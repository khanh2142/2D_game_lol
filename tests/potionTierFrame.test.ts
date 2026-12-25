import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {potionUpgradeTier,potionBuyPrice} from '../src/game/systems/bagItems';
import {itemPotionTier,potionFrameStyle,PotionTierFrame,PotionTierFrameArtwork,POTION_TIER_FRAMES_ENABLED} from '../src/components/PotionTierFrame';
import {PlayerInventory} from '../src/components/PlayerInventory';
import {ShopTradeTabs} from '../src/components/ShopTradeTabs';
import {WildRiftCombatCluster} from '../src/components/MobileControls';
import type {HudSnapshot} from '../src/game/types';

test('all 12 upgraded HP and MP tiers use four groups of three; base and invalid values stay ordinary',()=>{
  for(let i=0;i<=12;i++){
    assert.equal(potionUpgradeTier('hp',8+i),i);
    assert.equal(potionUpgradeTier('mp',10+i),i);
    assert.equal(potionFrameStyle(i)?.name,i===0?undefined:['silver','green','blue','gold'][Math.floor((i-1)/3)]);
    assert.equal(potionBuyPrice('hp',8+i),35+10*i);
    assert.equal(potionBuyPrice('mp',10+i),40+10*i);
  }
  assert.equal(potionUpgradeTier('mp',undefined),0);
  assert.equal(potionUpgradeTier('hp',900),12);
  assert.equal(potionFrameStyle(13),undefined);
  assert.equal(renderToStaticMarkup(createElement(PotionTierFrame,{tier:0})),'');
});
test('inventory and shop respect the frame toggle while retaining current HP/MP upgrade tiers',()=>{
  const hud={hpPotions:3,manaPotions:7,hpPotionHealPercent:11,manaPotionHealPercent:20,gold:1000,level:70,champion:'karma',ioniaGear:{},ioniaGearStored:{}} as HudSnapshot;
  assert.equal(itemPotionTier('hp',hud),3);assert.equal(itemPotionTier('mp',hud),10);assert.equal(itemPotionTier('boots',hud),0);
  const bag=renderToStaticMarkup(createElement(PlayerInventory,{hud,left:null}));
  const shop=renderToStaticMarkup(createElement(ShopTradeTabs,{hud,offers:(['hp','mp'] as const).map(id=>({id,description:'Bình',count:1,buy:()=>({ok:true,message:''})}))}));
  for(const html of [bag,shop]){
    if(POTION_TIER_FRAMES_ENABLED){
      assert.match(html,/data-potion-tier="3" data-potion-frame="silver"/);
      assert.match(html,/data-potion-tier="10" data-potion-frame="gold"/);
    }else{
      assert.doesNotMatch(html,/data-potion-frame=/);
      assert.match(html,/border-slate-500/);
    }
  }
});
test('mobile quick slots keep count and cooldown above a non-interactive circular frame',()=>{
  const html=renderToStaticMarkup(createElement(WildRiftCombatCluster,{isYone:false,onTouchKey:()=>{},skills:[{hotkey:'1',label:'Bình máu',cd:0.5,maxCd:1,quantity:37,potionTier:9,iconSrc:'/assets/icon/poro_health_potion.png',size:44,right:160,bottom:26,onClick:()=>{}}]}));
  if(POTION_TIER_FRAMES_ENABLED){
    assert.match(html,/data-potion-tier="9" data-potion-frame="blue"/);
    assert.match(html,/rx="48"/);
  }else{
    assert.doesNotMatch(html,/data-potion-frame=/);
    assert.match(html,/border-slate-500\/80/);
  }
  assert.match(html,/data-mobile-skill-cooldown/);
  assert.match(html,/>37</);
});


test('each upgraded tier has two opposite moving highlights in the matching color family',()=>{
  for(const [tier,shine] of [[1,'#f1f5f9'],[4,'#a3ffb2'],[7,'#8be9ff'],[10,'#ffeb7a']] as const){
    const html=renderToStaticMarkup(createElement(PotionTierFrameArtwork,{tier}));
    assert.match(html,/stroke-dasharray="12 38 12 38"/);
    assert.match(html,new RegExp('stroke="'+shine+'"'));
    assert.match(html,/pathLength="100"/);
    assert.match(html,/pointer-events-none/);
    if(!POTION_TIER_FRAMES_ENABLED)assert.equal(renderToStaticMarkup(createElement(PotionTierFrame,{tier})), '');
  }
});
