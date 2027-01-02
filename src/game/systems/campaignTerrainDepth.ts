import {restHubForRegion} from '../campaign/restHubs';
import type { Platform, RegionId } from '../types';
import { getCachedImage } from './imageCache';
import {drawPaintedTerrain,getPaintedTerrainAtlas} from './paintedTerrain';

const ASSET_ROOT = '/assets/terrain/campaign/materials/';
type Theme = {
  material: string; cap: string; capLight: string; joint: string;
  rimLight: string; rim: string; rimShade: string;
  front: string; bottom: string; arch: string; accent: string; growth?: string;
};

const THEMES = {
  ionia_kennen_race:{material:"stone-tiles-02.webp",cap:"#8b806c",capLight:"#e2cb9d",joint:"#574e41",rimLight:"#d9b27d",rim:"#977e61",rimShade:"#57584a",front:"#626951",bottom:"#334539",arch:"#293b32",accent:"#e5bf8f",growth:"#9da76a"},
  shadow_order_ruins:{material:'stone-tiles-02.webp',cap:'#51495e',capLight:'#a295ab',joint:'#2b2437',rimLight:'#a45f73',rim:'#693a50',rimShade:'#392439',front:'#403748',bottom:'#211c2e',arch:'#181522',accent:'#b66f8c'},
  ionia_village: { material: 'stone-tiles-02.webp', cap: '#686674', capLight: '#a8a4b2', joint: '#34323e',
    rimLight: '#cb7775', rim: '#a54c4e', rimShade: '#632c35', front: '#424451', bottom: '#253044', arch: '#1c2638', accent: '#d58c85', growth: '#818761' },
  ionia_forest: { material: 'mossy-sandstone.webp', cap: '#556858', capLight: '#99a68a', joint: '#263c35',
    rimLight: '#92a66e', rim: '#607a52', rimShade: '#364f3d', front: '#3a5147', bottom: '#182e31', arch: '#142826', accent: '#8fbd9e', growth: '#849964' },
  ionia_wind_temple: {material:'mossy-sandstone.webp',cap:'#687b6a',capLight:'#adbfa0',joint:'#354a3e',
    rimLight:'#b2b78b',rim:'#748561',rimShade:'#47564b',front:'#475d5a',bottom:'#243a46',arch:'#243036',accent:'#b2c9a7',growth:'#80966b'},
  ionia_spirit_falls: {material:'mossy-sandstone.webp',cap:'#397263',capLight:'#93bc93',joint:'#274c4c',
    rimLight:'#91b59e',rim:'#5d8b79',rimShade:'#304f5a',front:'#3b5260',bottom:'#182d3e',arch:'#1a3040',accent:'#88e4dd',growth:'#719b78'},
  ionia_atakhan_camp: {material:'mossy-sandstone.webp',cap:'#718866',capLight:'#becda1',joint:'#354a3e',
    rimLight:'#b3bf8c',rim:'#81956a',rimShade:'#475b42',front:'#4b6658',bottom:'#223d39',arch:'#243c31',accent:'#d7c5a2',growth:'#829e70'},
  ionia_border_gate: {material:'mossy-sandstone.webp',cap:'#7a7963',capLight:'#c2ba98',joint:'#465346',
    rimLight:'#cbba8a',rim:'#8d8c64',rimShade:'#4e6153',front:'#566958',bottom:'#27372d',arch:'#25342b',accent:'#d9bd7a',growth:'#83946c'},
  noxus_bastion: { material: 'red-sandstone-tiles.webp', cap: '#696067', capLight: '#a9939a', joint: '#30232d',
    rimLight: '#b57764', rim: '#784547', rimShade: '#49272f', front: '#514249', bottom: '#281e29', arch: '#231a23', accent: '#c0816a' },
  shurima_ruins: { material: 'seaworn-sandstone-brick.webp', cap: '#ab8257', capLight: '#e5bc7c', joint: '#6a503e',
    rimLight: '#edb871', rim: '#be8752', rimShade: '#8b5a3b', front: '#9a704f', bottom: '#60443b', arch: '#624439', accent: '#74a99f' },
  targon_rakkor:{material:'seaworn-sandstone-brick.webp',cap:'#8d7971',capLight:'#d7bca5',joint:'#695251',rimLight:'#e8c3a2',rim:'#9d7163',rimShade:'#634951',front:'#756372',bottom:'#483646',arch:'#473a4a',accent:'#e8c499'},
  targon_solari:{material:'stone-tiles-02.webp',cap:'#af9069',capLight:'#ffe4b0',joint:'#866d5b',rimLight:'#f3d08f',rim:'#c59a5a',rimShade:'#805434',front:'#987c63',bottom:'#493948',arch:'#6b4f41',accent:'#ffe3a0'},
  targon_lunari:{material:'stone-tiles-02.webp',cap:'#485b85',capLight:'#a4b8df',joint:'#30416c',rimLight:'#b0d5f6',rim:'#5275a4',rimShade:'#273458',front:'#405074',bottom:'#1c2946',arch:'#1d2a47',accent:'#b9dcff'},
  targon_summit:{material:'stone-tiles-02.webp',cap:'#777099',capLight:'#dad1ef',joint:'#51436f',rimLight:'#d8c5ff',rim:'#8c74b4',rimShade:'#493867',front:'#60557f',bottom:'#271f44',arch:'#392c5e',accent:'#ddc7ff'},
  ixtal_mistwood:{material:'mossy-sandstone.webp',cap:'#63805a',capLight:'#b2c98f',joint:'#16382c',rimLight:'#d6efa5',rim:'#798c50',rimShade:'#294d3d',front:'#294d3d',bottom:'#16382c',arch:'#16382c',accent:'#d6efa5',growth:'#63805a'},
  ixtal_elemental_valley:{material:'stone-tiles-02.webp',cap:'#8a967b',capLight:'#d4e2b0',joint:'#213f46',rimLight:'#81efe1',rim:'#9dae74',rimShade:'#42716a',front:'#42716a',bottom:'#213f46',arch:'#213f46',accent:'#81efe1',growth:'#8a967b'},
  ixtal_axiom_ruins:{material:'stone-tiles-02.webp',cap:'#847a57',capLight:'#d2c68e',joint:'#27352f',rimLight:'#f7d480',rim:'#aa9b58',rimShade:'#485748',front:'#485748',bottom:'#27352f',arch:'#27352f',accent:'#f7d480',growth:'#847a57'},
  ixtal_ixaocan:{material:'stone-tiles-02.webp',cap:'#8b9671',capLight:'#d8dcb8',joint:'#213a3a',rimLight:'#a0ffdb',rim:'#b6ab67',rimShade:'#44695d',front:'#44695d',bottom:'#213a3a',arch:'#213a3a',accent:'#a0ffdb',growth:'#8b9671'},
  piltover_harbor:{material:'stone-tiles-02.webp',cap:'#8b9aaa',capLight:'#d2e2df',joint:'#273f50',rimLight:'#8ee9f0',rim:'#c0a36c',rimShade:'#526372',front:'#526372',bottom:'#273f50',arch:'#273f50',accent:'#8ee9f0'},
  piltover_academy:{material:'stone-tiles-02.webp',cap:'#b39c78',capLight:'#f7e5b8',joint:'#354459',rimLight:'#9bdfff',rim:'#bf9b59',rimShade:'#686e76',front:'#686e76',bottom:'#354459',arch:'#354459',accent:'#9bdfff'},
  piltover_hextech:{material:'stone-tiles-02.webp',cap:'#736f6e',capLight:'#b4c6c7',joint:'#172c40',rimLight:'#7bf0ff',rim:'#b48552',rimShade:'#394550',front:'#394550',bottom:'#172c40',arch:'#172c40',accent:'#7bf0ff'},
  piltover_council:{material:'stone-tiles-02.webp',cap:'#b7b3a4',capLight:'#e7e8d9',joint:'#263f58',rimLight:'#9cebff',rim:'#c1a06b',rimShade:'#4e6377',front:'#4e6377',bottom:'#263f58',arch:'#263f58',accent:'#9cebff'},
  zaun_sump:{material:'stone-tiles-02.webp',cap:'#637c67',capLight:'#aeca9e',joint:'#223431',rimLight:'#a0c96a',rim:'#6a8a61',rimShade:'#374d42',front:'#314b43',bottom:'#1b2e2a',arch:'#223431',accent:'#a0c96a'},
  zaun_industrial:{material:'stone-tiles-02.webp',cap:'#656f6b',capLight:'#a9b6a5',joint:'#223431',rimLight:'#badb79',rim:'#85986d',rimShade:'#374d42',front:'#35413d',bottom:'#1b2e2a',arch:'#223431',accent:'#badb79'},
  zaun_market:{material:'stone-tiles-02.webp',cap:'#685b68',capLight:'#c2abaa',joint:'#223431',rimLight:'#b8e27a',rim:'#916c68',rimShade:'#374d42',front:'#453948',bottom:'#1b2e2a',arch:'#223431',accent:'#b8e27a'},
  zaun_chemtech:{material:'stone-tiles-02.webp',cap:'#586e57',capLight:'#98c687',joint:'#223431',rimLight:'#c1f455',rim:'#5f885b',rimShade:'#374d42',front:'#2e4239',bottom:'#1b2e2a',arch:'#223431',accent:'#c1f455'},
  bilgewater_harbor:{material:'stone-tiles-02.webp',cap:'#8d7956',capLight:'#d8c8a0',joint:'#53473a',rimLight:'#86e8d8',rim:'#d3aa70',rimShade:'#53473a',front:'#53473a',bottom:'#1c2630',arch:'#53473a',accent:'#86e8d8'},
  bilgewater_alley:{material:'stone-tiles-02.webp',cap:'#8d7956',capLight:'#d8c8a0',joint:'#53473a',rimLight:'#86e8d8',rim:'#d3aa70',rimShade:'#53473a',front:'#53473a',bottom:'#1c2630',arch:'#53473a',accent:'#86e8d8'},
  bilgewater_wreck:{material:'stone-tiles-02.webp',cap:'#8d7956',capLight:'#d8c8a0',joint:'#53473a',rimLight:'#86e8d8',rim:'#d3aa70',rimShade:'#53473a',front:'#53473a',bottom:'#1c2630',arch:'#53473a',accent:'#86e8d8'},
  bilgewater_strait:{material:'stone-tiles-02.webp',cap:'#8d7956',capLight:'#d8c8a0',joint:'#53473a',rimLight:'#86e8d8',rim:'#d3aa70',rimShade:'#53473a',front:'#53473a',bottom:'#1c2630',arch:'#53473a',accent:'#86e8d8'},
  isles_shore:{material:'stone-tiles-02.webp',cap:'#3e6159',capLight:'#a1cfc3',joint:'#213934',rimLight:'#88ecca',rim:'#507871',rimShade:'#213934',front:'#213934',bottom:'#1c2630',arch:'#213934',accent:'#88ecca'},
  isles_forest:{material:'stone-tiles-02.webp',cap:'#3e6159',capLight:'#a1cfc3',joint:'#213934',rimLight:'#88ecca',rim:'#507871',rimShade:'#213934',front:'#213934',bottom:'#1c2630',arch:'#213934',accent:'#88ecca'},
  isles_helia:{material:'stone-tiles-02.webp',cap:'#3e6159',capLight:'#a1cfc3',joint:'#213934',rimLight:'#88ecca',rim:'#507871',rimShade:'#213934',front:'#213934',bottom:'#1c2630',arch:'#213934',accent:'#88ecca'},
  isles_sanctum:{material:'stone-tiles-02.webp',cap:'#3e6159',capLight:'#a1cfc3',joint:'#213934',rimLight:'#88ecca',rim:'#507871',rimShade:'#213934',front:'#213934',bottom:'#1c2630',arch:'#213934',accent:'#88ecca'},
  void_icathia:{material:'stone-tiles-02.webp',cap:'#725881',capLight:'#c9a2e7',joint:'#362b4a',rimLight:'#db93ef',rim:'#946cc3',rimShade:'#362b4a',front:'#362b4a',bottom:'#1c2630',arch:'#362b4a',accent:'#db93ef'},
  void_chitin:{material:'stone-tiles-02.webp',cap:'#725881',capLight:'#c9a2e7',joint:'#362b4a',rimLight:'#db93ef',rim:'#946cc3',rimShade:'#362b4a',front:'#362b4a',bottom:'#1c2630',arch:'#362b4a',accent:'#db93ef'},
  void_abyss:{material:'stone-tiles-02.webp',cap:'#725881',capLight:'#c9a2e7',joint:'#362b4a',rimLight:'#db93ef',rim:'#946cc3',rimShade:'#362b4a',front:'#362b4a',bottom:'#1c2630',arch:'#362b4a',accent:'#db93ef'},
  void_rift:{material:'stone-tiles-02.webp',cap:'#725881',capLight:'#c9a2e7',joint:'#362b4a',rimLight:'#db93ef',rim:'#946cc3',rimShade:'#362b4a',front:'#362b4a',bottom:'#1c2630',arch:'#362b4a',accent:'#db93ef'},
  demacia_fields:{material:'stone-tiles-02.webp',cap:'#b8baa5',capLight:'#f2edcd',joint:'#6d7b7b',rimLight:'#f8df93',rim:'#c5b485',rimShade:'#6d7b7b',front:'#6d7b7b',bottom:'#1c2630',arch:'#6d7b7b',accent:'#f8df93'},
  demacia_petricite:{material:'stone-tiles-02.webp',cap:'#b8baa5',capLight:'#f2edcd',joint:'#6d7b7b',rimLight:'#f8df93',rim:'#c5b485',rimShade:'#6d7b7b',front:'#6d7b7b',bottom:'#1c2630',arch:'#6d7b7b',accent:'#f8df93'},
  demacia_silver:{material:'stone-tiles-02.webp',cap:'#b8baa5',capLight:'#f2edcd',joint:'#6d7b7b',rimLight:'#f8df93',rim:'#c5b485',rimShade:'#6d7b7b',front:'#6d7b7b',bottom:'#1c2630',arch:'#6d7b7b',accent:'#f8df93'},
  demacia_capital:{material:'stone-tiles-02.webp',cap:'#b8baa5',capLight:'#f2edcd',joint:'#6d7b7b',rimLight:'#f8df93',rim:'#c5b485',rimShade:'#6d7b7b',front:'#6d7b7b',bottom:'#1c2630',arch:'#6d7b7b',accent:'#f8df93'},
  freljord_tundra:{material:'stone-tiles-02.webp',cap:'#6c99b2',capLight:'#d8f1f4',joint:'#3b5a78',rimLight:'#9cf4ff',rim:'#9bc5de',rimShade:'#3b5a78',front:'#3b5a78',bottom:'#1c2630',arch:'#3b5a78',accent:'#9cf4ff'},
  freljord_pass:{material:'stone-tiles-02.webp',cap:'#6c99b2',capLight:'#d8f1f4',joint:'#3b5a78',rimLight:'#9cf4ff',rim:'#9bc5de',rimShade:'#3b5a78',front:'#3b5a78',bottom:'#1c2630',arch:'#3b5a78',accent:'#9cf4ff'},
  freljord_ice:{material:'stone-tiles-02.webp',cap:'#6c99b2',capLight:'#d8f1f4',joint:'#3b5a78',rimLight:'#9cf4ff',rim:'#9bc5de',rimShade:'#3b5a78',front:'#3b5a78',bottom:'#1c2630',arch:'#3b5a78',accent:'#9cf4ff'},
  freljord_fortress:{material:'stone-tiles-02.webp',cap:'#6c99b2',capLight:'#d8f1f4',joint:'#3b5a78',rimLight:'#9cf4ff',rim:'#9bc5de',rimShade:'#3b5a78',front:'#3b5a78',bottom:'#1c2630',arch:'#3b5a78',accent:'#9cf4ff'},
} as const satisfies Partial<Record<RegionId, Theme>>;

