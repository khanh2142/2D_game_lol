import {getSkillPreview} from '../src/game/systems/skillPreview';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ChampionSkillPanel,SkillPreviewValues } from '../src/components/ChampionSkillPanel';
import type { HudSnapshot } from '../src/game/types';

test('Avatar skills default to passive with one detail panel and every champion has five icon choices', () => {
  for (const champion of ['yasuo', 'yone', 'karma', 'shen', 'irelia'] as const) {
    const hud = { champion, level: 4, attackDamage: 100, maxCdQ: 4, maxCdW: 5, maxCdE: 6, maxCdR: 7 } as HudSnapshot;
    const markup = renderToStaticMarkup(createElement(ChampionSkillPanel, { hud }));
    assert.equal((markup.match(/data-champion-skill=/g) ?? []).length, 5, champion);
    assert.match(markup, /data-champion-skill="Nội tại"[^>]*aria-pressed="true"/);
    assert.equal((markup.match(/<h3/g) ?? []).length, 1);
    assert.equal((markup.match(/id="champion-skill-detail"/g) ?? []).length, 1);
    assert.doesNotMatch(markup, /Hồi [4567] giây/);
  }
});

test('live damage and shield previews use actual current stats and guaranteed critical strikes',()=>{
 const h={champion:'irelia',attackDamage:200,magicPower:100,maxHp:2000,hp:1000,level:20} as HudSnapshot;
 assert.equal(getSkillPreview(h,'W')[0].value,'110 / 270');assert.equal(getSkillPreview(h,'E')[0].value,105);
 assert.equal(getSkillPreview({...h,attackDamage:300},'W')[0].value,'165 / 405');
 const k={...h,champion:'karma'} as HudSnapshot;assert.deepEqual(getSkillPreview(k,'Q').map(x=>x.value),[130,'210 / 80',290]);assert.equal(getSkillPreview(k,'E')[0].value,200);
 const sh={...h,champion:'shen'} as HudSnapshot;assert.equal(getSkillPreview(sh,'Q')[1].value,'35 / 35 / 40');assert.equal(getSkillPreview(sh,'R')[0].value,100);
 const y={...h,champion:'yone'} as HudSnapshot;assert.equal(getSkillPreview(y,'Q')[1].value,390);
 const html=renderToStaticMarkup(createElement(SkillPreviewValues,{hud:h,skill:'W'}));assert.match(html,/stat-icons\/attack.svg/);assert.match(html,/110 \/ 270/);assert.match(html,/data-skill-value="shield"/);
});
