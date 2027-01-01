// npx tsx tests/tour.ts sortie.png 9000 fr taille id id… : un instant de plusieurs jeux sur une même planche
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { writeFileSync } from 'node:fs';
import { planche, TAILLES } from './appareil.ts';
import { Banc } from './banc.ts';
import { META } from '../src/shared/catalog.ts';
const [o, T, L, taille, ...ids] = process.argv.slice(2), F: string[] = [];
for (const s of ids) { const [id, t2, n2] = s.split(':'), m = META[id], n = +(n2 ?? Math.max(m.min, Math.min(m.max, 4))), T1 = +(t2 || T), b = new Banc(n, { ecran: m.mode === 'ecran', langues: L.split(','), tailles: [(TAILLES as any)[taille]] }); b.jeu(id); await b.charge(); b.avance(T1 - 300, 4); b.avance(300, 1); const f = `/tmp/tour-${process.pid}-${F.length}.png`; planche(f, (b.e ? [b.e] : []).concat(b.t.slice(0, 2) as any), m.mode === 'ecran' ? 500 : 500, false); F.push(f); }
const I = await Promise.all(F.map(f => loadImage(f))), W = 1900, rows: any[][] = [[]]; let x = 0; for (const i of I) { if (x + i.width > W) { rows.push([]); x = 0; } rows.at(-1)!.push([i, x]); x += i.width; }
const H = I[0].height, c = createCanvas(W, H * rows.length), g = c.getContext('2d'); rows.forEach((r, k) => r.forEach(([i, X]) => g.drawImage(i, X, k * H))); writeFileSync(o, c.toBuffer('image/png')); process.exit(0);
