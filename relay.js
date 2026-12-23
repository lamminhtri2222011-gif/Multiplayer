// Máy chuyển tiếp tin nhắn cho game: ai nghe cùng kênh thì nhận được.
const http = require('http'), { WebSocketServer } = require('ws');
const server = http.createServer((q, r) => r.end('ok'));
const wss = new WebSocketServer({ server, maxPayload: 16 * 1024 });
wss.on('connection', s => {
  const subs = s.subs = new Set();
  s.on('error', () => {});
  s.on('message', buf => {
    let m; try { m = JSON.parse(buf); } catch (e) { return; }
    if (!m) return;
    if (typeof m.sub === 'string') { if (subs.size < 8) subs.add(m.sub); return; }
    if (typeof m.unsub === 'string') { subs.delete(m.unsub); return; }
    const out = buf.toString();
    wss.clients.forEach(c => { if (c !== s && c.readyState === 1 && c.subs.has(m.ch)) c.send(out); });
  });
});
server.listen(process.env.PORT || 8080);
