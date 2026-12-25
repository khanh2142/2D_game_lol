import React, { useState } from 'react';
import { Trophy, X } from 'lucide-react';
import type { ChampionKind } from '../game/types';
import { CHAMPION_NAMES, CHAMPION_PORTRAITS } from '../game/worldData';
import {
  BOSS_RUSH_PACKS,
  formatBossRushTime,
  loadBossRushRecords,
  type BossRushHudState,
  type BossRushPack,
} from '../game/systems/bossRush';

const CHAMPIONS: ChampionKind[] = ['yasuo', 'yone', 'zed', 'karma', 'shen', 'irelia'];

const GRADE_STYLE: Record<string, string> = {
  'S+': 'text-yellow-300 border-yellow-300/70 bg-yellow-500/15',
  S: 'text-cyan-300 border-cyan-300/70 bg-cyan-500/15',
  A: 'text-emerald-300 border-emerald-300/70 bg-emerald-500/15',
  B: 'text-amber-200 border-amber-300/60 bg-amber-500/10',
  C: 'text-slate-300 border-slate-500/60 bg-slate-700/20',
};

interface BossRushModalProps {
  mode: 'setup' | 'summary';
  summary?: BossRushHudState;
  onStart: (champion: ChampionKind, pack: BossRushPack) => void;
  onClose: () => void;
  onExitRun?: () => void;
}

export const BossRushModal: React.FC<BossRushModalProps> = ({
  mode,
  summary,
  onStart,
  onClose,
  onExitRun,
}) => {
  const [champion, setChampion] = useState<ChampionKind>(summary?.champion ?? 'yasuo');
  const [pack, setPack] = useState<BossRushPack>(summary?.pack ?? 'short');
  const records = loadBossRushRecords();

  if (mode === 'summary' && summary) {
    const win = summary.phase === 'victory';
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
        <div className="w-full max-w-md rounded-xl border border-amber-300/45 bg-[#091120] p-5 text-slate-100 shadow-2xl">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-amber-200">
              <Trophy className="size-5" />
              {win ? 'Hoàn thành Boss Rush' : 'Thất bại Boss Rush'}
            </h2>
            {summary.isNewRecord && (
              <span className="rounded border border-yellow-300/70 bg-yellow-500/20 px-2 py-0.5 text-xs font-bold text-yellow-200">
                Kỷ lục mới!
              </span>
            )}
          </div>
          <div className="mb-4 flex items-center justify-center">
            <div className={`flex h-20 w-24 items-center justify-center rounded-xl border-2 text-4xl font-black ${GRADE_STYLE[summary.grade ?? 'C']}`}>
              {summary.grade ?? 'C'}
            </div>
          </div>
          <div className="mb-4 grid grid-cols-2 gap-2 text-center text-xs">
            <div className="rounded-lg border border-slate-700 bg-slate-900/70 p-2.5">
              <div className="text-slate-400">Thời gian</div>
              <div className="font-mono text-base font-bold text-cyan-200">{formatBossRushTime(summary.elapsedMs)}</div>
            </div>
            <div className="rounded-lg border border-slate-700 bg-slate-900/70 p-2.5">
              <div className="text-slate-400">Dính đòn</div>
              <div className="font-mono text-base font-bold text-rose-200">{summary.hitsTaken} lần</div>
            </div>
            <div className="rounded-lg border border-slate-700 bg-slate-900/70 p-2.5">
              <div className="text-slate-400">Tướng</div>
              <div className="font-bold text-amber-100">{CHAMPION_NAMES[summary.champion]}</div>
            </div>
            <div className="rounded-lg border border-slate-700 bg-slate-900/70 p-2.5">
              <div className="text-slate-400">Tiến độ</div>
              <div className="font-bold text-emerald-200">
                {win ? `${summary.totalBosses}/${summary.totalBosses}` : `${summary.bossIndex}/${summary.totalBosses}`} Boss
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onStart(summary.champion, summary.pack)}
              className="min-h-11 rounded-lg bg-amber-300 px-3 py-2 text-sm font-bold text-slate-950 hover:bg-amber-200 cursor-pointer"
            >
              Chơi lại
            </button>
            <button
              type="button"
              onClick={onExitRun ?? onClose}
              className="min-h-11 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-700 cursor-pointer"
            >
              Về Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-amber-300/45 bg-[#091120] p-4 text-slate-100 shadow-2xl sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-amber-200">
              <Trophy className="size-5" />
              Boss Rush · Xếp Hạng Thách Đấu
            </h2>
            <p className="text-xs text-slate-400">Tách biệt hoàn toàn khỏi save Campaign · Trang bị cân bằng Lv.30</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex size-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:border-amber-300 cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mb-3 grid grid-cols-2 gap-2">
          {(['short', 'full'] as BossRushPack[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPack(p)}
              className={`min-h-11 rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                pack === p
                  ? 'border-amber-300 bg-amber-400/15 text-amber-100'
                  : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-slate-500'
              }`}
            >
              <div className="text-sm font-bold">{BOSS_RUSH_PACKS[p].label}</div>
              <div className="text-[11px] text-slate-400">
                Mốc S+: ≤ {formatBossRushTime(BOSS_RUSH_PACKS[p].sPlusMs)}
              </div>
            </button>
          ))}
        </div>

        <div className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {CHAMPIONS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setChampion(c)}
              className={`flex flex-col items-center gap-1 rounded-lg border p-2 text-xs font-semibold transition-colors cursor-pointer ${
                champion === c
                  ? 'border-amber-300 bg-amber-400/15 text-amber-100'
                  : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-500'
              }`}
            >
              <img src={CHAMPION_PORTRAITS[c]} alt="" className="size-10 rounded object-cover" />
              <span>{CHAMPION_NAMES[c]}</span>
            </button>
          ))}
        </div>

        <div className="mb-4 rounded-lg border border-slate-800 bg-slate-950/60 p-3">
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            Kỷ lục cá nhân · {BOSS_RUSH_PACKS[pack].label}
          </div>
          <div className="grid gap-1 text-xs">
            {CHAMPIONS.map((c) => {
              const rec = records[`${c}:${pack}`];
              return (
                <div key={c} className="flex items-center justify-between border-b border-slate-800/80 py-1 last:border-0">
                  <span className="font-medium text-slate-200">{CHAMPION_NAMES[c]}</span>
                  {rec ? (
                    <span className="flex items-center gap-2 font-mono">
                      <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${GRADE_STYLE[rec.grade]}`}>{rec.grade}</span>
                      <span className="text-cyan-200">{formatBossRushTime(rec.bestMs)}</span>
                      <span className="text-rose-300">{rec.fewestHits} đòn</span>
                    </span>
                  ) : (
                    <span className="text-slate-500">Chưa có</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onStart(champion, pack)}
          className="min-h-12 w-full rounded-lg bg-amber-300 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-200 cursor-pointer"
        >
          Bắt Đầu Boss Rush · {CHAMPION_NAMES[champion]}
        </button>
      </div>
    </div>
  );
};
