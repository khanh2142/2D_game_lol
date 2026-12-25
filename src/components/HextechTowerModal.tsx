import { useState } from 'react';
import { RefreshCw, ShoppingBag, Sparkles, Trophy, X } from 'lucide-react';
import type { ChampionKind } from '../game/types';
import { CHAMPION_NAMES, CHAMPION_PORTRAITS } from '../game/worldData';
import { IONIA_GEAR, type IoniaGear } from '../game/systems/ioniaGear';
import { HEXTECH_AUGMENTS, loadTowerRecords } from '../game/systems/hextechTower';
import type { AugmentTier, HextechAugmentId, HextechTowerHudState } from '../game/systems/hextechTowerTypes';

const CHAMPIONS: ChampionKind[] = ['yasuo', 'yone', 'karma', 'shen', 'irelia', 'zed'];

const TIER_STYLES: Record<AugmentTier, { label: string; border: string; badge: string; glow: string }> = {
  silver: {
    label: 'Bạc',
    border: 'border-slate-300/60 hover:border-slate-100',
    badge: 'bg-slate-300 text-slate-950',
    glow: 'from-slate-400/15 to-transparent',
  },
  gold: {
    label: 'Vàng',
    border: 'border-amber-300/70 hover:border-amber-200',
    badge: 'bg-amber-300 text-slate-950',
    glow: 'from-amber-400/20 to-transparent',
  },
  prismatic: {
    label: 'Kim Cương',
    border: 'border-fuchsia-300/80 hover:border-cyan-200',
    badge: 'bg-gradient-to-r from-fuchsia-300 to-cyan-200 text-slate-950',
    glow: 'from-fuchsia-400/25 via-cyan-400/10 to-transparent',
  },
};

