import type { G } from '../../client/gfx.ts';
import type { Vue } from '../../client/app.ts';
import { COULEURS, PAL } from '../../shared/colors.ts';
const GX = 18, GY = 30, HH = 580 / GY;
export function fond(g: G, _v: any) { g.plein('#fff6e4'); }
export function dessine(g: G, v: any, q: Vue) {
  for (let j = 0; j < GY; j++) { let i = 0; while (i < GX) { const c = v.s[j * GX + i]; let k = i + 1; while (k < GX && v.s[j * GX + k] === c) k++; if (c !== '.') { const C = COULEURS[+c]; g.rect(i * 20, 60 + j * HH, (k - i) * 20 + 0.5, HH + 0.5, C.mid); const up = j > 0 ? v.s.slice((j - 1) * GX + i, (j - 1) * GX + k) : ''; for (let z = i; z < k; z++) if (up[z - i] !== c) g.rect(z * 20, 60 + j * HH, 20.5, 4, C.light); if ((i + j) % 5 === 0) g.motif((i + 0.5) * 20 + 10, 60 + (j + 0.5) * HH, 7, +c, C.light); } i = k; } }
  for (const b of v.b) { const C = COULEURS[b.c], a = q.gt - b.t, r = b.r * Math.min(1, a / 160) * (1 + Math.min(0.35, a / 7000)), y = b.y + (g.calme ? 0 : Math.sin(g.t / 250 + b.id) * 4), cl = a > 2000 && Math.floor(g.t / 90) % 2; g.cible('b' + b.id, b.x - 44, b.y - 44, 88, 88); g.rond(b.x, y, r, C.mid, cl ? '#ffffff' : PAL.encre, 3); g.anneau(b.x, y, r - 5, C.light, 4, Math.PI, Math.PI * 1.6); g.rect(b.x - r * 0.45, y - r * 0.55, 8, 6, '#ffffff'); g.motif(b.x, y + 3, r * 0.45, b.c); }
  if (v.m >= 0) { g.boite(100, 58, 160, 26, COULEURS[v.m].mid); g.txt(['En tête', 'In the lead', 'في الصدارة'], 180, 71, { f: 'titre', s: 20, c: '#ffffff', o: PAL.encre }); }
}
