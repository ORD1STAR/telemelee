import type { G } from '../../client/gfx.ts';
import { decor } from '../../client/decors.ts';
import type { Vue } from '../../client/app.ts';
import { COULEURS, PAL } from '../../shared/colors.ts';
export function fond(g: G) { decor(g, 'pickpocket'); }
export function dessine(g: G, v: any, q: Vue) {
  g.txt([`Butin : ${v.pts}`, `Loot: ${v.pts}`, `الغنيمة: ${v.pts}`], 180, 86, { f: 'titre', s: 26, c: '#ffffff', o: PAL.encre });
  for (const p of v.ps) {
    const C = COULEURS[p.c], k = Math.min(1, (q.gt - p.t) / 200), b = g.calme ? 0 : Math.sin(g.t / 300 + p.id) * 2, y = p.y + b; g.cible('p' + p.id, p.x - 40, p.y - 40, 80, 80); g.rond(p.x, y + 5, 30 * k, PAL.encre); g.rond(p.x, y, 30 * k, C.dark, PAL.encre); g.rond(p.x, y, 25 * k, C.mid); g.anneau(p.x, y, 26 * k, C.light, 3, Math.PI, Math.PI * 1.6); g.motif(p.x, y, 14 * k, p.c);
    if (p.h) { g.anneau(p.x, y, 42, 'rgba(0,0,0,0.5)', 9); g.anneau(p.x, y, 42, '#ffffff', 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, (q.gt - p.h) / v.du)); }
  }
  if (v.nuit) { g.plein('#0a0620', 0.86); g.etoile(70, 120, 8, '#ffffff'); g.etoile(290, 170, 6, '#a6ecff'); g.titre(['Il fait nuit…', 'Lights out…', 'حلّ الليل…'], 180, 110, 30, { c: '#8aa4f4' }); for (const p of v.ps) g.rond(p.x, p.y, 3, COULEURS[p.c].mid); }
  const off = v.bl > q.gt, on = g.cible('al', 70, 524, 220, 92) && !off; g.boite(74, 536, 212, 74, PAL.encre, { n: 12 }); g.boite(74, on ? 536 : 528, 212, 70, off ? '#6a6688' : PAL.rideau, { n: 12, clair: '#ff9a8a' }); g.titre(['ALARME', 'ALARM', 'إنذار'], 180, on ? 571 : 563, 38, { c: '#ffffff' }); if (off) g.barre(94, 600, 172, 6, 1 - (v.bl - q.gt) / 5000, '#ffffff');
  if (v.al >= 0) { g.plein(Math.floor(g.t / 120) % 2 && !g.calme ? '#e5484d' : '#8e1f2c', 0.82); g.sp('ic_pickpocket', 180, 250, { s: 5 }); g.titre(['Au voleur !', 'Stop, thief!', 'أمسكوا اللص!'], 180, 350, 48); g.titre(v.nom, 180, 400, 40, { c: COULEURS[v.al].light }); }
}
