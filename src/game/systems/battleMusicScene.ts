import {BATTLE_MUSIC_TRACKS} from '../battleMusic';
import type {GameEngineContext} from './context';

/** Story cinematics and defeated encounters must never keep combat BGM playing. */
export function battleMusicScene(ctx:GameEngineContext):{key:string;paused:boolean}|undefined{
  if((ctx.gameState!=='PLAYING'&&ctx.gameState!=='PAUSED')||ctx.player.hp<=0||ctx.dev.practiceEnding)return;
  const paused=ctx.gameState==='PAUSED'||(ctx.dev.isDevMode&&(ctx.dev.panelOpen||!ctx.dev.enemyAiActive));
  if(ctx.finalAtakhan)return ctx.finalAtakhan.phase==='fight'?{key:'final:'+ctx.finalAtakhan.enemy.uid,paused}:undefined;
  if(ctx.shadowEncounter)return ctx.shadowEncounter.phase==='fight'?{key:'shadow:'+ctx.shadowEncounter.enemy.uid,paused}:undefined;
  if(ctx.bridgeAssist)return ctx.bridgeAssist.opened&&!ctx.bridgeAssist.collapse&&!!ctx.bridgeAssist.enemy&&!ctx.bridgeAssist.enemy.dead&&ctx.bridgeAssist.enemy.hp>0?{key:'bridge:'+ctx.bridgeAssist.enemy.uid,paused:paused||!!ctx.bridgeAssist.phaseScene}:undefined;
  const enemy=ctx.enemies.find(e=>!e.dead&&e.hp>0&&(ctx.dev.isDevMode?(e.bot||e.isBoss):(e.isBoss&&(e.bossEngaged||e.aggroAlert))));
  if(!enemy)return;
  return {key:(ctx.dev.practice?'practice:':ctx.dev.isDevMode?'dev:':'boss:')+enemy.uid,paused};
}


/** Current release has only the exploration cue. Combat retains the prepared selector
 * but never requests missing tracks, and cannot leak exploration music into a boss. */
export function backgroundMusicScene(ctx:GameEngineContext):{key:string;paused:boolean;kind:'map'|'battle'}|undefined{
 const isPlaying=ctx.gameState==='PLAYING'||ctx.gameState==='PAUSED';
 if(!isPlaying||ctx.player.hp<=0||ctx.dev.practiceEnding)return;
 const combat=battleMusicScene(ctx);
 if(combat)return BATTLE_MUSIC_TRACKS.length?{...combat,kind:'battle'}:undefined;
 if(ctx.finalAtakhan||ctx.shadowEncounter||ctx.bridgeAssist||ctx.dev.practice||ctx.dev.bossScenarioId)return;
 const region=ctx.save?.currentRegion;
 if(typeof region!=='string'||!(region.startsWith('ionia_')||region==='wasteland_prologue'))return;
 if(region==='ionia_kennen_race')return;
 return {key:'map:ionia',kind:'map',paused:ctx.gameState==='PAUSED'};
}
