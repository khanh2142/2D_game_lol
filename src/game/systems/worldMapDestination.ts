import type {RegionId} from '../types';
import {REGIONS} from '../worldData';

/** Campaign fast travel targets safe zones only. Dev keeps its existing test
 * navigation; normal portal traversal never uses this check. */
export function isWorldMapDestination(id:RegionId,isDevMode=false):boolean{
 return !!REGIONS[id]&&(isDevMode||REGIONS[id].isSafeZone===true);
}
