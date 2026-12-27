// Offline, reproducible High gear benchmark. Usage:
// node --import ./scripts/test-preload.mjs scripts/audit-high-builds.ts [old-builds.json] [repeats=2] [seedOffset=0] [fullStacks=true]
// No player telemetry; both sides controlled by automated policies.
import {readFileSync} from 'node:fs';
import {CHAMPS,STYLES,baseline,duel} from './selfplay-arena';
import {createDevBotGear} from '../src/game/systems/devBotGear';
import {equippedGearIds,IONIA_GEAR} from '../src/game/systems/ioniaGear';
import type {ChampionKind,PlayerSaveData} from '../src/game/types';
type Build=NonNullable<PlayerSaveData['ioniaGear']>;
const current=Object.fromEntries(CHAMPS.map(c=>[c,createDevBotGear(c,30,'high').gear])) as Record<ChampionKind,Build>;
const prior=process.argv[2]?JSON.parse(readFileSync(process.argv[2],'utf8')) as Record<ChampionKind,Build>:undefined;
const repeats=Math.max(1,Math.min(4,Number(process.argv[3])||2));
const seedOffset=Number(process.argv[4])||0,fullStacks=process.argv[5]!=='false';
type Score={wins:number;losses:number;timeouts:number;utility:number;games:number;seconds:number};
const empty=():Score=>({wins:0,losses:0,timeouts:0,utility:0,games:0,seconds:0});
const totals=Object.fromEntries(CHAMPS.map(c=>[c,{old:empty(),high:empty()}])) as Record<ChampionKind,{old:Score;high:Score}>;
const add=(s:Score,r:ReturnType<typeof duel>)=>{s.wins+=Number(r.winner==='defender');s.losses+=Number(r.winner==='challenger');s.timeouts+=Number(r.winner==='timeout');s.utility+=r.defenderUtility;s.games++;s.seconds+=r.seconds;};
for(const right of CHAMPS){
 for(const left of CHAMPS)if(left!==right){
  for(let i=0;i<repeats;i++){
   const style=STYLES[left==='karma'?2:i%2?1:3],seed=270120+seedOffset+CHAMPS.indexOf(right)*1000+CHAMPS.indexOf(left)*10+i;
   const common={equipped:true,level:30,stock:99,fullStacks,leftGear:current[left]};
   if(prior){const result=duel(left,right,style,baseline(right),seed,false,{...common,rightGear:prior[right]});add(totals[right].old,result);}
   const result=duel(left,right,style,baseline(right),seed,false,{...common,rightGear:current[right]});add(totals[right].high,result);
  }
 }
 console.log(JSON.stringify({champion:right,build:equippedGearIds(current[right]).map(i=>IONIA_GEAR[i].title),...totals[right]}));
}
console.log(JSON.stringify({level:30,stock:99,fullStacks,seedOffset,repeats,totals}));
