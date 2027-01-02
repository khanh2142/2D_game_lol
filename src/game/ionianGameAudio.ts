import { championClipUrl, gameAudioUrl } from './audioAssets';
import type { ChampionKind } from './types';

export type IonianAudioChampion = Extract<ChampionKind, 'karma' | 'shen' | 'irelia' | 'yunara' | 'xinzhao' | 'zed' | 'zaahen'>;
export type IonianImpactCue = 'basicHit' | 'empoweredBasicHit' | 'qHit' | 'mantraQHit' | 'wHit' | 'eHit' | 'rHit' | 'yunaraW2Hit' | 'xinQ1Hit' | 'xinQ2Hit' | 'xinQ3Hit' | 'xinWThrustHit' | 'xinRKnockbackHit' | 'xinRParry' | 'zaahenQStrikeHit' | 'zaahenQ2Hit';
export type IonianAudioCue = IonianImpactCue | 'mantraQ' | 'mantraE' | 'move' | 'basic' | 'empoweredBasic' | 'q' | 'w' | 'wcharge' | 'eplace' | 'e' | 'r' | 'death' | 'yunaraW2' | 'yunaraE2' | 'xinQ1' | 'xinQ2' | 'xinQ3' | 'xinWThrust' | 'zaahenQStrike' | 'zaahenQ2' | 'zaahenQ2Strike' | 'zaahenWPull' | 'zaahenESweep' | 'zaahenRSlam' | 'zaahenRevive';
type LocalChannel = 'sfx' | 'voice';
const mapVoice = (cue: IonianAudioCue): IonianAudioCue =>
  cue === 'empoweredBasic' ? 'basic' : cue === 'mantraQ' || cue === 'zaahenQ2' ? 'q' : cue === 'mantraE' || cue === 'yunaraE2' ? 'e' : cue === 'yunaraW2' ? 'w' : cue;

const packs = {
  zaahen:{sfx:['basic','basicHit','q','zaahenQStrike','zaahenQStrikeHit','zaahenQ2','zaahenQ2Strike','zaahenQ2Hit','w','wHit','zaahenWPull','e','zaahenESweep','eHit','r','zaahenRSlam','rHit','zaahenRevive','death'],voice:['move','basic','q','w','e','r','death']},
  zed:{sfx:[],voice:['move','basic','q','w','e','r','death']},
  xinzhao:{sfx:['basic','basicHit','q','xinQ1','xinQ1Hit','xinQ2','xinQ2Hit','xinQ3','xinQ3Hit','w','wHit','xinWThrust','xinWThrustHit','e','eHit','r','rHit','xinRKnockbackHit','xinRParry','death'],voice:['move','basic','q','w','e','r','death']},
  karma: { sfx: ['basic', 'basicHit', 'q', 'w', 'e', 'r', 'qHit', 'wHit', 'mantraQ', 'mantraQHit', 'mantraE'], voice: ['move', 'basic', 'q', 'w', 'e', 'r'] },
  shen: { sfx: ['basic', 'basicHit', 'empoweredBasic', 'empoweredBasicHit', 'q', 'w', 'wHit', 'e', 'r'], voice: ['move', 'basic', 'q', 'w', 'e', 'r'] },
  yunara: { sfx: ['basic','basicHit','empoweredBasic','empoweredBasicHit','q','qHit','w','wHit','yunaraW2','yunaraW2Hit','e','yunaraE2','r','death'], voice: ['move', 'basic', 'q', 'w', 'e', 'r', 'death'] },
  irelia: { sfx: ['basic', 'basicHit', 'q', 'qHit', 'wcharge', 'w', 'wHit', 'eplace', 'e', 'eHit', 'r', 'rHit'], voice: ['move', 'basic', 'q', 'wcharge', 'w', 'e', 'r'] },
} as const satisfies Record<IonianAudioChampion, Record<LocalChannel, readonly IonianAudioCue[]>>;

export function isIonianAudioChampion(champion: ChampionKind): champion is IonianAudioChampion {
  return champion === 'karma' || champion === 'shen' || champion === 'irelia' || champion === 'yunara' || champion==='xinzhao' || champion==='zed' || champion==='zaahen';
}

export function ionianLocalClip(champion: IonianAudioChampion, cue: IonianAudioCue, channel: LocalChannel): string | undefined {
  if (channel === 'voice') {
    const name = ionianVoiceCue(champion, cue);
    return name ? championClipUrl(champion, name) : undefined;
  }
  const available: readonly IonianAudioCue[] = packs[champion].sfx;
  return available.includes(cue) ? gameAudioUrl(champion, 'sfx', cue + '-sfx') : undefined;
}

export function ionianVoiceCue(champion: IonianAudioChampion, cue: IonianAudioCue): string | undefined {
  const available: readonly IonianAudioCue[] = packs[champion].voice;
  const mapped = mapVoice(cue);
  return available.includes(mapped) ? mapped + 'Voice' : undefined;
}

export function ionianLocalPreload(champion: IonianAudioChampion): string[] {
  return (['voice', 'sfx'] as const).flatMap(channel =>
    packs[champion][channel].map(cue => ionianLocalClip(champion, cue, channel)!));
}

/** Convert combat source labels to local impact clips, not cast or voice cues. */
export function ionianImpactCue(label: string, basic: boolean): IonianImpactCue | undefined {
  if(label.startsWith('Q1 Đại Đao Darkin'))return 'zaahenQStrikeHit';
  if(label.startsWith('Q2 Đại Đao Darkin'))return 'zaahenQ2Hit';
  if(label.includes('W Phong Lôi Thương · Đâm'))return 'xinWThrustHit';
  if (basic) return (label.startsWith('Q Kiếm Hồn') || label === 'Đánh thường Yunara (Cường hóa)') ? 'empoweredBasicHit' : 'basicHit';
  if (label === 'W Hồ Quang Hủy Diệt') return 'yunaraW2Hit';
  if (label.startsWith('Q Nội Hỏa (Mantra)') || label.includes(' · Q (Mantra)')) return 'mantraQHit';
  const move = label.match(/^([QWER])(?: |$)/)?.[1] ?? label.match(/ · ([QWER])$/)?.[1];
  switch (move) {
    case 'Q': return 'qHit';
    case 'W': return 'wHit';
    case 'E': return 'eHit';
    case 'R': return 'rHit';
  }
}

export function createIonianMoveAudio() {
  return { moving: 0, next: 0 };
}

export function advanceIonianMoveAudio(state: ReturnType<typeof createIonianMoveAudio>, dt: number, moving: boolean, fighting: boolean): boolean {
  state.next = Math.max(0, state.next - dt);
  state.moving = moving && !fighting ? state.moving + dt : 0;
  if (state.moving < .35 || state.next > 0) return false;
  state.next = 12;
  return true;
}
