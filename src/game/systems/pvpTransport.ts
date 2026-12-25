import type { PvpWireMessage } from './pvpTypes';

export type PvpTransportStatus = 'idle' | 'connecting' | 'waiting' | 'connected' | 'disconnected' | 'error';

export interface PvpTransport {
  readonly kind: 'ws' | 'webrtc';
  readonly roomCode?: string;
  send(msg: PvpWireMessage): void;
  onMessage(cb: (msg: PvpWireMessage) => void): () => void;
  onStatus(cb: (status: PvpTransportStatus, detail?: string) => void): () => void;
  getPingMs(): number | null;
  close(): void;
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64: string): string {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

/** Encodes a WebRTC SDP offer/answer into a copy-pasteable single-line code. */
export function encodeSignalCode(kind: 'O' | 'A', sdp: string): string {
  const payload = JSON.stringify({ k: kind, s: sdp });
  return `RTR-${kind}-${toBase64Url(payload)}`;
}

/** Decodes and validates a copy-pasted `RTR-O-...` or `RTR-A-...` WebRTC signal code. */
export function decodeSignalCode(raw: string, expectedKind?: 'O' | 'A'): { kind: 'O' | 'A'; sdp: string } {
  const trimmed = raw.trim().replace(/\s+/g, '');
  const match = /^RTR-([OA])-([A-Za-z0-9\-_]+)$/.exec(trimmed);
  if (!match) {
    throw new Error('Mã kết nối không đúng định dạng (cần bắt đầu bằng RTR-O- hoặc RTR-A-).');
  }
  const kind = match[1] as 'O' | 'A';
  if (expectedKind && kind !== expectedKind) {
    throw new Error(expectedKind === 'O' ? 'Cần mã mời của Chủ phòng (RTR-O-...).' : 'Cần mã trả lời của Khách (RTR-A-...).');
  }
  let parsed: { k?: string; s?: string };
  try {
    parsed = JSON.parse(fromBase64Url(match[2]));
  } catch {
    throw new Error('Mã kết nối bị lỗi hoặc thiếu ký tự.');
  }
  if (!parsed || typeof parsed.s !== 'string' || !parsed.s.includes('v=0')) {
    throw new Error('Nội dung SDP trong mã kết nối không hợp lệ.');
  }
  return { kind, sdp: parsed.s };
}

class BaseTransport {
  protected msgListeners = new Set<(msg: PvpWireMessage) => void>();
  protected statusListeners = new Set<(status: PvpTransportStatus, detail?: string) => void>();
  protected status: PvpTransportStatus = 'idle';
  protected pingMs: number | null = null;
  protected pingTimer: ReturnType<typeof setInterval> | null = null;

  onMessage(cb: (msg: PvpWireMessage) => void): () => void {
    this.msgListeners.add(cb);
    return () => this.msgListeners.delete(cb);
  }

  onStatus(cb: (status: PvpTransportStatus, detail?: string) => void): () => void {
    this.statusListeners.add(cb);
    cb(this.status);
    return () => this.statusListeners.delete(cb);
  }

  protected emitStatus(next: PvpTransportStatus, detail?: string): void {
    this.status = next;
    for (const cb of this.statusListeners) cb(next, detail);
  }

  protected emitMessage(msg: PvpWireMessage): void {
    for (const cb of this.msgListeners) cb(msg);
  }

  getPingMs(): number | null {
    return this.pingMs;
  }

  protected stopPing(): void {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }
}

export function defaultLanWsUrl(): string {
  if (typeof window === 'undefined') return 'ws://localhost:3000/ws/pvp';
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}/ws/pvp`;
}

export class WsRelayTransport extends BaseTransport implements PvpTransport {
  readonly kind = 'ws' as const;
  private ws: WebSocket | null = null;
  public roomCode: string | undefined;
  private readonly url: string;

  constructor(url: string) {
    super();
    this.url = url.trim();
  }

  private openSocket(): Promise<WebSocket> {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) return Promise.resolve(this.ws);
    this.emitStatus('connecting');
    return new Promise((resolve, reject) => {
      let settled = false;
      let ws: WebSocket;
      try {
        ws = new WebSocket(this.url);
      } catch (err) {
        this.emitStatus('error', 'Địa chỉ WebSocket không hợp lệ.');
        reject(err);
        return;
      }
      this.ws = ws;
      const timeout = setTimeout(() => {
        if (!settled) {
          settled = true;
          this.emitStatus('error', 'Hết thời gian kết nối tới server.');
          try { ws.close(); } catch { /* ignore */ }
          reject(new Error('Hết thời gian kết nối tới server.'));
        }
      }, 6000);

      ws.onopen = () => {
        settled = true;
        clearTimeout(timeout);
        this.startPeerPing();
        resolve(ws);
      };

      ws.onmessage = (event) => {
        let msg: PvpWireMessage;
        try {
          msg = JSON.parse(String(event.data)) as PvpWireMessage;
        } catch {
          return;
        }
        if (msg.type === 'room_created') {
          this.roomCode = msg.code;
          this.emitStatus('waiting', msg.code);
        } else if (msg.type === 'room_joined' || msg.type === 'peer_joined') {
          if (msg.code) this.roomCode = msg.code;
          this.emitStatus('connected', this.roomCode);
        } else if (msg.type === 'peer_left') {
          this.emitStatus('disconnected', 'Đối thủ đã rời phòng.');
        } else if (msg.type === 'peer_ping') {
          this.send({ type: 'peer_pong', ts: msg.ts });
          return;
        } else if (msg.type === 'peer_pong' || msg.type === 'pong') {
          if (typeof msg.ts === 'number') {
            this.pingMs = Math.max(1, Math.round(Date.now() - msg.ts));
          }
          return;
        } else if (msg.type === 'error') {
          this.emitStatus('error', msg.message);
        }
        this.emitMessage(msg);
      };

      ws.onerror = () => {
        if (!settled) {
          settled = true;
          clearTimeout(timeout);
          this.emitStatus('error', 'Không kết nối được server PvP.');
          reject(new Error('Không kết nối được server PvP.'));
        }
      };

      ws.onclose = () => {
        this.stopPing();
        if (this.status !== 'idle' && this.status !== 'error') {
          this.emitStatus('disconnected', 'Mất kết nối tới server PvP.');
        }
      };
    });
  }

  private startPeerPing(): void {
    this.stopPing();
    this.pingTimer = setInterval(() => {
      if (this.status === 'connected') this.send({ type: 'peer_ping', ts: Date.now() });
      else this.send({ type: 'ping', ts: Date.now() });
    }, 2000);
  }

  async createRoom(): Promise<string> {
    await this.openSocket();
    return new Promise((resolve, reject) => {
      const off = this.onMessage((msg) => {
        if (msg.type === 'room_created') {
          off();
          resolve(msg.code);
        } else if (msg.type === 'error') {
          off();
          reject(new Error(msg.message));
        }
      });
      this.sendRaw({ type: 'create' });
    });
  }

  async joinRoom(code: string): Promise<string> {
    await this.openSocket();
    const clean = code.trim().toUpperCase();
    return new Promise((resolve, reject) => {
      const off = this.onMessage((msg) => {
        if (msg.type === 'room_joined') {
          off();
          resolve(msg.code);
        } else if (msg.type === 'error') {
          off();
          reject(new Error(msg.message));
        }
      });
      this.sendRaw({ type: 'join', code: clean });
    });
  }

  private sendRaw(obj: Record<string, unknown>): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    try {
      this.ws.send(JSON.stringify(obj));
    } catch {
      // ignore closed socket send
    }
  }

  send(msg: PvpWireMessage): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    try {
      this.ws.send(JSON.stringify(msg));
    } catch {
      // ignore closed socket send
    }
  }

  close(): void {
    this.stopPing();
    const ws = this.ws;
    this.ws = null;
    this.status = 'idle';
    if (ws) {
      try {
        if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'leave' }));
        ws.close();
      } catch {
        // ignore
      }
    }
  }
}

function waitForIceComplete(pc: RTCPeerConnection, timeoutMs = 2500): Promise<void> {
  if (pc.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      pc.removeEventListener('icegatheringstatechange', onChange);
      resolve();
    }, timeoutMs);
    const onChange = () => {
      if (pc.iceGatheringState === 'complete') {
        clearTimeout(timer);
        pc.removeEventListener('icegatheringstatechange', onChange);
        resolve();
      }
    };
    pc.addEventListener('icegatheringstatechange', onChange);
  });
}

export class WebRtcP2pTransport extends BaseTransport implements PvpTransport {
  readonly kind = 'webrtc' as const;
  private pc: RTCPeerConnection;
  private channel: RTCDataChannel | null = null;

  constructor() {
    super();
    this.pc = new RTCPeerConnection(RTC_CONFIG);
    this.pc.onconnectionstatechange = () => {
      if (this.pc.connectionState === 'failed' || this.pc.connectionState === 'closed') {
        this.stopPing();
        if (this.status !== 'idle') this.emitStatus('disconnected', 'Kết nối P2P đã đóng.');
      }
    };
  }

  private bindChannel(dc: RTCDataChannel): void {
    this.channel = dc;
    dc.onopen = () => {
      this.emitStatus('connected');
      this.stopPing();
      this.pingTimer = setInterval(() => {
        this.send({ type: 'peer_ping', ts: Date.now() });
      }, 2000);
    };
    dc.onmessage = (event) => {
      let msg: PvpWireMessage;
      try {
        msg = JSON.parse(String(event.data)) as PvpWireMessage;
      } catch {
        return;
      }
      if (msg.type === 'peer_ping') {
        this.send({ type: 'peer_pong', ts: msg.ts });
        return;
      }
      if (msg.type === 'peer_pong') {
        this.pingMs = Math.max(1, Math.round(Date.now() - msg.ts));
        return;
      }
      this.emitMessage(msg);
    };
    dc.onclose = () => {
      this.stopPing();
      if (this.status !== 'idle') this.emitStatus('disconnected', 'Đối thủ P2P đã ngắt kết nối.');
    };
  }

  async createOfferCode(): Promise<string> {
    this.emitStatus('connecting');
    const dc = this.pc.createDataChannel('pvp', { ordered: false, maxRetransmits: 0 });
    this.bindChannel(dc);
    const offer = await this.pc.createOffer();
    await this.pc.setLocalDescription(offer);
    await waitForIceComplete(this.pc);
    const sdp = this.pc.localDescription?.sdp;
    if (!sdp) throw new Error('Không tạo được mã mời WebRTC.');
    this.emitStatus('waiting');
    return encodeSignalCode('O', sdp);
  }

  async acceptOfferCreateAnswer(offerCode: string): Promise<string> {
    const decoded = decodeSignalCode(offerCode, 'O');
    this.emitStatus('connecting');
    this.pc.ondatachannel = (event) => this.bindChannel(event.channel);
    await this.pc.setRemoteDescription({ type: 'offer', sdp: decoded.sdp });
    const answer = await this.pc.createAnswer();
    await this.pc.setLocalDescription(answer);
    await waitForIceComplete(this.pc);
    const sdp = this.pc.localDescription?.sdp;
    if (!sdp) throw new Error('Không tạo được mã trả lời WebRTC.');
    this.emitStatus('waiting');
    return encodeSignalCode('A', sdp);
  }

  async acceptAnswer(answerCode: string): Promise<void> {
    const decoded = decodeSignalCode(answerCode, 'A');
    await this.pc.setRemoteDescription({ type: 'answer', sdp: decoded.sdp });
  }

  send(msg: PvpWireMessage): void {
    if (!this.channel || this.channel.readyState !== 'open') return;
    try {
      this.channel.send(JSON.stringify(msg));
    } catch {
      // ignore closed data channel
    }
  }

  close(): void {
    this.stopPing();
    this.status = 'idle';
    try {
      this.channel?.close();
      this.pc.close();
    } catch {
      // ignore
    }
    this.channel = null;
  }
}
