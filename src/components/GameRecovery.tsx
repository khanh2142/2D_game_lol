import {Component,type ReactNode} from 'react';

export function GameRecovery({onReload=()=>window.location.reload()}:{onReload?:()=>void}){
 return <main role="alert" className="fixed inset-0 z-[100] flex items-center justify-center bg-[#070b14] px-5 text-slate-100">
  <div className="w-full max-w-sm rounded border border-amber-400/40 bg-slate-900 p-5 text-center">
   <h1 className="text-lg font-bold text-amber-200">Game gặp lỗi hiển thị</h1>
   <p className="mt-3 text-sm text-slate-300">Tải lại để tiếp tục từ bản lưu gần nhất. Không cần xóa dữ liệu hay bắt đầu lại.</p>
   <button type="button" onClick={onReload} className="mt-5 min-h-11 w-full rounded bg-teal-400 px-4 font-bold text-slate-950">Tải lại game</button>
  </div>
 </main>;
}
export class GameErrorBoundary extends Component<{children:ReactNode},{failed:boolean}> {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(error:unknown){console.error('Runeterra UI recovery:',error);}
 render(){return this.state.failed?<GameRecovery/>:this.props.children;}
}
