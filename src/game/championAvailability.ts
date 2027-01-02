import type {ChampionKind,DevUnitKind} from './types';
import {CHAMPION_NAMES,isChampionKind} from './championData';

/** Temporarily disabled playable champions. Keep identities, code, story NPCs
 * and saved unlocks intact; remove from all player selection and training pools. */
export const DISABLED_CHAMPIONS:ReadonlySet<ChampionKind>=new Set<ChampionKind>(['zed']);
export const ACTIVE_CHAMPIONS:ChampionKind[]=(Object.keys(CHAMPION_NAMES) as ChampionKind[]).filter(c=>!DISABLED_CHAMPIONS.has(c));
export function isActiveChampion(value:string):value is ChampionKind {
 return isChampionKind(value)&&!DISABLED_CHAMPIONS.has(value);
}
export function activeCampaignChampion(saved:ChampionKind|undefined):ChampionKind{
 return saved&&isActiveChampion(saved)?saved:'yasuo';
}
export function isSelectableDevUnit(unit:DevUnitKind):boolean{
 const champion=unit.endsWith('_bot')?unit.slice(0,-4):unit;
 return !isChampionKind(champion)||isActiveChampion(champion);
}
