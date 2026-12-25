import { useEffect, useState } from 'react';
import { Check, Copy, Globe, Monitor, Radio, RefreshCw, Swords, Wifi, X } from 'lucide-react';
import type { ChampionKind } from '../game/types';
import { CHAMPION_NAMES, CHAMPION_PORTRAITS } from '../game/worldData';
import { IONIA_GEAR, equippedGearIds, gearCount, type IoniaGear } from '../game/systems/ioniaGear';
import {
  PRACTICE_MAX_LEVEL,
  changePracticeGear,
  practiceLevel,
  resolvePracticeConfig,
  type PracticePreset,
  type PracticeSide,
} from '../game/systems/practiceMode';
import { P1_KEY_LABELS, P2_KEY_LABELS } from '../game/systems/pvpController';
import {
  WebRtcP2pTransport,
  WsRelayTransport,
  defaultLanWsUrl,
  type PvpTransport,
  type PvpTransportStatus,
} from '../game/systems/pvpTransport';
import type {
  PvpConfig,
  PvpLobbyState,
  PvpMatchFormat,
  PvpServerInfo,
  PvpTransportMode,
} from '../game/systems/pvpTypes';

type LobbyTab = 'local' | 'lan' | 'online';
type OnlineSubMode = 'p2p' | 'relay';

const CHAMPIONS: ChampionKind[] = ['yasuo', 'yone', 'karma', 'shen', 'irelia', 'zed'];
const PRESETS: { id: PracticePreset; label: string }[] = [
  { id: 'none', label: 'Không đồ' },
  { id: 'high', label: 'Đồ cao' },
  { id: 'custom', label: 'Tự chọn' },
];
const FORMATS: { id: PvpMatchFormat; label: string }[] = [
  { id: 1, label: '1 Trận' },
  { id: 3, label: 'BO3 (Chạm 2)' },
  { id: 5, label: 'BO5 (Chạm 3)' },
];

const DEFAULT_LOBBY: PvpLobbyState = {
  level: 30,
  format: 3,
  p1: { champion: 'yasuo', preset: 'high', gear: {} },
  p2: { champion: 'zed', preset: 'high', gear: {} },
};

function resolveLobby(lobby: PvpLobbyState): PvpLobbyState {
  const resolved = resolvePracticeConfig({
    level: lobby.level,
    player: lobby.p1,
    opponent: lobby.p2,
  });
  return {
    level: resolved.level,
    format: lobby.format,
    p1: resolved.player,
    p2: resolved.opponent,
  };
}

