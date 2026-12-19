import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import fs from 'node:fs';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { CoopRoomManager } from './src/game/coopServer';
import {
  ClientMessage,
  ServerMessage,
  sanitizeRoomCode,
} from './src/game/protocol';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

interface ClientConn {
  id: string;
  ws: WebSocket;
  roomCode: string | null;
}

function sendJson(ws: WebSocket, msg: ServerMessage): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  const roomManager = new CoopRoomManager();
  const clients = new Map<string, ClientConn>();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, rooms: roomManager.getRoomCount(), clients: clients.size });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    const conn: ClientConn = {
      id: crypto.randomUUID(),
      ws,
      roomCode: null,
    };
    clients.set(conn.id, conn);

    ws.on('message', (raw) => {
      let msg: ClientMessage;
      try {
        msg = JSON.parse(String(raw)) as ClientMessage;
      } catch {
        return;
      }

      if (msg.type === 'ping') {
        sendJson(ws, { type: 'pong' });
        return;
      }

      if (msg.type === 'join') {
        // Leave previous room if any
        if (conn.roomCode) {
          const prev = roomManager.getRoom(conn.roomCode);
          prev?.removePlayer(conn.id);
          conn.roomCode = null;
        }

        const requested = msg.create
          ? roomManager.generateRoomCode()
          : sanitizeRoomCode(msg.roomCode ?? '') || roomManager.generateRoomCode();

        const room = roomManager.getOrCreateRoom(requested);
        const player = room.addPlayer(conn.id, msg.name, msg.classId);
        if (!player) {
          sendJson(ws, { type: 'error', message: 'ROOM FULL (MAX 4)' });
          return;
        }

        conn.roomCode = room.roomCode;
        sendJson(ws, {
          type: 'joined',
          playerId: player.id,
          slot: player.slot,
          roomCode: room.roomCode,
          name: player.name,
          classId: player.classId,
        });
        sendJson(ws, { type: 'state', snapshot: room.getSnapshot() });
        return;
      }

      if (!conn.roomCode) return;
      const room = roomManager.getRoom(conn.roomCode);
      if (!room) return;

      if (msg.type === 'input') {
        room.setPlayerInput(
          conn.id,
          msg.dx,
          msg.dy,
          Boolean(msg.slash),
          Boolean(msg.dash)
        );
      } else if (msg.type === 'restart') {
        room.restartRun();
      } else if (msg.type === 'upgrade') {
        room.applyUpgradeChoice(Math.floor(Number(msg.index) || 0));
      }
    });

    ws.on('close', () => {
      if (conn.roomCode) {
        const room = roomManager.getRoom(conn.roomCode);
        room?.removePlayer(conn.id);
      }
      clients.delete(conn.id);
      roomManager.cleanupEmptyRooms();
    });

    ws.on('error', () => {
      if (conn.roomCode) {
        const room = roomManager.getRoom(conn.roomCode);
        room?.removePlayer(conn.id);
      }
      clients.delete(conn.id);
      roomManager.cleanupEmptyRooms();
    });
  });

  // Authoritative 30Hz simulation loop, 20Hz state broadcast
  let tickCount = 0;
  let lastTick = Date.now();
  const simInterval = setInterval(() => {
    const now = Date.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTick) / 1000));
    lastTick = now;
    tickCount += 1;

    roomManager.cleanupEmptyRooms();
    const shouldBroadcastState = tickCount % 2 === 0; // ~15Hz-20Hz crisp sync

    for (const room of roomManager.getAllRooms()) {
      room.step(dt);
      const events = room.drainEvents();
      const snapshot = shouldBroadcastState ? room.getSnapshot() : null;

      if (events.length === 0 && !snapshot) continue;

      for (const conn of clients.values()) {
        if (conn.roomCode !== room.roomCode) continue;
        if (events.length > 0) {
          sendJson(conn.ws, { type: 'events', events });
        }
        if (snapshot) {
          sendJson(conn.ws, { type: 'state', snapshot });
        }
      }
    }
  }, 33);

  server.on('close', () => clearInterval(simInterval));

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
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
