import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import fs from 'node:fs';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { CoopRoomManager } from './src/game/coopServer';
import {
  ClientMessage,
  NetRoomDeltaSnapshot,
  NetRoomSnapshot,
  ServerMessage,
  sanitizeRoomCode,
} from './src/game/protocol';
import { sanitizeRunModifier } from './src/game/rules';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';
const MAX_WS_PAYLOAD_BYTES = 4096;
const MAX_ROOMS = 64;
const MAX_MESSAGES_PER_SEC = 120;
const JOIN_COOLDOWN_MS = 1000;
const HEARTBEAT_INTERVAL_MS = 30000;

interface ClientConn {
  id: string;
  ws: WebSocket;
  roomCode: string | null;
  lastSentLayoutVersion: number;
  isAlive: boolean;
  msgWindowStart: number;
  msgCount: number;
  lastJoinAt: number;
}

function sendJson(ws: WebSocket, msg: ServerMessage): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  const roomManager = new CoopRoomManager();
  const clients = new Map<string, ClientConn>();

  const disconnectClient = (conn: ClientConn): void => {
    if (conn.roomCode) {
      const room = roomManager.getRoom(conn.roomCode);
      room?.removePlayer(conn.id);
      conn.roomCode = null;
    }
    clients.delete(conn.id);
    roomManager.cleanupEmptyRooms();
  };

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, rooms: roomManager.getRoomCount(), clients: clients.size });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: MAX_WS_PAYLOAD_BYTES,
  });

  server.on('upgrade', (req, socket, head) => {
    const pathname = new URL(req.url || '/', 'http://localhost').pathname;
    if (pathname !== '/ws') return;
    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit('connection', ws, req);
    });
  });

  wss.on('connection', (ws) => {
    const rawSocket = (ws as unknown as { _socket?: { setNoDelay?: (on: boolean) => void } })._socket;
    rawSocket?.setNoDelay?.(true);

    const conn: ClientConn = {
      id: crypto.randomUUID(),
      ws,
      roomCode: null,
      lastSentLayoutVersion: 0,
      isAlive: true,
      msgWindowStart: Date.now(),
      msgCount: 0,
      lastJoinAt: 0,
    };
    clients.set(conn.id, conn);

    ws.on('pong', () => {
      conn.isAlive = true;
    });

    ws.on('message', (raw) => {
      const now = Date.now();
      if (now - conn.msgWindowStart >= 1000) {
        conn.msgWindowStart = now;
        conn.msgCount = 0;
      }
      conn.msgCount += 1;
      if (conn.msgCount > MAX_MESSAGES_PER_SEC) {
        return;
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(String(raw));
      } catch {
        return;
      }
      if (typeof parsed !== 'object' || parsed === null) {
        return;
      }
      const msg = parsed as Record<string, unknown>;
      if (typeof msg.type !== 'string') {
        return;
      }

      if (msg.type === 'ping') {
        sendJson(ws, { type: 'pong' });
        return;
      }

      if (msg.type === 'join') {
        if (now - conn.lastJoinAt < JOIN_COOLDOWN_MS) {
          sendJson(ws, { type: 'error', message: 'PLEASE WAIT A MOMENT' });
          return;
        }
        conn.lastJoinAt = now;

        // Leave previous room if any
        if (conn.roomCode) {
          const prev = roomManager.getRoom(conn.roomCode);
          prev?.removePlayer(conn.id);
          conn.roomCode = null;
          roomManager.cleanupEmptyRooms();
        }

        const create = Boolean(msg.create);
        const rawCode = typeof msg.roomCode === 'string' ? sanitizeRoomCode(msg.roomCode) : '';
        let room;
        if (create) {
          const requested = roomManager.generateRoomCode();
          if (!roomManager.getRoom(requested) && roomManager.getRoomCount() >= MAX_ROOMS) {
            sendJson(ws, { type: 'error', message: 'SERVER FULL (TRY LATER)' });
            return;
          }
          room = roomManager.getOrCreateRoom(
            requested,
            msg.modifier !== undefined
              ? { modifier: sanitizeRunModifier(msg.modifier) }
              : undefined
          );
        } else {
          if (!rawCode) {
            sendJson(ws, { type: 'error', message: 'ENTER A ROOM CODE' });
            return;
          }
          room = roomManager.getRoom(rawCode);
          if (!room) {
            sendJson(ws, { type: 'error', message: 'ROOM NOT FOUND' });
            return;
          }
        }
        const rawName = typeof msg.name === 'string' ? msg.name : undefined;
        const player = room.addPlayer(conn.id, rawName, msg.classId);
        if (!player) {
          sendJson(ws, { type: 'error', message: 'ROOM FULL (MAX 4)' });
          return;
        }

        conn.roomCode = room.roomCode;
        conn.lastSentLayoutVersion = room.getLayoutVersion();
        sendJson(ws, {
          type: 'joined',
          playerId: player.id,
          slot: player.slot,
          roomCode: room.roomCode,
          name: player.name,
          classId: player.classId,
          modifier: room.modifier,
        });
        sendJson(ws, { type: 'state', snapshot: room.getSnapshot(true) });
        const pendingLevelUp = room.getPendingLevelUpEvent();
        if (pendingLevelUp) {
          sendJson(ws, { type: 'events', events: [pendingLevelUp] });
        }
        return;
      }

      if (!conn.roomCode) return;
      const room = roomManager.getRoom(conn.roomCode);
      if (!room) return;

      if (msg.type === 'input') {
        const dx = typeof msg.dx === 'number' && Number.isFinite(msg.dx) ? msg.dx : 0;
        const dy = typeof msg.dy === 'number' && Number.isFinite(msg.dy) ? msg.dy : 0;
        room.setPlayerInput(
          conn.id,
          dx,
          dy,
          Boolean(msg.slash),
          Boolean(msg.dash),
          Boolean(msg.aimLock)
        );
      } else if (msg.type === 'restart') {
        if (!room.isHost(conn.id)) return;
        room.restartRun(
          msg.modifier !== undefined ? sanitizeRunModifier(msg.modifier) : undefined
        );
      } else if (msg.type === 'upgrade') {
        if (!room.isHost(conn.id)) return;
        const idx = typeof msg.index === 'number' && Number.isInteger(msg.index) ? msg.index : -1;
        if (idx >= 0 && idx < 3) {
          room.applyUpgradeChoice(idx);
        }
      }
    });

    ws.on('close', () => disconnectClient(conn));
    ws.on('error', () => disconnectClient(conn));
  });

  // Periodic heartbeat sweep to drop dead/half-open sockets
  const heartbeatInterval = setInterval(() => {
    for (const conn of clients.values()) {
      if (!conn.isAlive) {
        conn.ws.terminate();
        disconnectClient(conn);
        continue;
      }
      conn.isAlive = false;
      try {
        conn.ws.ping();
      } catch {
        conn.ws.terminate();
        disconnectClient(conn);
      }
    }
  }, HEARTBEAT_INTERVAL_MS);

  // Authoritative ~60Hz simulation loop, ~30Hz delta state broadcast + immediate events
  let tickCount = 0;
  let lastTick = Date.now();
  const simInterval = setInterval(() => {
    const now = Date.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTick) / 1000));
    lastTick = now;
    tickCount += 1;

    roomManager.cleanupEmptyRooms();
    const shouldBroadcastState = tickCount % 2 === 0; // ~30Hz crisp sync

    for (const room of roomManager.getAllRooms()) {
      room.step(dt);
      const events = room.drainEvents();
      if (events.length === 0 && !shouldBroadcastState) continue;

      const layoutVersion = room.getLayoutVersion();
      let fullSnapshot: NetRoomSnapshot | null = null;
      let deltaSnapshot: NetRoomDeltaSnapshot | null = null;

      for (const conn of clients.values()) {
        if (conn.roomCode !== room.roomCode) continue;
        if (events.length > 0) {
          sendJson(conn.ws, { type: 'events', events });
        }
        if (shouldBroadcastState) {
          if (conn.lastSentLayoutVersion !== layoutVersion) {
            if (!fullSnapshot) fullSnapshot = room.getSnapshot(true);
            sendJson(conn.ws, { type: 'state', snapshot: fullSnapshot });
            conn.lastSentLayoutVersion = layoutVersion;
          } else {
            if (!deltaSnapshot) deltaSnapshot = room.getSnapshot(false);
            sendJson(conn.ws, { type: 'state', snapshot: deltaSnapshot });
          }
        }
      }
    }
  }, 16);

  server.on('close', () => {
    clearInterval(simInterval);
    clearInterval(heartbeatInterval);
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: {
          server,
          path: '/__vite_ws',
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Ember Crypt server listening on http://localhost:${PORT}`);
  });
}

void startServer();
