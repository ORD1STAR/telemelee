import { hz } from '../../client/gfx.ts';
import type { G } from '../../client/gfx.ts';
import type { Vue } from '../../client/app.ts';
import { COULEURS, PAL } from '../../shared/colors.ts';
const TAUPE = ['....00000000....', '..00ffffffff00..', '.0ffffffffffff0.', '.0ffffffffffff0.', '0fff00ffff00fff0', '0fff0effff0efff0', '0ffffff00ffffff0', '0fffff0aa0fffff0', '0ffffffaaffffff0', '0fff1ffffff1fff0', '0ffffeeeeeefff0.', '0ffffeeeeeeffff0', '0fff1111111fff0.'.slice(0, 16), '0ff111111111fff0', '0ff111111111fff0', '0ff111111111fff0'];
export function fond(g: G, v: any) { g.fond('pre' + v.v, g.XW, g.YH, 2, (q, W, H) => { const c = [['#4e9c3c', '#5aae46', '#3f8432'], ['#b8883c', '#c8984a', '#9c7030'], ['#3a5a8c', '#456aa0', '#2c4872']][v.v]; q.fillStyle = c[0]; q.fillRect(0, 0, W, H); for (let i = 0; i < W * H / 60; i++) { q.fillStyle = i % 3 ? c[1] : c[2]; const x = hz(i) % W, y = hz(i + 9973) % H; q.fillRect(x, y, 1, 2); q.fillRect(x + 2, y + 1, 1, 1); } }); }
export function dessine(g: G, v: any, q: Vue) {
  for (let h = 0; h < 6; h++) {
    const x = 95 + (h % 2) * 170, y = 205 + Math.floor(h / 2) * 170; g.poly(ovale(x, y + 26, 66, 26), '#5a3420', PAL.encre); g.poly(ovale(x, y + 24, 54, 18), '#1b1030');
    const L = v.m.filter((m: any) => m.h === h); for (const m of L) {
      const age = q.gt - m.t, sort = m.k ? Math.max(0, 1 - (q.gt - m.k) / 220) : Math.min(1, age / 140, (m.t + m.dur - q.gt) / 140); if (sort <= 0) continue; const c = m.or ? v.cs[Math.floor((q.gt - m.t) / 380 + m.id) % v.cs.length] : m.c, C = COULEURS[c], dy = (1 - sort) * 84, s = 5, px = q.S.dess?.taupe;
      g.cible('m' + m.id, x - 70, y - 82, 140, 128);
      g.clip(x - 70, y - 110, 140, 136, () => {
        const ty = y - 54 + dy + (g.calme ? 0 : Math.sin(g.t / 130 + m.id) * 1.5); if (px) g.img(g.atelier(px), x - 42, ty - 2, 84, 84); else g.pixels(TAUPE, x - 40, ty, s, m.or ? { ...P, f: '#ffc832' } : P);
        g.boite(x - 38, ty - 18, 76, 22, C.mid, { n: 8, clair: C.light }); g.rect(x - 3, ty - 26, 6, 8, C.dark); g.motif(x, ty - 7, 9, c); if (m.pv > 1) { g.boite(x - 42, ty - 26, 84, 32, '#c8ccd8', { n: 10, clair: '#ffffff' }); g.motif(x, ty - 10, 10, c, C.mid); } if (m.or) g.etoile(x + 36, ty - 18, 10 + Math.sin(g.t / 90) * 2, PAL.or); if (m.k) { g.txt('✕  ✕', x, ty + 24, { s: 20, c: '#ffffff' }); }
      });
      if (!m.k && m.or) g.anneau(x, y - 14, 62, PAL.or, 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, (m.t + m.dur - q.gt) / m.dur));
    } g.poly([...ovale(x, y + 30, 66, 22).slice(0, 34)], '#6e4428');
  }
  if (v.ech) { const d = g.calme ? 0 : Math.sin(g.t / 60) * 3; g.boite(30, 74, 300, 56, PAL.encre, { trait: '#ffffff' }); g.pastille(76 + d, 102, 20, v.ech[0]); g.pastille(284 - d, 102, 20, v.ech[1]); g.titre(['Échange !', 'Swap!', 'تبديل!'], 180, 102, 32, { c: PAL.or }); } else if (v.pause) g.titre([`Vague ${v.v + 2}`, `Wave ${v.v + 2}`, `الموجة ${v.v + 2}`], 180, 96, 40); else g.txt([`Taupes : ${v.pts}`, `Moles: ${v.pts}`, `الأخلاد: ${v.pts}`], 180, 96, { f: 'titre', s: 26, c: '#ffffff', o: PAL.encre });
}
const P: Record<string, string> = { '0': '#3a2014', f: '#a86c40', a: '#ff9ab0', e: '#ffffff', '1': '#e8c090' };
const ovale = (x: number, y: number, a: number, b: number) => { const p: number[] = []; for (let i = 0; i <= 32; i++) p.push(x + Math.cos(i / 32 * Math.PI * 2) * a, y + Math.sin(i / 32 * Math.PI * 2) * b); return p; };
