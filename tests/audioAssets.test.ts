import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { test } from 'node:test';
import { GAME_AUDIO_ROOT, championClipUrl, yoneREffectUrl, yoneVoiceUrl } from '../src/game/audioAssets';
import { ionianLocalClip, ionianLocalPreload, ionianImpactCue } from '../src/game/ionianGameAudio';
import { YONE_E_LINES } from '../src/game/yoneEVoice';
import { YONE_R_VOICE_LINES } from '../src/game/yoneRVoice';

test('all packaged audio stays in the common public root, with an AAC-LC sibling for every Ogg', () => {
  const mediaExtension = /\.(?:ogg|opus|wav|mp3|m4a|aac|flac)$/i;
  const published = readdirSync('public', { recursive: true, encoding: 'utf8' })
    .map(file => file.replaceAll('\\', '/')).filter(file => mediaExtension.test(file));
  assert.ok(published.length > 300);
  assert.ok(published.every(file => file.startsWith(GAME_AUDIO_ROOT.slice(1) + '/')));
  if (existsSync('local-ionian-audio')) {
    const legacy = readdirSync('local-ionian-audio', { recursive: true, encoding: 'utf8' });
    assert.ok(legacy.every(file => !mediaExtension.test(file)));
  }
  const src = readdirSync('src', { recursive: true, encoding: 'utf8' });
  assert.ok(src.every(file => !mediaExtension.test(file)));
  const oggs = published.filter(file => file.endsWith('.ogg'));
  const aac = published.filter(file => file.endsWith('.m4a'));
  assert.ok(oggs.length > 300);
  assert.equal(aac.length, oggs.length);
  for (const file of oggs) {
    assert.equal(readFileSync('public/' + file).subarray(0,4).toString(), 'OggS');
    const alternate = file.replace(/\.ogg$/, '.m4a');
    assert.ok(aac.includes(alternate), alternate);
    assert.equal(readFileSync('public/' + alternate).subarray(4,8).toString(), 'ftyp');
  }
});

test('shared resolver preserves original cue aliases and published preload paths', () => {
  assert.equal(championClipUrl('yasuo', 'basicFlesh', 2), championClipUrl('yasuo', 'basicFlesh', 0));
  assert.notEqual(championClipUrl('yasuo', 'basicFlesh', 1), championClipUrl('yasuo', 'basicFlesh', 0));
  assert.equal(ionianLocalClip('karma', 'mantraQ', 'voice'), ionianLocalClip('karma', 'q', 'voice'));
  assert.equal(ionianLocalClip('shen', 'empoweredBasic', 'voice'), ionianLocalClip('shen', 'basic', 'voice'));
  const urls = [
    ...ionianLocalPreload('karma'), ...ionianLocalPreload('shen'), ...ionianLocalPreload('irelia'), ...ionianLocalPreload('yunara'), ...ionianLocalPreload('xinzhao'),
    ...YONE_E_LINES.cast.map(clip => yoneVoiceUrl('e', clip)), ...YONE_E_LINES.recall.map(clip => yoneVoiceUrl('e', clip)),
    ...YONE_R_VOICE_LINES.map(clip => yoneVoiceUrl('r', clip)),
    ...['charge','charge-alt','dash','hit','gust'].map(yoneREffectUrl),
  ];
  for (const url of urls) assert.ok(existsSync('public' + url), url);
});

test('Yunara original SFX cues include normal, empowered, hit, and all cast events',()=>{
 for(const cue of ['basic','basicHit','empoweredBasic','empoweredBasicHit','q','qHit','w','wHit','yunaraW2','yunaraW2Hit','e','yunaraE2','r','death'] as const){
  const url=ionianLocalClip('yunara',cue,'sfx');assert.ok(url);assert.ok(existsSync('public'+url));assert.ok(existsSync('public'+url.replace('.ogg','.m4a')));
 }
 assert.equal(ionianImpactCue('Đánh thường Yunara (Cường hóa)',true),'empoweredBasicHit');
 assert.equal(ionianImpactCue('W Hồ Quang Hủy Diệt',false),'yunaraW2Hit');
 assert.equal(ionianLocalClip('yunara','yunaraW2','voice'),ionianLocalClip('yunara','w','voice'));
});

