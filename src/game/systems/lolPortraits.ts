import type { ChampionKind } from '../types';
import { CHAMPION_PORTRAITS } from '../worldData';

export const LOL_OFFICIAL_PORTRAITS: Record<ChampionKind, string> = {
  yasuo: '/assets/lol-2d/portraits/yasuo.png',
  yone: '/assets/lol-2d/portraits/yone.png',
  zed: '/assets/lol-2d/portraits/zed.png',
  karma: '/assets/lol-2d/portraits/karma.png',
  shen: '/assets/lol-2d/portraits/shen.png',
  irelia: '/assets/lol-2d/portraits/irelia.png',
};

export function getChampionPortraitSrc(champion: ChampionKind, useLolPortraits = false): string {
  return useLolPortraits ? LOL_OFFICIAL_PORTRAITS[champion] : CHAMPION_PORTRAITS[champion];
}
