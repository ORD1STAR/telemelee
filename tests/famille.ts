// Le Mode Famille : réglage par l'hôte, coup de pouce aux petits, doigts qui visent à côté, jeux de grands hors du vote.
import { Banc } from './banc.ts';
import { META } from '../src/shared/catalog.ts';
import { planche } from './appareil.ts';
let ko = 0; const ok = (n: string, v: boolean, d: any = '') => { if (!v) ko++; console.log(v ? 'ok   ' : 'RATÉ ', n, d); };
const b: any = new Banc(4, { seed: 'fam', robots: false }), s = b.s, a = b.t[0].a; await b.charge(); b.avance(500, 4);
b.t[1].a.act('opts', { o: { famille: true } }); ok('un invité ne change rien', !s.opts.famille); a.act('opts', { o: { famille: true } }); ok('l’hôte l’allume', s.opts.famille && !s.opts.traitre && s.vitesse === 0.7 && s.f === 1.5);
b.t[1].a.act('moi', { petit: true }); b.avance(400, 4); ok('l’enfant est connu', s.joueurs[1].petit && a.S.js[1].pe === 1);
b.t[0].a.menu = 'options'; b.t[1].a.menu = 'options'; b.avance(600, 4); planche('tests/out/famille.png', b.t.slice(0, 2), 620, false);
const el = s.eligibles(); ok('ni lecture ni bluff au vote', !['the', 'quiz', 'tribunal', 'pacte'].some(x => el.includes(x)), el.length + ' jeux'); ok('assez de jeux pour une soirée', el.length >= 12);
// Un doigt pose à 20 unités du bord d'un bouton : rien d'habitude, touché en famille.
const essai = () => { a.menu = ''; b.avance(300, 4); const z = a.zonesVues.find((q: any) => q.id === 'lance' || q.id.startsWith('ec')); const D = b.t[0].dpr; let vu = false; const cb = z.cb; z.cb = (e: any) => { vu = true; void e; }; a.bas(4, (z.x + z.w / 2) / D, (z.y - 12 * a.g.k) / D); const p = (a as any).doigts?.get?.(4); void p; vu = a.g.enfonce.has(z.id); z.cb = cb; a.annule?.(4); a.g.enfonce.clear(); (a as any).haut(4); return [vu, z.id]; };
{ const [v] = essai(); ok('un doigt à côté touche quand même', v === true); s.opts.famille = false; b.avance(200, 4); ok('pas hors du Mode Famille', essai()[0] === false); s.opts.famille = true; b.avance(200, 4); }
s.opts.manches = 3; s.lance(); s.joueurs.forEach((p: any) => { p.robot = true; }); let t = 0, comp = 0; const J: string[] = [];
while (s.phase !== 'fin' && t < 3e6) { const av = s.phase; b.avance(50); t += 50; if (s.phase === 'podium' && av !== 'podium') { J.push(s.res.jeu); const g = s.res.gains, L = s.occ.map((p: any) => [p.petit, g[p.id], s.res.scores[p.id]]); if (!s.res.coop) { comp++; const e = L.find((x: any) => x[0]), m = L.filter((x: any) => !x[0] && x[2] === e[2])[0]; if (m) ok('à score égal, l’enfant a plus', e[1] > m[1], L); ok('l’enfant marque au moins 3', e[1] >= 3, e[1]); } } }
ok('la soirée finit', s.phase === 'fin', J.join(' ') + ' en ' + Math.round(t / 60000) + ' min'); ok('sans traître', !s.traitre); ok('aucune erreur', !b.t.some((x: any) => x.erreurs.length)); void META; void comp; console.log(ko, 'échecs'); process.exit(ko ? 1 : 0);
