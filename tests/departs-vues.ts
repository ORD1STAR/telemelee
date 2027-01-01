// Ce que les téléphones et l'écran dessinent quand des joueurs partent et reviennent en plein jeu. npx tsx tests/departs-vues.ts k/n
import { Banc } from './banc.ts';
import { CATALOGUE } from '../src/shared/catalog.ts';
import { TAILLES } from './appareil.ts';
const [k, q] = (process.argv[2] ?? '0/1').split('/').map(Number); let ko = 0, nb = 0;
for (const [i, m] of CATALOGUE.entries()) { if (i % q !== k) continue; for (const n of [...new Set([Math.max(3, m.min), m.max])]) { nb++;
  const b: any = new Banc(n, { ecran: m.mode === 'ecran' && n % 2 === 0, seed: 'dv' + m.id + n, tailles: [TAILLES.petit] }), s = b.s; await b.charge(); b.avance(300); b.jeu(m.id); let d = ''; const R = s.rng;
  try { for (let t = 0; t < (m.secs + 120) * 1000 && s.phase === 'jeu'; t += 50) { b.avance(50, 5); if (t % 4000 === 0 && t && s.jeu) { const j = s.jeu, v = j.actifs(), h = [...Array(n).keys()].filter(x => j.hors[x]); if (v.length > 2 && R.b(0.5)) j.parti(R.pick(v)); else if (h.length && R.b(0.5)) j.revenu(R.pick(h)); } } } catch (e: any) { d = e.stack?.split('\n').slice(0, 2).join(' '); }
  const er = b.tous.flatMap((x: any) => x.erreurs); if (d || er.length || s.phase === 'jeu') { ko++; console.log('RATÉ ', m.id, n, d, er[0]?.slice?.(0, 300) ?? er[0] ?? '', s.phase); } } }
console.log(`part ${k}/${q} : ${nb} parties, ${ko} échecs`); process.exit(ko ? 1 : 0);
