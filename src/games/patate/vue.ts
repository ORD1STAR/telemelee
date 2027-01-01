import type { G } from '../../client/gfx.ts';
import { decor } from '../../client/decors.ts';
import type { Vue } from '../../client/app.ts';
import { PAL } from '../../shared/colors.ts';
import { cotes, flecheVoisin } from '../../client/table.ts';
export function fond(g: G) { decor(g, 'patate'); }
export function dessine(g: G, v: any, q: Vue) {
  if (v.h <= 0) { g.plein(PAL.encre, 0.72); g.titre(['Hors jeu', 'You’re out', 'خرجت'], 180, 300, 48); g.txt(['La bombe passe par-dessus toi. Pousse celle des autres.', 'The bomb flies over you. Push other people’s.', 'القنبلة تمر فوقك. ادفع قنابل الآخرين.'], 180, 350, { s: 16, c: PAL.creme, m: 270 }); return; }
  for (let i = 0; i < 3; i++) g.coeur(132 + i * 48, 84, 5, i < v.h ? PAL.rideau : '#3a2c58');
  const L = cotes(q, d => v.viv.includes(d)), B = v.b.filter((b: any) => q.gt >= b.arr); for (const c of L) { const bl = B.length === 1 && B[0].de === c.d && q.gt < B[0].arr + 1000; flecheVoisin(g, c, { r: 30, a: bl ? 0.3 : 1, on: !!B.length && !bl && !g.calme && Math.floor(g.t / 250) % 2 === 0 }); g.cible('f' + c.d, c.x - 38, c.y - 38, 76, 76); }
  for (const b of v.b) {
    const u = b.n ? 1 : Math.max(0, Math.min(1, 1 - (b.arr - q.gt) / 350)), p = q.app.ptrs.size ? [...q.app.ptrs.values()].find((x: any) => x.z?.id === 'b' + b.id) : undefined; let x = 180 - Math.cos(b.a) * (1 - u) * 300, y = 330 - Math.sin(b.a) * (1 - u) * 420; if (p) { x = 180 + Math.max(-70, Math.min(70, p.x - p.x0)); y = 330 + Math.max(-90, Math.min(90, p.y - p.y0)); }
    const s = 5 * (1 + Math.sin(u * Math.PI) * 0.6) * (1 + (g.calme ? 0 : Math.sin(g.t / 90) * 0.04)); g.rect(x - 50, 330 + 66, 100, 8, PAL.encre, 0.25); g.sp('ic_patate', x, y, { s, r: u < 1 ? u * 6 : g.calme ? 0 : Math.sin(g.t / 70) * 0.05 }); if (b.colle) { g.rond(x - 20, y + 58, 26, '#ef5fa7'); g.rond(x + 24, y + 62, 20, '#ef5fa7'); g.titre([`Colle ! ${b.colle}`, `Sticky! ${b.colle}`, `لاصقة! ${b.colle}`], 180, 190, 34, { c: '#ffb8dc' }); }
    g.cible('b' + b.id, 80, 220, 200, 230);
  }
  if (!v.b.length) g.boite(62, 296, 236, 68, PAL.encre, { trait: '#8a86a8' });
  if (!v.b.length) g.txt(['Tout va bien. Pour l’instant.', 'All quiet. For now.', 'كل شيء هادئ. حتى الآن.'], 180, 330, { f: 'titre', s: 24, c: '#ffffff', o: PAL.encre, a: 0.8, m: 190 }); else if (B.length) g.txt(['Pousse-la, vite !', 'Flick it, quick!', 'ادفعها بسرعة!'], 180, 470, { f: 'titre', s: 26, c: '#ffffff', o: PAL.encre });
}
