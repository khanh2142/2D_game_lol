export type KeystoneRuneId =
  | 'none'
  | 'conqueror'
  | 'electrocute'
  | 'lethal_tempo'
  | 'grasp'
  | 'dark_harvest'
  | 'phase_rush';

export interface KeystoneDef {
  id: KeystoneRuneId;
  name: string;
  accent: string;
  summary: string;
}

export interface RuneRuntimeState {
  keystone: KeystoneRuneId;
  conquerorStacks: number;
  conquerorTimer: number;
  comboHits: number;
  comboWindow: number;
  electrocuteCd: number;
  lethalStacks: number;
  lethalTimer: number;
  graspTimer: number;
  graspReady: boolean;
  darkHarvestStacks: number;
  darkHarvestCd: number;
  phaseRushCd: number;
  phaseRushActive: number;
}

export interface RuneHudState {
  id: Exclude<KeystoneRuneId, 'none'>;
  name: string;
  accent: string;
  stacks?: number;
  cooldown?: number;
  active?: boolean;
  ready?: boolean;
}

export const KEYSTONE_STORAGE_KEY = 'yasuo-game:keystone-rune';

export const KEYSTONE_RUNES: Record<KeystoneRuneId, KeystoneDef> = {
  none: {
    id: 'none',
    name: 'Mặc định',
    accent: '#94a3b8',
    summary: 'Không dùng ngọc siêu cấp (cân bằng gốc).',
  },
  conqueror: {
    id: 'conqueror',
    name: 'Chinh Phục',
    accent: '#f59e0b',
    summary: 'Cộng dồn tối đa 10 tầng (+2% sát thương/tầng). Đủ 10 tầng hồi 8% sát thương gây ra.',
  },
  electrocute: {
    id: 'electrocute',
    name: 'Sốc Điện',
    accent: '#f43f5e',
    summary: 'Đánh trúng 3 đòn trong 3s giật sét 45 + 8×Cấp sát thương phép (hồi 10s).',
  },
  lethal_tempo: {
    id: 'lethal_tempo',
    name: 'Nhịp Độ Chết Người',
    accent: '#facc15',
    summary: 'Đòn đánh thường cộng dồn +7% tốc đánh/tầng (tối đa 6 tầng, giữ 5s).',
  },
  grasp: {
    id: 'grasp',
    name: 'Quyền Năng Bất Diệt',
    accent: '#4ade80',
    summary: 'Mỗi 4s giao tranh, đòn đánh thường kế gây thêm 4% HP tối đa phép & hồi 3% HP.',
  },
  dark_harvest: {
    id: 'dark_harvest',
    name: 'Thu Thập Hắc Ám',
    accent: '#a855f7',
    summary: 'Đánh địch dưới 50% HP gặt linh hồn, gây 35 + 5×Cấp + 12×Tầng sát thương (hồi 12s, reset khi hạ gục).',
  },
  phase_rush: {
    id: 'phase_rush',
    name: 'Tăng Tốc Pha',
    accent: '#38bdf8',
    summary: 'Đánh trúng 3 đòn trong 3s tăng +35% tốc chạy trong 3s (hồi 10s).',
  },
};

export const KEYSTONE_ORDER: KeystoneRuneId[] = [
  'none',
  'conqueror',
  'electrocute',
  'lethal_tempo',
  'grasp',
  'dark_harvest',
  'phase_rush',
];

export function loadKeystoneRune(): KeystoneRuneId {
  try {
    const raw = globalThis.localStorage?.getItem(KEYSTONE_STORAGE_KEY);
    if (raw && raw in KEYSTONE_RUNES) return raw as KeystoneRuneId;
  } catch { /* ignore storage errors */ }
  return 'none';
}

export function saveKeystoneRune(id: KeystoneRuneId): void {
  try {
    globalThis.localStorage?.setItem(KEYSTONE_STORAGE_KEY, id);
  } catch { /* ignore storage errors */ }
}
