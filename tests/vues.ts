// npx tsx tests/vues.ts taupe 4 3000,9000,20000 : des planches d'écrans dans tests/out/
import { planche, TAILLES } from './appareil.ts';
import { Banc } from './banc.ts';
import { META } from '../src/shared/catalog.ts';
const [id, n = '4', T = '2500,12000,30000', L = 'fr'] = process.argv.slice(2), m = META[id], b = new Banc(+n, { ecran: m.mode === 'ecran', langues: L.split(','), tailles: [TAILLES.android] }); b.jeu(id); await b.charge(); let t = 0; const k = m.mode === 'table' ? +n : Math.min(+n, 3);
for (const q of T.split(',').map(Number)) { b.avance(q - t - 300, 4); b.avance(300, 1); t = q; if (b.s.phase !== 'jeu') { console.log('fini avant', q, b.s.temps); break; } const P = (b.e ? [b.e] : []).concat(b.t.slice(0, k) as any); planche(`tests/out/${id}-${n}-${q}.png`, P, k > 4 ? 420 : 560, false); }
process.exit(b.tous.some(a => a.erreurs.length) ? 1 : 0);