function formatSec(sec: number | null): string {
  if (sec === null) return '--:--';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function HextechTowerSetup({
  onStart,
  onClose,
}: {
  onStart: (champion: ChampionKind) => void;
  onClose: () => void;
}) {
  const [champion, setChampion] = useState<ChampionKind>('yasuo');
  const record = loadTowerRecords();

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Leo Tháp Hextech"
      data-tower-setup
    >
      <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-cyan-300/50 bg-[#08111f] text-slate-100 shadow-2xl">
        <header className="flex items-center justify-between border-b border-slate-700/80 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg border border-cyan-300/40 bg-cyan-400/15 text-cyan-200">
              <Sparkles size={18} />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-cyan-200 sm:text-xl">Leo Tháp Hextech</h2>
              <p className="text-xs text-slate-400">10 tầng Roguelite · 18 Lõi Công Nghệ · Trạm đồ ở tầng 2, 5, 8.</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Đóng Leo Tháp Hextech"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded border border-slate-600 hover:bg-slate-800 cursor-pointer"
          >
            <X size={18} />
          </button>
        </header>

        <div className="space-y-4 p-4">
          <div className="grid grid-cols-3 gap-2 rounded-lg border border-slate-700/70 bg-slate-950/60 p-2.5 text-center text-xs">
            <div>
              <div className="text-slate-400">Tầng cao nhất</div>
              <div className="font-mono text-lg font-bold text-amber-200">{record.bestFloor}/10</div>
            </div>
            <div>
              <div className="text-slate-400">Kỷ lục phá đảo</div>
              <div className="font-mono text-lg font-bold text-cyan-200">{formatSec(record.bestClearSec)}</div>
            </div>
            <div>
              <div className="text-slate-400">Số lần thắng</div>
              <div className="font-mono text-lg font-bold text-emerald-300">{record.clears}</div>
            </div>
          </div>

          <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-300">Chọn tướng khởi hành</div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {CHAMPIONS.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  data-tower-champ={ch}
                  aria-pressed={champion === ch}
                  onClick={() => setChampion(ch)}
                  className={`flex flex-col items-center gap-1 rounded-lg border p-1.5 transition cursor-pointer ${
                    champion === ch
                      ? 'border-cyan-300 bg-cyan-950/60 ring-1 ring-cyan-300'
                      : 'border-slate-700 bg-slate-900/60 opacity-80 hover:opacity-100'
                  }`}
                >
                  <img src={CHAMPION_PORTRAITS[ch]} alt={CHAMPION_NAMES[ch]} className="h-12 w-12 rounded object-cover" />
                  <span className="text-[11px] font-bold">{CHAMPION_NAMES[ch]}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs leading-relaxed text-slate-400">
            Tầng 3 / 6 / 9: Đấu Tướng Bot · Tầng 10: Boss cuối ngẫu nhiên (Darius / Qiyana / Aurelion Sol) · Hồi 25% HP mỗi tầng · Hoàn toàn độc lập với save Hành trình.
          </p>
        </div>

        <footer className="flex gap-2 border-t border-slate-700/80 p-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 flex-1 rounded border border-slate-600 text-sm font-medium hover:bg-slate-800 cursor-pointer"
          >
            Quay lại
          </button>
          <button
            type="button"
            data-tower-start
            onClick={() => onStart(champion)}
            className="min-h-11 flex-[2] rounded bg-cyan-300 text-sm font-bold text-slate-950 hover:bg-cyan-200 cursor-pointer"
          >
            Bắt Đầu Leo Tháp
          </button>
        </footer>
      </div>
    </div>
  );
}

export function HextechTowerOverlay({
  tower,
  onPickAugment,
  onReroll,
  onBuyItem,
  onContinueShop,
  onRestart,
  onExit,
}: {
  tower: HextechTowerHudState;
  onPickAugment: (id: HextechAugmentId) => void;
  onReroll: () => void;
  onBuyItem: (gearId: IoniaGear) => void;
  onContinueShop: () => void;
  onRestart: () => void;
  onExit: () => void;
}) {
  if (tower.phase === 'fighting') return null;

  if (tower.phase === 'augment') {
    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-3 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-label="Chọn Lõi Công Nghệ"
        data-tower-augment-modal
      >
        <div className="w-full max-w-3xl rounded-2xl border border-cyan-300/50 bg-[#08111f]/95 p-4 text-slate-100 shadow-2xl">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-cyan-300">Hoàn thành Tầng {tower.floor}/10</div>
              <h3 className="font-display text-xl font-bold text-amber-200">Chọn 1 Lõi Công Nghệ</h3>
            </div>
            <button
              type="button"
              disabled={tower.rerollsLeft <= 0}
              data-tower-reroll
              onClick={onReroll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/60 bg-amber-950/50 px-3 py-1.5 text-xs font-semibold text-amber-100 hover:bg-amber-900/60 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <RefreshCw size={13} />
              Đổi Lõi ({tower.rerollsLeft})
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {tower.choices.map((id) => {
              const def = HEXTECH_AUGMENTS[id];
              const style = TIER_STYLES[def.tier];
              return (
                <button
                  key={id}
                  type="button"
                  data-tower-augment={id}
                  onClick={() => onPickAugment(id)}
                  className={`flex flex-col justify-between rounded-xl border-2 bg-gradient-to-b ${style.glow} bg-slate-950/90 p-3.5 text-left transition hover:-translate-y-0.5 cursor-pointer ${style.border}`}
                >
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${style.badge}`}>
                        {style.label}
                      </span>
                      {def.champion && (
                        <span className="text-[10px] font-semibold text-cyan-200">
                          {CHAMPION_NAMES[def.champion]}
                        </span>
                      )}
                    </div>
                    <h4 className="font-display text-base font-bold text-white">{def.title}</h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{def.description}</p>
                  </div>
                  <span className="mt-3 text-[11px] font-semibold text-amber-200">Chạm để chọn →</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (tower.phase === 'shop') {
    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-3 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-label="Trạm Hextech"
        data-tower-shop-modal
      >
        <div className="w-full max-w-2xl rounded-2xl border border-amber-300/50 bg-[#08111f]/95 p-4 text-slate-100 shadow-2xl">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShoppingBag size={18} className="text-amber-300" />
              <div>
                <h3 className="font-display text-lg font-bold text-amber-200">Trạm Hextech · Giảm 30%</h3>
                <p className="text-xs text-slate-400">Chuẩn bị trước Tầng {tower.floor + 1}</p>
              </div>
            </div>
            <span className="rounded border border-amber-300/50 bg-amber-950/60 px-3 py-1 font-mono text-sm font-bold text-amber-200">
              {tower.gold} vàng
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {tower.shopOffers.map((offer) => {
              const gear = IONIA_GEAR[offer.gearId];
              const canAfford = tower.gold >= offer.price && !offer.purchased;
              return (
                <button
                  key={offer.gearId}
                  type="button"
                  disabled={!canAfford}
                  data-tower-shop-item={offer.gearId}
                  onClick={() => onBuyItem(offer.gearId)}
                  className="flex items-center gap-3 rounded-lg border border-slate-700 bg-slate-900/80 p-2.5 text-left hover:border-amber-300/70 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  <img src={gear.icon} alt={gear.title} className="h-11 w-11 rounded border border-slate-600 object-contain" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-slate-100">{gear.title}</div>
                    <div className="text-[11px] text-slate-400">
                      Lv.{gear.minLevel} · {gear.slot === 'boots' ? 'Giày' : 'Ô thường'}
                    </div>
                    <div className="mt-0.5 font-mono text-xs">
                      {offer.purchased ? (
                        <span className="font-bold text-emerald-300">Đã mua</span>
                      ) : (
                        <>
                          <span className="font-bold text-amber-200">{offer.price}v</span>{' '}
                          <span className="text-slate-500 line-through">{offer.originalPrice}v</span>
                        </>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          <footer className="mt-4 flex justify-end">
            <button
              type="button"
              data-tower-shop-continue
              onClick={onContinueShop}
              className="min-h-10 rounded bg-cyan-300 px-5 text-sm font-bold text-slate-950 hover:bg-cyan-200 cursor-pointer"
            >
              Sang Tầng {tower.floor + 1} →
            </button>
          </footer>
        </div>
      </div>
    );
  }

  const won = tower.phase === 'victory';
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={won ? 'Chinh phục Tháp Hextech' : 'Kết thúc lượt Leo Tháp'}
      data-tower-end-modal
    >
      <div className="w-full max-w-md rounded-2xl border border-amber-300/60 bg-[#08111f] p-5 text-center text-slate-100 shadow-2xl">
        <div className={`mx-auto mb-2 flex size-14 items-center justify-center rounded-full ${won ? 'bg-amber-300/20 text-amber-200' : 'bg-rose-500/20 text-rose-300'}`}>
          <Trophy size={28} />
        </div>
        <h3 className={`font-display text-2xl font-black ${won ? 'text-amber-200' : 'text-rose-300'}`}>
          {won ? 'CHINH PHỤC THÁP HEXTECH!' : 'NGÃ XUỐNG TẠI THÁP'}
        </h3>
        <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg border border-slate-700 bg-slate-950/60 p-2.5 text-xs">
          <div>
            <div className="text-slate-400">Tầng</div>
            <div className="font-mono text-base font-bold">{tower.floor}/{tower.maxFloors}</div>
          </div>
          <div>
            <div className="text-slate-400">Thời gian</div>
            <div className="font-mono text-base font-bold">{formatSec(tower.elapsedSec)}</div>
          </div>
          <div>
            <div className="text-slate-400">Hạ gục</div>
            <div className="font-mono text-base font-bold">{tower.kills}</div>
          </div>
        </div>
        {tower.augments.length > 0 && (
          <div className="mt-3 flex flex-wrap justify-center gap-1">
            {tower.augments.map((id) => (
              <span key={id} className="rounded border border-cyan-400/40 bg-cyan-950/60 px-2 py-0.5 text-[10px] font-semibold text-cyan-100">
                {HEXTECH_AUGMENTS[id].title}
              </span>
            ))}
          </div>
        )}
        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={onRestart}
            className="min-h-10 w-full rounded bg-cyan-300 text-sm font-bold text-slate-950 hover:bg-cyan-200 cursor-pointer"
          >
            Leo Lại
          </button>
          <button
            type="button"
            onClick={onExit}
            className="min-h-10 w-full rounded border border-slate-600 text-sm text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            Về Menu Chính
          </button>
        </div>
      </div>
    </div>
  );
}
