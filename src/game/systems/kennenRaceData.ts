import type {PlayerSaveData} from '../types';

// Pure save and authored-data helpers: keep runtime out of title loading.
export const RACE_REGION='ionia_kennen_race' as const;
export const RACE_QUEST='q_hayun_kennen_race';
export const RACE_GATE={x:640,y:700};
export const RACE_START=170,RACE_FINISH=3150,RACE_GROUND=790;
export const FIRST_FINISH_GOLD=150,FIRST_FINISH_EXP=100,FIRST_WIN_GOLD=100;
export const RACE_TIMEOUT=90;
export function sanitizeKennenRace(s:PlayerSaveData){
 s.kennenRaceAccepted=s.kennenRaceAccepted===true;
 s.kennenRaceCompleted=s.kennenRaceCompleted===true&&s.kennenRaceAccepted;
 s.kennenRaceWon=s.kennenRaceWon===true&&s.kennenRaceCompleted;
 if(!Number.isSafeInteger(s.kennenRaceBestMs)||s.kennenRaceBestMs!<=0||s.kennenRaceBestMs!>RACE_TIMEOUT*1000||!s.kennenRaceCompleted)s.kennenRaceBestMs=undefined;
 if(s.currentRegion===RACE_REGION)s.currentRegion='ionia_village';
 s.unlockedRegions=s.unlockedRegions.filter(r=>r!==RACE_REGION);
}
