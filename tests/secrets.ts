// Aucun téléphone ne doit recevoir le secret d'un autre. Méthode : on change le secret dans le jeu,
// puis on vérifie que rien ne bouge dans ce que reçoivent les autres, grand écran compris.
import { REGISTRE } from '../src/server/registre.ts';
import { Salon } from '../src/server/salon.ts';
import { META } from '../src/shared/catalog.ts';
import { Rng } from '../src/shared/rng.ts';
type Cas = { id: string; quoi: string; n?: number; quand: (j: any) => boolean; change: (j: any, r: Rng) => number[]; ecran?: boolean };
const autre = (r: Rng, n: number, sauf: number) => { let x = r.i(n); while (x === sauf) x = r.i(n); return x; };
const CAS: Cas[] = [
  { id: 'pacte', quoi: 'ma main levée', n: 4, quand: j => j.ph === 'doigt' && j.choix.some((c: any) => c), change: j => { const i = j.choix.findIndex((c: any) => c); j.choix[i] = j.choix[i] === 'partage' ? 'trahit' : 'partage'; return []; } },
  { id: 'dessin', quoi: 'l’intrus', n: 5, quand: j => j.ph === 'dessine' || j.ph === 'vote', change: (j, r) => { const a = j.intrus; j.intrus = autre(r, j.n, a); return [a, j.intrus]; } },
  { id: 'the', quoi: 'le contenu des tasses', n: 5, quand: j => j.ph === 'choisit' && j.T.some((t: any) => !j.sait.some((m: any) => m.has(t.id))), change: j => { for (const t of j.T) if (!j.sait.some((m: any) => m.has(t.id))) t.c = t.c === 'p' ? 'n' : 'p'; return []; } },
  { id: 'the', quoi: 'ma tasse', n: 5, quand: j => j.ph === 'choisit', change: j => { const t = j.T[0], q: number[] = []; j.sait.forEach((m: any, i: number) => { if (m.has(t.id)) { q.push(i); m.set(t.id, 'p'); } }); t.c = 'p'; return q; } },
  { id: 'the', quoi: 'mon action', n: 5, quand: j => j.ph === 'choisit', change: j => { if (j.act[1]) j.act[1] = { a: 'boire', c: 1, pv: false }; return [1]; } },
  { id: 'carambole', quoi: 'mon tir et mon contrat', n: 4, quand: j => j.ph === 'vise', change: (j, r) => { j.p[0].vise = { x: 0.7, y: -0.2 }; j.p[0].cible = autre(r, 4, 0); return [0]; } },
  { id: 'quiz', quoi: 'ma mise', n: 4, quand: j => j.ph === 'mise' && j.mise[0] > 0, change: j => { j.mise[0] = j.mise[0] === 1 ? 2 : 1; return [0]; } },
  { id: 'quiz', quoi: 'ma réponse', n: 4, quand: j => j.ph === 'question' && j.rep[0]?.r >= 0, change: j => { j.rep[0].r = (j.rep[0].r + 1) % 4; return [0]; } },
  { id: 'combien', quoi: 'mon nombre et la réponse', n: 4, quand: j => j.ph === 'ecrit' && j.rep[0] !== null, change: j => { j.rep[0] += 5; j.Q = j.Q.map((q: any) => ({ ...q, v: q.v + 11 })); return [0]; } },
  { id: 'memory', quoi: 'les cartes cachées', n: 4, quand: j => j.gt > 9000, change: j => { for (const d of j.C) for (const c of d) if (!c.ou && c.p < 0) c.im = (c.im + 7) % 45; return []; } },
  { id: 'echo', quoi: 'la suite à venir', n: 4, quand: j => j.ph === 'refais', change: j => { j.suite = j.suite.map((x: number, k: number) => (k > j.i ? (x + 1) % (j.n * j.k) : x)); return []; } },
  { id: 'taupe', quoi: 'rien à cacher', n: 2, quand: j => j.gt > 2000, change: () => [] },
  { id: 'tunnel', quoi: 'la sortie du train', n: 5, quand: j => j.ph !== 'sort', change: (j, r) => { j.vers = autre(r, j.n, j.vers); return []; } },
  { id: 'portrait', quoi: 'le visage du coupable', n: 5, quand: j => j.ph === 'refais', change: j => { j.vrai = j.vrai.map((v: number) => (v + 1) % 6); return []; } },
  { id: 'portrait', quoi: 'le visage, pendant que le témoin regarde', n: 5, quand: j => j.ph === 'temoin', change: j => { j.vrai = j.vrai.map((v: number) => (v + 1) % 6); return [j.tem]; } },
  { id: 'coffre', quoi: 'mon chiffre', n: 5, quand: j => j.ph === 'parle', change: j => { j.num[2] = 9; return [2]; } },
  { id: 'coffre', quoi: 'qui a le faux', n: 5, quand: j => j.ph !== 'fin', change: (j, r) => { j.faux = autre(r, j.n, j.faux); return []; } },
  { id: 'orchestre', quoi: 'le saboteur', n: 5, quand: j => j.gt < 4000, change: (j, r) => { const a = j.sab; j.sab = autre(r, j.n, a); return [a, j.sab]; } },
  { id: 'front', quoi: 'le menteur', n: 5, quand: j => j.ph === 'jeu' && j.men >= 0, change: (j, r) => { const a = j.men; let b = autre(r, j.n, a); while (b === j.qui || b === a) b = r.i(j.n); j.men = b; return [a, b]; } },
  { id: 'cache', quoi: 'le moment du silence', n: 4, quand: j => j.ph === 'cache' || j.ph === 'cherche', change: j => { j.sil = (j.sil + 1) % 3; return [j.qui]; } },
  { id: 'reveil', quoi: 'quel téléphone sonne', n: 5, quand: j => j.ph === 'sonne', change: (j, r) => { j.ou = autre(r, j.n, j.ou); return []; } },
  { id: 'encheres', quoi: 'la boîte', n: 4, quand: j => j.ph === 'mise', change: j => { j.V = j.V.map((v: number, k: number) => (k >= j.k ? -v : v)); return [j.vu]; } },
  { id: 'encheres', quoi: 'ma mise', n: 4, quand: j => j.ph === 'mise' && j.pre[0], change: j => { j.mi[0] = (j.mi[0] + 1) % 10; return [0]; } },
  { id: 'laby', quoi: 'les murs, pour l’écran et pour qui tient la manette', n: 4, quand: j => j.gt > 2000 && !j.gagne, change: j => { j.ve = j.ve.map((l: boolean[]) => l.map(v => !v)); return [0, 1, 2, 3].filter(i => i !== j.qui); } },
  { id: 'quiadit', quoi: 'qui a écrit quoi', n: 5, quand: j => j.ph === 'devine', change: (j, r) => { const a = j.ordre[j.k], b = autre(r, j.n, a); [j.rep[a], j.rep[b]] = [j.rep[b], j.rep[a]]; j.ordre[j.k] = b; return [a, b]; } },
  { id: 'chat', quoi: 'le piège que je viens de poser', n: 4, quand: j => j.ph === 'pose' && j.P.some((p: any) => p.nv), change: j => { const p = j.P.find((p: any) => p.nv); p.k = p.k === 'pigeon' ? 'minou' : 'pigeon'; return [p.qui]; } },
  { id: 'photo', quoi: 'le nom de l’image', n: 4, quand: j => j.ph === 'flou', change: j => { j.P[j.k][1] = ['x', 'x', 'x']; return []; } },
];
let ko = 0, ok = 0;
for (const c of CAS) {
  const n = c.n ?? 4, m = META[c.id]; let vu = 0, fuite = '', sert = false; for (let g = 0; g < 8; g++) {
    const js: any = [...Array(n).keys()].map(i => ({ i, id: 'j' + i, nom: 'J' + i, c: i, co: true, robot: true })), j: any = new REGISTRE[c.id]({ joueurs: js, rng: new Rng(c.id + g), pouvoirs: true, dessins: {} } as any); j.debut(); const r = new Rng('s' + g); let t = 0; while (!j.fini && t < 240000) { j.avance(50); t += 50; if (t % 200 === 0) for (let i = 0; i < n; i++) j.robot(i); j.envois = []; if (t % 100 === 0 && c.quand(j)) break; } if (j.fini) continue; vu++;
    const lis = () => [...Array(n).keys()].map(i => JSON.stringify(m.mode === 'ecran' ? j.pad(i) : j.vue(i))).concat(m.mode === 'ecran' ? JSON.stringify(j.ecran()) : ''), a = lis(), qui = c.change(j, r), b = lis(); a.forEach((x, i) => { if (x !== b[i]) { if (qui.includes(i)) sert = true; else if (!fuite) fuite = `${i === n ? 'le grand écran' : 'le joueur ' + i} voit changer : ${x.slice(0, 200)} → ${b[i].slice(0, 200)}`; } });
  }
  if (fuite || !vu) { ko++; console.log('FUITE', c.id, c.quoi, vu ? fuite : 'cas jamais rencontré'); } else { ok++; console.log('ok   ', c.id.padEnd(10), c.quoi, `(${vu} parties${sert ? ', son propriétaire le voit' : ''})`); }
}
// Le salon : traître, mission, votes et soupçons
for (let g = 0; g < 12; g++) {
  const s = new Salon('SEC', null, null, 'sec' + g); for (let i = 0; i < 5; i++) { s.rejoint('c' + i, { kind: 'joueur', jeton: 'j' + i, nom: 'P' + i, c: i }); s.joueurs[i].robot = true; } s.rejoint('e', { kind: 'ecran' }); s.opts.manches = 3; s.lance(); if (!s.traitre) { ok++; continue; }
  const vues = () => ['c0', 'c1', 'c2', 'c3', 'c4', 'e'].map(c => JSON.stringify(s.vuePour(c))), fait: Record<string, boolean> = {}; let t = 0, bad = ''; while (s.phase !== 'fin' && t < 3e6) { s.tick(50); t += 50; if (t % 1000) continue; if (['revelation', 'declaration', 'fin'].includes(s.phase)) continue; const a = vues(), T = s.traitre!, M = s.mission, iT = s.joueurs.indexOf(T), o = s.joueurs[(iT + 1) % 5]; s.traitre = o; s.mission = (M + 1) % 8; const b = vues(); s.traitre = T; s.mission = M; a.forEach((x, i) => { if (x !== b[i] && i !== iT && i !== s.joueurs.indexOf(o)) bad ||= `${s.phase}: client ${i} voit le traître`; }); fait[s.phase] = true; if (s.phase === 'vote' && s.votes.j0) { const c = vues(), v = s.votes.j0; s.votes.j0 = s.props.find(p => p !== v)!; vues().forEach((x, i) => { if (x !== c[i] && i) bad ||= 'vote visible'; }); s.votes.j0 = v; } if (s.phase === 'proces' && s.soupcons.j0) { const c = vues(), v = s.soupcons.j0; s.soupcons.j0 = v === 'personne' ? 'j1' : 'personne'; vues().forEach((x, i) => { if (x !== c[i] && i) bad ||= 'soupçon visible'; }); s.soupcons.j0 = v; } }
  if (bad) { ko++; console.log('FUITE salon', bad); } else ok++; if (!g) console.log('ok    salon      traître, mission, votes, soupçons. Phases vues :', Object.keys(fait).join(', '));
}
console.log(ko ? `${ko} fuites` : `${ok} vérifications, aucune fuite`); process.exit(ko ? 1 : 0);
