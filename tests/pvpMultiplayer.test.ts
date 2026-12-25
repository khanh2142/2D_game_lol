import assert from 'node:assert/strict';
import test from 'node:test';
import { YasuoGameEngine } from '../src/game/engine';
import {
  P1_LOCAL_KEYMAP,
  P2_LOCAL_KEYMAP,
  PVP_ARENA,
  clampPvpX,
  computePvpCamera,
  hasPvpKeymapCollision,
  pvpKeyJustPressed,
  readPvpInput,
} from '../src/game/systems/pvpController';
import { applyPvpWorldSnapshot, buildPvpWorldSnapshot, stepGuestInterpolation } from '../src/game/systems/pvpSnapshot';
import { decodeSignalCode, encodeSignalCode } from '../src/game/systems/pvpTransport';
import { EMPTY_PVP_INPUT, type PvpConfig } from '../src/game/systems/pvpTypes';
import { REGIONS } from '../src/game/worldData';
import type { ChampionKind, HudSnapshot } from '../src/game/types';
import { startStandaloneRelay } from '../server/pvpRelay.mjs';

const noop = () => {};

if (typeof (globalThis as any).window === 'undefined') {
  (globalThis as any).window = {
    addEventListener: noop,
    removeEventListener: noop,
    devicePixelRatio: 1,
  };
}
if (typeof (globalThis as any).Image === 'undefined') {
  (globalThis as any).Image = class MockImage {
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    set src(_v: string) {}
  };
}

function createHeadlessEngine() {
  const huds: HudSnapshot[] = [];
  const states: string[] = [];
  const engine: any = new YasuoGameEngine(
    {
      clientWidth: 1280,
      clientHeight: 720,
      getContext: () => ({ setTransform: noop }),
    } as any,
    {
      onHudUpdate: (h: HudSnapshot) => huds.push(h),
      onGameStateChange: (s: string) => states.push(s),
      onOpenNpc: noop,
      onToggleMap: noop,
      onToggleBag: noop,
    },
  );
  return { engine, huds, states };
}

function makePvpConfig(p1: ChampionKind, p2: ChampionKind, role: 'local' | 'host' | 'guest' = 'local', format: 1 | 3 | 5 = 3): PvpConfig {
  return {
    mode: role === 'local' ? 'local' : 'lan',
    role,
    format,
    level: 30,
    p1: { champion: p1, preset: 'high', gear: {} },
    p2: { champion: p2, preset: 'high', gear: {} },
  };
}

function stepFrames(engine: any, count: number, dt = 1 / 60): void {
  for (let i = 0; i < count; i++) engine.update(dt);
}

test('PvP local keymaps have zero collisions and read/edge-detect cleanly', () => {
  assert.deepEqual(hasPvpKeymapCollision(P1_LOCAL_KEYMAP, P2_LOCAL_KEYMAP), []);

  const held = new Set(['KeyA', 'KeyF', 'KeyT', 'ArrowRight', 'KeyJ', 'Numpad4']);
  const p1 = readPvpInput(held, P1_LOCAL_KEYMAP);
  const p2 = readPvpInput(held, P2_LOCAL_KEYMAP);
  assert.equal(p1.left, true);
  assert.equal(p1.basic, true);
  assert.equal(p1.r, true);
  assert.equal(p1.right, false);

  assert.equal(p2.right, true);
  assert.equal(p2.basic, true);
  assert.equal(p2.r, true);
  assert.equal(p2.left, false);

  assert.equal(pvpKeyJustPressed(p1, { ...EMPTY_PVP_INPUT }, 'r'), true);
  assert.equal(pvpKeyJustPressed(p1, { ...EMPTY_PVP_INPUT, r: true }, 'r'), false);
});

test('PvP arena clamp and midpoint camera frame both fighters', () => {
  assert.equal(clampPvpX(0, 38), PVP_ARENA.minX);
  assert.equal(clampPvpX(9999, 38), PVP_ARENA.maxX - 38);

  const region = REGIONS[PVP_ARENA.regionId];
  const cam = computePvpCamera(
    { x: 700, y: region.groundY - 68, w: 38, h: 68 },
    { x: 1200, y: region.groundY - 68, w: 38, h: 68 },
    1280,
    720,
    region,
  );
  assert.ok(Number.isFinite(cam.targetX) && Number.isFinite(cam.targetY));
  assert.ok(cam.targetX >= 0 && cam.targetX <= region.width - 1280);
});

