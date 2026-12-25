import crypto from 'node:crypto';
import http from 'node:http';
import os from 'node:os';
import { pathToFileURL } from 'node:url';

const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const ROOM_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_FRAME_BYTES = 512 * 1024;
const IDLE_ROOM_TTL_MS = 30 * 60 * 1000;

function encodeWsFrame(opcode, payloadBuf) {
  const len = payloadBuf.length;
  let header;
  if (len < 126) {
    header = Buffer.allocUnsafe(2);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = len;
  } else if (len < 65536) {
    header = Buffer.allocUnsafe(4);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.allocUnsafe(10);
    header[0] = 0x80 | (opcode & 0x0f);
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payloadBuf]);
}

function sendJson(peer, obj) {
  if (!peer || peer.closed || peer.socket.destroyed || !peer.socket.writable) return;
  try {
    const buf = Buffer.from(JSON.stringify(obj), 'utf8');
    peer.socket.write(encodeWsFrame(0x1, buf));
  } catch {
    // Ignore write failures on abruptly closed sockets.
  }
}

function sendControl(peer, opcode, payload = Buffer.alloc(0)) {
  if (!peer || peer.closed || peer.socket.destroyed || !peer.socket.writable) return;
  try {
    peer.socket.write(encodeWsFrame(opcode, payload));
  } catch {
    // Ignore write failures on abruptly closed sockets.
  }
}

function decodeWsFrames(buffer, state) {
  const messages = [];
  let offset = 0;

  while (offset + 2 <= buffer.length) {
    const b0 = buffer[offset];
    const b1 = buffer[offset + 1];
    const fin = (b0 & 0x80) !== 0;
    const opcode = b0 & 0x0f;
    const masked = (b1 & 0x80) !== 0;
    let payloadLen = b1 & 0x7f;
    let cursor = offset + 2;

    if (payloadLen === 126) {
      if (cursor + 2 > buffer.length) break;
      payloadLen = buffer.readUInt16BE(cursor);
      cursor += 2;
    } else if (payloadLen === 127) {
      if (cursor + 8 > buffer.length) break;
      const bigLen = buffer.readBigUInt64BE(cursor);
      if (bigLen > BigInt(MAX_FRAME_BYTES)) {
        return { error: 'FRAME_TOO_LARGE', messages, rest: Buffer.alloc(0) };
      }
      payloadLen = Number(bigLen);
      cursor += 8;
    }

    if (payloadLen > MAX_FRAME_BYTES) {
      return { error: 'FRAME_TOO_LARGE', messages, rest: Buffer.alloc(0) };
    }

    const maskLen = masked ? 4 : 0;
    if (cursor + maskLen + payloadLen > buffer.length) break;

    let maskKey = null;
    if (masked) {
      maskKey = buffer.subarray(cursor, cursor + 4);
      cursor += 4;
    }

    const payload = Buffer.from(buffer.subarray(cursor, cursor + payloadLen));
    if (maskKey) {
      for (let i = 0; i < payload.length; i++) {
        payload[i] ^= maskKey[i & 3];
      }
    }
    offset = cursor + payloadLen;

    if (opcode === 0x8) {
      messages.push({ kind: 'close', payload });
    } else if (opcode === 0x9) {
      messages.push({ kind: 'ping', payload });
    } else if (opcode === 0xa) {
      messages.push({ kind: 'pong', payload });
    } else if (opcode === 0x1 || opcode === 0x0) {
      if (opcode === 0x1) state.fragments = [payload];
      else state.fragments.push(payload);
      const total = state.fragments.reduce((sum, part) => sum + part.length, 0);
      if (total > MAX_FRAME_BYTES) {
        return { error: 'MESSAGE_TOO_LARGE', messages, rest: Buffer.alloc(0) };
      }
      if (fin) {
        const full = Buffer.concat(state.fragments);
        state.fragments = [];
        messages.push({ kind: 'text', text: full.toString('utf8') });
      }
    }
  }

  return { error: null, messages, rest: buffer.subarray(offset) };
}

