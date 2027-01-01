// Un salon ne doit jamais rester bloqué : des gens partent, reviennent, passent leur tour, à n'importe quel moment, avec n'importe quels réglages.
// npx tsx tests/departs.ts [soirées]
import { Salon } from '../src/server/salon.ts';
import { CATALOGUE, META } from '../src/shared/catalog.ts';
import { PIMENTS } from '../src/shared/piment.ts';
import { Rng } from '../src/shared/rng.ts';
import { Banc } from './banc.ts';
import { planche, TAILLES } from './appareil.ts';
let ko = 0; const ok = (n: string, v: boolean, d: any = '') => { if (!v) ko++; console.log(v ? 'ok   ' : 'RATÉ ', n, d); };
const J = (i: number) => ({ kind: 'joueur' as const, jeton: 'jeton-' + i, nom: 'J' + i }), va = (s: any, ms: number, f?: () => boolean) => { for (let t = 0; t < ms; t += 50) { s.tick(50); if (f?.()) return true; } return false; };
const monte = (n: number, o: any = {}) => { const s: any = new Salon('VIDE', null, null, 5); for (let i = 0; i < n; i++) s.rejoint('c' + i, J(i)); Object.assign(s.opts, o); return s; };
// 1. Le cas vu en vrai : pendant le vote, il ne reste qu'un joueur.
{ const s = monte(2); s.lance(); s.quitte('c1'); va(s, 90000, () => s.phase === 'attente'); ok('un seul joueur au vote : on attend', s.phase === 'attente', s.phase); ok('le maître du jeu le voit', s.vuePour('c0').ph === 'attente'); s.rejoint('c1b', J(1)); va(s, 3000); ok('le joueur revient, le vote aussi', s.phase === 'vote' && s.props.length > 0); }
{ const s = monte(2); s.lance(); s.quitte('c1'); va(s, 90000, () => s.phase === 'attente'); va(s, 200000); ok('personne ne revient : retour au salon', s.phase === 'salon'); }
{ const s = monte(3); s.lance(); s.manche = 2; s.quitte('c1'); s.quitte('c2'); va(s, 90000, () => s.phase === 'attente'); s.act('c0', { k: 'finir' }); ok('on peut finir la soirée avec les points acquis', s.phase === 'fin'); }
{ const s = monte(4); s.lance(); s.props = ['tribunal', 'quiadit', 'coffre']; s.quitte('c2', true); s.quitte('c3', true); s.joueurs.forEach((p: any) => { if (!p.co) p.absent = -1e6; }); va(s, 30000, () => s.phase !== 'vote'); ok('jeux devenus impossibles : on en propose d’autres', s.phase === 'attente' || META[s.jeuId].min <= 2, s.phase + ' ' + s.jeuId); }
{ const s = monte(3); s.lance(); for (const c of ['c0', 'c1', 'c2']) s.act(c, { k: 'passe', v: true }); va(s, 40000, () => s.phase !== 'vote'); ok('tout le monde passe : on joue quand même', s.phase !== 'vote' && s.phase !== 'attente', s.phase); }
// 2. Aucun réglage ne vide la liste.
{ let vide = 0, n = 0; for (let j = 2; j <= 8; j++) for (const famille of [false, true]) for (const rapides of [false, true]) for (const ecran of ['avec', 'sans']) for (const p of [null, ...PIMENTS.map(x => x.id)]) for (const joues of [[], CATALOGUE.map(m => m.id)]) { const s = monte(j, { famille, rapides, ecran, mini: false }); s.piment = p && { id: p, reste: 2 }; s.joues = joues; n++; if (!s.propose().length) vide++; } ok('réglages, cartes et jeux déjà vus', vide === 0, `${n} combinaisons, ${vide} vides`); }
// 3. Des soirées où tout le monde va et vient.
const NB = +(process.argv[2] ?? 150); let fins = 0, att = 0, plante = ''; const vu: Record<string, number> = {};
for (let g = 0; g < NB && !plante; g++) { const r = new Rng('dep' + g), n = 2 + r.i(7), s = monte(n, { famille: r.b(0.3), rapides: r.b(0.7), ecran: r.pick(['avec', 'sans']), manches: r.pick([3, 5, 7]), lent: r.b(0.2) }); const cid = new Map<number, string>(); for (let i = 0; i < n; i++) cid.set(i, 'c' + i); let k = 0, der = '', t0 = 0, fige = 0; if (r.b(0.5)) s.rejoint('ecran', { kind: 'ecran' }); s.act('c0', { k: 'lance' });
  try { for (let t = 0; t < 3.6e6 && s.phase !== 'fin'; t += 50) { s.tick(50); const c = s.phase + s.manche; if (c !== der) { der = c; t0 = t; vu[s.phase] = (vu[s.phase] ?? 0) + 1; if (s.phase === 'attente') att++; } fige = Math.max(fige, t - t0); if (t - t0 > 700000) throw new Error('figé en ' + s.phase + ' ' + s.jeuId);
      if (s.phase === 'salon') { if (s.joueurs.filter((p: any) => p.co).length < 2) for (let i = 0; i < n; i++) if (!cid.has(i)) { const c = 'r' + k++; cid.set(i, c); s.rejoint(c, J(i)); } const h = [...cid.values()].find(c => s.clients.get(c)?.p?.id === s.hote); if (h) s.act(h, { k: 'lance' }); }
      if (t % 500) continue; const calme = t > 1.5e6; if (r.b(calme ? 0 : 0.012)) { const i = r.i(n), c = cid.get(i); if (c) { cid.delete(i); if (r.b(0.3)) s.act(c, { k: 'quitte' }); s.quitte(c); } } if (r.b(calme ? 0.3 : 0.02)) { const i = [...Array(n).keys()].find(i => !cid.has(i)); if (i !== undefined) { const c = 'r' + k++; cid.set(i, c); s.rejoint(c, J(i)); } }
      for (const c of cid.values()) { if (r.b(0.1)) s.act(c, { k: 'pret' }); if (r.b(0.1)) s.act(c, { k: 'pose' }); if (s.props?.length && r.b(0.05)) s.act(c, { k: 'vote', v: r.pick(s.props) }); if (r.b(0.01)) s.act(c, { k: 'passe', v: r.b() }); if (s.pause && r.b(0.05)) s.act(c, { k: 'pause' }); s.paquet(c); } }
    if (s.phase === 'fin') fins++; else throw new Error('pas finie : ' + s.phase + ' manche ' + s.manche); } catch (e: any) { plante = `soirée ${g}, ${n} joueurs, ${s.phase} ${s.jeuId} : ${e.stack?.split('\n').slice(0, 4).join(' ')}`; } }
ok('soirées avec départs et retours', fins === NB, plante || `${fins} finies, ${att} attentes, ${Object.entries(vu).map(x => x.join(' ')).join(', ')}`);
// 4. L'écran d'attente.
for (const l of ['fr', 'ar']) { const b: any = new Banc(3, { ecran: true, robots: false, langues: [l], tailles: [TAILLES.petit] }); await b.charge(); b.e.a.g.lang = b.e.a.prefs.lang = l; b.s.manche = 1; b.s.joueurs[1].co = b.s.joueurs[2].co = false; b.s.vaAttente(); b.avance(900, 4); planche(`tests/out/attente-${l}.png`, [b.e, b.t[0]], 480, false); ok('attente dessinée', !b.tous.some((x: any) => x.erreurs.length), b.tous.flatMap((x: any) => x.erreurs)[0] ?? ''); }
console.log(ko, 'échecs'); process.exit(ko ? 1 : 0);
