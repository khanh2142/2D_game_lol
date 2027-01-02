import {getSkillPreview} from '../src/game/systems/skillPreview';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ChampionSkillPanel,SkillPreviewValues } from '../src/components/ChampionSkillPanel';
import { SkillDescription } from '../src/components/SkillDescription';
import { ALLY_CHAMPION_SKILLS } from '../src/game/champions/ionianChampionCatalog';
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
 assert.equal(getSkillPreview(h,'W')[0].value,'110 / 270');assert.equal(getSkillPreview(h,'W')[1].value,'50%');assert.equal(getSkillPreview(h,'W')[2].value,'40%');assert.deepEqual(getSkillPreview(h,'Q').slice(0,2).map(x=>x.value),[240,252]);assert.deepEqual(getSkillPreview(h,'R').map(x=>x.value),[350]);assert.equal(getSkillPreview(h,'E')[0].value,105);
 assert.equal(getSkillPreview({...h,attackDamage:300},'W')[0].value,'165 / 405');
 const k={...h,champion:'karma'} as HudSnapshot;assert.deepEqual(getSkillPreview(k,'Q').map(x=>x.value),[130,'210 / 80',290]);assert.equal(getSkillPreview(k,'E')[0].value,200);
 const sh={...h,champion:'shen'} as HudSnapshot;assert.equal(getSkillPreview(sh,'Q')[1].value,'35 / 35 / 40');assert.equal(getSkillPreview(sh,'R')[0].value,80);assert.equal(getSkillPreview(sh,'P')[0].value,105);
 const y={...h,champion:'yone'} as HudSnapshot;assert.equal(getSkillPreview(y,'Q')[1].value,390);
 const html=renderToStaticMarkup(createElement(SkillPreviewValues,{hud:h,skill:'W'}));assert.match(html,/stat-icons\/attack.svg/);assert.match(html,/110 \/ 270/);assert.match(html,/data-skill-value="shield"/);
});

test('special skill modes have separate readable sections with clear headings',()=>{
 for(const key of ['W','E'] as const){
  const skill=ALLY_CHAMPION_SKILLS.yunara.skills.find(s=>s.key===key)!;
  const html=renderToStaticMarkup(createElement(SkillDescription,{detail:skill.detail}));
  assert.equal((html.match(/data-skill-description-section=/g)??[] ).length,key==='W'?3:2);
  assert.match(html,/<strong[^>]*>Siêu Phàm: <\/strong>/);
  assert.match(html,/<\/p><p data-skill-description-section=""/);
 }
 const karma=ALLY_CHAMPION_SKILLS.karma.skills[0];
 const html=renderToStaticMarkup(createElement(SkillDescription,{detail:karma.detail,mantraDetail:karma.mantraDetail}));
 assert.match(html,/>Bản thường: <\/strong>/);
 assert.match(html,/>Cường hóa \(Mantra\): <\/strong>/);
 assert.equal((html.match(/data-skill-description-section=/g)??[]).length,2);
 const xin=ALLY_CHAMPION_SKILLS.xinzhao.skills[2];
 assert.match(renderToStaticMarkup(createElement(SkillDescription,{detail:xin.detail})),/>Không có mục tiêu: <\/strong>/);
 const plain=renderToStaticMarkup(createElement(SkillDescription,{detail:'Dựng tường gió chặn đạn bay.'}));
 assert.equal((plain.match(/data-skill-description-section=/g)??[]).length,1);
 assert.doesNotMatch(plain,/<strong/);
 const special=renderToStaticMarkup(createElement(SkillDescription,{detail:'Hiệu ứng thường.\nĐặc biệt: hiệu ứng bổ sung.'}));
 assert.match(special,/>Đặc biệt: <\/strong>/);
});

test('three new champion skill descriptions and live preview give explicit formulas and current values',()=>{
 const h={attackDamage:200,magicPower:100,maxHp:2000,hp:1500,level:30,ioniaGear:{}} as HudSnapshot;
 const y={...h,champion:'yunara'} as HudSnapshot;
 assert.deepEqual(getSkillPreview(y,'Nội tại').map(x=>x.value),[200,16,60]);
 assert.deepEqual(getSkillPreview(y,'Q').map(x=>x.value),[30,46,76,'45% / 4s']);
 assert.deepEqual(getSkillPreview(y,'W').map(x=>x.value),[126,18,198,270]);
 for(const skill of ['Nội tại','Q','W','E','R'])assert.ok(getSkillPreview(y,skill).length>0,skill);
 const x={...h,champion:'xinzhao'} as HudSnapshot;
 assert.equal(getSkillPreview(x,'R')[0].value,320);
 assert.deepEqual(getSkillPreview(x,'W').map(x=>x.value),['115 / 200',315]);
 const z={...h,champion:'zaahen'} as HudSnapshot;
 assert.equal(getSkillPreview(z,'R')[0].value,290);
 assert.deepEqual(getSkillPreview(z,'Q').slice(0,4).map(x=>x.value),[325,135,84,325]);
 for(const champ of ['yunara','xinzhao','zaahen'] as const){
  const meta=ALLY_CHAMPION_SKILLS[champ];
  assert.match(meta.passiveDetail,/\d/);
  for(const skill of meta.skills)assert.match(skill.detail,/\d/,champ+skill.key);
 }
});
