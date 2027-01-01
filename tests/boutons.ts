// Un doigt curieux dans tous les menus : chaque bouton doit faire quelque chose, et rien ne doit casser.
import { createHash } from 'node:crypto';
import { Banc } from './banc.ts';
const erreurs: string[] = []; const ce = console.error; console.error = (...a: any[]) => { erreurs.push(a.map(x => x?.stack ?? String(x)).join(' ').slice(0, 300)); ce(...a); };
const b: any = new Banc(3, { seed: 'btn', robots: false, ecran: false }); await b.charge(); b.s.opts.ecran = false; b.avance(500, 4);
const A = b.t[0], a = A.a; let morts = 0, n = 0; const T = () => b.s.temps + 1000;
const photo = () => { A.image(T()); return createHash('md5').update(A.cv.toBuffer('image/png')).digest('hex'); };
const etat = () => JSON.stringify([a.menu, a.ecran, a.page, a.local, a.prefs, a.net.S.opts, a.net.S.js, a.net.S.ph, a.net.S.tonton, a.defile, a.son.muet, a.toast?.at]);
const zones = () => (a.zonesVues as any[]).filter(z => !z.jeu && z.cb && z.w > 0);
async function visite(nom: string, ouvre: () => void) {
  ouvre(); b.avance(300, 2); const Z = zones().map(z => z.id), faits = new Set<string>(), muets: string[] = [];
  for (const id of Z) { if (faits.has(id)) continue; faits.add(id); ouvre(); b.avance(200, 2); const z = zones().find(q => q.id === id); if (!z) continue; n++; a.g.calme = true; const av = etat(), pv = photo(); const x = (z.x + z.w / 2) / A.dpr, y = (z.y + z.h / 2) / A.dpr; a.bas(9, x, y); b.avance(50, 1); a.haut(9); b.avance(350, 2); await new Promise(r => setTimeout(r, 2));
    if (etat() === av && photo() === pv) muets.push(id); }
  morts += muets.length; console.log(nom.padEnd(14), `${faits.size} zones`, muets.length ? 'sans effet : ' + muets.join(', ') : 'tout répond');
}
const salon = (m: string) => () => { b.s.phase = 'salon'; a.menu = m; a.local = {}; a.defile = 0; };
for (const m of ['', 'profil', 'options', 'album', 'atelier', 'chauffe']) await visite('salon ' + m, salon(m));
// Les pages d'avant le salon.
const S0 = b.s.paquet; void S0; const room = a.net.room;
for (const p of ['accueil', 'entrer', 'solo', 'jeux', 'un']) await visite('page ' + p, () => { a.net.room = null; a.net.S = {}; a.page = p; a.menu = ''; a.local = {}; a.defile = 0; });
a.net.room = room;
console.log(n, 'boutons essayés,', morts, 'muets,', erreurs.length, 'erreurs'); process.exit(erreurs.length ? 1 : 0);
