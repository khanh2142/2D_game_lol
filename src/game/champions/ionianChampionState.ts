import type {ZaahenState} from './zaahenCombat';
import { type XinState } from './xinzhaoCombat';
import { type ShenKitState } from './shenKit';
import type { BridgeAllyId } from '../systems/bridgeEncounter';
import { type IreliaECut, type IreliaEPlacement } from '../systems/ireliaE';
import type { IreliaWFinish } from '../systems/ireliaWFinish';
import { type IreliaBasicSwing, type IreliaBasicVisual } from '../systems/ireliaBasicVisual';
import { type IreliaQVisual } from '../systems/ireliaQVisual';
import { type KarmaEShieldVisual } from './karmaShield';
import { type KarmaWTimeline } from './karmaPassive';

export interface AllyChampionState extends ShenKitState {
  shenR?: { target: BridgeAllyId; until: number; soloRoll?: never } | { target?: never; until: number; soloRoll: number };
  shenRBot?: { uid: number; until: number; soloRoll?: never } | { uid?: never; until: number; soloRoll: number };
  actionTimer: number;
  actionDuration: number;
  actionKind: 'none' | 'basic' | 'q' | 'w' | 'e' | 'r';
  hurtAnimTimer: number;
  karmaMantra: boolean;
  karmaMantraStacks: number;
  karmaWTether: (KarmaWTimeline & { uid: number; magicPower: number; critical: boolean; refunded?: boolean }) | null;
  karmaMantraTether: (KarmaWTimeline & { uids: number[]; magicPower: number; critical: boolean }) | null;
  karmaEShieldVisual?: KarmaEShieldVisual;
  shenEmpowerStacks: number;
  shenBasicEmpowered?: boolean;
  shenLandingTimer: number;
  shenRunDistance: number;
  shenDomeTimer: number;
  moveBoostTimer: number;
  xin?: XinState;
  zaahen?:ZaahenState;
  yunaraStacks?:number; yunaraQRemaining?:number; yunaraRRemaining?:number; yunaraE2Visual?:boolean;
  yunaraEVisualFacing?:1|-1;
  ireliaPassiveStacks: number;
  ireliaPassiveRemaining: number;
  ireliaDashTimer: number;
  ireliaQVisual?: IreliaQVisual;
  ireliaEPlacement?: IreliaEPlacement;
  ireliaECut?: IreliaECut;
  ireliaECutDelay?: number;
  ireliaWHold?: number;
  ireliaWReleased?: boolean;
  ireliaWFinish?: IreliaWFinish;
  ireliaRLaunch?: { remaining: number; facing: 1 | -1; attack: number };
  ireliaNextBasic?: IreliaBasicSwing;
  ireliaBasicVisual?: IreliaBasicVisual;
  dashHitIds: Set<number>;
  beamEffect: { x1: number; y1: number; x2: number; y2: number; color: string; life: number; maxLife: number } | null;
  ringEffect: { x: number; y: number; radius: number; maxRadius: number; color: string; life: number; maxLife: number } | null;
}

export function createInitialAllyChampionState(): AllyChampionState {
  return {
    actionTimer: 0,
    actionDuration: 0.4,
    actionKind: 'none',
    hurtAnimTimer: 0,
    karmaMantra: false,
    karmaMantraStacks: 0,
    karmaWTether: null,
    karmaMantraTether: null,
    shenEmpowerStacks: 0,
    shenLandingTimer: 0,
    shenRunDistance: 0,
    shenDomeTimer: 0,
    moveBoostTimer: 0,
    ireliaPassiveStacks: 0,
    ireliaPassiveRemaining: 0,
    ireliaDashTimer: 0,
    dashHitIds: new Set<number>(),
    beamEffect: null,
    ringEffect: null,
  };
}

export function resetAllyChampionState(state: AllyChampionState): void {
  state.actionTimer = 0;
  state.actionDuration = 0.4;
  state.actionKind = 'none';
  state.hurtAnimTimer = 0;
  state.karmaMantra = false;
  state.karmaMantraStacks = 0;
  state.karmaWTether = null;
  state.karmaMantraTether = null;
  state.karmaEShieldVisual = undefined;
  state.shenEmpowerStacks = 0;
  state.shenBasicEmpowered = undefined;
  state.shenBlade = state.shenQStrong = state.shenQUntil = state.shenWArming = state.shenPassiveCd = state.shenERefunded = undefined;
  state.shenR = state.shenRBot = undefined;
  state.shenLandingTimer = 0;
  state.shenRunDistance = 0;
  state.shenDomeTimer = 0;
  state.moveBoostTimer = 0;
  state.yunaraStacks=state.yunaraQRemaining=state.yunaraRRemaining=0;
  state.xin=undefined;
  state.zaahen=undefined;
  state.ireliaPassiveStacks = state.ireliaPassiveRemaining = 0;
  state.ireliaDashTimer = 0;
  state.ireliaQVisual = undefined;
  state.ireliaEPlacement = state.ireliaECut = state.ireliaECutDelay = undefined;
  state.ireliaWHold = undefined;
  state.ireliaWReleased = undefined;
  state.ireliaWFinish = undefined;
  state.ireliaRLaunch = undefined;
  state.ireliaNextBasic = undefined;
  state.ireliaBasicVisual = undefined;
  state.dashHitIds.clear();
  state.beamEffect = null;
  state.ringEffect = null;
}
