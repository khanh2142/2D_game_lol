import {REST_HUBS,isRestHub} from '../campaign/restHubs';
import type { RegionDef, RegionId } from '../types';
import {getPaintedTerrainAtlas} from './paintedTerrain';

type Scene = {
  alpha: number; framing: number; rate: number; fallback: string;
  cap: string; light: string; layer: string; face: string; shadow: string;
  trim: string; accent: string; mist: string;
};

const IONIA_BG = '/src/assets/images/region_ionia_bg_1797381566781.webp';

export const CAMPAIGN_SCENES: Partial<Record<RegionId, Scene>> = {
  ionia_village: { alpha: .86, framing: .22, rate: .26, fallback: IONIA_BG, cap: '#7e8460', light: '#b3b38a',
    layer: '#726e59', face: '#4d5851', shadow: '#283d40', trim: '#8e6550', accent: '#e6a685', mist: '89,132,126' },
  ionia_forest: { alpha: .83, framing: .20, rate: .27, fallback: IONIA_BG, cap: '#456b56', light: '#80ac89',
    layer: '#365650', face: '#30454a', shadow: '#152b35', trim: '#465642', accent: '#89d6c4', mist: '52,122,118' },
  ionia_wind_temple: { alpha:.87, framing:.20, rate:.26, fallback:IONIA_BG, cap:'#53675c', light:'#a2bd9d',
    layer:'#455951', face:'#344753', shadow:'#172b34', trim:'#79694c', accent:'#c6b080', mist:'62,116,114' },
  ionia_spirit_falls: { alpha:.93, framing:.27, rate:.25, fallback:IONIA_BG, cap:'#406459', light:'#8fb492',
    layer:'#37535a', face:'#314353', shadow:'#18283b', trim:'#5c7777', accent:'#8ae9de', mist:'60,133,147' },
  ionia_atakhan_camp:{alpha:.95,framing:.32,rate:.20,fallback:IONIA_BG,cap:'#788b63',light:'#c1caa0',
    layer:'#5f7562',face:'#405a4a',shadow:'#243b3b',trim:'#847959',accent:'#e7c8a5',mist:'113,151,120'},
  ionia_border_gate: {alpha:.94,framing:.27,rate:.27,fallback:IONIA_BG,cap:'#65756a',light:'#b3bc8f',
    layer:'#4d5f54',face:'#38463b',shadow:'#1f302e',trim:'#857c59',accent:'#f5c97c',mist:'107,144,114'},
  ionia_kennen_race:{alpha:.93,framing:.24,rate:.24,fallback:IONIA_BG,cap:'#767d64',light:'#c5c9a2',layer:'#52675b',face:'#435a4b',shadow:'#243b39',trim:'#957b59',accent:'#f0c67d',mist:'107,144,114'},
  shadow_order_ruins:{alpha:.93,framing:.20,rate:.22,fallback:'/assets/terrain/campaign/shadow-order-ruins.webp',cap:'#52465e',light:'#b49aaa',layer:'#443745',face:'#393047',shadow:'#211c2e',trim:'#7c485b',accent:'#d38fa4',mist:'112,76,118'},
  noxus_bastion: { alpha: .88, framing: .24, rate: .29, fallback: '/src/assets/images/region_noxus_bg_1797381566853.webp',
    cap: '#665656', light: '#ac8881', layer: '#584349', face: '#41353d', shadow: '#261f2b', trim: '#6c453c', accent: '#d8896a', mist: '117,70,70' },
  shurima_ruins: { alpha: .88, framing: .28, rate: .28, fallback: '/src/assets/images/region_shurima_bg_1797381567048.webp',
    cap: '#c19a66', light: '#e1be82', layer: '#ad7954', face: '#8d5c43', shadow: '#4b3330', trim: '#a77951', accent: '#6f9e93', mist: '167,109,67' },
  targon_rakkor:{alpha:.96,framing:.24,rate:.24,fallback:'/assets/terrain/targon/targon_rakkor.svg',cap:'#967c73',light:'#e7bfa3',layer:'#655269',face:'#574a62',shadow:'#382f46',trim:'#9d7163',accent:'#ffd9a0',mist:'172,119,151'},
  targon_solari:{alpha:.96,framing:.26,rate:.25,fallback:'/assets/terrain/targon/targon_solari.svg',cap:'#a68c69',light:'#f8deb4',layer:'#917347',face:'#78634e',shadow:'#584257',trim:'#c59a5a',accent:'#ffdb82',mist:'206,169,116'},
  targon_lunari:{alpha:.96,framing:.24,rate:.24,fallback:'/assets/terrain/targon/targon_lunari.svg',cap:'#52678c',light:'#a4b8df',layer:'#394e7b',face:'#364268',shadow:'#212a49',trim:'#6681b2',accent:'#a9caff',mist:'80,106,166'},
  targon_summit:{alpha:.96,framing:.23,rate:.21,fallback:'/assets/terrain/targon/targon_summit.svg',cap:'#777099',light:'#ded2ef',layer:'#4f4278',face:'#544976',shadow:'#272045',trim:'#9d86bb',accent:'#dfc8ff',mist:'113,90,172'},
  ixtal_mistwood:{alpha:.96,framing:.25,rate:.22,fallback:'/assets/terrain/ixtal/ixtal_mistwood.svg',cap:'#63805a',light:'#b2c98f',layer:'#275849',face:'#294d3d',shadow:'#16382c',trim:'#798c50',accent:'#d6efa5',mist:'89,142,112'},
  ixtal_elemental_valley:{alpha:.96,framing:.25,rate:.22,fallback:'/assets/terrain/ixtal/ixtal_elemental_valley.svg',cap:'#8a967b',light:'#d4e2b0',layer:'#398881',face:'#42716a',shadow:'#213f46',trim:'#9dae74',accent:'#81efe1',mist:'85,156,148'},
  ixtal_axiom_ruins:{alpha:.96,framing:.25,rate:.22,fallback:'/assets/terrain/ixtal/ixtal_axiom_ruins.svg',cap:'#847a57',light:'#d2c68e',layer:'#526750',face:'#485748',shadow:'#27352f',trim:'#aa9b58',accent:'#f7d480',mist:'109,140,105'},
  ixtal_ixaocan:{alpha:.96,framing:.25,rate:.22,fallback:'/assets/terrain/ixtal/ixtal_ixaocan.svg',cap:'#8b9671',light:'#d8dcb8',layer:'#658b80',face:'#44695d',shadow:'#213a3a',trim:'#b6ab67',accent:'#a0ffdb',mist:'97,151,141'},
  piltover_harbor:{alpha:.98,framing:.24,rate:.24,fallback:'/assets/terrain/piltover/piltover_harbor.svg',cap:'#8b9aaa',light:'#d2e2df',layer:'#64778a',face:'#526372',shadow:'#273f50',trim:'#c0a36c',accent:'#8ee9f0',mist:'111,156,170'},
  piltover_academy:{alpha:.98,framing:.24,rate:.24,fallback:'/assets/terrain/piltover/piltover_academy.svg',cap:'#b39c78',light:'#f7e5b8',layer:'#7f8a91',face:'#686e76',shadow:'#354459',trim:'#bf9b59',accent:'#9bdfff',mist:'151,176,188'},
  piltover_hextech:{alpha:.98,framing:.24,rate:.24,fallback:'/assets/terrain/piltover/piltover_hextech.svg',cap:'#736f6e',light:'#b4c6c7',layer:'#3d5964',face:'#394550',shadow:'#172c40',trim:'#b48552',accent:'#7bf0ff',mist:'84,137,161'},
  piltover_council:{alpha:.98,framing:.24,rate:.24,fallback:'/assets/terrain/piltover/piltover_council.svg',cap:'#b7b3a4',light:'#e7e8d9',layer:'#6e8296',face:'#4e6377',shadow:'#263f58',trim:'#c1a06b',accent:'#9cebff',mist:'113,159,192'},
  zaun_sump:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/zaun/zaun_sump.svg',cap:'#637c67',light:'#aeca9e',layer:'#455e54',face:'#314b43',shadow:'#223431',trim:'#6a8a61',accent:'#a0c96a',mist:'102,146,97'},
  zaun_industrial:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/zaun/zaun_industrial.svg',cap:'#656f6b',light:'#a9b6a5',layer:'#455e54',face:'#35413d',shadow:'#223431',trim:'#85986d',accent:'#badb79',mist:'102,146,97'},
  zaun_market:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/zaun/zaun_market.svg',cap:'#685b68',light:'#c2abaa',layer:'#455e54',face:'#453948',shadow:'#223431',trim:'#916c68',accent:'#b8e27a',mist:'102,146,97'},
  zaun_chemtech:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/zaun/zaun_chemtech.svg',cap:'#586e57',light:'#98c687',layer:'#455e54',face:'#2e4239',shadow:'#223431',trim:'#5f885b',accent:'#c1f455',mist:'102,146,97'},
  bilgewater_harbor:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/bilgewater/bilgewater_harbor.svg',cap:'#8d7956',light:'#d8c8a0',layer:'#53473a',face:'#53473a',shadow:'#1c2630',trim:'#d3aa70',accent:'#86e8d8',mist:'116,135,145'},
  bilgewater_alley:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/bilgewater/bilgewater_alley.svg',cap:'#8d7956',light:'#d8c8a0',layer:'#53473a',face:'#53473a',shadow:'#1c2630',trim:'#d3aa70',accent:'#86e8d8',mist:'116,135,145'},
  bilgewater_wreck:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/bilgewater/bilgewater_wreck.svg',cap:'#8d7956',light:'#d8c8a0',layer:'#53473a',face:'#53473a',shadow:'#1c2630',trim:'#d3aa70',accent:'#86e8d8',mist:'116,135,145'},
  bilgewater_strait:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/bilgewater/bilgewater_strait.svg',cap:'#8d7956',light:'#d8c8a0',layer:'#53473a',face:'#53473a',shadow:'#1c2630',trim:'#d3aa70',accent:'#86e8d8',mist:'116,135,145'},
  isles_shore:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/shadow-isles/isles_shore.svg',cap:'#3e6159',light:'#a1cfc3',layer:'#213934',face:'#213934',shadow:'#1c2630',trim:'#507871',accent:'#88ecca',mist:'116,135,145'},
  isles_forest:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/shadow-isles/isles_forest.svg',cap:'#3e6159',light:'#a1cfc3',layer:'#213934',face:'#213934',shadow:'#1c2630',trim:'#507871',accent:'#88ecca',mist:'116,135,145'},
  isles_helia:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/shadow-isles/isles_helia.svg',cap:'#3e6159',light:'#a1cfc3',layer:'#213934',face:'#213934',shadow:'#1c2630',trim:'#507871',accent:'#88ecca',mist:'116,135,145'},
  isles_sanctum:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/shadow-isles/isles_sanctum.svg',cap:'#3e6159',light:'#a1cfc3',layer:'#213934',face:'#213934',shadow:'#1c2630',trim:'#507871',accent:'#88ecca',mist:'116,135,145'},
  void_icathia:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/void/void_icathia.svg',cap:'#725881',light:'#c9a2e7',layer:'#362b4a',face:'#362b4a',shadow:'#1c2630',trim:'#946cc3',accent:'#db93ef',mist:'116,135,145'},
  void_chitin:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/void/void_chitin.svg',cap:'#725881',light:'#c9a2e7',layer:'#362b4a',face:'#362b4a',shadow:'#1c2630',trim:'#946cc3',accent:'#db93ef',mist:'116,135,145'},
  void_abyss:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/void/void_abyss.svg',cap:'#725881',light:'#c9a2e7',layer:'#362b4a',face:'#362b4a',shadow:'#1c2630',trim:'#946cc3',accent:'#db93ef',mist:'116,135,145'},
  void_rift:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/void/void_rift.svg',cap:'#725881',light:'#c9a2e7',layer:'#362b4a',face:'#362b4a',shadow:'#1c2630',trim:'#946cc3',accent:'#db93ef',mist:'116,135,145'},
  demacia_fields:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/demacia/demacia_fields.svg',cap:'#b8baa5',light:'#f2edcd',layer:'#6d7b7b',face:'#6d7b7b',shadow:'#1c2630',trim:'#c5b485',accent:'#f8df93',mist:'116,135,145'},
  demacia_petricite:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/demacia/demacia_petricite.svg',cap:'#b8baa5',light:'#f2edcd',layer:'#6d7b7b',face:'#6d7b7b',shadow:'#1c2630',trim:'#c5b485',accent:'#f8df93',mist:'116,135,145'},
  demacia_silver:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/demacia/demacia_silver.svg',cap:'#b8baa5',light:'#f2edcd',layer:'#6d7b7b',face:'#6d7b7b',shadow:'#1c2630',trim:'#c5b485',accent:'#f8df93',mist:'116,135,145'},
  demacia_capital:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/demacia/demacia_capital.svg',cap:'#b8baa5',light:'#f2edcd',layer:'#6d7b7b',face:'#6d7b7b',shadow:'#1c2630',trim:'#c5b485',accent:'#f8df93',mist:'116,135,145'},
  freljord_tundra:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/freljord/freljord_tundra.svg',cap:'#6c99b2',light:'#d8f1f4',layer:'#3b5a78',face:'#3b5a78',shadow:'#1c2630',trim:'#9bc5de',accent:'#9cf4ff',mist:'116,135,145'},
  freljord_pass:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/freljord/freljord_pass.svg',cap:'#6c99b2',light:'#d8f1f4',layer:'#3b5a78',face:'#3b5a78',shadow:'#1c2630',trim:'#9bc5de',accent:'#9cf4ff',mist:'116,135,145'},
  freljord_ice:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/freljord/freljord_ice.svg',cap:'#6c99b2',light:'#d8f1f4',layer:'#3b5a78',face:'#3b5a78',shadow:'#1c2630',trim:'#9bc5de',accent:'#9cf4ff',mist:'116,135,145'},
  freljord_fortress:{alpha:.97,framing:.24,rate:.24,fallback:'/assets/terrain/freljord/freljord_fortress.svg',cap:'#6c99b2',light:'#d8f1f4',layer:'#3b5a78',face:'#3b5a78',shadow:'#1c2630',trim:'#9bc5de',accent:'#9cf4ff',mist:'116,135,145'},
};

