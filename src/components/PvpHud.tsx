import { LogOut, RotateCcw, Swords, Users, WifiOff } from 'lucide-react';
import { CHAMPION_NAMES, CHAMPION_PORTRAITS } from '../game/worldData';
import type { PvpFighterHud, PvpHudState, PvpTransportMode } from '../game/systems/pvpTypes';
import { P1_KEY_LABELS, P2_KEY_LABELS } from '../game/systems/pvpController';

const MODE_LABELS: Record<PvpTransportMode, string> = {
  local: '1 Máy',
  lan: 'LAN',
  online_p2p: 'Online P2P',
  online_relay: 'Online Relay',
};

function FighterBar({
  label,
  fighter,
  side,
}: {
  label: string;
  fighter: PvpFighterHud;
  side: 'left' | 'right';
}) {
  const hpPct = Math.max(0, Math.min(100, (fighter.hp / Math.max(1, fighter.maxHp)) * 100));
  const shieldTotal = fighter.shield + fighter.eclipseShield;
  const shieldPct = Math.max(0, Math.min(100, (shieldTotal / Math.max(1, fighter.maxHp)) * 100));
  const res = fighter.resource;
  const resPct = res && res.max > 0 ? Math.max(0, Math.min(100, (res.current / res.max) * 100)) : 0;
  const resColor =
    res?.kind === 'mana'
      ? 'bg-sky-400'
      : res?.kind === 'rage'
      ? 'bg-cyan-300'
      : 'bg-amber-300';
  const isRight = side === 'right';
  const hpColor = isRight ? 'bg-gradient-to-l from-rose-500 to-rose-400' : 'bg-gradient-to-r from-cyan-500 to-emerald-400';

  return (
    <div className={`flex min-w-0 flex-1 items-center gap-2 ${isRight ? 'flex-row-reverse text-right' : ''}`}>
      <div className="relative shrink-0">
        <img
          src={CHAMPION_PORTRAITS[fighter.champion]}
          alt={CHAMPION_NAMES[fighter.champion]}
          className={`h-10 w-10 rounded-lg border-2 object-cover sm:h-12 sm:w-12 ${
            isRight ? 'border-rose-400/80' : 'border-cyan-400/80'
          }`}
        />
        <span
          className={`absolute -bottom-1 rounded px-1 text-[9px] font-bold text-slate-950 ${
            isRight ? '-left-1 bg-rose-400' : '-right-1 bg-cyan-400'
          }`}
        >
          {label}
        </span>
      </div>

      <div className="min-w-0 flex-1 space-y-1">
        <div className={`flex items-baseline justify-between gap-2 ${isRight ? 'flex-row-reverse' : ''}`}>
          <span className="truncate text-xs font-bold text-slate-100 sm:text-sm">
            {CHAMPION_NAMES[fighter.champion]}
          </span>
          <span className="shrink-0 font-mono text-[11px] font-semibold text-slate-200">
            {fighter.hp}/{fighter.maxHp}
            {shieldTotal > 0 ? <span className="ml-1 text-sky-200">+{shieldTotal}</span> : null}
          </span>
        </div>

        <div className="relative h-3.5 w-full overflow-hidden rounded bg-slate-900/90 ring-1 ring-slate-700/90">
          <div
            className={`absolute inset-y-0 transition-[width] duration-75 ${hpColor} ${isRight ? 'right-0' : 'left-0'}`}
            style={{ width: `${hpPct}%` }}
          />
          {shieldPct > 0 && (
            <div
              className={`absolute inset-y-0 bg-slate-100/75 transition-[width] duration-75 ${isRight ? 'right-0' : 'left-0'}`}
              style={{ width: `${Math.min(100, shieldPct)}%` }}
            />
          )}
        </div>

        {res && (
          <div className="relative h-1.5 w-full overflow-hidden rounded bg-slate-900/90">
            <div
              className={`absolute inset-y-0 transition-[width] duration-75 ${resColor} ${isRight ? 'right-0' : 'left-0'}`}
              style={{ width: `${resPct}%` }}
            />
          </div>
        )}

        <div className={`flex flex-wrap gap-1 ${isRight ? 'justify-end' : 'justify-start'}`}>
          {fighter.stunRemaining > 0 && (
            <span className="rounded bg-amber-500/90 px-1.5 py-0.5 text-[9px] font-bold text-slate-950">CHOÁNG</span>
          )}
          {fighter.tauntRemaining > 0 && (
            <span className="rounded bg-indigo-400/90 px-1.5 py-0.5 text-[9px] font-bold text-slate-950">KHIÊU KHÍCH</span>
          )}
          {fighter.airborneRemaining > 0 && (
            <span className="rounded bg-sky-300/90 px-1.5 py-0.5 text-[9px] font-bold text-slate-950">HẤT TUNG</span>
          )}
          {fighter.spiritTimer !== null && fighter.spiritTimer > 0 && (
            <span className="rounded bg-violet-400/90 px-1.5 py-0.5 text-[9px] font-bold text-slate-950">
              LINH HỒN {fighter.spiritTimer.toFixed(1)}s
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function SkillSlot({
  keyLabel,
  slotLabel,
  cd,
  maxCd,
  accent,
  badge,
  onPress,
}: {
  keyLabel: string;
  slotLabel: string;
  cd: number;
  maxCd: number;
  accent: 'cyan' | 'rose';
  badge?: string | number;
  onPress?: (down: boolean) => void;
}) {
  const ready = cd <= 0.04;
  const pct = ready ? 0 : Math.min(100, (cd / Math.max(0.1, maxCd)) * 100);
  const ring = accent === 'cyan' ? 'border-cyan-400/60' : 'border-rose-400/60';
  return (
    <button
      type="button"
      onPointerDown={onPress ? () => onPress(true) : undefined}
      onPointerUp={onPress ? () => onPress(false) : undefined}
      onPointerLeave={onPress ? () => onPress(false) : undefined}
      onPointerCancel={onPress ? () => onPress(false) : undefined}
      className={`relative flex h-10 w-10 flex-col items-center justify-center overflow-hidden rounded-lg border bg-slate-950/90 select-none sm:h-11 sm:w-11 ${
        ready ? ring : 'border-slate-700 opacity-75'
      } ${onPress ? 'cursor-pointer active:scale-95' : 'cursor-default'}`}
      aria-label={`${slotLabel} (${keyLabel})`}
    >
      {!ready && (
        <div
          className="absolute inset-x-0 bottom-0 bg-slate-800/85"
          style={{ height: `${pct}%` }}
        />
      )}
      <span className="relative z-10 text-[11px] font-bold text-slate-100">{slotLabel}</span>
      <span className="relative z-10 font-mono text-[9px] text-amber-200/90">
        {ready ? keyLabel : `${cd.toFixed(1)}`}
      </span>
      {badge !== undefined && badge !== '' && badge !== 0 && (
        <span className="absolute top-0.5 right-0.5 z-10 rounded bg-amber-300 px-1 text-[8px] font-bold text-slate-950">
          {badge}
        </span>
      )}
    </button>
  );
}

function FighterSkillBar({
  fighter,
  accent,
  keys,
  label,
  onInput,
}: {
  fighter: PvpFighterHud;
  accent: 'cyan' | 'rose';
  keys: { basic: string; q: string; w: string; e: string; r: string };
  label: string;
  onInput?: (action: 'basic' | 'q' | 'w' | 'e' | 'r', down: boolean) => void;
}) {
  const qBadge =
    fighter.champion === 'yasuo' || fighter.champion === 'yone'
      ? fighter.qStacks >= 2
        ? 'Q3'
        : fighter.qStacks === 1
        ? '1'
        : undefined
      : fighter.champion === 'irelia'
      ? fighter.ireliaStacks || undefined
      : undefined;
  const rBadge =
    fighter.champion === 'karma'
      ? fighter.karmaMantraActive
        ? 'M!'
        : fighter.karmaMantraStacks || undefined
      : undefined;

  return (
    <div className="flex items-center gap-1 rounded-xl border border-slate-700/80 bg-[#070b14]/85 px-2 py-1.5 backdrop-blur-sm">
      <span
        className={`mr-0.5 hidden rounded px-1.5 py-0.5 text-[10px] font-bold sm:inline ${
          accent === 'cyan' ? 'bg-cyan-400/20 text-cyan-200' : 'bg-rose-400/20 text-rose-200'
        }`}
      >
        {label}
      </span>
      <SkillSlot
        keyLabel={keys.basic}
        slotLabel="AA"
        cd={0}
        maxCd={1}
        accent={accent}
        onPress={onInput ? (d) => onInput('basic', d) : undefined}
      />
      <SkillSlot
        keyLabel={keys.q}
        slotLabel="Q"
        cd={fighter.cooldowns.q}
        maxCd={fighter.cooldowns.maxQ}
        accent={accent}
        badge={qBadge}
        onPress={onInput ? (d) => onInput('q', d) : undefined}
      />
      <SkillSlot
        keyLabel={keys.w}
        slotLabel="W"
        cd={fighter.cooldowns.w}
        maxCd={fighter.cooldowns.maxW}
        accent={accent}
        onPress={onInput ? (d) => onInput('w', d) : undefined}
      />
      <SkillSlot
        keyLabel={keys.e}
        slotLabel="E"
        cd={fighter.cooldowns.e}
        maxCd={fighter.cooldowns.maxE}
        accent={accent}
        onPress={onInput ? (d) => onInput('e', d) : undefined}
      />
      <SkillSlot
        keyLabel={keys.r}
        slotLabel="R"
        cd={fighter.cooldowns.r}
        maxCd={fighter.cooldowns.maxR}
        accent={accent}
        badge={rBadge}
        onPress={onInput ? (d) => onInput('r', d) : undefined}
      />
    </div>
  );
}

interface PvpHudProps {
  pvp: PvpHudState;
  onRematch: () => void;
  onBackToLobby: () => void;
  onExit: () => void;
  onLocalInput?: (action: 'left' | 'right' | 'jump' | 'drop' | 'basic' | 'q' | 'w' | 'e' | 'r', down: boolean) => void;
}

export function PvpHud({ pvp, onRematch, onBackToLobby, onExit, onLocalInput }: PvpHudProps) {
  const isLocal = pvp.role === 'local';
  const myFighter = pvp.role === 'guest' ? pvp.p2 : pvp.p1;
  const myAccent = pvp.role === 'guest' ? 'rose' : 'cyan';
  const countdownText =
    pvp.countdown > 0.25 ? String(Math.ceil(pvp.countdown)) : pvp.countdown > 0 ? 'CHIẾN!' : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-2 sm:p-3" data-pvp-hud>
      {/* Top Symmetrical Health & Scoreboard */}
      <div className="pointer-events-auto mx-auto flex w-full max-w-6xl items-start gap-2 rounded-xl border border-amber-300/30 bg-[#070b14]/80 px-2.5 py-2 backdrop-blur-md sm:gap-3 sm:px-3.5">
        <FighterBar label="P1" fighter={pvp.p1} side="left" />

        <div className="flex shrink-0 flex-col items-center gap-1 px-1">
          <div className="flex items-center gap-1.5 font-mono text-base font-extrabold sm:text-xl">
            <span className="text-cyan-300" data-pvp-score-p1>{pvp.score[0]}</span>
            <span className="text-slate-500">-</span>
            <span className="text-rose-300" data-pvp-score-p2>{pvp.score[1]}</span>
          </div>
          <div className="flex items-center gap-1 text-[10px] font-semibold text-amber-200/90">
            <span>Hiệp {pvp.round}</span>
            <span className="text-slate-500">·</span>
            <span>{pvp.format === 1 ? '1 Trận' : `BO${pvp.format}`}</span>
          </div>
          <div className="flex items-center gap-1 text-[9px] text-slate-300">
            <span className="rounded bg-slate-800 px-1.5 py-0.5 font-semibold">{MODE_LABELS[pvp.mode]}</span>
            {pvp.roomCode && <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono">{pvp.roomCode}</span>}
            {!isLocal && (
              <span
                data-pvp-ping
                className={`rounded px-1.5 py-0.5 font-mono font-bold ${
                  !pvp.peerConnected
                    ? 'bg-rose-900 text-rose-200'
                    : (pvp.pingMs ?? 999) < 70
                    ? 'bg-emerald-950 text-emerald-300'
                    : 'bg-amber-950 text-amber-300'
                }`}
              >
                {pvp.pingMs !== null ? `${pvp.pingMs}ms` : '--ms'}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 pt-0.5">
            <button
              type="button"
              title="Đấu lại"
              onClick={onRematch}
              className="rounded border border-slate-700 bg-slate-900/90 p-1 text-slate-300 hover:border-amber-300/60 hover:text-amber-200 cursor-pointer"
            >
              <RotateCcw size={12} />
            </button>
            <button
              type="button"
              title="Đổi tướng / Phòng"
              onClick={onBackToLobby}
              className="rounded border border-slate-700 bg-slate-900/90 p-1 text-slate-300 hover:border-amber-300/60 hover:text-amber-200 cursor-pointer"
            >
              <Users size={12} />
            </button>
            <button
              type="button"
              title="Thoát về Menu"
              onClick={onExit}
              className="rounded border border-slate-700 bg-slate-900/90 p-1 text-slate-300 hover:border-rose-400/60 hover:text-rose-200 cursor-pointer"
            >
              <LogOut size={12} />
            </button>
          </div>
        </div>

        <FighterBar label="P2" fighter={pvp.p2} side="right" />
      </div>

      {/* Disconnect Banner */}
      {!isLocal && !pvp.peerConnected && (
        <div className="pointer-events-auto mx-auto flex items-center gap-2 rounded-lg border border-rose-400/60 bg-rose-950/90 px-4 py-2 text-xs font-semibold text-rose-100 shadow-lg" data-pvp-disconnect>
          <WifiOff size={15} />
          <span>Đối thủ đã ngắt kết nối.</span>
          <button
            type="button"
            onClick={onBackToLobby}
            className="ml-1 rounded border border-rose-300/60 bg-rose-900 px-2.5 py-1 text-[11px] hover:bg-rose-800 cursor-pointer"
          >
            Về Phòng
          </button>
          <button
            type="button"
            onClick={onExit}
            className="rounded bg-rose-300 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-rose-200 cursor-pointer"
          >
            Menu
          </button>
        </div>
      )}

      {/* Center Countdown / Round Winner / Match Victory */}
      <div className="flex flex-1 items-center justify-center">
        {countdownText && (
          <div
            data-pvp-countdown
            className="rounded-2xl border border-amber-300/50 bg-[#070b14]/75 px-8 py-4 text-center font-display text-5xl font-black tracking-wider text-amber-200 shadow-2xl backdrop-blur-sm sm:text-6xl"
          >
            {countdownText}
          </div>
        )}

        {!countdownText && pvp.roundWinner !== null && !pvp.matchWinner && (
          <div
            data-pvp-round-winner
            className={`rounded-2xl border px-7 py-3 text-center shadow-2xl backdrop-blur-sm ${
              pvp.roundWinner === 1
                ? 'border-cyan-400/70 bg-cyan-950/85 text-cyan-100'
                : 'border-rose-400/70 bg-rose-950/85 text-rose-100'
            }`}
          >
            <div className="text-xs font-bold uppercase tracking-widest opacity-80">Hiệp {pvp.round} kết thúc</div>
            <div className="font-display text-2xl font-black sm:text-3xl">
              NGƯỜI CHƠI {pvp.roundWinner} THẮNG HIỆP {pvp.round}
            </div>
          </div>
        )}

        {pvp.matchWinner !== null && (
          <div
            data-pvp-match-winner
            className="pointer-events-auto w-full max-w-sm rounded-2xl border border-amber-300/60 bg-[#0b1220]/95 p-5 text-center shadow-2xl backdrop-blur-md"
          >
            <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-amber-300/15 text-amber-200">
              <Swords size={24} />
            </div>
            <div className="text-xs font-semibold uppercase tracking-widest text-amber-200/80">Trận đấu kết thúc</div>
            <h3
              className={`mt-1 font-display text-2xl font-black ${
                pvp.matchWinner === 1 ? 'text-cyan-300' : 'text-rose-300'
              }`}
            >
              NGƯỜI CHƠI {pvp.matchWinner} CHIẾN THẮNG!
            </h3>
            <p className="mt-1 font-mono text-lg font-bold text-slate-200">
              {pvp.score[0]} - {pvp.score[1]}
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                data-pvp-rematch
                onClick={onRematch}
                className="min-h-10 w-full rounded bg-amber-300 text-sm font-bold text-slate-950 hover:bg-amber-200 cursor-pointer"
              >
                Đấu Lại
              </button>
              <button
                type="button"
                data-pvp-back-lobby
                onClick={onBackToLobby}
                className="min-h-10 w-full rounded border border-slate-600 bg-slate-800 text-sm font-medium text-slate-100 hover:bg-slate-700 cursor-pointer"
              >
                Đổi Tướng / Phòng
              </button>
              <button
                type="button"
                onClick={onExit}
                className="min-h-9 w-full rounded text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                Về Menu Chính
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Skill Bars */}
      <div className="pointer-events-auto mx-auto flex w-full max-w-6xl items-end justify-between gap-2">
        {isLocal ? (
          <>
            <FighterSkillBar
              fighter={pvp.p1}
              accent="cyan"
              label="P1"
              keys={{
                basic: P1_KEY_LABELS.basic,
                q: P1_KEY_LABELS.q,
                w: P1_KEY_LABELS.w,
                e: P1_KEY_LABELS.e,
                r: P1_KEY_LABELS.r,
              }}
            />
            <FighterSkillBar
              fighter={pvp.p2}
              accent="rose"
              label="P2"
              keys={{
                basic: P2_KEY_LABELS.basic,
                q: P2_KEY_LABELS.q,
                w: P2_KEY_LABELS.w,
                e: P2_KEY_LABELS.e,
                r: P2_KEY_LABELS.r,
              }}
            />
          </>
        ) : (
          <div className="mx-auto flex w-full items-end justify-between gap-2 sm:w-auto">
            {onLocalInput && (
              <div className="flex items-center gap-1 rounded-xl border border-slate-700/80 bg-[#070b14]/80 p-1.5 sm:hidden">
                <button
                  type="button"
                  onPointerDown={() => onLocalInput('left', true)}
                  onPointerUp={() => onLocalInput('left', false)}
                  onPointerCancel={() => onLocalInput('left', false)}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-600 bg-slate-900 font-bold text-slate-100"
                >
                  ←
                </button>
                <button
                  type="button"
                  onPointerDown={() => onLocalInput('right', true)}
                  onPointerUp={() => onLocalInput('right', false)}
                  onPointerCancel={() => onLocalInput('right', false)}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-600 bg-slate-900 font-bold text-slate-100"
                >
                  →
                </button>
                <button
                  type="button"
                  onPointerDown={() => onLocalInput('jump', true)}
                  onPointerUp={() => onLocalInput('jump', false)}
                  onPointerCancel={() => onLocalInput('jump', false)}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-600 bg-slate-900 font-bold text-slate-100"
                >
                  ↑
                </button>
              </div>
            )}
            <FighterSkillBar
              fighter={myFighter}
              accent={myAccent}
              label={pvp.role === 'guest' ? 'BẠN (P2)' : 'BẠN (P1)'}
              keys={{ basic: 'A', q: 'Q', w: 'W', e: 'E', r: 'R' }}
              onInput={onLocalInput}
            />
          </div>
        )}
      </div>
    </div>
  );
}
