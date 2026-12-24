export const KARMA_MANTRA_MAX_STACKS=3;
export interface KarmaMantraState { karmaMantra:boolean; karmaMantraStacks:number; }
/** Invoke once per accepted Q/W/E; the cast after 3 ordinary casts consumes Mantra. */
export function advanceKarmaMantra(state:KarmaMantraState):boolean {
  const empowered=state.karmaMantra;
  state.karmaMantraStacks=empowered?0:Math.min(KARMA_MANTRA_MAX_STACKS,state.karmaMantraStacks+1);
  state.karmaMantra=state.karmaMantraStacks>=KARMA_MANTRA_MAX_STACKS;
  return empowered;
}
export const KARMA_W_LINK_SECONDS = 1.75;
export const KARMA_W_STUN_SECONDS = .75;
export const KARMA_MANTRA_W_STUN_SECONDS = 1.5;
/** Full W: 85% AP normally, 105% AP with Mantra, before per-hit rounding. */
export const KARMA_MANTRA_W_TICK_RATIO = .12;
export const KARMA_MANTRA_W_BURST_RATIO = .69;
export const KARMA_W_TICK_RATIO = .10;
export const KARMA_W_BURST_RATIO = .55;
const KARMA_W_TICK_TIMES = [.45, .90, 1.35] as const;

export interface KarmaWTimeline { remaining: number; ticks: number; }

export function advanceKarmaW(tether: KarmaWTimeline, dt: number): number {
  tether.remaining = Math.max(0, tether.remaining - dt);
  const elapsed = KARMA_W_LINK_SECONDS - tether.remaining;
  const previous = tether.ticks;
  while (tether.ticks < KARMA_W_TICK_TIMES.length &&
      elapsed + 1e-9 >= KARMA_W_TICK_TIMES[tether.ticks]) tether.ticks++;
  return tether.ticks - previous;
}
