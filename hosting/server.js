// Serveur de jeu : fichiers statiques + relais WebSocket (salons par code).
const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws');
const PORT = process.env.PORT || 3000, PUB = path.join(__dirname, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.glb': 'model/gltf-binary', '.js': 'text/javascript', '.css': 'text/css' };

const server = http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400); return res.end('Bad request'); }
  if (p === '/') p = '/index.html';
  const f = path.resolve(PUB, '.' + p);
  if (f !== PUB && !f.startsWith(PUB + path.sep)) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(f, (e, d) => {
    if (e) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'public, max-age=300' });
    res.end(d);
  });
});

const wss = new WebSocketServer({ server, maxPayload: 4096 });
const TOPICS = new Set(['start', 'hit', 'push', 'ball', 'goal', 'kick']);
const NUM = ['x', 'z', 'h', 'yaw', 'bx', 'bz', 'round', 'pts', 'fk', 'st', 'tm', 'fin'];
const rooms = new Map(); let seq = 1;
const send = (ws, m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };
function bcast(code, m, except) {
  const s = rooms.get(code); if (!s) return; const str = JSON.stringify(m);
  for (const c of s) if (c !== except && c.readyState === 1) c.send(str);
}
function leave(ws) {
  if (ws.code === undefined) return;
  const code = ws.code, s = rooms.get(code);
  if (s) { s.delete(ws); if (!s.size) rooms.delete(code); }
  bcast(code, { t: 'left', id: ws.id }); ws.code = undefined;
}
function clean(p) {
  const o = {}; if (!p || typeof p !== 'object') return o;
  for (const k of NUM) if (typeof p[k] === 'number' && Number.isFinite(p[k])) o[k] = Math.max(-1e4, Math.min(1e4, p[k]));
  for (const k of ['alive', 'mv', 'fz']) if (typeof p[k] === 'boolean') o[k] = p[k];
  if (typeof p.name === 'string') o.name = p.name.slice(0, 14);
  if (typeof p.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(p.color)) o.color = p.color;
  if (typeof p.code === 'string') o.code = p.code.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12) || 'public';
  return o;
}
wss.on('connection', ws => {
  ws.id = 'p' + (seq++).toString(36) + Math.random().toString(36).slice(2, 6);
  ws.pres = {}; ws.tok = 100; ws.last = Date.now(); ws.alive = true;
  send(ws, { t: 'hello', id: ws.id });
  ws.on('pong', () => { ws.alive = true; });
  ws.on('message', raw => {
    const now = Date.now(); ws.tok = Math.min(100, ws.tok + (now - ws.last) / 1000 * 70); ws.last = now;
    if (ws.tok < 1) return; ws.tok--;
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.t === 'pres') {
      const c = clean(m.p); Object.assign(ws.pres, c);
      if (c.code !== undefined && c.code !== ws.code) {
        leave(ws); ws.code = c.code;
        if (!rooms.has(ws.code)) rooms.set(ws.code, new Set());
        const s = rooms.get(ws.code), peers = {};
        for (const o of s) peers[o.id] = o.pres;
        s.add(ws); send(ws, { t: 'snap', peers }); bcast(ws.code, { t: 'pres', id: ws.id, p: ws.pres }, ws);
      } else if (ws.code !== undefined) bcast(ws.code, { t: 'pres', id: ws.id, p: c }, ws);
    } else if (m.t === 'ev' && ws.code !== undefined && TOPICS.has(m.topic)) {
      if (!m.data || typeof m.data !== 'object' || JSON.stringify(m.data).length > 300) return;
      bcast(ws.code, { t: 'ev', topic: m.topic, data: Object.assign({}, m.data, { code: ws.code }), from: ws.id });
    }
  });
  ws.on('close', () => leave(ws));
});
setInterval(() => { wss.clients.forEach(ws => { if (!ws.alive) return ws.terminate(); ws.alive = false; ws.ping(); }); }, 30000);
server.listen(PORT, '0.0.0.0', () => console.log('Dernier Debout listening on port ' + PORT));
