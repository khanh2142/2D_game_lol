import type {NpcId,RegionId} from './types';
import manifest from './npcVoiceManifest.json';

const paths:Readonly<Record<string,string>>=manifest.npcs;
const npcVoicePaths=new Set(Object.values(paths));
/** Allow only packaged and authored NPC cues, including reused champion voicelines. */
export function isNpcVoiceUrl(url:string):boolean{return npcVoicePaths.has(url);}
export function npcVoiceUrl(region:RegionId,npcId:NpcId):string|undefined{
 return paths[region+'/'+npcId];
}
export function npcVoiceUrlsForRegion(region:RegionId):string[]{
 return [...new Set(Object.entries(paths).filter(([key])=>key.startsWith(region+'/')).map(([,url])=>url))];
}
