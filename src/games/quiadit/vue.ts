import type { G } from '../../client/gfx.ts';
import { decor } from '../../client/decors.ts';
import type { Vue } from '../../client/app.ts';
import { PAL } from '../../shared/colors.ts';
import { bandeJoueurs } from '../quiz/vue.ts';
export function ecran(g: G, v: any, q: Vue) {
  if (!v.ph) return; const e = q.gt - v.t; decor(g, 'e_quiadit'); g.rideau(); g.titre(v.q, 480, v.ph === 'ecrit' ? 130 : 62, v.ph === 'ecrit' ? 48 : 28, { m: 880, l: 2 }); if (v.ph === 'ecrit') { g.sp('ic_quiadit', 480, 290, { s: 5, r: g.calme ? 0 : Math.sin(g.t / 400) * 0.1 }); g.barre(330, 400, 300, 12, 1 - e / v.du, PAL.or); bandeJoueurs(g, v, q, 500, { coche: v.pr }); return; }
  g.boite(110, 104, 740, 170, '#fffaf0', { n: 10, ombre: '#e4d8c4' }); g.poly([440, 274, 500, 274, 470, 310], '#fffaf0', PAL.encre); g.rect(442, 268, 56, 10, '#fffaf0'); g.txt(v.r, 480, 188, { f: 'titre', s: 52, m: 690, l: 3 });
  if (v.ph === 'devine') { g.titre(['Qui a écrit ça ?', 'Who wrote this?', 'من كتب هذا؟'], 480, 356, 40); g.barre(330, 394, 300, 12, 1 - e / v.du, PAL.or); bandeJoueurs(g, v, q, 500, { pts: v.s, coche: v.pr }); } else { const j = q.app.joueur(v.js[v.a]); if (j) { g.perso(j.c, 480, 420, { s: 3, face: 'malin', danse: true, ch: j.ch }); g.titre([`C’était ${j.nom}`, `It was ${j.nom}`, `كان ${j.nom}`], 700, 370, 40, { c: PAL.or }); } bandeJoueurs(g, v, q, 500, { pts: v.s.map((s: number, i: number) => `${s}${v.g[i] ? ` (+${v.g[i]})` : ''}`), face: i => (v.g[i] ? 'joie' : 'triste') }); }
}