test('1-PC 2P runs all 6 champions without errors and does not touch campaign save', () => {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); },
    key: (i: number) => [...store.keys()][i] ?? null,
    get length() { return store.size; },
  };
  const hadStorage = 'localStorage' in globalThis;
  Object.defineProperty(globalThis, 'localStorage', { value: mockStorage, configurable: true });
  mockStorage.setItem('runeterra_save_v1', JSON.stringify({ level: 7, gold: 420 }));
  try {
    const champs: ChampionKind[] = ['yasuo', 'yone', 'karma', 'shen', 'irelia', 'zed'];
    for (let i = 0; i < champs.length; i++) {
      const c1 = champs[i];
      const c2 = champs[(i + 1) % champs.length];
      const { engine, huds } = createHeadlessEngine();
      engine.startPvpMatch(makePvpConfig(c1, c2, 'local', 3));
      const s = engine.state;
      assert.equal(s.pvp?.config.p1.champion, c1);
      assert.equal(s.pvp?.config.p2.champion, c2);
      assert.equal(s.enemies.length, 1);

      // Clear countdown
      s.pvp.countdown = 0;

      // Press movement & Q/W/E/R for both sides simultaneously
      const p1Start = s.player.x;
      const p2Start = s.enemies[0].x;
      engine.heldKeys.add('KeyD');
      engine.heldKeys.add('ArrowLeft');
      stepFrames(engine, 18);
      assert.ok(s.player.x > p1Start, `P1 (${c1}) should move right`);
      assert.ok(s.enemies[0].x < p2Start, `P2 (${c2}) should move left`);

      // Cast Q on both sides
      engine.justPressedKeys.add('KeyQ');
      engine.justPressedKeys.add('KeyU');
      engine.heldKeys.add('KeyU');
      stepFrames(engine, 10);
      engine.heldKeys.delete('KeyU');
      engine.heldKeys.delete('KeyD');
      engine.heldKeys.delete('ArrowLeft');

      const latestHud = huds[huds.length - 1];
      assert.ok(latestHud?.pvp, 'HUD snapshot must include pvp state');
      assert.equal(latestHud.pvp.p1.champion, c1);
      assert.equal(latestHud.pvp.p2.champion, c2);
    }

    assert.equal(
      mockStorage.getItem('runeterra_save_v1'),
      JSON.stringify({ level: 7, gold: 420 }),
      'PvP must never overwrite Campaign save',
    );
  } finally {
    if (!hadStorage) {
      delete (globalThis as any).localStorage;
    }
  }
});

test('BO3 round KO advances to round 2 and completes match without GAME_OVER', () => {
  const { engine, states } = createHeadlessEngine();
  engine.startPvpMatch(makePvpConfig('yasuo', 'zed', 'local', 3));
  engine.state.pvp.countdown = 0;

  // Round 1 KO for P1
  engine.state.enemies[0].hp = 0;
  engine.state.enemies[0].dead = true;
  stepFrames(engine, 1);
  assert.equal(engine.state.pvp.roundWinner, 1);
  assert.equal(engine.state.pvp.matchWinner, null);
  assert.deepEqual(engine.state.pvp.score, [1, 0]);

  // Wait for roundOverTimer to auto-advance to round 2
  stepFrames(engine, 150, 1 / 60);
  assert.equal(engine.state.pvp.round, 2);
  assert.equal(engine.state.pvp.roundWinner, null);
  assert.ok(engine.state.enemies[0].hp > 0);
  assert.deepEqual(engine.state.pvp.score, [1, 0]);

  // Round 2 KO for P1 -> Match Victory (2-0)
  engine.state.pvp.countdown = 0;
  engine.state.enemies[0].hp = 0;
  engine.state.enemies[0].dead = true;
  stepFrames(engine, 1);
  assert.equal(engine.state.pvp.matchWinner, 1);
  assert.ok(!states.includes('GAME_OVER'), 'PvP must never enter GAME_OVER');

  // Rematch resets score & round cleanly
  engine.rematchPvp();
  assert.equal(engine.state.pvp.round, 1);
  assert.deepEqual(engine.state.pvp.score, [0, 0]);
  assert.equal(engine.state.pvp.matchWinner, null);
});

