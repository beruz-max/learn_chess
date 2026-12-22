const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer, WebSocket } = require('ws');
const crypto = require('crypto');

const root = __dirname;
const port = Number(process.env.PORT || 3000);
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webm': 'video/webm', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.ico': 'image/x-icon'
};

const rooms = new Map();

function makeCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 100; attempt++) {
    let code = '';
    for (let i = 0; i < 6; i++) code += chars[crypto.randomInt(chars.length)];
    if (!rooms.has(code)) return code;
  }
  throw new Error('Erkin xona kodi topilmadi');
}

function send(ws, type, payload = {}) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type, ...payload }));
}

function roomSnapshot(room) {
  return {
    code: room.code,
    players: [...room.players.values()].map(p => ({ id: p.id, name: p.name, color: p.color, ready: p.ready })),
    fen: room.fen,
    status: room.status
  };
}

function broadcast(room, type, payload = {}) {
  for (const player of room.players.values()) send(player.ws, type, { ...payload, room: roomSnapshot(room) });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  let pathname = decodeURIComponent(url.pathname);
  if (pathname === '/') pathname = '/index.html';
  const file = path.resolve(root, '.' + pathname);
  if (!file.startsWith(root)) { res.writeHead(403); res.end('Forbidden'); return; }

  if (pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true, rooms: rooms.size }));
    return;
  }

  fs.stat(file, (err, stat) => {
    if (err || stat.isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mime[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(file).pipe(res);
  });
});

const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', ws => {
  ws.player = null;
  ws.on('message', raw => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return send(ws, 'error', { message: 'Noto‘g‘ri so‘rov' }); }

    if (msg.type === 'create') {
      if (ws.room) {
        return send(ws, 'created', { code: ws.room.code, playerId: ws.player.id, color: 'w', room: roomSnapshot(ws.room) });
      }
      let code;
      try { code = makeCode(); } catch (_) { return send(ws, 'error', { message: 'Xona kodini yaratib bo‘lmadi. Qayta urinib ko‘ring' }); }
      const id = cryptoId();
      const room = { code, players: new Map(), fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', status: 'waiting' };
      ws.player = { id, name: String(msg.name || 'Mehmon').slice(0, 24), color: 'w', ready: true, ws };
      room.players.set(id, ws.player);
      rooms.set(code, room);
      ws.room = room;
      send(ws, 'created', { code, playerId: id, color: 'w', room: roomSnapshot(room) });
    }

    if (msg.type === 'join') {
      if (ws.room) return send(ws, 'error', { message: 'Siz allaqachon xonadasiz' });
      const code = String(msg.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
      const room = rooms.get(code);
      if (!room) return send(ws, 'error', { message: 'Xona topilmadi' });
      if (room.players.size >= 2) return send(ws, 'error', { message: 'Xona to‘lgan' });
      const id = cryptoId();
      ws.player = { id, name: String(msg.name || 'Mehmon').slice(0, 24), color: 'b', ready: true, ws };
      room.players.set(id, ws.player);
      ws.room = room;
      room.status = 'playing';
      send(ws, 'joined', { code, playerId: id, color: 'b', room: roomSnapshot(room) });
      broadcast(room, 'matchReady', { room: roomSnapshot(room) });
    }

    if (msg.type === 'move' && ws.room && ws.player) {
      const room = ws.room;
      if (room.status !== 'playing') return;
      if (typeof msg.from !== 'string' || typeof msg.to !== 'string' || msg.from.length !== 2 || msg.to.length !== 2) {
        return send(ws, 'error', { message: 'Noto‘g‘ri yurish' });
      }
      broadcast(room, 'move', { move: msg.move, from: msg.from, to: msg.to, fen: msg.fen, by: ws.player.id });
    }

    if (msg.type === 'reset' && ws.room) {
      if (ws.room.status !== 'playing') return send(ws, 'error', { message: 'Avval raqib ulanishi kerak' });
      ws.room.fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
      broadcast(ws.room, 'reset', { fen: ws.room.fen });
    }

    if (msg.type === 'chat' && ws.room && ws.player) {
      broadcast(ws.room, 'chat', { name: ws.player.name, text: String(msg.text || '').slice(0, 160) });
    }

    if (msg.type === 'leave' && ws.room) {
      const room = ws.room;
      if (ws.player) room.players.delete(ws.player.id);
      ws.room = null;
      ws.player = null;
      if (room.players.size === 0) rooms.delete(room.code);
      else broadcast(room, 'playerLeft', {});
      send(ws, 'left', {});
    }
  });

  ws.on('close', () => {
    const room = ws.room;
    if (!room || !ws.player) return;
    room.players.delete(ws.player.id);
    if (room.players.size === 0) rooms.delete(room.code);
    else { room.status = 'waiting'; broadcast(room, 'playerLeft', { name: ws.player.name }); }
  });
});

function cryptoId() {
  return crypto.randomBytes(8).toString('hex');
}

server.listen(port, '0.0.0.0', () => {
  console.log(`CHESSVERSE online: http://localhost:${port}`);
});
