import {useEffect,useRef,useState} from 'react';
import {replayFrameAt,type PracticeReplayFrame} from '../game/systems/practiceReplay';

export function PracticeReplay({frames,onClose}:{frames:readonly PracticeReplayFrame[];onClose:()=>void}){
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const [position,setPosition]=useState(0),[speed,setSpeed]=useState<0.5|1>(0.5),[playing,setPlaying]=useState(true);
  const duration=frames.length?Math.max(0,frames[frames.length-1].time-frames[0].time):0;
  const positionRef=useRef(0);
  const seek=(value:number)=>{positionRef.current=Math.max(0,Math.min(duration,value));setPosition(positionRef.current);};
  useEffect(()=>{
    const canvas=canvasRef.current,frame=replayFrameAt(frames,position);
    if(!canvas||!frame||!frame.canvas.width)return;
    // Keep playback aspect ratio correct even when the viewport was rotated.
    if(canvas.width!==frame.canvas.width)canvas.width=frame.canvas.width;
    if(canvas.height!==frame.canvas.height)canvas.height=frame.canvas.height;
    canvas.getContext('2d')?.drawImage(frame.canvas,0,0);
  },[frames,position]);
  useEffect(()=>{
    if(!playing||duration<=0)return;
    let raf=0,previous:number|undefined;
    const step=(now:number)=>{
      if(previous!==undefined)positionRef.current=Math.min(duration,positionRef.current+Math.min(0.1,(now-previous)/1000)*speed);
      previous=now;setPosition(positionRef.current);
      if(positionRef.current>=duration){setPlaying(false);return;}
      raf=requestAnimationFrame(step);
    };
    raf=requestAnimationFrame(step);return()=>cancelAnimationFrame(raf);
  },[duration,speed,playing]);
  return <div data-practice-replay="" className="space-y-3">
    {frames.length>0?<div className="relative flex min-h-24 justify-center overflow-hidden rounded-lg border border-slate-700 bg-black">
      <canvas ref={canvasRef} className="max-h-[48dvh] w-full object-contain" aria-label="Phát lại hình ảnh giao tranh"/>
      <span className="absolute left-2 top-2 rounded bg-black/75 px-2 py-1 text-[10px] font-semibold text-rose-300">● REPLAY</span>
    </div>:<p className="text-center text-sm text-slate-400">Không có khung hình phát lại của trận này.</p>}
    {duration>0&&<>
      <div className="flex justify-between text-xs text-slate-400 tabular-nums"><span>{position.toFixed(1)}s / {duration.toFixed(1)}s</span><span>Không âm thanh · {speed}×</span></div>
      <input aria-label="Vị trí phát lại" className="w-full accent-teal-400" type="range" min={0} max={duration} step={0.01} value={position} onChange={event=>seek(Number(event.target.value))}/>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className="min-h-10 rounded border border-teal-500 text-teal-100" onClick={()=>{if(positionRef.current>=duration){seek(0);setPlaying(true);}else setPlaying(v=>!v);}}>{position>=duration?'Phát lại':playing?'Tạm dừng':'Tiếp tục'}</button>
        <button type="button" className="min-h-10 rounded border border-slate-700 text-slate-200" onClick={()=>setSpeed(v=>v===0.5?1:0.5)}>Tốc độ: {speed}×</button>
      </div>
    </>}
    <button type="button" data-practice-replay-close="" className="min-h-11 w-full rounded bg-teal-400 font-semibold text-slate-950" onClick={onClose}>Về kết quả</button>
  </div>;
}
