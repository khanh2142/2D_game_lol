// The split boundaries supplied by Khánh. Keep the repeated second loop out.
export const SWIFT_STRIKE_SEGMENTS = [
  [0,183],[183,364],[364,539],[539,701],[701,870],[870,1050],[1050,1237],
] as const;
export const SWIFT_STRIKE_TRACK_PATHS = SWIFT_STRIKE_SEGMENTS.map((_,i)=>'/assets/audio/music/swift-strike-'+(i+1)+'.ogg');
// Register battle cues only once their actual source assets have been supplied.
export const BATTLE_MUSIC_TRACKS:readonly string[] = [];
export const IONIA_EXPLORATION_TRACK='/assets/audio/music/bg_ionia_1.mp3';

/** Choose a fresh track per encounter; avoid the immediately preceding one. */
export function chooseBattleTrack(last:number|undefined,random=Math.random,tracks:readonly string[]=BATTLE_MUSIC_TRACKS):number{
  if(tracks.length<=1)return tracks.length-1;
  const candidates=tracks.map((_,i)=>i).filter(i=>i!==last);
  return candidates[Math.min(candidates.length-1,Math.max(0,Math.floor(random()*candidates.length)))];
}
