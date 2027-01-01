import type { G } from '../../client/gfx.ts';
import type { Vue } from '../../client/app.ts';
import { COULEURS, PAL } from '../../shared/colors.ts';
export function fond(g: G) { g.fond('mur', g.XW, g.YH, 2, (c, W, H) => { c.fillStyle = '#3a3658'; c.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 14) for (let x = (y / 14 % 2) * -14; x < W; x += 28) { c.fillStyle = (x * 7 + y * 3) % 5 === 0 ? '#45406a' : '#403c62'; c.fillRect(x + 1, y + 1, 26, 12); } }); }
export function dessine(g: G, v: any, q: Vue) {
  for (let x = 0; x < 360; x += 24) g.rect(x, 612, 12, 28, PAL.or); g.rect(0, 608, 360, 5, PAL.encre); g.rect(0, 612, 360, 28, PAL.encre, 0.35);
  for (const [id, x, y0, c, h, vi] of v.B) { const k = (q.m['y' + id] ??= { y: y0 }); k.y += (y0 + (h ? 0 : vi * 0.03) - k.y) * Math.min(1, g.dt / 45); const y = k.y, C = COULEURS[c] ?? { mid: '#8a86a8', light: '#c8c4e0', dark: '#5a5678' }, tr = h && !g.calme ? Math.sin(g.t / 25) * 2 : 0; g.cible('b' + id, x - 58, y - 36, 116, 72); g.boite(x - 50 + tr, y - 21, 100, 48, C.dark, { n: 4 }); g.boite(x - 50 + tr, y - 25, 100, 44, C.mid, { n: 4, clair: C.light }); for (const d of [-30, 30]) g.rond(x + d + tr, y - 3, 7, C.light); if (c < 8) g.motif(x + tr, y - 3, 13, c); else g.txt('✕', x + tr, y - 3, { s: 24, c: PAL.encre }); if (vi > 200) for (const d of [-36, 0, 36]) g.rect(x + d, y - 48, 4, 16, '#ffffff', 0.6); if (h) { const u = Math.min(1, (q.gt - h) / 400); g.rect(x - 50, y + 24, 100 * u, 7, '#ffffff'); } }
  g.boite(140, 62, 80, 32, PAL.encre, { trait: null }); g.txt(String(v.s), 180, 78, { f: 'titre', s: 28, c: v.s < 0 ? '#ff9a8a' : PAL.or });
}
