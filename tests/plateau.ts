// Les moments de plateau d'une soirée, en images : podium, entracte, procès, révélation, fin.
// npx tsx tests/plateau.ts sortie.png 5 graine fr    (joueurs, graine, langue)
import { writeFileSync } from 'node:fs';
import { createCanvas, TAILLES } from './appareil.ts';
import { Banc } from './banc.ts';
const [F = 'tests/out/plateau.png', N = '5', G = '31', L = 'fr', E = 'ecran'] = process.argv.slice(2), b = new Banc(+N, { ecran: E === 'ecran', seed: 'plateau' + G, langues: [L], tailles: [TAILLES.android, TAILLES.petit, TAILLES.large] }), s = b.s as any;
await b.charge(); if (b.e) { b.e.a.langue = L as any; (b.e.a.g as any).lang = L; }
const A: [string, number][] = [['vote', 2], ['mission', 2], ['regle', 2], ['podium', 1.2], ['podium', 5], ['entracte', 3], ['proces', 6], ['declaration', 3], ['revelation', 3.2], ['revelation', 8.5], ['fin', 4]], vus = new Set<number>(), R: any[] = [];
b.avance(1500, 5); s.opts.manches = 5; s.lance(); const h = 340;
for (let t = 0; t < 3e6 && !(s.phase === 'fin' && vus.has(A.length - 1)); t += 50) {
  b.avance(50); if (s.phase !== 'jeu' || t % 1000 === 0) b.rends(); const u = (s.temps - s.pt) / 1000; A.forEach(([p, d], i) => { if (vus.has(i) || s.phase !== p || u < d) return; vus.add(i); const D = [...(b.e ? [b.e] : []), ...b.t.slice(0, b.e ? 2 : 3)], ws = D.map(z => Math.round(z.cv.width * h / z.cv.height)), cv = createCanvas(ws.reduce((x, y) => x + y + 6, 6), h + 6), q = cv.getContext('2d'); let x = 6; D.forEach((z, k) => { q.drawImage(z.cv, x, 3, ws[k], h); x += ws[k] + 6; }); R.push(cv); });
}
const c = 2, W = Math.max(...R.map(r => r.width)), cv = createCanvas(W * c, Math.ceil(R.length / c) * (h + 6)), q = cv.getContext('2d'); q.fillStyle = '#444'; q.fillRect(0, 0, cv.width, cv.height); R.forEach((r, i) => q.drawImage(r, (i % c) * W, Math.floor(i / c) * (h + 6))); writeFileSync(F, cv.toBuffer('image/png')); const er = b.tous.flatMap(a => a.erreurs); console.log(F, R.length, 'moments,', er.length, 'erreurs', er.slice(0, 3)); process.exit(er.length ? 1 : 0);
