import type { G } from '../../client/gfx.ts';
import { decor } from '../../client/decors.ts';
import type { Vue } from '../../client/app.ts';
import { COULEURS, PAL } from '../../shared/colors.ts';
export function fond(g: G) { decor(g, 'doigts'); }
export function dessine(g: G, v: any, q: Vue) {
  g.txt(v.hors ? ['Tu as lâché. Gêne les autres.', 'You let go. Get in their way.', 'رفعت إصبعك. ضايق الآخرين.'] : [`Encore ${v.nv} joueurs`, `${v.nv} players left`, `بقي ${v.nv} لاعبين`], 180, 84, { f: 'titre', s: 22, c: '#ffffff', o: PAL.encre, m: 320, l: 1 });
  for (const p of v.L) { const C = COULEURS[p.c], a = q.gt - p.t, k = Math.min(1, a / 220), r = 36 * k * (p.on ? 0.92 : 1 + (g.calme ? 0 : Math.sin(g.t / 120) * 0.05)); g.cible('q' + p.id, p.x - 46, p.y - 46, 92, 92); if (!p.on) { const u = Math.max(0, 1 - a / 3000); g.anneau(p.x, p.y, 46, 'rgba(0,0,0,0.35)', 8); g.anneau(p.x, p.y, 46, u < 0.35 ? '#ffffff' : C.light, 8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * u); } else { g.rond(p.x, p.y, 48 + (g.calme ? 0 : Math.sin(g.t / 200) * 3), C.light); } g.rond(p.x, p.y + 4, r, PAL.encre); g.rond(p.x, p.y, r, C.mid, PAL.encre, 3); g.rond(p.x, p.y, r * 0.72, C.light); g.rond(p.x, p.y, r * 0.6, C.mid); g.motif(p.x, p.y, r * 0.4, p.c); }
  if (!v.L.length) g.txt(['Les pastilles arrivent…', 'Dots incoming…', 'الدوائر قادمة…'], 180, 330, { f: 'titre', s: 26, c: '#ffffff', o: PAL.encre });
}