function CopyButton({ value, label = 'Sao chép', className = '' }: { value: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Fallback for non-HTTPS LAN origins where clipboard API may be restricted.
      const input = document.createElement('textarea');
      input.value = value;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      input.remove();
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };
  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center justify-center gap-1 rounded border border-slate-600 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-100 hover:border-amber-300/70 hover:bg-slate-700 cursor-pointer ${className}`}
    >
      {copied ? <Check size={13} className="text-emerald-300" /> : <Copy size={13} />}
      {copied ? 'Đã chép' : label}
    </button>
  );
}

function SidePicker({
  label,
  accent,
  side,
  level,
  disabled,
  onChange,
}: {
  label: string;
  accent: 'cyan' | 'rose';
  side: PracticeSide;
  level: number;
  disabled?: boolean;
  onChange: (next: PracticeSide) => void;
}) {
  const items = (Object.keys(IONIA_GEAR) as IoniaGear[]).filter((id) => IONIA_GEAR[id].minLevel <= level);
  const ids = equippedGearIds(side.gear);
  const borderClass = accent === 'cyan' ? 'border-cyan-400/50' : 'border-rose-400/50';
  const titleClass = accent === 'cyan' ? 'text-cyan-300' : 'text-rose-300';
  const activeClass = accent === 'cyan' ? 'border-cyan-300 ring-1 ring-cyan-300' : 'border-rose-300 ring-1 ring-rose-300';

  return (
    <section
      className={`min-w-0 space-y-2 rounded-lg border ${borderClass} bg-slate-900/80 p-2.5 ${disabled ? 'opacity-70' : ''}`}
      aria-label={label}
    >
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <img
            src={CHAMPION_PORTRAITS[side.champion]}
            alt=""
            className="h-10 w-10 rounded-lg border border-slate-600 object-cover"
          />
          <div>
            <div className={`text-[11px] font-bold uppercase tracking-wide ${titleClass}`}>{label}</div>
            <strong className="text-base text-slate-100">{CHAMPION_NAMES[side.champion]}</strong>
          </div>
        </div>
        {disabled && <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">Đối thủ chọn</span>}
      </header>

      <div className="grid grid-cols-6 gap-1">
        {CHAMPIONS.map((ch) => (
          <button
            type="button"
            key={ch}
            disabled={disabled}
            data-pvp-champ={`${accent}-${ch}`}
            aria-label={`${label}: ${CHAMPION_NAMES[ch]}`}
            aria-pressed={side.champion === ch}
            title={CHAMPION_NAMES[ch]}
            onClick={() => onChange({ ...side, champion: ch })}
            className={`aspect-square overflow-hidden rounded border transition cursor-pointer disabled:cursor-not-allowed ${
              side.champion === ch ? activeClass : 'border-slate-600 opacity-75 hover:opacity-100'
            }`}
          >
            <img src={CHAMPION_PORTRAITS[ch]} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-1">
        {PRESETS.map((p) => (
          <button
            type="button"
            key={p.id}
            disabled={disabled}
            aria-pressed={side.preset === p.id}
            onClick={() => onChange({ ...side, preset: p.id })}
            className={`min-h-8 rounded border px-1 text-[11px] font-medium cursor-pointer disabled:cursor-not-allowed ${
              side.preset === p.id
                ? accent === 'cyan'
                  ? 'border-cyan-400 bg-cyan-950/70 text-cyan-100'
                  : 'border-rose-400 bg-rose-950/70 text-rose-100'
                : 'border-slate-700 text-slate-300 hover:border-slate-500'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-6 gap-1">
        {Array.from({ length: 6 }, (_, i) => {
          const id =
            i === 5
              ? ids.find((g) => IONIA_GEAR[g].slot === 'boots')
              : ids.filter((g) => IONIA_GEAR[g].slot !== 'boots')[i];
          return id ? (
            <button
              type="button"
              key={i}
              disabled={disabled || side.preset !== 'custom'}
              title={side.preset === 'custom' && !disabled ? `Gỡ ${IONIA_GEAR[id].title}` : IONIA_GEAR[id].title}
              onClick={() => onChange({ ...side, gear: changePracticeGear(side.gear, id, level, true) })}
              className="aspect-square rounded border border-slate-500/70 bg-slate-950 p-0.5 cursor-pointer disabled:cursor-default"
            >
              <img src={IONIA_GEAR[id].icon} alt="" className="h-full w-full rounded object-contain" />
            </button>
          ) : (
            <div
              key={i}
              className="flex aspect-square items-center justify-center rounded border border-dashed border-slate-700 bg-slate-950/40 text-[9px] text-slate-500"
            >
              {i === 5 ? 'Giày' : ''}
            </div>
          );
        })}
      </div>

      {!disabled && side.preset === 'custom' && (
        <div className="grid max-h-28 grid-cols-6 gap-1 overflow-y-auto rounded border border-slate-700 bg-slate-950/60 p-1.5">
          {items.map((id) => (
            <button
              type="button"
              key={id}
              title={IONIA_GEAR[id].title}
              onClick={() => onChange({ ...side, gear: changePracticeGear(side.gear, id, level) })}
              className="relative aspect-square rounded border border-slate-600 p-0.5 hover:border-amber-300 cursor-pointer"
            >
              <img src={IONIA_GEAR[id].icon} alt="" className="h-full w-full rounded object-contain" />
              {gearCount(side.gear, id) > 0 && (
                <span className="absolute right-0 bottom-0 rounded bg-amber-600 px-1 text-[9px] font-bold text-white">
                  {gearCount(side.gear, id)}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

interface PvpLobbyModalProps {
  initialRoomCode?: string;
  initialRelayUrl?: string;
  activeTransport?: PvpTransport | null;
  activeRole?: 'host' | 'guest' | null;
  activeMode?: PvpTransportMode;
  activeLobby?: PvpLobbyState | null;
  onStartLocal: (config: PvpConfig) => void;
  onAttachTransport: (transport: PvpTransport, role: 'host' | 'guest', mode: PvpTransportMode, roomCode?: string) => void;
  onUpdateLobby: (lobby: PvpLobbyState) => void;
  onStartNetworkMatch: (config: PvpConfig) => void;
  onDisconnect: () => void;
  onClose: () => void;
}

export function PvpLobbyModal({
  initialRoomCode = '',
  initialRelayUrl = '',
  activeTransport = null,
  activeRole = null,
  activeMode = 'lan',
  activeLobby = null,
  onStartLocal,
  onAttachTransport,
  onUpdateLobby,
  onStartNetworkMatch,
  onDisconnect,
  onClose,
}: PvpLobbyModalProps) {
  const defaultTab: LobbyTab = activeTransport
    ? activeMode === 'lan'
      ? 'lan'
      : 'online'
    : initialRelayUrl
    ? 'online'
    : initialRoomCode
    ? 'lan'
    : 'local';

  const [tab, setTab] = useState<LobbyTab>(defaultTab);
  const [onlineSub, setOnlineSub] = useState<OnlineSubMode>(initialRelayUrl || activeMode === 'online_relay' ? 'relay' : 'p2p');
  const [lobby, setLobby] = useState<PvpLobbyState>(() => resolveLobby(activeLobby ?? DEFAULT_LOBBY));
  const [serverInfo, setServerInfo] = useState<PvpServerInfo | null>(null);
  const [roomInput, setRoomInput] = useState(initialRoomCode.toUpperCase());
  const [relayUrl, setRelayUrl] = useState(initialRelayUrl || (import.meta.env.VITE_PVP_RELAY_URL ?? ''));
  const [status, setStatus] = useState<PvpTransportStatus>(activeTransport ? 'connected' : 'idle');
  const [statusDetail, setStatusDetail] = useState<string>(activeTransport?.roomCode ?? '');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // WebRTC manual signaling codes
  const [offerCode, setOfferCode] = useState('');
  const [answerCode, setAnswerCode] = useState('');
  const [remoteOfferInput, setRemoteOfferInput] = useState('');
  const [remoteAnswerInput, setRemoteAnswerInput] = useState('');

  useEffect(() => {
    if (activeLobby) setLobby(resolveLobby(activeLobby));
  }, [activeLobby]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    let alive = true;
    fetch('/api/pvp-info')
      .then((res) => (res.ok ? res.json() : null))
      .then((info: PvpServerInfo | null) => {
        if (alive && info && Array.isArray(info.urls)) setServerInfo(info);
      })
      .catch(() => {
        // Standalone static builds won't have /api/pvp-info
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!activeTransport) return;
    const offStatus = activeTransport.onStatus((next, detail) => {
      setStatus(next);
      if (detail !== undefined) setStatusDetail(detail);
      if (next === 'error' && detail) setError(detail);
    });
    return () => {
      offStatus();
    };
  }, [activeTransport]);

  const updateLobbyHost = (patch: Partial<PvpLobbyState>) => {
    const next = resolveLobby({ ...lobby, ...patch });
    setLobby(next);
    if (activeTransport && activeRole === 'host') {
      onUpdateLobby(next);
    }
  };

  const updateGuestPick = (side: PracticeSide) => {
    const next = resolveLobby({ ...lobby, p2: side });
    setLobby(next);
    if (activeTransport && activeRole === 'guest') {
      activeTransport.send({ type: 'guest_pick', side: next.p2 });
    }
  };

  const handleCreateWsRoom = async (mode: 'lan' | 'online_relay') => {
    setError(null);
    const url = mode === 'lan' ? defaultLanWsUrl() : relayUrl.trim();
    if (!url) {
      setError('Vui lòng nhập địa chỉ WebSocket Relay (wss://... hoặc ws://...).');
      return;
    }
    setBusy(true);
    const transport = new WsRelayTransport(url);
    try {
      const code = await transport.createRoom();
      setStatus('waiting');
      setStatusDetail(code);
      onAttachTransport(transport, 'host', mode, code);
    } catch (err) {
      transport.close();
      setError(err instanceof Error ? err.message : 'Không thể tạo phòng.');
      setStatus('error');
    } finally {
      setBusy(false);
    }
  };

  const handleJoinWsRoom = async (mode: 'lan' | 'online_relay') => {
    setError(null);
    const code = roomInput.trim().toUpperCase();
    if (!code) {
      setError('Vui lòng nhập mã phòng (4 ký tự).');
      return;
    }
    const url = mode === 'lan' ? defaultLanWsUrl() : relayUrl.trim();
    if (!url) {
      setError('Vui lòng nhập địa chỉ WebSocket Relay (wss://... hoặc ws://...).');
      return;
    }
    setBusy(true);
    const transport = new WsRelayTransport(url);
    try {
      const joined = await transport.joinRoom(code);
      setStatus('connected');
      setStatusDetail(joined);
      onAttachTransport(transport, 'guest', mode, joined);
    } catch (err) {
      transport.close();
      setError(err instanceof Error ? err.message : 'Không thể vào phòng.');
      setStatus('error');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateP2pOffer = async () => {
    setError(null);
    setBusy(true);
    const transport = new WebRtcP2pTransport();
    try {
      const code = await transport.createOfferCode();
      setOfferCode(code);
      setStatus('waiting');
      onAttachTransport(transport, 'host', 'online_p2p');
    } catch (err) {
      transport.close();
      setError(err instanceof Error ? err.message : 'Không tạo được mã mời WebRTC.');
    } finally {
      setBusy(false);
    }
  };

  const handleAcceptP2pOffer = async () => {
    setError(null);
    if (!remoteOfferInput.trim()) {
      setError('Vui lòng dán mã mời (RTR-O-...) từ chủ phòng.');
      return;
    }
    setBusy(true);
    const transport = new WebRtcP2pTransport();
    try {
      const code = await transport.acceptOfferCreateAnswer(remoteOfferInput);
      setAnswerCode(code);
      setStatus('waiting');
      onAttachTransport(transport, 'guest', 'online_p2p');
    } catch (err) {
      transport.close();
      setError(err instanceof Error ? err.message : 'Mã mời không hợp lệ.');
    } finally {
      setBusy(false);
    }
  };

  const handleAcceptP2pAnswer = async () => {
    setError(null);
    if (!(activeTransport instanceof WebRtcP2pTransport)) {
      setError('Vui lòng bấm "Tạo Mã Mời" trước.');
      return;
    }
    if (!remoteAnswerInput.trim()) {
      setError('Vui lòng dán mã trả lời (RTR-A-...) từ đối thủ.');
      return;
    }
    setBusy(true);
    try {
      await activeTransport.acceptAnswer(remoteAnswerInput);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Mã trả lời không hợp lệ.');
    } finally {
      setBusy(false);
    }
  };

  const handleDisconnectLocal = () => {
    onDisconnect();
    setStatus('idle');
    setStatusDetail('');
    setOfferCode('');
    setAnswerCode('');
    setRemoteOfferInput('');
    setRemoteAnswerInput('');
    setError(null);
  };

  const activeRoomCode = activeTransport?.roomCode || (statusDetail.length === 4 ? statusDetail : '');
  const isConnected = status === 'connected' && Boolean(activeTransport);
  const canEditLevelFormat = tab === 'local' || (isConnected && activeRole === 'host');

  const renderSharedControls = (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-700/80 bg-slate-900/60 p-2">
      <label className="flex items-center gap-2 text-xs text-slate-300 sm:text-sm">
        <span>Cấp độ chung</span>
        <input
          type="number"
          min={1}
          max={PRACTICE_MAX_LEVEL}
          disabled={!canEditLevelFormat}
          value={lobby.level}
          onChange={(e) => updateLobbyHost({ level: practiceLevel(e.target.valueAsNumber) })}
          className="min-h-9 w-20 rounded border border-slate-600 bg-slate-950 px-2 text-center font-bold text-amber-200 disabled:opacity-60"
        />
      </label>
      <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Thể thức thi đấu">
        {FORMATS.map((f) => (
          <button
            key={f.id}
            type="button"
            disabled={!canEditLevelFormat}
            aria-pressed={lobby.format === f.id}
            onClick={() => updateLobbyHost({ format: f.id })}
            className={`min-h-9 rounded border px-2.5 text-xs font-semibold cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
              lobby.format === f.id
                ? 'border-amber-300 bg-amber-300/20 text-amber-100'
                : 'border-slate-700 text-slate-300 hover:border-slate-500'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  );

  const renderSyncedPickers = (modeLabel: string) => (
    <div className="space-y-3">
      {renderSharedControls}
      <div className="grid gap-2.5 md:grid-cols-2">
        <SidePicker
          label={activeRole === 'host' ? 'Người chơi 1 (Bạn · Chủ phòng)' : 'Người chơi 1 (Chủ phòng)'}
          accent="cyan"
          side={lobby.p1}
          level={lobby.level}
          disabled={activeRole === 'guest'}
          onChange={(p1) => updateLobbyHost({ p1 })}
        />
        <SidePicker
          label={activeRole === 'guest' ? 'Người chơi 2 (Bạn · Khách)' : 'Người chơi 2 (Khách)'}
          accent="rose"
          side={lobby.p2}
          level={lobby.level}
          disabled={activeRole === 'host'}
          onChange={(p2) => updateGuestPick(p2)}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/30 bg-emerald-950/30 px-3 py-2 text-xs text-emerald-200">
        <span>
          Đã kết nối ({modeLabel}
          {activeRoomCode ? ` · Phòng ${activeRoomCode}` : ''}) · Cả hai bên dùng bộ phím quen thuộc:{' '}
          <strong className="text-white">← → Di chuyển · Space Nhảy · A Đánh · Q W E R Kỹ năng</strong>
        </span>
        <button
          type="button"
          onClick={handleDisconnectLocal}
          className="rounded border border-slate-600 px-2.5 py-1 text-[11px] text-slate-200 hover:bg-slate-800 cursor-pointer"
        >
          Rời phòng
        </button>
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Đấu 2 Người"
      data-pvp-lobby
    >
      <div className="flex max-h-[calc(100dvh-1rem)] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-amber-300/45 bg-[#0b1220] text-slate-100 shadow-2xl">
        <header className="flex items-center justify-between border-b border-slate-700/80 px-3 py-2.5 sm:px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg border border-amber-300/40 bg-amber-300/10 text-amber-200">
              <Swords size={18} />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-amber-200 sm:text-xl">Đấu 2 Người (PvP)</h2>
              <p className="text-[11px] text-slate-400">Chơi chung 1 máy, mạng LAN / Radmin VPN hoặc Online trực tiếp.</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Đóng Đấu 2 Người"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded border border-slate-600 text-slate-300 hover:bg-slate-800 cursor-pointer"
          >
            <X size={18} />
          </button>
        </header>

        <nav className="grid grid-cols-3 border-b border-slate-700/80 bg-slate-950/60" aria-label="Chế độ chơi 2 người">
          {[
            { id: 'local' as const, label: '2 Người · 1 Máy', icon: Monitor },
            { id: 'lan' as const, label: 'Mạng Local (LAN)', icon: Wifi },
            { id: 'online' as const, label: 'Chơi Online', icon: Globe },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              data-pvp-tab={id}
              aria-selected={tab === id}
              onClick={() => {
                setTab(id);
                setError(null);
              }}
              className={`flex min-h-11 items-center justify-center gap-1.5 border-b-2 px-2 text-xs font-semibold transition sm:text-sm cursor-pointer ${
                tab === id
                  ? 'border-amber-300 bg-amber-300/10 text-amber-100'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="overflow-y-auto p-3 sm:p-4">
          {error && (
            <div role="alert" className="mb-3 rounded-lg border border-rose-400/50 bg-rose-950/60 px-3 py-2 text-xs text-rose-100">
              {error}
            </div>
          )}

          {tab === 'local' && (
            <div className="space-y-3">
              {renderSharedControls}
              <div className="grid gap-2.5 md:grid-cols-2">
                <SidePicker
                  label="Người chơi 1 (Trái)"
                  accent="cyan"
                  side={lobby.p1}
                  level={lobby.level}
                  onChange={(p1) => setLobby((cur) => resolveLobby({ ...cur, p1 }))}
                />
                <SidePicker
                  label="Người chơi 2 (Phải)"
                  accent="rose"
                  side={lobby.p2}
                  level={lobby.level}
                  onChange={(p2) => setLobby((cur) => resolveLobby({ ...cur, p2 }))}
                />
              </div>
              <div className="grid gap-2 rounded-lg border border-slate-700/80 bg-slate-950/60 p-2.5 text-xs md:grid-cols-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-cyan-300">P1:</span>
                  <kbd className="rounded border border-slate-600 bg-slate-900 px-1.5 py-0.5 font-mono">
                    {P1_KEY_LABELS.left}/{P1_KEY_LABELS.right}
                  </kbd>
                  <span className="text-slate-400">Chạy</span>
                  <kbd className="rounded border border-slate-600 bg-slate-900 px-1.5 py-0.5 font-mono">{P1_KEY_LABELS.jump}</kbd>
                  <span className="text-slate-400">Nhảy</span>
                  <kbd className="rounded border border-slate-600 bg-slate-900 px-1.5 py-0.5 font-mono">{P1_KEY_LABELS.drop}</kbd>
                  <span className="text-slate-400">Rơi</span>
                  <kbd className="rounded border border-cyan-500/60 bg-cyan-950/60 px-1.5 py-0.5 font-mono text-cyan-100">
                    {P1_KEY_LABELS.basic}
                  </kbd>
                  <span className="text-slate-400">Đánh</span>
                  <kbd className="rounded border border-cyan-500/60 bg-cyan-950/60 px-1.5 py-0.5 font-mono text-cyan-100">
                    {P1_KEY_LABELS.q} {P1_KEY_LABELS.w} {P1_KEY_LABELS.e} {P1_KEY_LABELS.r}
                  </kbd>
                  <span className="text-slate-400">Chiêu</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-rose-300">P2:</span>
                  <kbd className="rounded border border-slate-600 bg-slate-900 px-1.5 py-0.5 font-mono">
                    {P2_KEY_LABELS.left}/{P2_KEY_LABELS.right}
                  </kbd>
                  <span className="text-slate-400">Chạy</span>
                  <kbd className="rounded border border-slate-600 bg-slate-900 px-1.5 py-0.5 font-mono">{P2_KEY_LABELS.jump}</kbd>
                  <span className="text-slate-400">Nhảy</span>
                  <kbd className="rounded border border-slate-600 bg-slate-900 px-1.5 py-0.5 font-mono">{P2_KEY_LABELS.drop}</kbd>
                  <span className="text-slate-400">Rơi</span>
                  <kbd className="rounded border border-rose-500/60 bg-rose-950/60 px-1.5 py-0.5 font-mono text-rose-100">
                    {P2_KEY_LABELS.basic} / 0
                  </kbd>
                  <span className="text-slate-400">Đánh</span>
                  <kbd className="rounded border border-rose-500/60 bg-rose-950/60 px-1.5 py-0.5 font-mono text-rose-100">
                    {P2_KEY_LABELS.q} {P2_KEY_LABELS.w} {P2_KEY_LABELS.e} {P2_KEY_LABELS.r}
                  </kbd>
                  <span className="text-slate-400">hoặc Num 1–4</span>
                </div>
              </div>
              <p className="text-[11px] text-slate-400">
                Không ảnh hưởng bản lưu Hành trình · Hai bộ phím tách biệt hoàn toàn, không bấm nhầm túi đồ/cửa hàng.
              </p>
            </div>
          )}

          {tab === 'lan' && (
            <div className="space-y-3">
              {isConnected && activeMode === 'lan' ? (
                renderSyncedPickers('LAN WebSocket')
              ) : (
                <>
                  {serverInfo && serverInfo.urls.length > 0 && (
                    <div className="space-y-1.5 rounded-lg border border-slate-700/80 bg-slate-950/60 p-3">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                        <Radio size={14} />
                        Địa chỉ mời bạn cùng mạng Wi-Fi / LAN / Radmin VPN
                      </div>
                      <div className="space-y-1.5">
                        {serverInfo.urls.map((item) => {
                          const inviteUrl = activeRoomCode ? `${item.url}/?pvpRoom=${activeRoomCode}` : item.url;
                          return (
                            <div key={item.url} className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-xs">
                              <div className="min-w-0">
                                <span className="mr-2 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-200">{item.label}</span>
                                <code className="break-all text-slate-200">{inviteUrl}</code>
                              </div>
                              <CopyButton value={inviteUrl} label="Copy link" />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {activeTransport && activeMode === 'lan' && status === 'waiting' && activeRoomCode ? (
                    <div className="space-y-3 rounded-lg border border-amber-300/40 bg-amber-950/20 p-4 text-center">
                      <p className="text-xs text-amber-200">Đang chờ Người chơi 2 tham gia phòng...</p>
                      <div className="flex items-center justify-center gap-3">
                        <span
                          data-pvp-room-code
                          className="rounded-lg border border-amber-300/60 bg-slate-950 px-5 py-2 font-mono text-3xl font-bold tracking-[0.28em] text-amber-200"
                        >
                          {activeRoomCode}
                        </span>
                        <CopyButton value={`${window.location.origin}/?pvpRoom=${activeRoomCode}`} label="Copy link mời" />
                      </div>
                      <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                        <RefreshCw size={13} className="animate-spin" />
                        Gửi mã phòng hoặc link mời phía trên cho đối thủ (hoặc mở tab trình duyệt thứ 2 để thử ngay).
                      </div>
                      <button
                        type="button"
                        onClick={handleDisconnectLocal}
                        className="rounded border border-slate-600 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800 cursor-pointer"
                      >
                        Huỷ phòng
                      </button>
                    </div>
                  ) : (
                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="space-y-2.5 rounded-lg border border-cyan-500/35 bg-slate-900/70 p-3.5">
                        <h3 className="text-sm font-bold text-cyan-200">Tạo phòng (Chủ phòng · P1)</h3>
                        <p className="text-xs text-slate-400">
                          Dùng ngay relay WebSocket tích hợp sẵn tại <code>/ws/pvp</code>. Tạo mã 4 ký tự để bạn cùng mạng hoặc tab khác vào đấu.
                        </p>
                        <button
                          type="button"
                          disabled={busy}
                          data-pvp-create-lan
                          onClick={() => void handleCreateWsRoom('lan')}
                          className="min-h-10 w-full rounded bg-cyan-400 px-3 text-sm font-bold text-slate-950 hover:bg-cyan-300 disabled:opacity-60 cursor-pointer"
                        >
                          {busy ? 'Đang tạo...' : 'Tạo Phòng LAN'}
                        </button>
                      </div>

                      <div className="space-y-2.5 rounded-lg border border-rose-500/35 bg-slate-900/70 p-3.5">
                        <h3 className="text-sm font-bold text-rose-200">Vào phòng (Khách · P2)</h3>
                        <p className="text-xs text-slate-400">Nhập mã phòng 4 ký tự từ chủ phòng.</p>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            maxLength={6}
                            value={roomInput}
                            onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
                            placeholder="VD: AB12"
                            aria-label="Mã phòng LAN"
                            data-pvp-room-input
                            className="min-h-10 flex-1 rounded border border-slate-600 bg-slate-950 px-3 text-center font-mono text-base font-bold tracking-widest text-amber-200 uppercase"
                          />
                          <button
                            type="button"
                            disabled={busy}
                            data-pvp-join-lan
                            onClick={() => void handleJoinWsRoom('lan')}
                            className="min-h-10 rounded bg-rose-400 px-4 text-sm font-bold text-slate-950 hover:bg-rose-300 disabled:opacity-60 cursor-pointer"
                          >
                            Vào Phòng
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {tab === 'online' && (
            <div className="space-y-3">
              {isConnected && (activeMode === 'online_p2p' || activeMode === 'online_relay') ? (
                renderSyncedPickers(activeMode === 'online_p2p' ? 'Online WebRTC P2P' : 'Online Relay')
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-slate-700/80 bg-slate-950/60 p-1">
                    <button
                      type="button"
                      onClick={() => { setOnlineSub('p2p'); setError(null); }}
                      className={`min-h-9 rounded text-xs font-semibold cursor-pointer ${
                        onlineSub === 'p2p' ? 'bg-amber-300 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      WebRTC P2P (Không cần server)
                    </button>
                    <button
                      type="button"
                      onClick={() => { setOnlineSub('relay'); setError(null); }}
                      className={`min-h-9 rounded text-xs font-semibold cursor-pointer ${
                        onlineSub === 'relay' ? 'bg-amber-300 text-slate-950' : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      Relay Server (wss://)
                    </button>
                  </div>

                  {onlineSub === 'p2p' ? (
                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="space-y-2 rounded-lg border border-cyan-500/35 bg-slate-900/70 p-3">
                        <h3 className="text-sm font-bold text-cyan-200">Bước 1 · Chủ phòng (P1)</h3>
                        <button
                          type="button"
                          disabled={busy}
                          data-pvp-p2p-offer
                          onClick={() => void handleCreateP2pOffer()}
                          className="min-h-9 w-full rounded bg-cyan-400 px-3 text-xs font-bold text-slate-950 hover:bg-cyan-300 disabled:opacity-60 cursor-pointer"
                        >
                          {busy ? 'Đang gom mạng...' : 'Tạo Mã Mời (RTR-O-...)'}
                        </button>
                        {offerCode && (
                          <div className="space-y-1.5">
                            <textarea
                              readOnly
                              rows={3}
                              value={offerCode}
                              data-pvp-offer-code
                              aria-label="Mã mời WebRTC"
                              className="w-full rounded border border-slate-600 bg-slate-950 p-2 font-mono text-[10px] text-cyan-200"
                            />
                            <CopyButton value={offerCode} label="Copy mã mời" className="w-full" />
                          </div>
                        )}
                        <div className="border-t border-slate-800 pt-2">
                          <label className="mb-1 block text-[11px] text-slate-400">Dán mã trả lời của đối thủ (RTR-A-...):</label>
                          <textarea
                            rows={2}
                            value={remoteAnswerInput}
                            onChange={(e) => setRemoteAnswerInput(e.target.value)}
                            placeholder="RTR-A-..."
                            className="w-full rounded border border-slate-600 bg-slate-950 p-2 font-mono text-[10px] text-slate-200"
                          />
                          <button
                            type="button"
                            disabled={busy || !offerCode}
                            onClick={() => void handleAcceptP2pAnswer()}
                            className="mt-1.5 min-h-9 w-full rounded border border-cyan-400/60 bg-cyan-950/60 text-xs font-bold text-cyan-100 hover:bg-cyan-900 disabled:opacity-50 cursor-pointer"
                          >
                            Kết Nối
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2 rounded-lg border border-rose-500/35 bg-slate-900/70 p-3">
                        <h3 className="text-sm font-bold text-rose-200">Bước 2 · Khách (P2)</h3>
                        <label className="block text-[11px] text-slate-400">Dán mã mời của Chủ phòng (RTR-O-...):</label>
                        <textarea
                          rows={2}
                          value={remoteOfferInput}
                          onChange={(e) => setRemoteOfferInput(e.target.value)}
                          placeholder="RTR-O-..."
                          className="w-full rounded border border-slate-600 bg-slate-950 p-2 font-mono text-[10px] text-slate-200"
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleAcceptP2pOffer()}
                          className="min-h-9 w-full rounded bg-rose-400 px-3 text-xs font-bold text-slate-950 hover:bg-rose-300 disabled:opacity-60 cursor-pointer"
                        >
                          {busy ? 'Đang tạo...' : 'Tạo Mã Trả Lời (RTR-A-...)'}
                        </button>
                        {answerCode && (
                          <div className="space-y-1.5">
                            <textarea
                              readOnly
                              rows={3}
                              value={answerCode}
                              aria-label="Mã trả lời WebRTC"
                              className="w-full rounded border border-slate-600 bg-slate-950 p-2 font-mono text-[10px] text-rose-200"
                            />
                            <CopyButton value={answerCode} label="Copy mã trả lời gửi lại Chủ phòng" className="w-full" />
                            <p className="text-[11px] text-slate-400">Đang chờ Chủ phòng dán mã và bấm Kết Nối...</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 rounded-lg border border-slate-700/80 bg-slate-900/70 p-3.5">
                      <label className="block space-y-1 text-xs text-slate-300">
                        <span>Địa chỉ server Relay (tự host bằng <code>npm run pvp-server</code>)</span>
                        <input
                          type="url"
                          value={relayUrl}
                          onChange={(e) => setRelayUrl(e.target.value)}
                          placeholder="wss://pvp-relay.example.com/ws/pvp"
                          className="min-h-10 w-full rounded border border-slate-600 bg-slate-950 px-3 text-sm text-slate-100"
                        />
                      </label>
                      {activeTransport && activeMode === 'online_relay' && status === 'waiting' && activeRoomCode ? (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-amber-300/40 bg-amber-950/20 p-3">
                          <div className="text-xs text-amber-100">
                            Đang chờ đối thủ vào phòng <strong className="font-mono text-base">{activeRoomCode}</strong>
                          </div>
                          <div className="flex gap-2">
                            <CopyButton value={activeRoomCode} label="Copy mã" />
                            <button
                              type="button"
                              onClick={handleDisconnectLocal}
                              className="rounded border border-slate-600 px-2.5 py-1 text-xs text-slate-200 cursor-pointer"
                            >
                              Huỷ
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
                          <input
                            type="text"
                            maxLength={6}
                            value={roomInput}
                            onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
                            placeholder="Mã phòng (VD: AB12)"
                            className="min-h-10 rounded border border-slate-600 bg-slate-950 px-3 text-center font-mono text-sm font-bold tracking-widest text-amber-200 uppercase"
                          />
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleJoinWsRoom('online_relay')}
                            className="min-h-10 rounded bg-rose-400 px-4 text-xs font-bold text-slate-950 hover:bg-rose-300 cursor-pointer"
                          >
                            Vào Phòng
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleCreateWsRoom('online_relay')}
                            className="min-h-10 rounded bg-cyan-400 px-4 text-xs font-bold text-slate-950 hover:bg-cyan-300 cursor-pointer"
                          >
                            Tạo Phòng
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        <footer className="flex gap-2 border-t border-slate-700/80 p-2.5 sm:px-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 flex-1 rounded border border-slate-600 text-sm font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            Quay lại
          </button>
          {tab === 'local' ? (
            <button
              type="button"
              data-pvp-start-local
              onClick={() =>
                onStartLocal({
                  mode: 'local',
                  role: 'local',
                  format: lobby.format,
                  level: lobby.level,
                  p1: lobby.p1,
                  p2: lobby.p2,
                })
              }
              className="flex min-h-11 flex-[2] items-center justify-center gap-2 rounded bg-amber-300 text-sm font-bold text-slate-950 hover:bg-amber-200 cursor-pointer"
            >
              <Swords size={18} />
              Bắt Đầu Đấu
            </button>
          ) : isConnected && activeRole === 'host' ? (
            <button
              type="button"
              data-pvp-start-net
              onClick={() =>
                onStartNetworkMatch({
                  mode: activeMode,
                  role: 'host',
                  format: lobby.format,
                  level: lobby.level,
                  p1: lobby.p1,
                  p2: lobby.p2,
                  roomCode: activeRoomCode || undefined,
                })
              }
              className="flex min-h-11 flex-[2] items-center justify-center gap-2 rounded bg-emerald-400 text-sm font-bold text-slate-950 hover:bg-emerald-300 cursor-pointer"
            >
              <Swords size={18} />
              Bắt Đầu Trận
            </button>
          ) : (
            <div className="flex min-h-11 flex-[2] items-center justify-center rounded border border-slate-700 bg-slate-900/60 px-3 text-xs text-slate-400">
              {isConnected && activeRole === 'guest'
                ? 'Đã kết nối — đang chờ Chủ phòng bấm Bắt Đầu Trận...'
                : 'Tạo hoặc vào phòng để bắt đầu trận đấu.'}
            </div>
          )}
        </footer>
      </div>
    </div>
  );
}
