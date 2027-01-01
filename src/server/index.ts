import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import express from 'express';
import { Server } from '@colyseus/core';
import { WebSocketTransport } from '@colyseus/ws-transport';
import { ouverts, SalonRoom, store } from './room.ts';

const port = Number(process.env.PORT ?? 2567), app = express();
app.disable('x-powered-by');
app.use((_q, r, n) => { r.setHeader('X-Content-Type-Options', 'nosniff'); r.setHeader('Referrer-Policy', 'no-referrer'); r.setHeader('Permissions-Policy', 'accelerometer=(self), gyroscope=(self), microphone=(self), screen-wake-lock=(self), fullscreen=(self)'); n(); });
app.get('/sante', (_q, r) => { r.json({ ok: true, salons: ouverts.size }); });
app.get('/api/salon/:code', async (q, r) => {
  const code = String(q.params.code).toUpperCase(); if (!/^[A-Z]{4}$/.test(code)) { r.status(404).json({ ok: false }); return; }
  const s = ouverts.get(code); if (s) { r.json({ ok: true, ouvert: true, joueurs: s.s.joueurs.length }); return; }
  const g = await store.groupe(code).catch(() => null); r.json({ ok: !!g, ouvert: false, soirees: g?.soirees.length ?? 0 });
});
app.get('/api/album/:code', async (q, r) => {
  const code = String(q.params.code).toUpperCase(); if (!/^[A-Z]{4}$/.test(code)) { r.status(404).json(null); return; }
  const g = ouverts.get(code)?.s.groupe ?? await store.groupe(code).catch(() => null);
  r.json(g ? { code, soirees: g.soirees, titres: g.titres, stats: g.stats } : null);
});
app.get('/api/defi/:jour', async (q, r) => { const j = String(q.params.jour); if (!/^\d{4}-\d\d-\d\d$/.test(j)) { r.json([]); return; } r.json(await store.defis(j).catch(() => [])); });
const pub = resolve(process.env.PUBLIC_DIR ?? 'dist/public');
if (existsSync(pub)) {
  app.use(express.static(pub, { maxAge: '1h', setHeaders: (r, f) => { if (f.includes('/assets/')) r.setHeader('Cache-Control', 'public, max-age=31536000, immutable'); if (f.endsWith('.html')) r.setHeader('Cache-Control', 'no-cache'); } }));
  app.get(/^\/(?!matchmake|api).*/, (_q, r) => { r.sendFile(pub + '/index.html'); });
}
const http = createServer(app);
const jeu = new Server({ transport: new WebSocketTransport({ server: http, pingInterval: 4000, pingMaxRetries: 3 }), greet: false } as any);
jeu.define('salon', SalonRoom);
await jeu.listen(port);
console.log(`Télémêlée est ouvert : http://localhost:${port}`);
const fin = async () => { await store.fin().catch(() => {}); process.exit(0); };
process.on('SIGTERM', fin); process.on('SIGINT', fin);