test('Remote Guest fast tap input latches on Host and snapshot interpolates smoothly on Guest', () => {
  const { engine: host } = createHeadlessEngine();
  const { engine: guest } = createHeadlessEngine();
  host.startPvpMatch(makePvpConfig('yasuo', 'yone', 'host', 3));
  guest.startPvpGuest(makePvpConfig('yasuo', 'yone', 'guest', 3));
  host.state.pvp.countdown = 0;

  // Rapid single-packet press + release BEFORE host ticks a single frame!
  host.setRemoteP2Input({ ...EMPTY_PVP_INPUT, left: true, q: true });
  host.setRemoteP2Input({ ...EMPTY_PVP_INPUT, left: true, q: false });
  const startX = host.state.enemies[0].x;
  stepFrames(host, 2);
  assert.ok(
    host.state.enemies[0].bot.cooldowns.q > 0 || host.state.enemies[0].bot.action !== null,
    'Latched single-packet Q press must trigger skill on Host',
  );
  // Continue walking left after Q finishes casting so movement is verified too.
  stepFrames(host, 30);
  assert.ok(host.state.enemies[0].x < startX, 'Host must apply Guest movement');

  // Snapshot JSON round-trip -> Guest apply + smooth interpolation
  const snap = buildPvpWorldSnapshot(host.state);
  assert.ok(snap);
  const raw = JSON.stringify(snap);
  const parsed = JSON.parse(raw);
  const guestStartX = guest.state.enemies[0].x;
  guest.applyRemotePvpSnapshot(parsed);
  assert.equal(guest.state.pvp.round, snap.round);
  stepGuestInterpolation(guest.state, 1 / 60);
  const guestMidX = guest.state.enemies[0].x;
  assert.ok(
    Math.abs(guestMidX - snap.p2.x) < Math.abs(guestStartX - snap.p2.x) + 0.01,
    'Guest interpolation must move closer to Host target',
  );
  // Step multiple frames to verify convergence
  for (let i = 0; i < 30; i++) stepGuestInterpolation(guest.state, 1 / 60);
  assert.ok(Math.abs(guest.state.enemies[0].x - snap.p2.x) < 1.5);
});

test('WebRTC signal code encode/decode round-trip and validation', () => {
  const sampleSdp = 'v=0\r\no=- 123456 2 IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\n';
  const offer = encodeSignalCode('O', sampleSdp);
  assert.ok(offer.startsWith('RTR-O-'));
  const decodedOffer = decodeSignalCode(offer, 'O');
  assert.equal(decodedOffer.kind, 'O');
  assert.equal(decodedOffer.sdp, sampleSdp);

  const answer = encodeSignalCode('A', sampleSdp);
  assert.ok(answer.startsWith('RTR-A-'));
  assert.throws(() => decodeSignalCode(answer, 'O'));
  assert.throws(() => decodeSignalCode('INVALID-CODE'));
});

test('Standalone WebSocket relay pairs host/guest, relays messages, pings, rejects bad/full rooms', async () => {
  const { server, relay, port } = await startStandaloneRelay(0, '127.0.0.1');
  const url = `ws://127.0.0.1:${port}/ws/pvp`;

  function openClient() {
    return new Promise<{ ws: WebSocket; recv: () => Promise<any> }>((resolve, reject) => {
      const ws = new WebSocket(url);
      const queue: any[] = [];
      const waiters: Array<(msg: any) => void> = [];
      ws.onmessage = (ev) => {
        const msg = JSON.parse(String(ev.data));
        const next = waiters.shift();
        if (next) next(msg);
        else queue.push(msg);
      };
      const recv = () => {
        if (queue.length > 0) return Promise.resolve(queue.shift());
        return new Promise<any>((res) => waiters.push(res));
      };
      ws.onopen = () => resolve({ ws, recv });
      ws.onerror = (err) => reject(err);
    });
  }

  const host = await openClient();
  const guest = await openClient();
  const intruder = await openClient();

  try {
    host.ws.send(JSON.stringify({ type: 'create' }));
    const created = await host.recv();
    assert.equal(created.type, 'room_created');
    assert.equal(created.code.length, 4);

    // Invalid room error
    intruder.ws.send(JSON.stringify({ type: 'join', code: 'ZZZZ' }));
    const badRoom = await intruder.recv();
    assert.equal(badRoom.type, 'error');
    assert.equal(badRoom.code, 'ROOM_NOT_FOUND');

    // Guest joins cleanly
    guest.ws.send(JSON.stringify({ type: 'join', code: created.code }));
    const joined = await guest.recv();
    const peerJoined = await host.recv();
    assert.equal(joined.type, 'room_joined');
    assert.equal(peerJoined.type, 'peer_joined');

    // Room full error for 3rd client
    intruder.ws.send(JSON.stringify({ type: 'join', code: created.code }));
    const fullErr = await intruder.recv();
    assert.equal(fullErr.type, 'error');
    assert.equal(fullErr.code, 'ROOM_FULL');

    // Relay lobby_state & input & peer_ping
    host.ws.send(JSON.stringify({ type: 'lobby_state', lobby: { level: 30, format: 3 } }));
    const lobbyMsg = await guest.recv();
    assert.equal(lobbyMsg.type, 'lobby_state');
    assert.equal(lobbyMsg.lobby.level, 30);

    guest.ws.send(JSON.stringify({ type: 'input', seq: 7, input: { ...EMPTY_PVP_INPUT, left: true } }));
    const inputMsg = await host.recv();
    assert.equal(inputMsg.type, 'input');
    assert.equal(inputMsg.seq, 7);
    assert.equal(inputMsg.input.left, true);

    guest.ws.send(JSON.stringify({ type: 'peer_ping', ts: 1234 }));
    const pingMsg = await host.recv();
    assert.equal(pingMsg.type, 'peer_ping');
    assert.equal(pingMsg.ts, 1234);

    // Disconnect notifies peer
    guest.ws.close();
    const leftMsg = await host.recv();
    assert.equal(leftMsg.type, 'peer_left');
  } finally {
    host.ws.close();
    guest.ws.close();
    intruder.ws.close();
    relay.close();
    await new Promise<void>((res) => server.close(() => res()));
  }
});