test('Xin Zhao original voices use the independent voice channel, and twenty original combat SFX without duplicating voices',()=>{
 for(const cue of ['move','basic','q','w','e','r','death'] as const){
  const url=ionianLocalClip('xinzhao',cue,'voice');assert.ok(url);
  assert.ok(existsSync('public'+url));assert.ok(existsSync('public'+url.replace('.ogg','.m4a')));
 }
 for(const cue of ['basic','basicHit','q','xinQ1','xinQ1Hit','xinQ2','xinQ2Hit','xinQ3','xinQ3Hit','w','wHit','xinWThrust','xinWThrustHit','e','eHit','r','rHit','xinRKnockbackHit','xinRParry','death'] as const){
  const url=ionianLocalClip('xinzhao',cue,'sfx');assert.ok(url,cue);
  assert.ok(existsSync('public'+url));assert.ok(existsSync('public'+url.replace('.ogg','.m4a')));
 }
 assert.equal(ionianLocalPreload('xinzhao').length,27);
});

test('Xin SFX media plays at 80% of original while voice and other champions stay unchanged',async()=>{
 const {SoundFXEngine}=await import('../src/game/audio');
 const played:{src:string;volume:number}[]=[];
 class Clip { readyState=3;currentTime=0;volume=1;error=null;paused=true;ended=false;constructor(public src:string){}canPlayType(){return 'probably'}load(){}play(){played.push({src:this.src,volume:this.volume});this.paused=false;return Promise.resolve()}pause(){this.paused=true} }
 const previous=Object.getOwnPropertyDescriptor(globalThis,'Audio');
 Object.defineProperty(globalThis,'Audio',{configurable:true,value:Clip});
 try{
  const engine=new SoundFXEngine();
  engine.setVolume(1);engine.setChannelVolume('sfx',.5);engine.setChannelVolume('voice',.5);
  engine.playIonianSfx('xinzhao','q');engine.playIonianImpact('xinzhao','xinQ1Hit');
  engine.playIonianSfx('yunara','w');engine.playXinVoice('r');
  assert.deepEqual(played.map(p=>p.volume),[.4,.4,.5,.5]);
  engine.setChannelVolume('sfx',.8);engine.playIonianSfx('xinzhao','w');assert.ok(Math.abs(played.at(-1)!.volume-.64)<1e-8);
 }finally{if(previous)Object.defineProperty(globalThis,'Audio',previous);else Reflect.deleteProperty(globalThis,'Audio')}
});

test('Zaahen packs all original combat sounds and voice variants offline',async()=>{
 const {voiceVariantCount}=await import('../src/game/voiceVariants');
 const sfx=['basic','basicHit','q','zaahenQStrike','zaahenQStrikeHit','zaahenQ2','zaahenQ2Strike','zaahenQ2Hit','w','wHit','zaahenWPull','e','zaahenESweep','eHit','r','zaahenRSlam','rHit','zaahenRevive','death'] as const;
 for(const cue of sfx){const url=ionianLocalClip('zaahen',cue,'sfx');assert.ok(url);assert.ok(existsSync('public'+url));assert.ok(existsSync('public'+url.replace('.ogg','.m4a')));}
 for(const [cue,n] of Object.entries({moveVoice:5,basicVoice:3,qVoice:3,wVoice:2,eVoice:2,rVoice:3,deathVoice:3})){
  assert.equal(voiceVariantCount('zaahen',cue),n);for(let i=0;i<n;i++){const url=championClipUrl('zaahen',cue,i);assert.ok(existsSync('public'+url));assert.ok(existsSync('public'+url.replace('.ogg','.m4a')));}
 }
 assert.equal(ionianImpactCue('Q2 Đại Đao Darkin',true),'zaahenQ2Hit');
 assert.equal(ionianLocalClip('zaahen','q','voice'),ionianLocalClip('zaahen','zaahenQ2','voice'));
});
