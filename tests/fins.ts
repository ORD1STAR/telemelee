// La dernière image de chaque jeu. npx tsx tests/fins.ts sortie.png 1300 fr
import { writeFileSync } from 'node:fs';
import { createCanvas, TAILLES } from './appareil.ts';
import { Banc } from './banc.ts';
import { CATALOGUE } from '../src/shared/catalog.ts';
const [F = 'tests/out/fins.png', T = '1300', L = 'fr', P = '0/1'] = process.argv.slice(2), h = 250, R: any[] = [], [pi, pn] = P.split('/').map(Number), err: string[] = [];
for (const m of CATALOGUE.filter((_, i) => i % pn === pi)) {
  const b = new Banc(Math.max(4, m.min), { ecran: m.mode === 'ecran', seed: 'fin' + m.id, langues: [L], tailles: [TAILLES.android] }); await b.charge(); if (b.e) (b.e.a.g as any).lang = L; const s = b.s as any; b.jeu(m.id); b.avance(4000, 4); s.jeu.fini = true; b.avance(+T, 1);
  if (!s.chute) err.push(m.id + ' sans sortie'); const D = b.e ? [b.e, b.t[0]] : b.t.slice(0, 2), ws = D.map(z => Math.round(z.cv.width * h / z.cv.height)), cv = createCanvas(ws.reduce((x, y) => x + y + 4, 4), h + 4), q = cv.getContext('2d'); let x = 4; D.forEach((z, k) => { q.drawImage(z.cv, x, 2, ws[k], h); x += ws[k] + 4; }); R.push(cv); err.push(...b.tous.flatMap(a => a.erreurs)); b.avance(1000); if (s.phase === 'jeu') err.push(m.id + ' reste bloqué');
}
const W = 1900, L2: any[][] = [[]]; let x = 0; for (const r of R) { if (x + r.width > W) { L2.push([]); x = 0; } L2.at(-1)!.push([r, x]); x += r.width; }
const cv = createCanvas(W, L2.length * (h + 4)), q = cv.getContext('2d'); q.fillStyle = '#444'; q.fillRect(0, 0, W, cv.height); L2.forEach((l, i) => l.forEach(([r, x]) => q.drawImage(r, x, i * (h + 4)))); writeFileSync(F, cv.toBuffer('image/png')); console.log(R.length, 'fins,', err.length, 'erreurs', err.slice(0, 4)); process.exit(err.length ? 1 : 0);
