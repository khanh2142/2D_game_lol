import type {RegionId} from '../types';
import {REGIONS} from '../worldData';

/** World-map and Dev panel fast travel target safe zones only.
 * Normal portal traversal and explicit boss scenarios do not use this check. */
export function isWorldMapDestination(id:RegionId):boolean{
 return REGIONS[id]?.isSafeZone===true;
}
