// Chaque jeu dans le vrai client, du début à la fin, au plus petit et au plus grand nombre de joueurs,
// puis les modes solo. On cherche les erreurs de dessin et les textes qui débordent.
// npx tsx tests/ecrans.ts 0/4   (part 0 sur 4) ; sans argument, tout.
import { planche, TAILLES } from './appareil.ts';
import { Banc } from './banc.ts';
import { CATALOGUE } from '../src/shared/catalog.ts';
const [k, n] = (process.argv[2] ?? '0/1').split('/').map(Number), L: [string, number, string][] = []; for (const m of CATALOGUE) { L.push([m.id, m.min, 'ar,en,fr']); L.push([m.id, m.max, 'fr,ar,en']); } for (const m of CATALOGUE.filter(m => m.solo)) L.push([m.id, 1, 'fr']); for (const m of CATALOGUE.filter(m => m.unSeul)) L.push([m.id, 1, 'un']); L.push(['taupe', 1, 'defi']);
let ko = 0, vus = 0; for (const [i, [id, nb, la]] of L.entries()) {
  if (i % n !== k) continue; const m = CATALOGUE.find(x => x.id === id)!, solo = nb === 1, b = new Banc(nb, { ecran: m.mode === 'ecran' && nb > 4, langues: la === 'un' || la === 'defi' ? ['fr'] : la.split(','), tailles: [TAILLES.petit, TAILLES.large, TAILLES.android], robots: !solo }); await b.charge(); const s = b.s, type = la === 'un' ? 'un' : la === 'defi' ? 'defi' : m.solo === 'robots' ? 'robots' : 'record';
  if (solo) { s.lanceSolo({ type, jeu: id, jour: '2027-01-01', n: 4 } as any); let z = 0; while (s.phase !== 'jeu' && z++ < 600) { b.avance(50); } if (type !== 'robots') s.joueurs[0].robot = type !== 'un'; else s.joueurs[0].robot = true; } else b.jeu(id);
  let t = 0, tours = 0; while (t < 420000 && (s.phase === 'jeu' || (type === 'defi' && solo && tours < 3))) { b.avance(50); t += 50; if (type === 'un' && solo && s.jeu && t % 200 === 0) s.jeu.robot(0); if (t % 600 === 0) b.rends(); if (type === 'defi' && solo && s.phase === 'solofin') { tours++; b.rends(); s.joueurs[0].robot = true; if (tours < 3) s.act('c0', { k: 'solosuite' }); while (tours < 3 && (s.phase as string) !== 'jeu') b.avance(50); } if (solo && t === 6000) planche(`tests/out/solo-${id}-${type}.png`, b.t, 500, false); }
  const fini = solo ? s.phase === 'solofin' : s.phase === 'salon'; b.avance(600, 3); if (solo) planche(`tests/out/solofin-${id}-${type}.png`, b.t, 500, false); const e = b.tous.flatMap(a => a.erreurs); vus++; if (e.length || !fini) { ko++; console.log('ÉCHEC', id, nb, la, fini ? '' : 'bloqué en ' + s.phase, e.slice(0, 2)); }
}
console.log(`part ${k}/${n} : ${vus} parties, ${ko} échecs`); process.exit(ko ? 1 : 0);
