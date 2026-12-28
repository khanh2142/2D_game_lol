import {ADAPTIVE_SHELL_SRC} from './adaptiveShellVisual';
import {VOW_RAIN_SRC} from './knightsVowVisual';
import {DESPAIR_PULSE_SRC} from './despairVisual';
import {THORN_REACTION_SRC} from './thornReactionVisual';
import {DEAD_MANS_DUST_SRC,DEAD_MANS_BACK_SMOKE_SRC} from './deadMansDust';
import {IMMOLATE_FIRE_SRC} from './immolateVisual';
import {itemVfxEnabled} from './itemVfx';
export function enabledItemVfxAssets(): string[] {
 const assets: string[] = [];
 if(itemVfxEnabled('bamisCinder')||itemVfxEnabled('sunfireAegis'))assets.push(IMMOLATE_FIRE_SRC);
 if(itemVfxEnabled('brambleVest')||itemVfxEnabled('thornmail'))assets.push(THORN_REACTION_SRC);
 if(itemVfxEnabled('deadMansPlate'))assets.push(DEAD_MANS_DUST_SRC,DEAD_MANS_BACK_SMOKE_SRC);
 if(itemVfxEnabled('unendingDespair'))assets.push(DESPAIR_PULSE_SRC);
 if(itemVfxEnabled('knightsVow'))assets.push(VOW_RAIN_SRC);
 if(itemVfxEnabled('jaksho'))assets.push(ADAPTIVE_SHELL_SRC);
 return assets;
}
