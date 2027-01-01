import { createServer } from 'node:http';
import { createServer as createSecure } from 'node:https';
import { existsSync, readFileSync } from 'node:fs';
import { networkInterfaces } from 'node:os';
import { resolve } from 'node:path';
import express from 'express';
import { Server } from '@colyseus/core';
import { WebSocketTransport } from '@colyseus/ws-transport';
import { certificat } from './certificat.ts';
import { ouverts, SalonRoom, store } from './room.ts';
import { VERSION } from './salon.ts';

const port = Number(process.env.PORT ?? 2567), app = express();
app.disable('x-powered-by');
app.use((_q, r, n) => { r.setHeader('X-Content-Type-Options', 'nosniff'); r.setHeader('Referrer-Policy', 'no-referrer'); r.setHeader('Permissions-Policy', 'accelerometer=(self), gyroscope=(self), microphone=(self), screen-wake-lock=(self), fullscreen=(self)'); r.setHeader('X-Frame-Options', 'SAMEORIGIN'); n(); });
app.set('trust proxy', 'loopback, uniquelocal');
/** Les codes n'ont que quatre lettres : on empêche de les essayer tous. */
const appels = new Map<string, number>(); setInterval(() => appels.clear(), 60000).unref();
app.use('/api', (q, r, n) => { const ip = q.ip ?? '', k = (appels.get(ip) ?? 0) + 1; appels.set(ip, k); if (k > 120) { r.status(429).json(null); return; } n(); });
app.get('/sante', (_q, r) => { r.json({ ok: true, salons: ouverts.size }); });
app.get('/api/salon/:code', async (q, r) => {
  const code = String(q.params.code).toUpperCase(); if (!/^[A-Z]{4}$/.test(code)) { r.status(404).json({ ok: false }); return; }
  const s = ouverts.get(code); if (s) { r.json({ ok: true, ouvert: true, joueurs: s.s.joueurs.length }); return; }
  const g = await store.groupe(code).catch(() => null); r.json({ ok: !!g, ouvert: false, soirees: g?.soirees.length ?? 0 });
});
/** Photo pour Puzzle éclaté : gardée en mémoire le temps d'une soirée, jamais écrite sur le disque. */
app.put('/api/photo/:code', express.raw({ type: 'image/jpeg', limit: '200kb' }), (q, r) => { const s = ouverts.get(String(q.params.code))?.s; r.json({ ok: !!s?.photo(String(q.headers['x-jeton'] ?? ''), Buffer.isBuffer(q.body) && q.body.length ? q.body : null) }); });
app.get('/api/photo/:code/:id', (q, r) => { const d = ouverts.get(String(q.params.code))?.s.photos.get(String(q.params.id)); if (!d) { r.status(404).end(); return; } r.setHeader('Cache-Control', 'no-store'); r.type('image/jpeg').send(d.d); });
app.get('/api/album/:code', async (q, r) => {
  const code = String(q.params.code).toUpperCase(); if (!/^[A-Z]{4}$/.test(code)) { r.status(404).json(null); return; }
  const g = ouverts.get(code)?.s.groupe ?? await store.groupe(code).catch(() => null);
  r.json(g ? { code, soirees: g.soirees, titres: g.titres, stats: g.stats } : null);
});
app.get('/api/defi/:jour', async (q, r) => { const j = String(q.params.jour); if (!/^\d{4}-\d\d-\d\d$/.test(j)) { r.json([]); return; } r.json(await store.defis(j).catch(() => [])); });
/** L'adresse du PC sur le réseau de la maison, pour que le QR code marche quand on ouvre localhost. */
const ipLocale = () => { const L = Object.entries(networkInterfaces()).flatMap(([n, v]) => (v ?? []).filter(x => x.family === 'IPv4' && !x.internal).map(x => ({ n, ip: x.address }))); const note = (x: { n: string; ip: string }) => (/^(192\.168|10\.|172\.(1[6-9]|2\d|3[01]))/.test(x.ip) ? 0 : 2) + (/docker|veth|br-|vmnet|virtual|vethernet|wsl|tun|zt/i.test(x.n) ? 1 : 0); return L.sort((a, b) => note(a) - note(b))[0]?.ip ?? ''; };
app.get('/api/reseau', (_q, r) => { r.json({ ip: process.env.NODE_ENV === 'production' && process.env.RESEAU !== '1' ? '' : ipLocale() }); });
const pub = resolve(process.env.PUBLIC_DIR ?? 'dist/public');
if (existsSync(pub)) {
  VERSION.v = readFileSync(pub + '/index.html', 'utf8').match(/src="(\/assets\/[^"]+)"/)?.[1] ?? '';
  app.use(express.static(pub, { maxAge: '1h', setHeaders: (r, f) => { if (f.includes('/assets/')) r.setHeader('Cache-Control', 'public, max-age=31536000, immutable'); else r.setHeader('Cache-Control', 'no-cache'); } }));
  app.get(/^\/(assets|sprites)\//, (_q, r) => { r.status(404).end(); });   // un vieux fichier manquant ne doit pas ressembler à une page
  app.get(/^\/(?!matchmake|api).*/, (_q, r) => { r.sendFile(pub + '/index.html'); });
}
/** « npm run capteurs » : HTTPS maison, pour l'inclinaison et les secousses sans nom de domaine. */
const sur = process.argv.includes('--https') || process.env.HTTPS_MAISON === '1';
const http = sur ? createSecure(certificat('data', ipLocale()), app) : createServer(app), prot = sur ? 'https' : 'http';
const jeu = new Server({ transport: new WebSocketTransport({ server: http, pingInterval: 4000, pingMaxRetries: 3 }), greet: false } as any);
jeu.define('salon', SalonRoom);
await jeu.listen(port);
console.log(`Télémêlée est ouvert : ${prot}://localhost:${port}${ipLocale() ? `\nSur les téléphones du même Wi-Fi : ${prot}://${ipLocale()}:${port}` : ''}`);
const fin = async () => { await store.fin().catch(() => {}); process.exit(0); };
process.on('SIGTERM', fin); process.on('SIGINT', fin);
