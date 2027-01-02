import type {NpcId,RegionId} from './types';
import manifest from './npcVoiceManifest.json';

const paths:Readonly<Record<string,string>>=manifest.npcs;
export function npcVoiceUrl(region:RegionId,npcId:NpcId):string|undefined{
 return paths[region+'/'+npcId];
}
export function npcVoiceUrlsForRegion(region:RegionId):string[]{
 return [...new Set(Object.entries(paths).filter(([key])=>key.startsWith(region+'/')).map(([,url])=>url))];
}