function generateRoomCode(rooms) {
  for (let attempt = 0; attempt < 100; attempt++) {
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += ROOM_ALPHABET[crypto.randomInt(ROOM_ALPHABET.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return crypto.randomBytes(3).toString('hex').toUpperCase().slice(0, 4);
}

/**
 * Enumerates non-internal IPv4 URLs so LAN & Radmin VPN players can copy an invite link.
 */
export function getLocalLanUrls(port = 3000) {
  const ifaces = os.networkInterfaces();
  const urls = [];
  for (const [name, list] of Object.entries(ifaces)) {
    if (!list) continue;
    for (const info of list) {
      if (info.family !== 'IPv4' || info.internal) continue;
      const addr = info.address;
      const lower = name.toLowerCase();
      let kind = 'lan';
      if (addr.startsWith('26.') || lower.includes('radmin')) kind = 'radmin';
      else if (addr.startsWith('100.') || lower.includes('tailscale')) kind = 'tailscale';
      else if (addr.startsWith('192.168.') || addr.startsWith('10.') || /^172\.(1[6-9]|2\d|3[01])\./.test(addr)) kind = 'lan';
      else continue;
      urls.push({ label: kind === 'radmin' ? 'Radmin VPN' : kind === 'tailscale' ? 'Tailscale' : `LAN (${name})`, kind, ip: addr, url: `http://${addr}:${port}` });
    }
  }
  urls.sort((a, b) => (a.kind === 'lan' ? -1 : b.kind === 'lan' ? 1 : a.label.localeCompare(b.label)));
  return urls;
}

/**
 * Attaches the zero-dependency PvP WebSocket relay to an existing Node HTTP server.
 * Only intercepts upgrade requests targeting `wsPath` so Vite HMR continues working untouched.
 */
export function attachPvpRelay(httpServer, { wsPath = '/ws/pvp' } = {}) {
  const rooms = new Map();
  let nextPeerId = 1;

  const leaveRoom = (peer) => {
    if (!peer.roomCode) return;
    const code = peer.roomCode;
    const room = rooms.get(code);
    peer.roomCode = null;
    peer.role = null;
    if (!room) return;
    if (room.host === peer) room.host = null;
    if (room.guest === peer) room.guest = null;
    room.updatedAt = Date.now();
    const other = room.host || room.guest;
    if (other) {
      sendJson(other, { type: 'peer_left', code });
    } else {
      rooms.delete(code);
    }
  };

  const handleMessage = (peer, rawText) => {
    let msg;
    try {
      msg = JSON.parse(rawText);
    } catch {
      sendJson(peer, { type: 'error', code: 'BAD_JSON', message: 'Dữ liệu không hợp lệ.' });
      return;
    }
    if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') return;

    if (msg.type === 'ping') {
      sendJson(peer, { type: 'pong', ts: msg.ts ?? Date.now() });
      return;
    }

    if (msg.type === 'create') {
      leaveRoom(peer);
      const code = generateRoomCode(rooms);
      rooms.set(code, { code, host: peer, guest: null, updatedAt: Date.now() });
      peer.roomCode = code;
      peer.role = 'host';
      sendJson(peer, { type: 'room_created', code, role: 'host' });
      return;
    }

    if (msg.type === 'join') {
      const code = typeof msg.code === 'string' ? msg.code.trim().toUpperCase() : '';
      if (!code || !rooms.has(code)) {
        sendJson(peer, { type: 'error', code: 'ROOM_NOT_FOUND', message: `Không tìm thấy phòng "${code || '?'}".` });
        return;
      }
      const room = rooms.get(code);
      if (room.guest && room.guest !== peer) {
        sendJson(peer, { type: 'error', code: 'ROOM_FULL', message: `Phòng ${code} đã đủ 2 người.` });
        return;
      }
      if (room.host === peer) {
        sendJson(peer, { type: 'room_created', code, role: 'host' });
        return;
      }
      leaveRoom(peer);
      room.guest = peer;
      room.updatedAt = Date.now();
      peer.roomCode = code;
      peer.role = 'guest';
      sendJson(peer, { type: 'room_joined', code, role: 'guest' });
      if (room.host) {
        sendJson(room.host, { type: 'peer_joined', code });
      }
      return;
    }

    if (msg.type === 'leave') {
      leaveRoom(peer);
      return;
    }

    // Forward all gameplay / lobby / RTT messages straight to the paired peer.
    if (!peer.roomCode) return;
    const room = rooms.get(peer.roomCode);
    if (!room) return;
    room.updatedAt = Date.now();
    const target = room.host === peer ? room.guest : room.host;
    if (target) {
      sendJson(target, msg);
    }
  };

  const onUpgrade = (req, socket, head) => {
    const reqUrl = (req.url || '').split('?')[0];
    if (reqUrl !== wsPath) return;

    const key = req.headers['sec-websocket-key'];
    if (!key || typeof key !== 'string') {
      socket.destroy();
      return;
    }
    const accept = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
    socket.write(
      'HTTP/1.1 101 Switching Protocols\r\n' +
        'Upgrade: websocket\r\n' +
        'Connection: Upgrade\r\n' +
        `Sec-WebSocket-Accept: ${accept}\r\n` +
        '\r\n',
    );
    socket.setNoDelay(true);

    const peer = { id: nextPeerId++, socket, roomCode: null, role: null, closed: false };
    const frameState = { fragments: [] };
    let buffer = head && head.length ? Buffer.from(head) : Buffer.alloc(0);

    const cleanup = () => {
      if (peer.closed) return;
      peer.closed = true;
      leaveRoom(peer);
      if (!socket.destroyed) socket.destroy();
    };

    const processBuffer = () => {
      if (buffer.length === 0) return;
      const decoded = decodeWsFrames(buffer, frameState);
      if (decoded.error) {
        sendControl(peer, 0x8);
        cleanup();
        return;
      }
      buffer = decoded.rest;
      for (const frame of decoded.messages) {
        if (frame.kind === 'close') {
          sendControl(peer, 0x8, frame.payload);
          cleanup();
          return;
        }
        if (frame.kind === 'ping') {
          sendControl(peer, 0xa, frame.payload);
        } else if (frame.kind === 'text') {
          handleMessage(peer, frame.text);
        }
      }
    };

    if (buffer.length > 0) processBuffer();

    socket.on('data', (chunk) => {
      buffer = buffer.length > 0 ? Buffer.concat([buffer, chunk]) : chunk;
      processBuffer();
    });
    socket.on('end', cleanup);
    socket.on('close', cleanup);
    socket.on('error', cleanup);
  };

  httpServer.on('upgrade', onUpgrade);

  const sweepTimer = setInterval(() => {
    const now = Date.now();
    for (const [code, room] of rooms) {
      if ((!room.host && !room.guest) || now - room.updatedAt > IDLE_ROOM_TTL_MS) {
        rooms.delete(code);
      }
    }
  }, 60_000);
  sweepTimer.unref?.();

  return {
    rooms,
    wsPath,
    close() {
      clearInterval(sweepTimer);
      httpServer.off('upgrade', onUpgrade);
      for (const room of rooms.values()) {
        if (room.host) {
          room.host.closed = true;
          room.host.socket.destroy();
        }
        if (room.guest) {
          room.guest.closed = true;
          room.guest.socket.destroy();
        }
      }
      rooms.clear();
    },
  };
}

/**
 * Starts a standalone HTTP + WebSocket relay server for Online / dedicated LAN hosting.
 */
export function startStandaloneRelay(port = Number(process.env.PORT) || 3001, host = '0.0.0.0') {
  const server = http.createServer((req, res) => {
    const urlPath = (req.url || '/').split('?')[0];
    if (urlPath === '/health' || urlPath === '/api/pvp-info') {
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
      });
      res.end(
        JSON.stringify({
          ok: true,
          wsPath: '/ws/pvp',
          port,
          rooms: relay.rooms.size,
          urls: getLocalLanUrls(port),
        }),
      );
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Runeterra 2D PvP Relay Server is running.\nConnect via WebSocket at /ws/pvp\n');
  });

  const relay = attachPvpRelay(server, { wsPath: '/ws/pvp' });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => {
      const addr = server.address();
      const actualPort = typeof addr === 'object' && addr ? addr.port : port;
      resolve({ server, relay, port: actualPort });
    });
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT) || 3001;
  startStandaloneRelay(port)
    .then(({ port: bound }) => {
      console.log(`[PvP Relay] Listening on ws://0.0.0.0:${bound}/ws/pvp`);
      for (const item of getLocalLanUrls(bound)) {
        console.log(`[PvP Relay] ${item.label}: ws://${item.ip}:${bound}/ws/pvp`);
      }
    })
    .catch((err) => {
      console.error('[PvP Relay] Failed to start:', err);
      process.exit(1);
    });
}
