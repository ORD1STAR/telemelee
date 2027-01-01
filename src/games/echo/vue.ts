import type { G } from '../../client/gfx.ts';
import type { Vue } from '../../client/app.ts';
import { COULEURS, PAL } from '../../shared/colors.ts';
export function dessine(g: G, v: any, q: Vue) {
  const moi = q.js[q.d], col = (i: number) => (v.k === 4 ? COULEURS[[1, 2, 3, 5][i]] : i === 0 ? COULEURS[moi.c] : COULEURS[(moi.c + 4) % 8]), mc = (i: number) => (v.k === 4 ? [1, 2, 3, 5][i] : i === 0 ? moi.c : (moi.c + 4) % 8);
  const R = v.k === 1 ? [[24, 120, 312, 430]] : v.k === 2 ? [[24, 120, 312, 208], [24, 342, 312, 208]] : [[24, 120, 150, 208], [186, 120, 150, 208], [24, 342, 150, 208], [186, 342, 150, 208]];
  R.forEach(([x, y, w, h], i) => { const on = g.cible('e' + i, x, y, w, h) && (v.ph === 'refais' || v.ph === 'choisis'), a = v.a === i, C = col(i); if (a) { g.rect(x - 10, y - 10, w + 20, h + 20, '#ffffff', 0.5); } g.boite(x, y + 8, w, h, PAL.encre, { n: 12 }); g.boite(x, y + (on ? 6 : 0), w, h, a || on ? '#ffffff' : C.mid, { n: 12, clair: '#ffffff' }); g.motif(x + w / 2, y + h / 2 + (on ? 6 : 0), Math.min(w, h) * 0.3, mc(i), a || on ? C.mid : C.dark); });
  const t: any = v.ph === 'montre' ? ['Regardez bien…', 'Watch closely…', 'انظروا جيدا…'] : v.ph === 'refais' ? [`À vous ! ${v.i} sur ${v.l}`, `Your turn! ${v.i} of ${v.l}`, `دوركم! ${v.i} من ${v.l}`] : v.ph === 'choisis' ? ['Raté ! Touchez un écran : ce sera le suivant', 'Missed! Tap a screen: it’ll be next', 'خطأ! المسوا شاشة: ستكون التالية'] : [`Suite de ${v.l}`, `Sequence of ${v.l}`, `تسلسل من ${v.l}`]; g.titre(t, 180, 88, 26, { m: 330, l: 1, c: v.ph === 'choisis' ? PAL.or : PAL.creme }); for (let i = 0; i < 2; i++) g.coeur(160 + i * 40, 590, 4, i < 2 - v.f ? PAL.rideau : '#3a2c58'); if (v.t) g.barre(60, 566, 240, 8, 1 - (q.gt - v.t) / 6000, PAL.or);
}