type DepthRegion = keyof typeof THEMES;
function isDepthRegion(id: RegionId): id is DepthRegion { return Object.hasOwn(THEMES, id); }

export function getCampaignTerrainMaterial(id: RegionId,style?:Platform['style']): string | undefined {
  id=restHubForRegion(id)?.next??id;
  return getPaintedTerrainAtlas(id,style) ?? (isDepthRegion(id) ? ASSET_ROOT + THEMES[id].material : undefined);
}

function polygon(ctx: CanvasRenderingContext2D, points: number[]): void {
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
}

function blend(ctx: CanvasRenderingContext2D, top: number, bottom: number, a: string, b: string) {
  const gradient = ctx.createLinearGradient(0, top, 0, bottom);
  gradient.addColorStop(0, a);
  gradient.addColorStop(1, b);
  return gradient;
}

function tiled(ctx: CanvasRenderingContext2D, left: number, right: number, y: number, h: number, sheet: HTMLImageElement | null, width: number, alpha: number): void {
  if (!sheet || h <= 0) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  for (let x = Math.floor(left / width) * width; x < right; x += width) {
    ctx.drawImage(sheet, x, y, width, h);
  }
  ctx.restore();
}

function stoneArches(ctx: CanvasRenderingContext2D, left: number, right: number, y: number, bottom: number, p: Theme, shurima: boolean): void {
  const interval = shurima ? 266 : 238;
  for (let x = Math.floor((left - interval / 2) / interval) * interval + interval / 2; x < right + interval / 2; x += interval) {
    const r = shurima ? 81 : 77;
    const spring = y + 96;
    ctx.fillStyle = p.arch;
    ctx.beginPath();
    ctx.moveTo(x - r, bottom);
    ctx.lineTo(x - r, spring);
    ctx.arc(x, spring, r, Math.PI, Math.PI * 2);
    ctx.lineTo(x + r, bottom);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = p.front;
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(x, spring, r + 5, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = p.rimShade;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, spring, r + 13, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha *= .5;
    ctx.beginPath();
    for (let ix = 0; ix <= 10; ++ix) {
      const a = Math.PI + Math.PI * ix / 10;
      ctx.moveTo(x + Math.cos(a) * r, spring + Math.sin(a) * r);
      ctx.lineTo(x + Math.cos(a) * (r + 13), spring + Math.sin(a) * (r + 13));
    }
    ctx.stroke();
    ctx.globalAlpha *= 2;
    if (shurima) {
      ctx.fillStyle = p.accent;
      polygon(ctx, [x + 111, y + 28, x + 119, y + 18, x + 127, y + 28, x + 119, y + 38]); ctx.fill();
    }
  }
}

function floorTrim(ctx: CanvasRenderingContext2D, left: number, right: number, y: number, p: Theme, id: DepthRegion): void {
  for (let x = Math.floor(left / 124) * 124; x < right; x += 124) {
    ctx.fillStyle = p.rimShade;
    ctx.fillRect(x + 119, y + 2, 2.5, 10);
    ctx.fillStyle = p.rimLight;
    ctx.fillRect(x + 4, y + 2, 109, 1.4);
    if (id === 'noxus_bastion') {
      ctx.fillStyle = p.accent;
      ctx.beginPath(); ctx.arc(x + 9, y + 7, 2, 0, Math.PI * 2); ctx.arc(x + 112, y + 7, 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p.rimShade;
      polygon(ctx, [x + 40, y + 15, x + 63, y + 34, x + 84, y + 15]); ctx.fill();
    }
  }
  if (id === 'ionia_village') {
    for (let x = Math.floor((left - 265) / 520) * 520 + 265; x < right + 85; x += 520) {
      ctx.fillStyle = p.rimShade;
      polygon(ctx, [x - 74, y + 1, x + 74, y + 1, x + 54, y + 16, x + 24, y + 22, x, y + 42, x - 24, y + 22, x - 54, y + 16]); ctx.fill();
      ctx.strokeStyle = p.rimLight; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - 72, y + 2); ctx.quadraticCurveTo(x - 32, y + 4, x - 20, y + 15);
      ctx.arc(x, y + 20, 12, -2.5, 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 16, y + 15); ctx.quadraticCurveTo(x + 28, y + 4, x + 70, y + 2); ctx.stroke();
    }
  }
}

function growth(ctx: CanvasRenderingContext2D, left: number, right: number, y: number, p: Theme, id: DepthRegion): void {
  if (!p.growth) return;
  const period = id === 'ionia_village' ? 370 : 202;
  ctx.strokeStyle = p.growth; ctx.fillStyle = p.growth;
  for (let x = Math.floor(left / period) * period + 55; x < right + 20; x += period) {
    for (let i = 0; i < 6; ++i) {
      const dx = x + i * 6, len = 12 + i % 4 * 7;
      ctx.lineWidth = i % 2 + 1;
      ctx.beginPath(); ctx.moveTo(dx, y + 4); ctx.quadraticCurveTo(dx + 13, y + 13, dx + 5, y + len); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(dx + 3, y + 6 + i % 3 * 4, 5, 2.8, -.48, 0, Math.PI * 2); ctx.fill();
    }
  }
}

/** Render-only. y remains the exact gameplay support line; deck thickness straddles it for an oblique read. */
export function drawCampaignTerrainDepth(ctx: CanvasRenderingContext2D, plat: Readonly<Platform>, id: RegionId, cameraX: number, viewWidth: number): boolean {
  id=restHubForRegion(id)?.next??id;
  if (!isDepthRegion(id)) return false;
  if(drawPaintedTerrain(ctx,plat,id,cameraX,viewWidth))return true;
  const { x, y, w, h, oneWay, style } = plat;
  const end = x + w;
  const left = Math.max(x, cameraX - 32), right = Math.min(end, cameraX + viewWidth + 32);
  if (left >= right) return true;
  const p: Theme = THEMES[id];
  const elevated = oneWay || h <= 32;
  const wood = elevated && style === 'wood';
  const top = y - (elevated ? 8 : id === 'ionia_village' ? 37 : 29);
  const front = y + (elevated ? 5 : 15);
  const bottom = y + h;
  const sheet = typeof Image === 'undefined' ? null : getCachedImage(ASSET_ROOT + p.material);
  ctx.save();
  polygon(ctx, [x, top + (elevated ? 2 : 0), end, top, end, front, end - (elevated ? 13 : 0), bottom, x + (elevated ? 13 : 0), bottom, x, front]);
  ctx.clip();

  ctx.fillStyle = blend(ctx, front, bottom, wood ? '#645140' : p.front, wood ? '#333c34' : p.bottom);
  ctx.fillRect(left, front, right - left, bottom - front);
  if (!wood) tiled(ctx, left, right, front, bottom - front, sheet, 282, elevated ? .15 : .19);
  if (!elevated && (id === 'ionia_village' || id === 'shurima_ruins')) {
    stoneArches(ctx, left, right, front, bottom, p, id === 'shurima_ruins');
    const shade = ctx.createLinearGradient(0, front, 0, bottom);
    shade.addColorStop(0, 'rgba(10,15,28,0)'); shade.addColorStop(1, 'rgba(10,15,28,.42)');
    ctx.fillStyle = shade; ctx.fillRect(left, front, right - left, bottom - front);
  }

  ctx.fillStyle = blend(ctx, top, front, wood ? '#665945' : p.cap, wood ? '#aa865d' : p.capLight);
  ctx.fillRect(left, top, right - left, front - top);
  if (!wood) tiled(ctx, left, right, top, front - top, sheet, elevated ? 136 : 280, .44);

  // Staggered joints get wider towards the camera, with thin lit seams.
  const rows = elevated ? 1 : 3;
  for (let row = 0; row < rows; ++row) {
    const a = top + (front - top) * (row / rows) ** 1.3;
    const b = top + (front - top) * ((row + 1) / rows) ** 1.3;
    ctx.globalAlpha *= .65;
    ctx.strokeStyle = wood ? '#5d4d3a' : p.joint; ctx.lineWidth = elevated ? .9 : 1.4;
    ctx.beginPath(); ctx.moveTo(left, a); ctx.lineTo(right, a);
    const block = elevated ? 54 : 72 + row * 14;
    for (let k = Math.floor(left / block) * block - block; k < right + block; k += block) {
      const offset = row % 2 * block * .44;
      const slant = (Math.floor(k / block) % 5 - 2) * (elevated ? 1 : 2.4);
      ctx.moveTo(k + offset, a); ctx.lineTo(k + offset + slant, b);
    }
    ctx.stroke();
    ctx.globalAlpha /= .65;
  }
  ctx.fillStyle = elevated ? (wood ? '#755a40' : p.rim) : p.rim;
  ctx.fillRect(left, front, right - left, elevated ? 5 : 12);
  ctx.fillStyle = wood ? '#bc9762' : p.rimLight;
  ctx.fillRect(left, front, right - left, elevated ? 1.7 : 2.6);
  ctx.fillStyle = p.rimShade;
  ctx.fillRect(left, front + (elevated ? 5 : 11), right - left, elevated ? 2 : 4.5);
  if (!elevated) {
    floorTrim(ctx, left, right, front, p, id);
    growth(ctx, left, right, front, p, id);
  }
  if (elevated) {
    // The thinnest bright seam stays where the character actually lands.
    ctx.globalAlpha *= .62;
    ctx.fillStyle = wood ? '#dbba79' : p.capLight;
    ctx.fillRect(left, y - 1, right - left, 1.4);
    ctx.globalAlpha /= .62;
  }
  ctx.restore();
  return true;
}
