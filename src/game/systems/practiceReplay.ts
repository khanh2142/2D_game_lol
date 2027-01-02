// A bounded, silent replay of rendered gameplay. Never rewinds or simulates combat.
export const PRACTICE_REPLAY_SECONDS=8;
export const PRACTICE_REPLAY_FPS=15;
export const PRACTICE_REPLAY_MAX_FRAMES=PRACTICE_REPLAY_SECONDS*PRACTICE_REPLAY_FPS+1;
export const PRACTICE_REPLAY_MAX_WIDTH=384;
export const PRACTICE_REPLAY_MAX_HEIGHT=216;
export interface PracticeReplayFrame {time:number; canvas:HTMLCanvasElement}
type MakeCanvas=()=>HTMLCanvasElement;
export class PracticeReplayBuffer {
  private frames:PracticeReplayFrame[]=[];
  private elapsed=0;
  private unavailable=false;
  constructor(private readonly makeCanvas:MakeCanvas=()=>document.createElement('canvas')){}
  advance(dt:number){if(Number.isFinite(dt)&&dt>0)this.elapsed+=dt;}
  capture(source:HTMLCanvasElement,force=false){
    if(this.unavailable||!source.width||!source.height)return;
    const last=this.frames.at(-1);
    if(last&&!force&&this.elapsed-last.time<1/PRACTICE_REPLAY_FPS-0.001)return;
    if(last&&this.elapsed===last.time)return;
    try{
      // Reuse an evicted surface rather than allocating every render tick.
      let reuse:HTMLCanvasElement|undefined;
      while(this.frames.length&&(this.frames[0].time<this.elapsed-PRACTICE_REPLAY_SECONDS-1e-6||this.frames.length>=PRACTICE_REPLAY_MAX_FRAMES)){
        const old=this.frames.shift()!.canvas;
        if(reuse){reuse.width=0;reuse.height=0;}
        reuse=old;
      }
      const canvas=reuse??this.makeCanvas();
      const scale=Math.min(1,PRACTICE_REPLAY_MAX_WIDTH/source.width,PRACTICE_REPLAY_MAX_HEIGHT/source.height);
      const w=Math.max(1,Math.round(source.width*scale)),h=Math.max(1,Math.round(source.height*scale));
      if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
      const context=canvas.getContext('2d',{alpha:false});
      if(!context)throw new Error('Replay canvas unavailable');
      context.drawImage(source,0,0,w,h);
      this.frames.push({time:this.elapsed,canvas});
    }catch{
      // Optional recording must never interrupt gameplay or trigger recovery.
      this.reset();this.unavailable=true;
    }
  }
  snapshot():readonly PracticeReplayFrame[]{return this.frames.slice();}
  reset(){for(const frame of this.frames){frame.canvas.width=0;frame.canvas.height=0;}this.frames=[];this.elapsed=0;this.unavailable=false;}
}
export function replayFrameAt(frames:readonly PracticeReplayFrame[],elapsed:number){
  if(!frames.length)return undefined;
  const time=frames[0].time+Math.max(0,elapsed);
  let low=0,high=frames.length-1;
  while(low<high){const mid=Math.ceil((low+high)/2);if(frames[mid].time<=time)low=mid;else high=mid-1;}
  return frames[low];
}
