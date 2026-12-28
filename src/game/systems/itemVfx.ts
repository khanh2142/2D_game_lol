// Temporary art-only switches. Flip an individual entry to restore its existing VFX.
// Never use these flags to decide combat damage, stats, status/HUD or item ownership.
export const ITEM_VFX = {
 bamisCinder: false as boolean,
 sunfireAegis: false as boolean,
 brambleVest: false as boolean,
 thornmail: false as boolean,
 deadMansPlate: false as boolean,
 unendingDespair: false as boolean,
 knightsVow: false as boolean,
 jaksho: false as boolean,
} satisfies Record<string, boolean>;
export function itemVfxEnabled(item: keyof typeof ITEM_VFX | undefined): boolean {
 return item !== undefined && ITEM_VFX[item];
}