for(const h of REST_HUBS){const scene=CAMPAIGN_SCENES[h.next];if(scene)CAMPAIGN_SCENES[h.id]={...scene,framing:.12,rate:.15};}

function inView(x: number, cameraX: number, width: number) {
  return x >= cameraX - 170 && x <= cameraX + width + 170;
}

function poly(ctx: CanvasRenderingContext2D, color: string, points: number[]) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  ctx.fill();
}

function lantern(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.fillStyle = '#41544e';
  ctx.fillRect(x - 3, y - 55, 6, 53);
  poly(ctx, '#41544e', [x - 16, y - 55, x, y - 65, x + 16, y - 55]);
  ctx.fillStyle = 'rgba(41,59,53,.85)';
  ctx.fillRect(x - 9, y - 54, 18, 23);
  ctx.fillStyle = color;
  ctx.fillRect(x - 5, y - 51, 10, 14);
}

export function drawCampaignSetDressing(
  ctx: CanvasRenderingContext2D, region: RegionDef, cameraX: number, vw: number, time: number,
) {
  const p = CAMPAIGN_SCENES[region.id];
  if (!p || getPaintedTerrainAtlas(region.id)||isRestHub(region.id)) return;
  for (let index = 1; index <= 5; index++) {
    const x = region.width * (index / 6) - 24;
    const y = (region.id==='ionia_wind_temple'||region.id==='ionia_spirit_falls'||region.id==='ionia_border_gate'||region.id.startsWith('targon_')||region.id.startsWith('ixtal_')||region.id.startsWith('piltover_')||region.id.startsWith('zaun_')||['bilgewater_','isles_','void_','demacia_','freljord_'].some(p=>region.id.startsWith(p))) ? (region.platforms.find(p=>!p.oneWay && x>=p.x && x<p.x+p.w)?.y??region.groundY) : region.groundY;
    if (!inView(x, cameraX, vw) || region.portals.some((portal) => Math.abs(x - portal.x) < 115)
      || region.npcs.some((npc) => Math.abs(x - npc.x) < 105)) continue;
    ctx.save();
    ctx.globalAlpha = .5;
    if (region.id === 'ionia_village' || region.id === 'ionia_wind_temple' || region.id==='ionia_border_gate') {
      lantern(ctx, x, y, p.accent);
      ctx.strokeStyle = '#677750';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x - 22, y);
      ctx.quadraticCurveTo(x - 25, y - 16, x - 32, y - 18);
      ctx.moveTo(x + 16, y - 2);
      ctx.quadraticCurveTo(x + 21, y - 14, x + 29, y - 17);
      ctx.stroke();
    } else if (region.id === 'ionia_forest' || region.id==='ionia_spirit_falls'||region.id==='ionia_atakhan_camp') {
      for (let f = -2; f <= 2; f++) {
        const dx = f * 8;
        ctx.fillStyle = f % 2 ? p.cap : p.light;
        ctx.beginPath();
        ctx.moveTo(x + dx, y);
        ctx.quadraticCurveTo(x + dx - 16, y - 10, x + dx * 1.25 - 7, y - 21 + Math.abs(f) * 5);
        ctx.quadraticCurveTo(x + dx + 6, y - 11, x + dx, y);
        ctx.fill();
      }
      ctx.fillStyle = p.accent;
      ctx.beginPath();
      ctx.arc(x + 10, y - 22 + Math.sin(time * 1.5 + index) * 4, 2.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (region.id === 'noxus_bastion') {
      poly(ctx, '#30252b', [x - 17, y, x - 12, y - 14, x - 3, y - 16, x - 3, y - 128, x + 3, y - 133, x + 4, y - 15, x + 12, y - 10, x + 16, y]);
      const sway = Math.sin(time * 1.9 + index) * 6;
      poly(ctx, '#823e45', [x + 3, y - 119, x + 29, y - 113, x + 27 + sway, y - 60, x + 16 + sway, y - 70, x + 6, y - 63]);
      poly(ctx, p.accent, [x + 9, y - 112, x + 15, y - 112, x + 19, y - 90, x + 12, y - 96]);
    } else {
      poly(ctx, p.shadow, [x - 26, y, x - 17, y - 12, x - 8, y - 12, x - 10, y - 66, x + 2, y - 77, x + 14, y - 70, x + 11, y - 12, x + 26, y - 7, x + 28, y]);
      poly(ctx, p.cap, [x - 8, y - 64, x + 3, y - 72, x + 9, y - 67, x + 5, y - 16, x - 6, y - 13]);
      poly(ctx, p.accent, [x - 6, y - 50, x + 5, y - 52, x + 6, y - 48, x - 6, y - 46]);
    }
    ctx.restore();
  }
}

export function drawCampaignHaze(ctx: CanvasRenderingContext2D, regionId: RegionId, w: number, h: number) {
  const scene = CAMPAIGN_SCENES[regionId];
  if (!scene) return;
  const fade = ctx.createLinearGradient(0, .55 * h, 0, h);
  fade.addColorStop(0, `rgba(${scene.mist},0)`);
  fade.addColorStop(.7, `rgba(${scene.mist},.14)`);
  fade.addColorStop(1, `rgba(${scene.mist},.25)`);
  ctx.fillStyle = fade;
  ctx.fillRect(0, .55 * h, w, .45 * h);
}
