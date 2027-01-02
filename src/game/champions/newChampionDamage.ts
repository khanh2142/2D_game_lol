/** Pure base damage/health formulas shared by combat and live skill previews.
 * Values are before armor/MR, equipment procs, shields and healing reduction. */
export const xinQBonus=(ad:number)=>25+.25*ad;
export const xinPassiveBonus=(ad:number)=>20+.15*ad;
export const xinPassiveHeal=(ad:number,hp:number)=>12+.02*hp+.08*ad;
export const xinWSweep=(ad:number)=>25+.45*ad;
export const xinWThrust=(ad:number)=>40+.8*ad;
export const xinEDamage=(ap:number)=>40+.4*ap;
export const xinRDamage=(ad:number,hp:number,monster:boolean)=>90+.65*ad+(monster?Math.min(180,hp*.1):hp*.1);

export const zaahenQ1Bonus=(ad:number)=>25+ad*.55;
export const zaahenQ2Bonus=(ad:number)=>35+ad*.5;
export const zaahenQHeal=(ad:number,hp:number)=>18+hp*.025+ad*.08;
export const zaahenWDamage=(ad:number)=>45+.65*ad;
export const zaahenEDamage=(ad:number)=>45+.6*ad;
export const zaahenRDamage=(ad:number)=>100+.95*ad;

export const yunaraBasicMagic=(ad:number,ap:number,critical:boolean,empowered:boolean)=>8+.08*ap+(critical?ad*.22:0)+(empowered?18+.12*ap:0);
export const yunaraQMagic=(ap:number)=>18+.12*ap;
export const yunaraQSplash=(ad:number)=>ad*.38;
export const yunaraWRaw=(ad:number,ap:number,empowered:boolean)=>(empowered?65:35)+(empowered?.85:.55)*ad+.35*ap;
