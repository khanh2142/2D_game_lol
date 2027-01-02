import { GameVersionLabel } from './GameVersionLabel';
import { Bug,Settings } from 'lucide-react';
import React from 'react';
import type { PlayerSaveData } from '../game/types';
import { REGIONS } from '../game/worldData';

const TITLE_ART = '/assets/title/kham-pha-runeterra.webp';
const TITLE_PORTRAIT_ART = '/assets/title/kham-pha-runeterra-mobile.webp';
const TITLE_PORTRAIT_MEDIA = '(orientation: portrait)';
const ACTION = 'runeterra-menu-action flex min-h-11 min-w-0 items-center justify-center gap-2 border px-2 py-2 text-center text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 sm:min-h-12 sm:px-3 sm:text-sm cursor-pointer';
const SECONDARY = 'border-amber-300/35 bg-[#0b162b]/95 text-amber-50 hover:border-amber-200/80 hover:bg-[#182749]';

const TITLE_GLINT_CSS = `
@keyframes runeterra-button-sweep {
  from { transform: translateX(-110%) skewX(-18deg); }
  to { transform: translateX(290%) skewX(-18deg); }
}
.runeterra-menu-action { position: relative; isolation: isolate; overflow: hidden; }
.runeterra-menu-action::after {
  content: '';
  position: absolute;
  pointer-events: none;
  z-index: 1;
  inset-block: 0;
  left: 0;
  width: 48%;
  background: linear-gradient(90deg, transparent, rgba(255, 232, 164, .65) 52%, transparent);
  transform: translateX(-110%) skewX(-18deg);
}
.runeterra-menu-action:hover::after,
.runeterra-menu-action:focus-visible::after {
  animation: runeterra-button-sweep .64s ease-out both;
}
@media (prefers-reduced-motion: reduce) {
  .runeterra-menu-action::after { display: none; }
}
`;

interface TitleScreenProps {
  existingSave: PlayerSaveData | null;
  muted: boolean;
  onOpenAudio: () => void;
  onStartContinue: () => void;
  onNewGame: () => void;
  onStartDevMode: () => void;
  onOpenPractice?: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  existingSave, muted, onOpenAudio, onStartContinue, onNewGame, onStartDevMode,onOpenPractice,
}) => {
  const hasProgress = existingSave !== null;
  const regionName = existingSave ? (REGIONS[existingSave.currentRegion]?.name || 'Đèo Gió Hoang Vắng') : 'Đèo Gió Hoang Vắng';
  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#070b14] text-slate-100">
      <h1 className="sr-only">Khám phá Runeterra</h1>
      <picture>
        <source media={TITLE_PORTRAIT_MEDIA} srcSet={TITLE_PORTRAIT_ART} />
        <img src={TITLE_ART} alt="" fetchPriority="high" decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center" />
      </picture>
      <style>{TITLE_GLINT_CSS}</style>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4"
        style={{ background: 'linear-gradient(transparent, rgba(7,11,20,.93))' }} />

      <GameVersionLabel location="title" className="absolute right-[calc(max(.65rem,env(safe-area-inset-right))+1.8rem)] bottom-[max(.4rem,env(safe-area-inset-bottom))] z-20" />
      <button type="button" data-title-dev-icon="" onClick={onStartDevMode} aria-label="Dev" title="Dev" className="absolute bottom-[max(.2rem,env(safe-area-inset-bottom))] right-[max(.5rem,env(safe-area-inset-right))] z-30 flex size-6 items-center justify-center rounded text-slate-500 transition-colors hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-amber-300"><Bug size={15} aria-hidden="true"/></button>
      <div className="absolute inset-x-0 bottom-0 z-10 mx-auto w-full max-w-[52rem] pb-[calc(max(.75rem,env(safe-area-inset-bottom))+22px)] pl-[max(.75rem,env(safe-area-inset-left))] pr-[max(.75rem,env(safe-area-inset-right))]">
        {hasProgress && existingSave && (
          <p className="mb-2 text-center text-xs text-amber-100 font-mono-num" data-title-save>
            Cấp {existingSave.level} · {regionName} · {existingSave.gold} vàng
          </p>
        )}
        <nav aria-label="Menu chính" data-title-actions
          className={`mx-auto grid w-full max-w-[36rem] grid-cols-2 gap-2 ${hasProgress ? 'sm:max-w-[50rem] sm:grid-cols-4' : 'sm:grid-cols-3'}`}>
          <button type="button" onClick={onStartContinue}
            className={`${ACTION} ${hasProgress ? '' : 'col-span-2 sm:col-span-1'} border-amber-200 bg-amber-200 font-bold text-[#162339] hover:bg-amber-100`}>
            {hasProgress ? 'Tiếp Tục Hành Trình' : 'Bắt Đầu Hành Trình'}
          </button>
          {hasProgress && (
            <button type="button" onClick={onNewGame} aria-haspopup="dialog" className={`${ACTION} ${SECONDARY}`}>Chơi Mới</button>
          )}
          <button type="button" onClick={onOpenPractice} className={`${ACTION} ${SECONDARY}`}>Luyện Tập</button>
          <button type="button" onClick={onOpenAudio} aria-haspopup="dialog"
            title={muted ? 'Cài Đặt (đang tắt tiếng)' : 'Cài Đặt'} className={`${ACTION} ${SECONDARY}`}>
            <Settings aria-hidden="true" className="h-4 w-4 shrink-0" />
            Cài Đặt
          </button>
        </nav>
        <p className="mt-2 hidden text-center text-[11px] text-slate-300 font-mono-num lg:block [@media(max-height:480px)]:hidden">
          Mũi tên Di chuyển · Space/↑ Nhảy · A Đánh thường · ` Đổi mục tiêu · Q/W/E/R Kỹ năng · 1 Bình máu Poro · F Tương tác · Esc Tạm dừng
        </p>
      </div>
    </div>
  );
};
