// Shared by playable Irelia and champion bots. W's charge curve lives in ireliaWBalance.
export const IRELIA_Q_ATTACK_RATIO = 1.20;
export const IRELIA_Q_MARK_BONUS = .05;
export const IRELIA_Q_ON_HIT_SCALE = .50;
export const ireliaQAttackRatio=(marked:boolean)=>IRELIA_Q_ATTACK_RATIO*(marked?1+IRELIA_Q_MARK_BONUS:1);
export const IRELIA_E_MAGIC_RATIO = 1.05;
export const IRELIA_R_ATTACK_RATIO = 1.75;
