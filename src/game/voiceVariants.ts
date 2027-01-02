import type { ChampionKind } from './types';

// Number of local, distinct original LoL recordings per cue. Index 0 is the
// existing/preloaded clip; alternates are loaded only as they become useful.
export const LOCAL_VOICE_COUNTS = {
  "irelia": {
    "basicVoice": 3,
    "eVoice": 2,
    "moveVoice": 5,
    "qVoice": 2,
    "rVoice": 2,
    "wVoice": 2,
    "wchargeVoice": 2
  },
  "karma": {
    "basicVoice": 3,
    "eVoice": 2,
    "moveVoice": 5,
    "qVoice": 2,
    "rVoice": 2,
    "wVoice": 2
  },
  "shen": {
    "basicVoice": 3,
    "eVoice": 2,
    "moveVoice": 5,
    "qVoice": 2,
    "rVoice": 2,
    "wVoice": 2
  },
  "xinzhao": {
    "basicVoice": 3,
    "deathVoice": 2,
    "eVoice": 2,
    "moveVoice": 5,
    "qVoice": 2,
    "rVoice": 2,
    "wVoice": 2
  },
  "yunara": {
    "basicVoice": 3,
    "deathVoice": 2,
    "eVoice": 2,
    "moveVoice": 5,
    "qVoice": 2,
    "rVoice": 2,
    "wVoice": 2
  },
  "zaahen": { "moveVoice":5,"basicVoice":3,"qVoice":3,"wVoice":2,"eVoice":2,"rVoice":3,"deathVoice":3 },
  "zed": {
    "basicVoice": 3,
    "deathVoice": 2,
    "eVoice": 2,
    "moveVoice": 5,
    "qVoice": 2,
    "rVoice": 2,
    "wVoice": 2
  }
} as const satisfies Partial<Record<ChampionKind, Record<string,number>>>;

export function voiceVariantCount(champion: ChampionKind, cue: string):number {
  const packs:Partial<Record<ChampionKind,Record<string,number>>>=LOCAL_VOICE_COUNTS;
  return packs[champion]?.[cue]??1;
}

/** Cycle through recordings without immediately repeating the last one.
 * A single recording remains usable; do not claim it has alternatives. */
export function voiceVariantOrder(count:number,previous?:number,preferred=0):number[]{
  if(count<=0)return [];
  if(count===1)return [0];
  const start=previous===undefined?Math.max(0,Math.min(count-1,preferred)):(previous+1)%count;
  return Array.from({length:count},(_,i)=>(start+i)%count).filter(i=>i!==previous);
}
