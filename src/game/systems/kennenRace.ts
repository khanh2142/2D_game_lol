import type { PlayerSaveData,NpcId } from '../types';
import type { GameEngineContext } from './context';
import { UPGRADED_BOOTS } from './ioniaGear';
import { REGIONS,getChampionMoveSpeed } from '../worldData';
import { recordQuestCompletion } from './questJournal';
import { grantExp } from './quests';

export const RACE_REGION='ionia_kennen_race' as const;
export const RACE_QUEST='q_hayun_kennen_race';
export const RACE_GATE={x:640,y:700};
export const RACE_START=170,RACE_FINISH=3150,RACE_GROUND=790;
export const FIRST_FINISH_GOLD=150,FIRST_FINISH_EXP=100,FIRST_WIN_GOLD=100;
export const RACE_TIMEOUT=90;
type RaceBody={x:number;y:number;w:number;h:number;vx:number;vy:number;onGround:boolean;jumpsLeft:number;facing:1|-1};
export type KennenRace={phase:'ready'|'countdown'|'racing'|'finished';elapsed:number;countdown:number;opponent:RaceBody;opponentTime?:number;playerTime?:number;result?:'win'|'loss'|'timeout';speed:number;bestMs?:number;newBest?:boolean;firstFinish?:boolean;firstWin?:boolean};
type RaceSave=Pick<PlayerSaveData,'level'|'ioniaGear'|'ioniaGearStored'|'kennenRaceAccepted'|'kennenRaceCompleted'|'kennenRaceWon'|'kennenRaceBestMs'>;
export function raceEligible(s:RaceSave):boolean{
 return s.level>=10&&UPGRADED_BOOTS.some(id=>Boolean(s.ioniaGear?.[id]||s.ioniaGearStored?.[id]));
}
export function raceDialogue(s:RaceSave,npc:NpcId):string|undefined{
 if(npc!=='merchant_hayun'||!raceEligible(s))return;
 return 'Có một thử thách cho đôi giày mới của ngươi. Kennen đang chờ ở Đường Đua Lôi Ảnh. Qua lối bên cạnh ta; đua miễn phí, đừng dùng kỹ năng chiến đấu nhé!';
}
export function acceptKennenRace(ctx:GameEngineContext,npc:NpcId):void{
 if(ctx.dev.isDevMode||!raceDialogue(ctx.save,npc))return;
 ctx.save.kennenRaceAccepted=true;ctx.persistSave();ctx.emitHud();
}
export function sanitizeKennenRace(s:PlayerSaveData){
 s.kennenRaceAccepted=s.kennenRaceAccepted===true;
 s.kennenRaceCompleted=s.kennenRaceCompleted===true&&s.kennenRaceAccepted;
 s.kennenRaceWon=s.kennenRaceWon===true&&s.kennenRaceCompleted;
 if(!Number.isSafeInteger(s.kennenRaceBestMs)||s.kennenRaceBestMs!<=0||s.kennenRaceBestMs!>RACE_TIMEOUT*1000||!s.kennenRaceCompleted)s.kennenRaceBestMs=undefined;
 if(s.currentRegion===RACE_REGION)s.currentRegion='ionia_village';
 s.unlockedRegions=s.unlockedRegions.filter(r=>r!==RACE_REGION);
}
export function inRace(ctx:GameEngineContext):boolean{return !ctx.dev.isDevMode&&ctx.save.currentRegion===RACE_REGION;}
export function raceGateVisible(s:RaceSave):boolean{return s.kennenRaceAccepted===true&&raceEligible(s);}
const near=(ctx:GameEngineContext,x:number,y:number,r=90)=>Math.hypot(ctx.player.x+ctx.player.w/2-x,ctx.player.y+ctx.player.h-y)<=r;
export function racePrompt(ctx:GameEngineContext):string|undefined{
 if(ctx.dev.isDevMode||ctx.dev.practice)return;
 if(ctx.save.currentRegion==='ionia_village'&&raceGateVisible(ctx.save)&&near(ctx,RACE_GATE.x,RACE_GATE.y))return '[F] Vào Đường Đua Lôi Ảnh';
 if(inRace(ctx)){
  const phase=ctx.kennenRace?.phase;
  if(phase==='finished')return '[F] Đua lại miễn phí';
  if(phase==='ready'||!phase)return '[F] Bắt đầu đua với Kennen';
 }
}
function placeStart(ctx:GameEngineContext){
 const p=ctx.player;Object.assign(p,{x:RACE_START-p.w/2,y:RACE_GROUND-p.h,vx:0,vy:0,onGround:true,jumpsLeft:2,dashingTimer:0,ultTimer:0,facing:1});
}
export function createRace(ctx:GameEngineContext):KennenRace{
 placeStart(ctx);
 return {phase:'ready',elapsed:0,countdown:3,opponent:{x:RACE_START-24,y:RACE_GROUND-57,w:36,h:57,vx:0,vy:0,onGround:true,jumpsLeft:2,facing:1},
  speed:getChampionMoveSpeed(ctx.getChampion(),ctx.save.ioniaGear),bestMs:ctx.save.kennenRaceBestMs};
}
export function tryRaceInteract(ctx:GameEngineContext):boolean{
 if(ctx.dev.isDevMode||ctx.dev.practice)return false;
 if(!inRace(ctx)){
  if(!racePrompt(ctx)||ctx.yone.spirit)return false;
  ctx.loadRegion(RACE_REGION,{x:RACE_START-20,y:RACE_GROUND});ctx.kennenRace=createRace(ctx);
  ctx.showBanner('Kennen: Đường dưới dễ đi, đường mái đền nhanh hơn. Sẵn sàng chưa?');ctx.emitHud();return true;
 }
 const race=ctx.kennenRace??(ctx.kennenRace=createRace(ctx));
 if(race.phase==='ready'||race.phase==='finished'){
  ctx.kennenRace={...createRace(ctx),phase:'countdown'};
  ctx.showBanner('Kennen: Đua thôi! Không dùng chiêu tấn công nhé.');ctx.emitHud();
 }
 return true;
}
export function leaveRace(ctx:GameEngineContext):boolean{
 if(!inRace(ctx))return false;
 ctx.kennenRace=undefined;ctx.loadRegion('ionia_village',{x:RACE_GATE.x-20,y:700});ctx.showBanner('Đã trở về Làng Ionia.');ctx.emitHud();return true;
}
/** Race-only platform physics. Lower trail always has supporting ground; upper path is one-way. */
export function stepRaceBody(body:RaceBody,dt:number,speed:number,dir:number,jump:boolean,drop:boolean,lowerPenalty=true,jumpScale=1){
 const prevFoot=body.y+body.h;const prevY=body.y;
 if(drop&&body.onGround&&prevFoot<RACE_GROUND-1){body.y+=3;body.onGround=false;body.vy=40;body.jumpsLeft=1;}
 if(jump&&(body.onGround||body.jumpsLeft>0&&body.vy>=-60)){
  body.vy=-(body.onGround?620:560)*jumpScale;body.jumpsLeft=body.onGround?1:0;body.onGround=false;
 }
 body.vx=dir*speed*(lowerPenalty&&prevFoot>=RACE_GROUND-70?.76:1);
 if(dir)body.facing=dir>0?1:-1;
 body.x=Math.max(12,Math.min(REGIONS[RACE_REGION].width-body.w-12,body.x+body.vx*dt));
 body.vy+=1580*dt;body.y+=body.vy*dt;body.onGround=false;
 if(body.vy>=0){
  const landing=REGIONS[RACE_REGION].platforms.filter(p=>prevY+body.h<=p.y+1e-6&&body.y+body.h>=p.y&&body.x+body.w>p.x+2&&body.x<p.x+p.w-2)
   .sort((a,b)=>a.y-b.y)[0];
  if(landing){body.y=landing.y-body.h;body.vy=0;body.onGround=true;body.jumpsLeft=2;}
 }
 if(body.y+body.h>RACE_GROUND){body.y=RACE_GROUND-body.h;body.onGround=true;body.vy=0;body.jumpsLeft=2;}
}
export function finishRace(ctx:GameEngineContext,result:'win'|'loss'|'timeout'){
 const race=ctx.kennenRace;if(!race||race.phase!=='racing')return;
 race.phase='finished';race.result=result;
 if(result!=='timeout'){
  const ms=Math.round(race.elapsed*1000);race.playerTime=ms/1000;
  race.newBest=!ctx.save.kennenRaceBestMs||ms<ctx.save.kennenRaceBestMs;
  if(race.newBest)ctx.save.kennenRaceBestMs=ms;
  race.bestMs=ctx.save.kennenRaceBestMs;
  if(!ctx.save.kennenRaceCompleted){
   recordQuestCompletion(ctx.save,RACE_QUEST);ctx.save.kennenRaceCompleted=true;
   ctx.save.gold+=FIRST_FINISH_GOLD;grantExp(ctx,FIRST_FINISH_EXP);race.firstFinish=true;
  }
  if(result==='win'&&!ctx.save.kennenRaceWon){ctx.save.kennenRaceWon=true;ctx.save.gold+=FIRST_WIN_GOLD;race.firstWin=true;}
  ctx.persistSave();
 }
 ctx.showBanner(result==='win'?'Kennen: Nhanh thật đấy! Ngươi thắng rồi.':result==='timeout'?'Kennen: Nghỉ chút rồi thử lại nhé.':'Kennen: Suýt nữa rồi! Muốn thử lại không?');
 ctx.emitHud();
}
export function tickKennenRace(ctx:GameEngineContext,dt:number,input:{left:boolean;right:boolean;jump:boolean;drop:boolean}):boolean{
 if(!inRace(ctx))return false;
 const race=ctx.kennenRace??(ctx.kennenRace=createRace(ctx)),p=ctx.player;
 if(race.phase==='ready'||race.phase==='finished'){p.vx=p.vy=0;return true;}
 if(race.phase==='countdown'){
  race.countdown=Math.max(0,race.countdown-dt);
  if(!race.countdown){race.phase='racing';race.elapsed=0;ctx.showBanner('XUẤT PHÁT!');}
  return true;
 }
 race.elapsed+=dt;
 stepRaceBody(p,dt,race.speed,Number(input.right)-Number(input.left),input.jump,input.drop,true,ctx.save.ioniaGear?.bootsSilver?Math.sqrt(1.08):1);
 const k=race.opponent;
 if(race.opponentTime===undefined){
  const burst=race.elapsed%3.2<.65;
  // Deterministic novice opponent, lower route, avoids upper shortcut.
  const hop=race.elapsed>1.2&&Math.floor((race.elapsed-1.2)/3.2)!==Math.floor((race.elapsed-1.2-dt)/3.2);
  stepRaceBody(k,dt,278*(burst?1.42:1),1,hop&&k.onGround,false,false);
  if(k.x+k.w/2>=RACE_FINISH)race.opponentTime=race.elapsed;
 }
 if(p.x+p.w/2>=RACE_FINISH)finishRace(ctx,race.opponentTime===undefined?'win':'loss');
 else if(race.elapsed>=RACE_TIMEOUT)finishRace(ctx,'timeout');
 return true;
}
