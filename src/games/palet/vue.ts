import type { G } from '../../client/gfx.ts';
import { decor } from '../../client/decors.ts';
import type { Vue } from '../../client/app.ts';
import { COULEURS, PAL } from '../../shared/colors.ts';
import { cotes, flecheVoisin } from '../../client/table.ts';
export function fond(g: G) { decor(g, 'palet'); }
export function dessine(g: G, v: any, q: Vue) {
  g.anneau(180, 340, 92, 'rgba(255,255,255,0.35)', 4); g.rect(20, 339, 320, 3, '#ffffff', 0.25); g.txt(v.pts > 0 ? '+' + v.pts : String(v.pts), 180, 84, { f: 'titre', s: 32, c: '#ffffff', o: PAL.encre }); const L = cotes(q, d => v.viv.includes(d)), P = v.P.slice().sort((a: any, b: any) => a.arr - b.arr)[0], pres = P && q.gt > P.arr - 230;
  for (const c of L) { flecheVoisin(g, c, { r: 36, on: !!pres, a: P ? 1 : 0.55 }); g.cible('f' + c.d, c.x - 48, c.y - 48, 96, 96); }
  for (const p of v.P) { const u = Math.min(1, Math.max(0, (q.gt - p.t) / (p.arr - p.t))), c = L.find(x => x.d === p.de), x = c ? 180 + (c.x - 180) * 1.5 * (1 - u) : 180, y = c ? 340 + (c.y - 340) * 1.5 * (1 - u) : 340 - (1 - u) * 60; const r = 34 + (1 - u) * 120, col = pres ? '#ffffff' : PAL.or; g.anneau(x, y, r, PAL.encre, 9); g.anneau(x, y, r, col, 5); const C = p.de >= 0 ? COULEURS[q.js[p.de].c] : { mid: '#8a86a8', light: '#ffffff', dark: '#3a3658' }; g.rond(x, y + 6, 32, PAL.encre); g.rond(x, y, 32, C.mid, PAL.encre, 3); g.rond(x, y, 23, C.dark); g.rond(x, y, 19, C.light); if (p.de >= 0) g.motif(x, y, 12, q.js[p.de].c, C.dark); }
  if (!v.P.length) g.txt(['Tiens-toi prêt', 'Get ready', 'استعد'], 180, 340, { f: 'titre', s: 26, c: '#ffffff', o: PAL.encre, a: 0.8 }); else if (P.de < 0) g.titre(['Engagement', 'Your serve', 'الإرسال لك'], 180, 200, 30);
}