test('Pass 2–4: snapshot stays compact (< 3.5 KB), mirror matches & 180-frame 6-champion soak stay clean', () => {
  const champs: ChampionKind[] = ['yasuo', 'yone', 'karma', 'shen', 'irelia', 'zed'];
  for (const champ of champs) {
    const { engine } = createHeadlessEngine();
    engine.startPvpMatch(makePvpConfig(champ, champ, 'host', 3));
    engine.state.pvp.countdown = 0;

    // 180-frame combat stress soak per champion mirror match
    let maxBytes = 0;
    for (let f = 0; f < 180; f++) {
      if (f % 20 === 0) {
        engine.heldKeys.add('KeyD');
        engine.setRemoteP2Input({ ...EMPTY_PVP_INPUT, left: true, basic: true, q: f % 40 === 0 });
      }
      if (f % 45 === 10) {
        engine.justPressedKeys.add('KeyQ');
        engine.justPressedKeys.add('KeyE');
      }
      if (f % 60 === 30) {
        engine.justPressedKeys.add('KeyW');
        engine.setRemoteP2Input({ ...EMPTY_PVP_INPUT, left: true, jump: true, w: true });
      }
      engine.update(1 / 60);
      if (f % 15 === 0) {
        const snap = buildPvpWorldSnapshot(engine.state);
        assert.ok(snap);
        const bytes = Buffer.byteLength(JSON.stringify(snap), 'utf8');
        if (bytes > maxBytes) maxBytes = bytes;
      }
    }
    assert.ok(maxBytes < 3500, `Snapshot for ${champ} mirror match too large: ${maxBytes} bytes`);
  }
});

test('Pass 4: 200-frame rapid WebSocket relay soak preserves order and integrity', async () => {
  const { server, relay, port } = await startStandaloneRelay(0, '127.0.0.1');
  const url = `ws://127.0.0.1:${port}/ws/pvp`;

  function openClient() {
    return new Promise<{ ws: WebSocket; recv: () => Promise<any> }>((resolve, reject) => {
      const ws = new WebSocket(url);
      const queue: any[] = [];
      const waiters: Array<(msg: any) => void> = [];
      ws.onmessage = (ev) => {
        const msg = JSON.parse(String(ev.data));
        const next = waiters.shift();
        if (next) next(msg);
        else queue.push(msg);
      };
      const recv = () => (queue.length > 0 ? Promise.resolve(queue.shift()) : new Promise<any>((res) => waiters.push(res)));
      ws.onopen = () => resolve({ ws, recv });
      ws.onerror = (err) => reject(err);
    });
  }

  const host = await openClient();
  const guest = await openClient();
  try {
    host.ws.send(JSON.stringify({ type: 'create' }));
    const created = await host.recv();
    guest.ws.send(JSON.stringify({ type: 'join', code: created.code }));
    await guest.recv();
    await host.recv();

    const COUNT = 200;
    for (let i = 1; i <= COUNT; i++) {
      guest.ws.send(JSON.stringify({ type: 'input', seq: i, input: { ...EMPTY_PVP_INPUT, left: i % 2 === 0, q: i % 10 === 0 } }));
      host.ws.send(JSON.stringify({ type: 'state', snap: { seq: i, time: i * 0.022 } }));
    }
    for (let i = 1; i <= COUNT; i++) {
      const inMsg = await host.recv();
      const stMsg = await guest.recv();
      assert.equal(inMsg.seq, i);
      assert.equal(stMsg.snap.seq, i);
    }
  } finally {
    host.ws.close();
    guest.ws.close();
    relay.close();
    await new Promise<void>((res) => server.close(() => res()));
  }
});
