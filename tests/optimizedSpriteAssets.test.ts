import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { spriteImageHeader } from './helpers/spriteImageHeader';

// Preserve dimensions and alpha-bearing format; the v0.6.54 transfer optimization
// allows perceptually checked high-quality color compression with unchanged alpha.
const optimized = [
  ['public/assets/aistudio/karma_attack_spritesheet_transparent_4bb017da.webp', 2048, 430],
  ['public/assets/aistudio/karma_hit_spritesheet_transparent_cabf2e9b.webp', 2048, 430],
  ['public/assets/aistudio/karma_idle_spritesheet_transparent_00ab8da4.webp', 2048, 439],
  ['public/assets/aistudio/karma_jump_spritesheet_transparent_0403ac9b.webp', 2520, 522],
  ['public/assets/aistudio/karma_run_spritesheet_transparent_1746f35f.webp', 2520, 407],
  ['public/assets/aistudio/karma_skill_spritesheet_transparent_5ab1dbeb.webp', 2048, 430],
  ['public/assets/irelia/model/irelia-aa-diagonal.webp', 1774, 887],
  ['public/assets/irelia/model/irelia-aa-whirl.webp', 1774, 887],
  ['public/assets/irelia/model/irelia-blades.webp', 1824, 1376],
  ['public/assets/irelia/model/irelia-die.webp', 2172, 724],
  ['public/assets/irelia/model/irelia-idle.webp', 2172, 724],
  ['public/assets/irelia/model/irelia-jump.webp', 2172, 724],
  ['public/assets/irelia/model/irelia-model.webp', 1199, 1312],
  ['public/assets/irelia/model/irelia-run.webp', 2172, 724],
  ['public/assets/karma/effects/mantra-ground.webp', 1536, 576],
  ['public/assets/yone/q3-forward-wind.webp', 1774, 887],
] as const;

test('16 historical sprite assets retain transparent WebP geometry', () => {
  for (const [path, width, height] of optimized) {
    assert.deepEqual(spriteImageHeader(readFileSync(path)), { width, height, alpha: true, lossless: path.includes('karma_skill_spritesheet'), format: 'webp' }, path);
    assert.equal(existsSync(path.replace(/\.webp$/, '.png')), false, path);
  }
});

// The baseline is the byte size before v0.6.54. Each selected file retained identical
// alpha and dimensions, and exceeded 42 dB at one-third scale on light/dark backgrounds.
const lighterAtlases = [
  ['public/assets/yone/sprites.webp', 1536, 1742, 2753502],
  ['public/assets/irelia/model/irelia-aa-whirl.webp', 1774, 887, 1039342],
  ['public/assets/yone/w-diagonal.webp', 1536, 1024, 997268],
  ['public/assets/irelia/model/irelia-aa-diagonal.webp', 1774, 887, 884946],
  ['public/assets/yone/q3-forward-wind.webp', 1774, 887, 819646],
  ['public/assets/aistudio/karma_jump_spritesheet_transparent_0403ac9b.webp', 2520, 522, 793780],
  ['public/assets/aistudio/karma_attack_spritesheet_transparent_4bb017da.webp', 2048, 430, 767970],
  ['public/assets/aistudio/karma_hit_spritesheet_transparent_cabf2e9b.webp', 2048, 430, 731802],
  ['public/assets/aistudio/karma_idle_spritesheet_transparent_00ab8da4.webp', 2048, 439, 725544],
  ['public/assets/aistudio/karma_run_spritesheet_transparent_1746f35f.webp', 2520, 407, 725112],
  ['public/assets/yone/w-shield.webp', 1200, 800, 694954],
  ['public/assets/effects/target-reticle.webp', 1200, 800, 689976],
  ['public/assets/irelia/model/irelia-model.webp', 1199, 1312, 636264],
  ['public/assets/irelia/model/irelia-jump.webp', 2172, 724, 557746],
  ['public/assets/karma/effects/mantra-ground.webp', 1536, 576, 530044],
  ['public/assets/irelia/model/irelia-idle.webp', 2172, 724, 521924],
  ['public/assets/irelia/model/irelia-run.webp', 2172, 724, 447366],
  ['public/assets/ionia-allies/shen/remodel/attack-q-2.webp', 2200, 400, 414460],
  ['public/assets/irelia/model/irelia-blades.webp', 1824, 1376, 393542],
  ['public/assets/irelia/model/irelia-die.webp', 2172, 724, 379664],
  ['public/assets/karma/effects/q-fireballs.webp', 2048, 682, 269090],
  ['public/assets/ionia-allies/shen/remodel/w.webp', 2200, 400, 248658],
  ['public/assets/ionia-allies/shen/remodel/attack-2.webp', 2200, 400, 228622],
  ['public/assets/ionia-allies/shen/remodel/e.webp', 2200, 400, 227270],
  ['public/assets/yone/q3-ready-ground.webp', 2172, 135, 213160],
  ['public/assets/ionia-allies/shen/remodel/attack-q-1.webp', 2200, 400, 207560],
  ['public/assets/ionia-allies/shen/remodel/q.webp', 2200, 400, 206082],
 ] as const;
test('27 optimized atlases retain geometry/alpha and total transfer budget',()=>{
 let old=0,current=0;
 for(const [path,width,height,before] of lighterAtlases){
  const bytes=readFileSync(path);
  assert.deepEqual(spriteImageHeader(bytes),{width,height,alpha:true,lossless:false,format:'webp'},path);
  assert.ok(bytes.length<=before*.77,path);
  old+=before;current+=bytes.length;
 }
 assert.ok(old-current>9_000_000);
});
