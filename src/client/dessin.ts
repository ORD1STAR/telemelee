import type { G } from './gfx.ts';
export interface Trait { c: number; p: number[] }     // points 0..1000, à plat
export const ENCRES = ['#1b1030', '#e5484d', '#3f55c0', '#2a8a3c'];
/** Redessine une feuille dans un cadre. */
export function dessineur(g: G, traits: Trait[] | null | undefined, x: number, y: number, w: number, h: number, e = 3, jusqua = 1) {
  if (!traits) return; const q = g.ctx, tot = traits.reduce((a, t) => a + t.p.length, 0) * jusqua; let n = 0; q.lineJoin = 'round'; q.lineCap = 'round';
  for (const t of traits) { if (n >= tot) break; q.strokeStyle = ENCRES[t.c] ?? ENCRES[0]; q.lineWidth = e; q.beginPath(); for (let i = 0; i < t.p.length && n < tot; i += 2, n += 2) { const X = x + t.p[i] / 1000 * w, Y = y + t.p[i + 1] / 1000 * h; if (i) q.lineTo(X, Y); else { q.moveTo(X, Y); q.lineTo(X + 0.1, Y); } } q.stroke(); }
  q.lineCap = 'butt';
}
