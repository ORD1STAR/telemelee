// Temps de dessin d'une image, sur un téléphone à écran très fin (1170 × 2532), processeur seul. On cherche les jeux qui sortent du lot.
import { Banc } from './banc.ts';
import { Appareil } from './appareil.ts';
import { CATALOGUE } from '../src/shared/catalog.ts';
const [part, sur] = (process.argv[2] ?? '0/1').split('/').map(Number); void Appareil;
for (const [i, m] of CATALOGUE.entries()) { if (i % sur !== part) continue; const b = new Banc(Math.max(4, m.min), { ecran: m.mode === 'ecran', seed: 'v', tailles: [[1170, 2532]] }); b.jeu(m.id); await b.charge(); b.avance(9000); const A = [b.t[0], ...(b.e ? [b.e] : [])], r = A.map(a => { const T: number[] = []; for (let k = 0; k < 40; k++) { b.avance(50); const t = performance.now(); a.image(b.s.temps + 1000); T.push(performance.now() - t); } T.sort((x, y) => x - y); return `${T[20].toFixed(1)}/${T[37].toFixed(1)}`; }); console.log(m.id.padEnd(11), r.join('  écran ')); }
process.exit(0);
