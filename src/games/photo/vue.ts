import type { G } from '../../client/gfx.ts';
import { decor } from '../../client/decors.ts';
import type { Vue } from '../../client/app.ts';
import { COULEURS, PAL } from '../../shared/colors.ts';
import { dessin } from './dessins.ts';
import { bandeJoueurs } from '../quiz/vue.ts';
const BG = ['#8ab4f4', '#ffd24a', '#8ae06a', '#ffb8dc'];
/** Le flou : une image réduite à quelques gros pixels, puis agrandie. */
function floue(g: G, im: string, n: number, an: number) { const de = im.startsWith('d_') ? dessin(im) : null, q = de ? [0, 0, de.width, de.height] : g.pos[im], s = Math.max(q[2], q[3]), cv = (g as any)._ph ??= document.createElement('canvas'), N = n >= 1 ? s + 8 : Math.round(3 + n * n * 26 + n * 6), c = cv.getContext('2d')!; cv.width = cv.height = N; const k = N / (s + 8); c.imageSmoothingEnabled = n < 1; c.fillStyle = BG[an]; c.fillRect(0, 0, N, N); c.drawImage(de ?? (g as any).atlas, q[0], q[1], q[2], q[3], (N - q[2] * k) / 2, (N - q[3] * k) / 2, q[2] * k, q[3] * k); return cv; }
export function ecran(g: G, v: any, q: Vue) {
  if (!v.ph) return; decor(g, 'e_photo'); g.rideau(); g.txt([`Photo ${v.k + 1} sur ${v.nb}`, `Photo ${v.k + 1} of ${v.nb}`, `الصورة ${v.k + 1} من ${v.nb}`], 480, 44, { f: 'titre', s: 24, c: PAL.creme, o: PAL.encre }); const m = v.ph === 'montre', n = m ? 1 : (q.m.net = v.net < (q.m.net ?? 0) ? v.net : v.net), r = m ? 0 : Math.sin(g.t / 900) * 0.015; g.rot(480, 232, r, () => { g.boite(324, 60, 312, 340, PAL.encre, { n: 2, trait: null }); g.boite(318, 54, 312, 340, '#ffffff', { n: 2 }); g.img(floue(g, v.im, n, v.an), 334, 70, 280, 272); if (m) g.txt(v.nom, 474, 367, { f: 'titre', s: 32, m: 290, l: 1 }); }); if (v.ph === 'flou') g.barre(334, 358, 280, 12, 1 - v.net, PAL.or); const j = v.q >= 0 && q.app.joueur(v.js[v.q]); if (j) { g.perso(j.c, 180, 380, { s: 4, face: m ? 'joie' : 'surpris', danse: m, ch: j.ch }); g.titre(j.nom, 180, 410, 36, { c: COULEURS[j.c].light }); if (v.ph === 'rep') g.barre(90, 434, 180, 12, 1 - (q.gt - v.t) / 5000, PAL.rideau); if (m && v.p) g.logo('+' + v.p, 770, 240, 90, { c: PAL.or }); } else if (m) g.titre(['Personne ?', 'Nobody?', 'لا أحد؟'], 780, 240, 48); bandeJoueurs(g, v, q, 500, { pts: v.s, face: i => (v.bl[i] ? 'ko' : 'content') });
}
